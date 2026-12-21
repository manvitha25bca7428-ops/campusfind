import React, { useEffect, useMemo, useState } from 'react';
import {
  Bell,
  Bookmark,
  CheckCircle2,
  Edit3,
  Inbox,
  Lock,
  Plus,
  Send,
  Sparkles,
  Trash2,
  XCircle,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { Claim, ListingStatus } from '../types';
import { CAMPUS_ZONE_MAP, LISTING_STATUSES } from '../data/constants';
import { formatRelativeDate } from '../utils/date';
import { ClaimStatusBadge, StatusBadge, TypeBadge } from '../components/ui/StatusBadge';
import { SafeHandoffChecklist } from '../components/listings/SafeHandoffChecklist';
import { ListingCard } from '../components/listings/ListingCard';
import { EmptyState } from '../components/ui/EmptyState';
import { Modal } from '../components/ui/Modal';

type TabId = 'listings' | 'incoming' | 'outgoing' | 'saved' | 'notifications';

export function DashboardPage({ initialTab = 'listings' }: { initialTab?: TabId }) {
  const {
    data,
    publicListings,
    currentUser,
    navigate,
    updateListingStatus,
    deleteListing,
    respondToClaim,
    withdrawClaim,
    myNotifications,
    unreadNotificationsCount,
    markNotificationRead,
    markAllNotificationsRead,
  } = useApp();

  const [tab, setTab] = useState<TabId>(initialTab);
  const [deleteTargetId, setDeleteTargetId] = useState<string | null>(null);
  const [decisionModal, setDecisionModal] = useState<{
    claim: Claim;
    decision: 'Accepted' | 'Declined';
  } | null>(null);
  const [ownerNote, setOwnerNote] = useState('');

  useEffect(() => {
    setTab(initialTab);
  }, [initialTab]);

  const myListings = useMemo(() => {
    if (!currentUser) return [];
    return publicListings
      .filter((l) => l.ownerId === currentUser.id)
      .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime());
  }, [currentUser, publicListings]);

  const myListingMap = useMemo(() => {
    const map = new Map<string, (typeof myListings)[number]>();
    myListings.forEach((l) => map.set(l.id, l));
    return map;
  }, [myListings]);

  const incomingClaims = useMemo(() => {
    if (!currentUser) return [];
    return data.claims
      .filter((c) => myListingMap.has(c.listingId))
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }, [currentUser, data.claims, myListingMap]);

  const outgoingClaims = useMemo(() => {
    if (!currentUser) return [];
    return data.claims
      .filter((c) => c.claimantId === currentUser.id)
      .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  }, [currentUser, data.claims]);

  const savedListings = useMemo(() => {
    if (!currentUser) return [];
    const ids = data.bookmarksByUser[currentUser.id] || [];
    return publicListings.filter((l) => ids.includes(l.id));
  }, [currentUser, data.bookmarksByUser, publicListings]);

  if (!currentUser) {
    return (
      <div className="mx-auto max-w-lg px-4 py-16">
        <EmptyState
          icon={<Lock className="h-7 w-7" />}
          title="Sign in to view your dashboard"
          description="Track your posted listings, review incoming claims privately, and check your notification feed."
          actionLabel="Sign In / Try Demo"
          onAction={() => navigate('/auth?next=/dashboard')}
        />
      </div>
    );
  }

  const pendingIncomingCount = incomingClaims.filter((c) => c.status === 'Pending').length;
  const returnedCount = myListings.filter((l) => l.status === 'Returned').length;

  const confirmDecision = () => {
    if (!decisionModal) return;
    respondToClaim(decisionModal.claim.id, decisionModal.decision, ownerNote);
    setDecisionModal(null);
    setOwnerNote('');
  };

  const tabs: { id: TabId; label: string; count: number; icon: React.ReactNode }[] = [
    { id: 'listings', label: 'My Listings', count: myListings.length, icon: <Edit3 className="h-4 w-4" /> },
    { id: 'incoming', label: 'Incoming Claims', count: pendingIncomingCount, icon: <Inbox className="h-4 w-4" /> },
    { id: 'outgoing', label: 'My Claims', count: outgoingClaims.length, icon: <Send className="h-4 w-4" /> },
    { id: 'saved', label: 'Saved', count: savedListings.length, icon: <Bookmark className="h-4 w-4" /> },
    { id: 'notifications', label: 'Notifications', count: unreadNotificationsCount, icon: <Bell className="h-4 w-4" /> },
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 sm:py-10 lg:px-8">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <span className="inline-flex items-center gap-1.5 rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold capitalize text-indigo-700 dark:bg-indigo-950/70 dark:text-indigo-300">
            {currentUser.role === 'admin' ? 'Campus Moderator' : currentUser.role} · Public name: {currentUser.displayName}
          </span>
          <h1 className="mt-2 font-display text-3xl font-extrabold text-slate-900 dark:text-white">
            Your Dashboard
          </h1>
        </div>
        <button
          type="button"
          onClick={() => navigate('/create?type=lost')}
          className="inline-flex items-center justify-center gap-1.5 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-indigo-700"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
          New Listing
        </button>
      </div>

      {/* Stats */}
      <div className="mt-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        {[
          { label: 'Posted Listings', value: myListings.length, cls: 'text-slate-900 dark:text-white' },
          { label: 'Pending Incoming', value: pendingIncomingCount, cls: 'text-amber-700 dark:text-amber-400' },
          { label: 'Submitted Claims', value: outgoingClaims.length, cls: 'text-indigo-700 dark:text-indigo-400' },
          { label: 'Safely Returned', value: returnedCount, cls: 'text-emerald-700 dark:text-emerald-400' },
        ].map((stat) => (
          <div
            key={stat.label}
            className="rounded-2xl border border-slate-200 bg-white p-4 shadow-soft dark:border-slate-800 dark:bg-slate-900"
          >
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">{stat.label}</p>
            <p className={`mt-1 font-display text-2xl font-extrabold ${stat.cls}`}>{stat.value}</p>
          </div>
        ))}
      </div>

      {/* Tabs */}
      <div
        role="tablist"
        aria-label="Dashboard sections"
        className="mt-8 flex gap-1.5 overflow-x-auto border-b border-slate-200 pb-px dark:border-slate-800"
      >
        {tabs.map((t) => {
          const active = tab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => setTab(t.id)}
              className={`inline-flex shrink-0 items-center gap-2 border-b-2 px-4 py-3 text-sm font-semibold transition ${
                active
                  ? 'border-indigo-600 text-indigo-700 dark:border-indigo-400 dark:text-indigo-300'
                  : 'border-transparent text-slate-600 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
              }`}
            >
              {t.icon}
              {t.label}
              <span
                className={`rounded-full px-2 py-0.5 text-[11px] font-bold ${
                  active
                    ? 'bg-indigo-100 text-indigo-800 dark:bg-indigo-900/70 dark:text-indigo-200'
                    : 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-400'
                }`}
              >
                {t.count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Content */}
      <div className="mt-6">
        {tab === 'listings' && (
          myListings.length === 0 ? (
            <EmptyState
              title="You haven't posted any listings yet"
              description="Report a lost item or share something you found on campus to help reunite it."
              actionLabel="Post Your First Item"
              onAction={() => navigate('/create?type=lost')}
            />
          ) : (
            <div className="space-y-4">
              {myListings.map((listing) => {
                const zone = CAMPUS_ZONE_MAP[listing.locationZone];
                const activeClaimsCount = data.claims.filter(
                  (c) => c.listingId === listing.id && c.status === 'Pending'
                ).length;

                return (
                  <div
                    key={listing.id}
                    className="flex flex-col gap-4 rounded-2xl border border-slate-200 bg-white p-4 shadow-soft sm:flex-row sm:items-center sm:p-5 dark:border-slate-800 dark:bg-slate-900"
                  >
                    <button
                      type="button"
                      onClick={() => navigate(`/listing/${listing.id}`)}
                      className="h-24 w-full shrink-0 overflow-hidden rounded-xl bg-slate-100 sm:h-20 sm:w-32 dark:bg-slate-800"
                    >
                      {listing.images[0] && (
                        <img src={listing.images[0].url} alt={listing.images[0].alt} className="h-full w-full object-cover" />
                      )}
                    </button>

                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <TypeBadge type={listing.type} />
                        <StatusBadge status={listing.status} />
                        {activeClaimsCount > 0 && (
                          <button
                            type="button"
                            onClick={() => setTab('incoming')}
                            className="rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-bold text-amber-800 hover:bg-amber-200 dark:bg-amber-900/60 dark:text-amber-200"
                          >
                            {activeClaimsCount} pending claim{activeClaimsCount > 1 ? 's' : ''}
                          </button>
                        )}
                      </div>
                      <button
                        type="button"
                        onClick={() => navigate(`/listing/${listing.id}`)}
                        className="mt-1.5 block truncate text-left font-display text-base font-bold text-slate-900 hover:text-indigo-700 dark:text-white dark:hover:text-indigo-300"
                      >
                        {listing.title}
                      </button>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        {zone.label} · Posted {formatRelativeDate(listing.createdAt)} · {listing.views} views
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center gap-2 sm:justify-end">
                      <select
                        aria-label={`Change status for ${listing.title}`}
                        value={listing.status}
                        onChange={(e) => updateListingStatus(listing.id, e.target.value as ListingStatus)}
                        className="rounded-lg border border-slate-300 bg-white px-2.5 py-1.5 text-xs font-semibold text-slate-700 focus:border-indigo-500 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                      >
                        {LISTING_STATUSES.map((s) => (
                          <option key={s} value={s}>{s}</option>
                        ))}
                      </select>

                      <button
                        type="button"
                        onClick={() => navigate(`/edit/${listing.id}`)}
                        aria-label={`Edit ${listing.title}`}
                        className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-semibold text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                      >
                        <Edit3 className="h-3.5 w-3.5" />
                        Edit
                      </button>

                      <button
                        type="button"
                        onClick={() => setDeleteTargetId(listing.id)}
                        aria-label={`Delete ${listing.title}`}
                        className="inline-flex items-center gap-1 rounded-lg border border-rose-200 bg-rose-50 px-2.5 py-1.5 text-xs font-semibold text-rose-700 hover:bg-rose-100 dark:border-rose-900 dark:bg-rose-950/50 dark:text-rose-300"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )
        )}

        {tab === 'incoming' && (
          incomingClaims.length === 0 ? (
            <EmptyState
              icon={<Inbox className="h-7 w-7" />}
              title="No incoming claims yet"
              description="When someone submits a private ownership verification for one of your listings, it will appear here."
              actionLabel="View My Listings"
              onAction={() => setTab('listings')}
            />
          ) : (
            <div className="space-y-5">
              {incomingClaims.map((claim) => {
                const listing = myListingMap.get(claim.listingId);
                if (!listing) return null;

                return (
                  <div
                    key={claim.id}
                    className="rounded-2xl border border-slate-200 bg-white p-5 shadow-soft dark:border-slate-800 dark:bg-slate-900"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <ClaimStatusBadge status={claim.status} />
                          <span className="inline-flex items-center gap-1 text-xs text-slate-500 dark:text-slate-400">
                            <Lock className="h-3 w-3" aria-hidden="true" />
                            Private verification
                          </span>
                        </div>
                        <h3 className="mt-2 font-display text-base font-bold text-slate-900 dark:text-white">
                          {claim.claimantDisplayName}{' '}
                          <span className="text-xs font-normal capitalize text-slate-500 dark:text-slate-400">
                            ({claim.claimantRole})
                          </span>{' '}
                          claimed{' '}
                          <button
                            type="button"
                            onClick={() => navigate(`/listing/${listing.id}`)}
                            className="text-indigo-600 hover:underline dark:text-indigo-400"
                          >
                            {listing.title}
                          </button>
                        </h3>
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                          Submitted {formatRelativeDate(claim.createdAt)}
                        </p>
                      </div>

                      {claim.status === 'Pending' && (
                        <div className="flex gap-2">
                          <button
                            type="button"
                            onClick={() => setDecisionModal({ claim, decision: 'Declined' })}
                            className="inline-flex items-center gap-1 rounded-xl border border-rose-200 bg-white px-3.5 py-2 text-xs font-semibold text-rose-700 hover:bg-rose-50 dark:border-rose-900 dark:bg-slate-800 dark:text-rose-300"
                          >
                            <XCircle className="h-4 w-4" aria-hidden="true" />
                            Decline
                          </button>
                          <button
                            type="button"
                            onClick={() => setDecisionModal({ claim, decision: 'Accepted' })}
                            className="inline-flex items-center gap-1 rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-bold text-white shadow-sm hover:bg-emerald-700"
                          >
                            <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                            Accept Claim
                          </button>
                        </div>
                      )}
                    </div>

                    <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2">
                      <div className="rounded-xl bg-slate-50 p-3.5 text-xs dark:bg-slate-800/60">
                        <p className="font-bold text-slate-700 dark:text-slate-300">
                          Claimant&apos;s verification answer:
                        </p>
                        <p className="mt-1 text-slate-900 dark:text-white">{claim.verificationAnswer}</p>
                        {claim.secondaryAnswer && (
                          <p className="mt-2 text-slate-700 dark:text-slate-300">
                            <span className="font-semibold">Follow-up:</span> {claim.secondaryAnswer}
                          </p>
                        )}
                        <p className="mt-2 border-t border-slate-200 pt-2 text-slate-600 dark:border-slate-700 dark:text-slate-400">
                          <span className="font-semibold">Message:</span> {claim.message}
                        </p>
                      </div>

                      <div className="rounded-xl border border-amber-200 bg-amber-50/70 p-3.5 text-xs dark:border-amber-900/70 dark:bg-amber-950/30">
                        <p className="font-bold text-amber-900 dark:text-amber-300">
                          Your private reference notes:
                        </p>
                        <p className="mt-1 text-amber-950 dark:text-amber-100">
                          {listing.privateDetails || 'No private notes recorded.'}
                        </p>
                      </div>
                    </div>

                    {claim.ownerNote && (
                      <p className="mt-3 rounded-lg bg-indigo-50 px-3 py-2 text-xs text-indigo-900 dark:bg-indigo-950/40 dark:text-indigo-200">
                        <strong>Your response note:</strong> {claim.ownerNote}
                      </p>
                    )}

                    {claim.status === 'Accepted' && (
                      <div className="mt-4">
                        <SafeHandoffChecklist claim={claim} listing={listing} isOwner={true} />
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )
        )}

        {tab === 'outgoing' && (
          outgoingClaims.length === 0 ? (
            <EmptyState
              icon={<Send className="h-7 w-7" />}
              title="No outgoing claims yet"
              description="Spotted something you lost? Open the listing and submit a private verification claim."
              actionLabel="Browse Found Items"
              onAction={() => navigate('/browse?type=found')}
            />
          ) : (
            <div className="space-y-5">
              {outgoingClaims.map((claim) => {
                const listing = data.listings.find((l) => l.id === claim.listingId);
                if (!listing) return null;

                return (
                  <div
                    key={claim.id}
                    className="rounded-2xl border border-slate-200 bg-white p-5 shadow-soft dark:border-slate-800 dark:bg-slate-900"
                  >
                    <div className="flex flex-wrap items-start justify-between gap-3">
                      <div>
                        <div className="flex items-center gap-2">
                          <ClaimStatusBadge status={claim.status} />
                          <StatusBadge status={listing.status} />
                        </div>
                        <button
                          type="button"
                          onClick={() => navigate(`/listing/${listing.id}`)}
                          className="mt-2 block text-left font-display text-base font-bold text-slate-900 hover:text-indigo-700 dark:text-white dark:hover:text-indigo-300"
                        >
                          {listing.title}
                        </button>
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                          Posted by {listing.ownerDisplayName} · Claimed {formatRelativeDate(claim.createdAt)}
                        </p>
                      </div>
                      {claim.status === 'Pending' && (
                        <button
                          type="button"
                          onClick={() => withdrawClaim(claim.id)}
                          className="rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
                        >
                          Withdraw Claim
                        </button>
                      )}
                    </div>

                    <div className="mt-3 rounded-xl bg-slate-50 p-3.5 text-xs text-slate-700 dark:bg-slate-800/60 dark:text-slate-300">
                      <p>
                        <strong className="text-slate-900 dark:text-white">Your answer:</strong> {claim.verificationAnswer}
                      </p>
                      <p className="mt-1">
                        <strong className="text-slate-900 dark:text-white">Message:</strong> {claim.message}
                      </p>
                    </div>

                    {claim.ownerNote && (
                      <p className="mt-3 rounded-lg bg-emerald-50 px-3 py-2 text-xs text-emerald-900 dark:bg-emerald-950/40 dark:text-emerald-200">
                        <strong>Owner note:</strong> {claim.ownerNote}
                      </p>
                    )}

                    {claim.status === 'Accepted' && (
                      <div className="mt-4">
                        <SafeHandoffChecklist claim={claim} listing={listing} isOwner={false} />
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )
        )}

        {tab === 'saved' && (
          savedListings.length === 0 ? (
            <EmptyState
              icon={<Bookmark className="h-7 w-7" />}
              title="No watched listings yet"
              description="Tap the bookmark icon on any listing to watch it closely."
              actionLabel="Browse Listings"
              onAction={() => navigate('/browse')}
            />
          ) : (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {savedListings.map((listing) => (
                <ListingCard key={listing.id} listing={listing} />
              ))}
            </div>
          )
        )}

        {tab === 'notifications' && (
          <div className="rounded-3xl border border-slate-200 bg-white shadow-soft dark:border-slate-800 dark:bg-slate-900">
            <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4 dark:border-slate-800">
              <h2 className="font-display text-base font-bold text-slate-900 dark:text-white">
                Activity &amp; Potential Match Feed
              </h2>
              {unreadNotificationsCount > 0 && (
                <button
                  type="button"
                  onClick={markAllNotificationsRead}
                  className="text-xs font-semibold text-indigo-600 hover:underline dark:text-indigo-400"
                >
                  Mark all read
                </button>
              )}
            </div>
            {myNotifications.length === 0 ? (
              <div className="p-10 text-center text-sm text-slate-500 dark:text-slate-400">
                You&apos;re all caught up! New claim updates and smart matches will appear here.
              </div>
            ) : (
              <div className="divide-y divide-slate-100 dark:divide-slate-800">
                {myNotifications.map((n) => (
                  <button
                    key={n.id}
                    type="button"
                    onClick={() => {
                      markNotificationRead(n.id);
                      navigate(n.link);
                    }}
                    className={`flex w-full items-start gap-3.5 px-5 py-4 text-left transition hover:bg-slate-50 dark:hover:bg-slate-800/60 ${
                      !n.read ? 'bg-indigo-50/40 dark:bg-indigo-950/25' : ''
                    }`}
                  >
                    <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-indigo-100 text-indigo-600 dark:bg-indigo-900/60 dark:text-indigo-300">
                      {n.kind === 'potential_match' ? (
                        <Sparkles className="h-4 w-4" />
                      ) : (
                        <Bell className="h-4 w-4" />
                      )}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="flex items-center gap-2">
                        <span className="text-sm font-bold text-slate-900 dark:text-white">
                          {n.title}
                        </span>
                        {!n.read && <span className="h-2 w-2 rounded-full bg-indigo-600" />}
                      </span>
                      <span className="mt-0.5 block text-xs text-slate-600 dark:text-slate-400">
                        {n.body}
                      </span>
                      <span className="mt-1 block text-[11px] text-slate-400">
                        {formatRelativeDate(n.createdAt)}
                      </span>
                    </span>
                  </button>
                ))}
              </div>
            )}
          </div>
        )}
      </div>

      {/* Delete Confirmation Modal */}
      <Modal
        open={Boolean(deleteTargetId)}
        onClose={() => setDeleteTargetId(null)}
        title="Delete this listing?"
        subtitle="This removes the listing and any associated claims from local storage."
        maxWidth="sm"
      >
        <div className="flex justify-end gap-2.5 pt-2">
          <button
            type="button"
            onClick={() => setDeleteTargetId(null)}
            className="rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={() => {
              if (deleteTargetId) deleteListing(deleteTargetId);
              setDeleteTargetId(null);
            }}
            className="rounded-xl bg-rose-600 px-4 py-2 text-sm font-bold text-white hover:bg-rose-700"
          >
            Delete Permanently
          </button>
        </div>
      </Modal>

      {/* Accept / Decline Claim Modal */}
      <Modal
        open={Boolean(decisionModal)}
        onClose={() => {
          setDecisionModal(null);
          setOwnerNote('');
        }}
        title={decisionModal?.decision === 'Accepted' ? 'Accept this claim?' : 'Decline this claim?'}
        subtitle={
          decisionModal?.decision === 'Accepted'
            ? 'Accepting generates a private 4-digit Return Verification Code & Safe Return Checklist.'
            : 'Let the claimant know gently if details did not match.'
        }
        maxWidth="md"
      >
        <div className="space-y-4">
          <div>
            <label htmlFor="owner-decision-note" className="block text-sm font-semibold text-slate-900 dark:text-white">
              Optional note to claimant <span className="text-xs font-normal text-slate-500">(no email or phone)</span>
            </label>
            <textarea
              id="owner-decision-note"
              rows={3}
              value={ownerNote}
              onChange={(e) => setOwnerNote(e.target.value)}
              placeholder={
                decisionModal?.decision === 'Accepted'
                  ? 'e.g., Matches accurately! Happy to meet at Main Library Reception tomorrow afternoon.'
                  : 'e.g., Thanks for checking, but the identifying detail does not match this item.'
              }
              className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-950 dark:text-white"
            />
          </div>
          <div className="flex justify-end gap-2.5">
            <button
              type="button"
              onClick={() => {
                setDecisionModal(null);
                setOwnerNote('');
              }}
              className="rounded-xl border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={confirmDecision}
              className={`rounded-xl px-4 py-2 text-sm font-bold text-white ${
                decisionModal?.decision === 'Accepted'
                  ? 'bg-emerald-600 hover:bg-emerald-700'
                  : 'bg-rose-600 hover:bg-rose-700'
              }`}
            >
              Confirm {decisionModal?.decision === 'Accepted' ? 'Accept' : 'Decline'}
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
