import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ArrowLeft,
  Bookmark,
  Calendar,
  CheckCircle2,
  Edit3,
  Eye,
  Flag,
  Gift,
  Lock,
  MapPin,
  QrCode,
  Share2,
  ShieldCheck,
  ZoomIn,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { CAMPUS_ZONE_MAP, CATEGORY_MAP } from '../data/constants';
import { formatRelativeDate, formatShortDate } from '../utils/date';
import { ClaimStatusBadge, StatusBadge, TypeBadge } from '../components/ui/StatusBadge';
import { CategoryIcon } from '../components/ui/CategoryIcon';
import { ClaimModal } from '../components/listings/ClaimModal';
import { ReportModal } from '../components/listings/ReportModal';
import { QrPosterModal } from '../components/listings/QrPosterModal';
import { SafeHandoffChecklist } from '../components/listings/SafeHandoffChecklist';
import { SmartMatchesStrip } from '../components/listings/SmartMatchesStrip';
import { EmptyState } from '../components/ui/EmptyState';
import { Modal } from '../components/ui/Modal';

export function ListingDetailPage({ id }: { id: string }) {
  const {
    data,
    publicListings,
    currentUser,
    navigate,
    incrementListingViews,
    isBookmarked,
    toggleBookmark,
    pushToast,
  } = useApp();

  const listing =
    publicListings.find((l) => l.id === id) ||
    (currentUser?.role === 'admin' ? data.listings.find((l) => l.id === id) : undefined);

  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [claimOpen, setClaimOpen] = useState(false);
  const [reportOpen, setReportOpen] = useState(false);
  const [qrOpen, setQrOpen] = useState(false);
  const countedRef = useRef<string | null>(null);

  useEffect(() => {
    setActiveImageIdx(0);
    if (listing && countedRef.current !== listing.id) {
      countedRef.current = listing.id;
      incrementListingViews(listing.id);
    }
  }, [listing, incrementListingViews]);

  const myClaim = useMemo(() => {
    if (!currentUser || !listing) return null;
    return data.claims.find(
      (c) => c.listingId === listing.id && c.claimantId === currentUser.id
    );
  }, [currentUser, data.claims, listing]);

  const acceptedClaimForOwner = useMemo(() => {
    if (!currentUser || !listing) return null;
    if (listing.ownerId !== currentUser.id && currentUser.role !== 'admin') return null;
    return data.claims.find((c) => c.listingId === listing.id && c.status === 'Accepted');
  }, [currentUser, data.claims, listing]);

  if (!listing) {
    return (
      <div className="mx-auto max-w-4xl px-4 py-16 sm:px-6">
        <EmptyState
          title="Listing not found"
          description="This item may have been removed by its owner or a campus moderator."
          actionLabel="Browse All Listings"
          onAction={() => navigate('/browse')}
        />
      </div>
    );
  }

  const category = CATEGORY_MAP[listing.category];
  const zone = CAMPUS_ZONE_MAP[listing.locationZone];
  const isOwner = currentUser?.id === listing.ownerId;
  const isAdmin = currentUser?.role === 'admin';
  const saved = isBookmarked(listing.id);
  const activeImage = listing.images[activeImageIdx] || listing.images[0];
  const canClaim =
    !isOwner &&
    !listing.isRemoved &&
    listing.status !== 'Returned' &&
    listing.status !== 'Closed' &&
    (!myClaim || myClaim.status === 'Withdrawn' || myClaim.status === 'Declined');

  const handleOpenClaim = () => {
    if (!currentUser) {
      navigate(`/auth?next=/listing/${listing.id}`);
      return;
    }
    setClaimOpen(true);
  };

  const handleShareLink = async () => {
    const shareUrl = `${window.location.origin}${window.location.pathname}#/listing/${listing.id}`;
    try {
      await navigator.clipboard.writeText(shareUrl);
      pushToast({
        type: 'success',
        title: 'Link copied!',
        description: 'Share safely — personal contact details stay hidden.',
      });
    } catch {
      pushToast({
        type: 'info',
        title: 'Copy this listing link',
        description: shareUrl,
      });
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
      {/* Breadcrumb */}
      <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
        <button
          type="button"
          onClick={() => navigate('/browse')}
          className="inline-flex items-center gap-1.5 rounded-lg px-2 py-1 text-sm font-medium text-slate-600 transition hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white"
        >
          <ArrowLeft className="h-4 w-4" aria-hidden="true" />
          Back to listings
        </button>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleShareLink}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            <Share2 className="h-3.5 w-3.5" aria-hidden="true" />
            Copy Link
          </button>
          <button
            type="button"
            onClick={() => setQrOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-indigo-200 bg-indigo-50 px-3 py-1.5 text-xs font-semibold text-indigo-700 transition hover:bg-indigo-100 dark:border-indigo-800 dark:bg-indigo-950/60 dark:text-indigo-300 dark:hover:bg-indigo-900/60"
          >
            <QrCode className="h-3.5 w-3.5" aria-hidden="true" />
            QR Poster
          </button>
        </div>
      </div>

      {listing.isRemoved && (
        <div className="mb-6 rounded-2xl border border-rose-300 bg-rose-50 px-4 py-3 text-sm font-medium text-rose-800 dark:border-rose-900 dark:bg-rose-950/50 dark:text-rose-200">
          Moderator preview: this listing is currently removed from public view ({listing.removedReason || 'moderation action'}).
        </div>
      )}

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
        {/* Left: Gallery & Description */}
        <div className="space-y-6 lg:col-span-7">
          <div className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-card dark:border-slate-800 dark:bg-slate-900">
            <div className="relative aspect-[16/10] w-full bg-slate-100 dark:bg-slate-800">
              {activeImage ? (
                <>
                  <img
                    src={activeImage.url}
                    alt={activeImage.alt}
                    className="h-full w-full object-cover"
                  />
                  <button
                    type="button"
                    onClick={() => setLightboxOpen(true)}
                    aria-label="Enlarge photo"
                    className="absolute bottom-3 right-3 inline-flex items-center gap-1.5 rounded-full bg-slate-900/75 px-3 py-1.5 text-xs font-semibold text-white backdrop-blur-sm transition hover:bg-slate-900"
                  >
                    <ZoomIn className="h-3.5 w-3.5" aria-hidden="true" />
                    Zoom
                  </button>
                </>
              ) : (
                <div className="flex h-full w-full flex-col items-center justify-center text-slate-400">
                  <CategoryIcon category={listing.category} className="h-16 w-16" />
                  <p className="mt-2 text-xs font-medium">No photo provided</p>
                </div>
              )}

              <div className="absolute left-4 top-4 flex items-center gap-2">
                <TypeBadge type={listing.type} size="md" />
              </div>
            </div>

            {listing.images.length > 1 && (
              <div className="flex gap-2.5 overflow-x-auto border-t border-slate-100 p-3.5 dark:border-slate-800">
                {listing.images.map((img, idx) => (
                  <button
                    key={img.id}
                    type="button"
                    onClick={() => setActiveImageIdx(idx)}
                    aria-label={`Show photo ${idx + 1}`}
                    className={`h-16 w-24 shrink-0 overflow-hidden rounded-xl border-2 transition ${
                      idx === activeImageIdx
                        ? 'border-indigo-600 shadow-sm'
                        : 'border-transparent opacity-70 hover:opacity-100'
                    }`}
                  >
                    <img src={img.url} alt={img.alt} className="h-full w-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          {/* Description Card */}
          <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-soft dark:border-slate-800 dark:bg-slate-900">
            <h2 className="font-display text-lg font-bold text-slate-900 dark:text-white">
              Item Description
            </h2>
            <p className="mt-3 whitespace-pre-line text-sm leading-relaxed text-slate-700 sm:text-base dark:text-slate-300">
              {listing.description}
            </p>

            {listing.rewardNote && (
              <div className="mt-5 flex items-start gap-3 rounded-2xl border border-amber-200 bg-amber-50/80 p-4 dark:border-amber-900/70 dark:bg-amber-950/40">
                <Gift className="mt-0.5 h-5 w-5 shrink-0 text-amber-600 dark:text-amber-400" aria-hidden="true" />
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-amber-900 dark:text-amber-300">
                    Optional Appreciation Note
                  </p>
                  <p className="mt-0.5 text-sm text-amber-950 dark:text-amber-100">
                    {listing.rewardNote}
                  </p>
                  <p className="mt-1 text-[11px] text-amber-800/80 dark:text-amber-300/70">
                    Never send money upfront or pay fees to claim items.
                  </p>
                </div>
              </div>
            )}

            {/* Private Details Section (Strictly Owner/Admin Only) */}
            {(isOwner || isAdmin) && listing.privateDetails && (
              <div className="mt-6 rounded-2xl border border-amber-200 bg-amber-50/80 p-4 dark:border-amber-900/70 dark:bg-amber-950/30">
                <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-amber-900 dark:text-amber-300">
                  <Lock className="h-3.5 w-3.5" aria-hidden="true" />
                  Private Identifying Notes ({isOwner ? 'Only visible to you' : 'Moderator view'})
                </p>
                <p className="mt-1.5 text-sm text-amber-950 dark:text-amber-100">
                  {listing.privateDetails}
                </p>
              </div>
            )}

            {/* Verification Question Preview */}
            <div className="mt-6 rounded-2xl border border-indigo-100 bg-indigo-50/60 p-4 dark:border-indigo-900/60 dark:bg-indigo-950/30">
              <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-indigo-800 dark:text-indigo-300">
                <ShieldCheck className="h-3.5 w-3.5 text-indigo-600 dark:text-indigo-400" aria-hidden="true" />
                Ownership Verification Required
              </p>
              <p className="mt-1.5 text-sm text-slate-700 dark:text-slate-300">
                To claim this item privately, you&apos;ll be asked:{' '}
                <strong className="text-slate-900 dark:text-white">
                  &ldquo;{listing.verificationQuestion}&rdquo;
                </strong>
              </p>
            </div>
          </div>

          {/* Accepted Safe Return Checklist */}
          {myClaim?.status === 'Accepted' && (
            <SafeHandoffChecklist claim={myClaim} listing={listing} isOwner={false} />
          )}
          {acceptedClaimForOwner && (
            <SafeHandoffChecklist claim={acceptedClaimForOwner} listing={listing} isOwner={true} />
          )}
        </div>

        {/* Right: Metadata, Safe Location & Actions */}
        <div className="space-y-5 lg:col-span-5">
          <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-card dark:border-slate-800 dark:bg-slate-900">
            <div className="flex flex-wrap items-center gap-2">
              <span
                className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-xs font-semibold ${category.bg} ${category.color} ${category.border}`}
              >
                <CategoryIcon category={listing.category} className="h-3.5 w-3.5" />
                {category.label}
              </span>
              <StatusBadge status={listing.status} size="md" />
            </div>

            <h1 className="mt-4 font-display text-2xl font-extrabold leading-snug text-slate-900 dark:text-white">
              {listing.title}
            </h1>

            <div className="mt-4 flex flex-wrap items-center gap-4 text-xs text-slate-500 dark:text-slate-400">
              <span className="inline-flex items-center gap-1.5">
                <Calendar className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                {listing.type === 'lost' ? 'Lost' : 'Found'} {formatShortDate(listing.eventDate)} ({formatRelativeDate(listing.eventDate)})
              </span>
              <span className="inline-flex items-center gap-1">
                <Eye className="h-3.5 w-3.5 text-slate-400" aria-hidden="true" />
                {listing.views} views
              </span>
            </div>

            {/* Visual Status Progress Stepper */}
            {listing.status !== 'Closed' && (
              <div className="mt-5 flex items-center gap-2" aria-label="Listing progress">
                {(['Open', 'Claim Pending', 'Returned'] as const).map((step, i) => {
                  const stageIdx =
                    listing.status === 'Returned' ? 2 : listing.status === 'Claim Pending' ? 1 : 0;
                  const done = i <= stageIdx;
                  return (
                    <div key={step} className="flex flex-1 flex-col gap-1">
                      <div
                        className={`h-1.5 rounded-full transition-colors ${
                          done
                            ? stageIdx === 2
                              ? 'bg-emerald-500'
                              : 'bg-indigo-600 dark:bg-indigo-500'
                            : 'bg-slate-200 dark:bg-slate-800'
                        }`}
                      />
                      <span
                        className={`text-[10px] font-semibold ${
                          done ? 'text-slate-800 dark:text-slate-200' : 'text-slate-400 dark:text-slate-500'
                        }`}
                      >
                        {step === 'Claim Pending' ? 'Verifying' : step}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}

            {/* Approximate Campus Location Card */}
            <div className="mt-5 rounded-2xl border border-slate-200 bg-slate-50/80 p-4 dark:border-slate-800 dark:bg-slate-800/50">
              <div className="flex items-start gap-3">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-indigo-100 text-indigo-700 dark:bg-indigo-900/60 dark:text-indigo-300">
                  <MapPin className="h-4.5 w-4.5" aria-hidden="true" />
                </span>
                <div>
                  <p className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    Approximate Campus Zone
                  </p>
                  <p className="text-sm font-bold text-slate-900 dark:text-white">{zone.label}</p>
                  <p className="text-xs text-slate-600 dark:text-slate-300">
                    {listing.locationHint || zone.area}
                  </p>
                  <p className="mt-2 inline-flex items-center gap-1 text-[11px] font-medium text-emerald-700 dark:text-emerald-400">
                    <ShieldCheck className="h-3.5 w-3.5" aria-hidden="true" />
                    Suggested return desk: {zone.nearestSafeDesk}
                  </p>
                </div>
              </div>
            </div>

            {/* Privacy-Safe Poster Card */}
            <div className="mt-5 flex items-center justify-between rounded-2xl border border-slate-100 bg-slate-50/50 px-4 py-3 shadow-sm dark:border-slate-800 dark:bg-slate-950/60">
              <div className="flex items-center gap-3">
                <div className="flex h-10 w-10 items-center justify-center rounded-full bg-gradient-to-br from-indigo-600 to-blue-600 text-sm font-bold text-white">
                  {listing.ownerDisplayName.charAt(0)}
                </div>
                <div>
                  <p className="flex items-center gap-1.5 text-sm font-bold text-slate-900 dark:text-white">
                    {listing.ownerDisplayName}
                    {listing.ownerVerified && (
                      <span className="inline-flex items-center gap-0.5 rounded-full bg-emerald-50 px-2 py-0.5 text-[10px] font-semibold text-emerald-700 dark:bg-emerald-950/70 dark:text-emerald-300">
                        <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                        Verified
                      </span>
                    )}
                  </p>
                  <p className="text-xs capitalize text-slate-500 dark:text-slate-400">
                    Campus {listing.ownerRole === 'admin' ? 'Staff' : listing.ownerRole} · Contact kept private
                  </p>
                </div>
              </div>
              <Lock className="h-4 w-4 text-slate-300 dark:text-slate-600" aria-label="Personal details hidden" />
            </div>

            {/* Primary Actions */}
            <div className="mt-6 space-y-2.5">
              {isOwner ? (
                <>
                  <button
                    type="button"
                    onClick={() => navigate(`/edit/${listing.id}`)}
                    className="flex w-full items-center justify-center gap-2 rounded-xl bg-indigo-600 px-4 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-indigo-700"
                  >
                    <Edit3 className="h-4 w-4" aria-hidden="true" />
                    Edit Listing
                  </button>
                  <button
                    type="button"
                    onClick={() => navigate('/dashboard?tab=incoming')}
                    className="flex w-full items-center justify-center gap-2 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
                  >
                    Review Claims in Dashboard
                  </button>
                </>
              ) : (
                <>
                  {myClaim && (myClaim.status === 'Pending' || myClaim.status === 'Accepted') ? (
                    <div className="rounded-2xl border border-indigo-200 bg-indigo-50/70 p-3.5 dark:border-indigo-800 dark:bg-indigo-950/40">
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-xs font-bold text-indigo-900 dark:text-indigo-200">
                          Your Private Claim
                        </p>
                        <ClaimStatusBadge status={myClaim.status} />
                      </div>
                      <p className="mt-1 text-xs text-slate-600 dark:text-slate-300">
                        {myClaim.status === 'Accepted'
                          ? `Accepted! 4-digit return code: ${myClaim.returnCode}. Follow the checklist on this page.`
                          : 'Waiting for the owner to review your verification answer.'}
                      </p>
                      <button
                        type="button"
                        onClick={() => navigate('/dashboard?tab=outgoing')}
                        className="mt-2.5 w-full rounded-lg bg-indigo-600 px-3 py-2 text-xs font-semibold text-white hover:bg-indigo-700"
                      >
                        Manage My Claim
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      disabled={!canClaim}
                      onClick={handleOpenClaim}
                      className={`flex w-full items-center justify-center gap-2 rounded-xl px-4 py-3 text-sm font-bold text-white shadow-sm transition ${
                        canClaim
                          ? 'bg-indigo-600 hover:bg-indigo-700'
                          : 'cursor-not-allowed bg-slate-300 dark:bg-slate-700'
                      }`}
                    >
                      <ShieldCheck className="h-4.5 w-4.5" aria-hidden="true" />
                      {listing.status === 'Returned'
                        ? 'Already Returned'
                        : listing.status === 'Closed'
                          ? 'Listing Closed'
                          : listing.type === 'found'
                            ? 'Submit Claim'
                            : 'I Found This Item'}
                    </button>
                  )}
                </>
              )}

              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => toggleBookmark(listing.id)}
                  className={`inline-flex items-center justify-center gap-1.5 rounded-xl border px-3 py-2.5 text-xs font-semibold transition ${
                    saved
                      ? 'border-indigo-300 bg-indigo-50 text-indigo-700 dark:border-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300'
                      : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700'
                  }`}
                >
                  <Bookmark className={`h-4 w-4 ${saved ? 'fill-current' : ''}`} aria-hidden="true" />
                  {saved ? 'Watching' : 'Watch Item'}
                </button>
                <button
                  type="button"
                  onClick={() => setReportOpen(true)}
                  className="inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-xs font-semibold text-slate-600 transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-700 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-rose-950/50 dark:hover:text-rose-300"
                >
                  <Flag className="h-4 w-4" aria-hidden="true" />
                  Report Listing
                </button>
              </div>

              <p className="pt-1 text-center text-[11px] text-slate-500 dark:text-slate-400">
                Email &amp; phone stay hidden · Answer 1 private question · Safe desk pickup
              </p>
            </div>

            {listing.flaggedCount > 0 && (
              <div className="mt-4 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs text-rose-800 dark:border-rose-900 dark:bg-rose-950/40 dark:text-rose-200">
                This listing has been flagged for moderator review. Use extra caution and meet only at staffed campus desks.
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Smart Potential Matches Strip */}
      <div className="mt-12">
        <SmartMatchesStrip listing={listing} />
      </div>

      {/* Lightbox Modal */}
      {activeImage && (
        <Modal
          open={lightboxOpen}
          onClose={() => setLightboxOpen(false)}
          title={listing.title}
          maxWidth="xl"
        >
          <img
            src={activeImage.url}
            alt={activeImage.alt}
            className="w-full rounded-xl object-contain"
          />
        </Modal>
      )}

      <ClaimModal open={claimOpen} onClose={() => setClaimOpen(false)} listing={listing} />
      <ReportModal open={reportOpen} onClose={() => setReportOpen(false)} listing={listing} />
      <QrPosterModal open={qrOpen} onClose={() => setQrOpen(false)} listing={listing} />
    </div>
  );
}
