import React, { useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowLeft,
  Gift,
  ImagePlus,
  Lock,
  ShieldCheck,
  Trash2,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { CAMPUS_ZONES, CATEGORIES, CATEGORY_MAP } from '../data/constants';
import { CampusZoneId, CategoryId, ListingImage, ListingType } from '../types';
import { todayIsoDate } from '../utils/date';
import {
  MAX_IMAGES_PER_LISTING,
  generateId,
  scanForPrivateInfo,
  validateImageFile,
} from '../utils/validation';

interface CreateEditListingPageProps {
  mode: 'create' | 'edit';
  initialType?: ListingType;
  listingId?: string;
}

export function CreateEditListingPage({
  mode,
  initialType = 'lost',
  listingId,
}: CreateEditListingPageProps) {
  const { data, currentUser, navigate, createListing, updateListing, quickDemoSignIn, pushToast } = useApp();

  const existing = useMemo(
    () => (mode === 'edit' && listingId ? data.listings.find((l) => l.id === listingId) : undefined),
    [data.listings, listingId, mode]
  );

  const [type, setType] = useState<ListingType>(existing?.type ?? initialType);
  const [title, setTitle] = useState(existing?.title ?? '');
  const [description, setDescription] = useState(existing?.description ?? '');
  const [category, setCategory] = useState<CategoryId>(existing?.category ?? 'electronics');
  const [locationZone, setLocationZone] = useState<CampusZoneId>(existing?.locationZone ?? 'library');
  const [locationHint, setLocationHint] = useState(existing?.locationHint ?? '');
  const [eventDate, setEventDate] = useState(existing?.eventDate ?? todayIsoDate());
  const [privateDetails, setPrivateDetails] = useState(existing?.privateDetails ?? '');
  const [verificationQuestion, setVerificationQuestion] = useState(
    existing?.verificationQuestion ?? CATEGORY_MAP[existing?.category ?? 'electronics'].sampleQuestion
  );
  const [secondaryQuestion, setSecondaryQuestion] = useState(existing?.secondaryQuestion ?? '');
  const [hasRewardNote, setHasRewardNote] = useState(Boolean(existing?.rewardNote));
  const [rewardNote, setRewardNote] = useState(existing?.rewardNote ?? '');
  const [images, setImages] = useState<ListingImage[]>(existing?.images ?? []);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [dragging, setDragging] = useState(false);

  const privacyWarnings = useMemo(
    () => scanForPrivateInfo(`${title} ${description} ${locationHint} ${rewardNote}`),
    [title, description, locationHint, rewardNote]
  );

  if (!currentUser) {
    const nextUrl = mode === 'edit' && listingId ? `/edit/${listingId}` : `/create?type=${initialType}`;
    return (
      <div className="mx-auto max-w-lg px-4 py-16 text-center">
        <div className="rounded-3xl border border-slate-200 bg-white p-8 shadow-card dark:border-slate-800 dark:bg-slate-900">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-600 dark:bg-indigo-950/60 dark:text-indigo-400">
            <Lock className="h-7 w-7" aria-hidden="true" />
          </div>
          <h1 className="mt-4 font-display text-2xl font-extrabold text-slate-900 dark:text-white">
            Sign in to post an item
          </h1>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
            A quick demo sign-in lets you edit listings, generate QR noticeboard posters, and review private claims.
          </p>
          <div className="mt-6 space-y-2.5">
            <button
              type="button"
              onClick={() => quickDemoSignIn('usr_alex')}
              className="w-full rounded-xl bg-indigo-600 px-5 py-3 text-sm font-bold text-white shadow-sm transition hover:bg-indigo-700"
            >
              Continue as Alex R. (Student Demo)
            </button>
            <button
              type="button"
              onClick={() => navigate(`/auth?next=${encodeURIComponent(nextUrl)}`)}
              className="w-full rounded-xl border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
            >
              Sign In / Create Account
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (mode === 'edit' && (!existing || (existing.ownerId !== currentUser.id && currentUser.role !== 'admin'))) {
    return (
      <div className="mx-auto max-w-lg px-4 py-16 text-center">
        <div className="rounded-3xl border border-slate-200 bg-white p-8 shadow-card dark:border-slate-800 dark:bg-slate-900">
          <h1 className="font-display text-xl font-bold text-slate-900 dark:text-white">
            Cannot edit this listing
          </h1>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
            This listing doesn&apos;t exist or belongs to another campus member.
          </p>
          <button
            type="button"
            onClick={() => navigate('/dashboard')}
            className="mt-5 rounded-xl bg-indigo-600 px-4 py-2.5 text-sm font-semibold text-white"
          >
            Go to Dashboard
          </button>
        </div>
      </div>
    );
  }

  const handleCategoryChange = (next: CategoryId) => {
    setCategory(next);
    if (mode === 'create') {
      const currentIsSample = CATEGORIES.some((c) => c.sampleQuestion === verificationQuestion);
      if (!verificationQuestion.trim() || currentIsSample) {
        setVerificationQuestion(CATEGORY_MAP[next].sampleQuestion);
      }
    }
  };

  const processFiles = (fileList: FileList | null) => {
    if (!fileList) return;
    setUploadError(null);
    const incoming = Array.from(fileList);

    if (images.length + incoming.length > MAX_IMAGES_PER_LISTING) {
      setUploadError(`You can upload up to ${MAX_IMAGES_PER_LISTING} photos per listing.`);
      return;
    }

    for (const file of incoming) {
      const err = validateImageFile(file);
      if (err) {
        setUploadError(err);
        continue;
      }
      const reader = new FileReader();
      reader.onload = () => {
        if (typeof reader.result === 'string') {
          setImages((prev) => [
            ...prev,
            {
              id: generateId('img'),
              url: reader.result as string,
              alt: `${title || 'Uploaded item'} photo`,
            },
          ]);
        }
      };
      reader.onerror = () => {
        setUploadError(`Could not read "${file.name}". Please try another file.`);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const nextErrors: Record<string, string> = {};
    if (title.trim().length < 5) {
      nextErrors.title = 'Enter a clear title (at least 5 characters).';
    }
    if (description.trim().length < 15) {
      nextErrors.description = 'Add a helpful public description (at least 15 characters).';
    }
    if (!eventDate) {
      nextErrors.eventDate = 'Please select the date the item was lost or found.';
    }
    if (verificationQuestion.trim().length < 10) {
      nextErrors.verificationQuestion = 'Add a verification question so you can confirm ownership privately.';
    }

    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) {
      pushToast({ type: 'error', title: 'Please fix the highlighted fields' });
      return;
    }

    const payload = {
      type,
      title: title.trim(),
      description: description.trim(),
      category,
      locationZone,
      locationHint: locationHint.trim(),
      eventDate,
      images,
      privateDetails: privateDetails.trim(),
      verificationQuestion: verificationQuestion.trim(),
      secondaryQuestion: secondaryQuestion.trim() || undefined,
      rewardNote: hasRewardNote && rewardNote.trim() ? rewardNote.trim() : undefined,
    };

    if (mode === 'edit' && existing) {
      const ok = updateListing(existing.id, payload);
      if (ok) navigate(`/listing/${existing.id}`);
    } else {
      const created = createListing(payload);
      if (created) navigate(`/listing/${created.id}`);
    }
  };

  const inputClass =
    'mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 dark:border-slate-700 dark:bg-slate-950 dark:text-white';

  return (
    <div className="mx-auto max-w-3xl px-4 py-8 sm:px-6 sm:py-10">
      <button
        type="button"
        onClick={() => navigate(existing ? `/listing/${existing.id}` : '/browse')}
        className="mb-5 inline-flex items-center gap-1.5 rounded-lg px-2 py-1 text-sm font-medium text-slate-600 transition hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white"
      >
        <ArrowLeft className="h-4 w-4" aria-hidden="true" />
        Back
      </button>

      <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-card sm:p-8 dark:border-slate-800 dark:bg-slate-900">
        <div className="border-b border-slate-100 pb-5 dark:border-slate-800">
          <h1 className="font-display text-2xl font-extrabold text-slate-900 sm:text-3xl dark:text-white">
            {mode === 'edit' ? 'Edit Listing' : 'Post a Lost or Found Item'}
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            After publishing, you can instantly generate a printable QR Code poster for campus noticeboards.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="mt-6 space-y-6" noValidate>
          {/* Lost / Found Segmented Toggle */}
          <div>
            <span className="mb-2 block text-sm font-semibold text-slate-900 dark:text-white">
              Listing Type
            </span>
            <div className="grid grid-cols-2 gap-3" role="group" aria-label="Listing type">
              <button
                type="button"
                onClick={() => setType('lost')}
                aria-pressed={type === 'lost'}
                className={`rounded-2xl border-2 p-4 text-left transition ${
                  type === 'lost'
                    ? 'border-lost-600 bg-lost-50/70 shadow-sm dark:bg-lost-950/30'
                    : 'border-slate-200 bg-white hover:border-slate-300 dark:border-slate-700 dark:bg-slate-800/50'
                }`}
              >
                <span className="block text-sm font-bold text-slate-900 dark:text-white">
                  I Lost an Item
                </span>
                <span className="mt-0.5 block text-xs text-slate-600 dark:text-slate-400">
                  Alert campus so finders can verify safely.
                </span>
              </button>
              <button
                type="button"
                onClick={() => setType('found')}
                aria-pressed={type === 'found'}
                className={`rounded-2xl border-2 p-4 text-left transition ${
                  type === 'found'
                    ? 'border-found-600 bg-found-50/70 shadow-sm dark:bg-found-950/30'
                    : 'border-slate-200 bg-white hover:border-slate-300 dark:border-slate-700 dark:bg-slate-800/50'
                }`}
              >
                <span className="block text-sm font-bold text-slate-900 dark:text-white">
                  I Found an Item
                </span>
                <span className="mt-0.5 block text-xs text-slate-600 dark:text-slate-400">
                  Let the owner prove ownership privately.
                </span>
              </button>
            </div>
          </div>

          {/* Title */}
          <div>
            <label htmlFor="listing-title" className="block text-sm font-semibold text-slate-900 dark:text-white">
              Item Title <span className="text-rose-600">*</span>
            </label>
            <input
              id="listing-title"
              type="text"
              value={title}
              onChange={(e) => {
                setTitle(e.target.value);
                if (errors.title) setErrors((prev) => ({ ...prev, title: '' }));
              }}
              placeholder={
                type === 'lost'
                  ? 'e.g., Blue Hydro Flask with Stickers'
                  : 'e.g., Silver Key Ring with Fob'
              }
              className={`${inputClass} ${errors.title ? 'border-rose-400' : ''}`}
            />
            {errors.title && <p className="mt-1 text-xs font-medium text-rose-600">{errors.title}</p>}
          </div>

          {/* Category + Date */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="listing-category" className="block text-sm font-semibold text-slate-900 dark:text-white">
                Category
              </label>
              <select
                id="listing-category"
                value={category}
                onChange={(e) => handleCategoryChange(e.target.value as CategoryId)}
                className={inputClass}
              >
                {CATEGORIES.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="listing-date" className="block text-sm font-semibold text-slate-900 dark:text-white">
                Date {type === 'lost' ? 'Lost' : 'Found'} <span className="text-rose-600">*</span>
              </label>
              <input
                id="listing-date"
                type="date"
                max={todayIsoDate()}
                value={eventDate}
                onChange={(e) => setEventDate(e.target.value)}
                className={inputClass}
              />
              {errors.eventDate && (
                <p className="mt-1 text-xs font-medium text-rose-600">{errors.eventDate}</p>
              )}
            </div>
          </div>

          {/* Approximate Location */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="listing-zone" className="block text-sm font-semibold text-slate-900 dark:text-white">
                Approximate Campus Zone
              </label>
              <select
                id="listing-zone"
                value={locationZone}
                onChange={(e) => setLocationZone(e.target.value as CampusZoneId)}
                className={inputClass}
              >
                {CAMPUS_ZONES.map((z) => (
                  <option key={z.id} value={z.id}>
                    {z.label}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label htmlFor="listing-hint" className="block text-sm font-semibold text-slate-900 dark:text-white">
                General Area Hint <span className="text-xs font-normal text-slate-500">(optional)</span>
              </label>
              <input
                id="listing-hint"
                type="text"
                value={locationHint}
                onChange={(e) => setLocationHint(e.target.value)}
                placeholder="e.g., Near south benches or bike racks"
                className={inputClass}
              />
            </div>
          </div>

          {/* Public Description */}
          <div>
            <label htmlFor="listing-description" className="block text-sm font-semibold text-slate-900 dark:text-white">
              Public Description <span className="text-rose-600">*</span>
            </label>
            <textarea
              id="listing-description"
              rows={4}
              value={description}
              onChange={(e) => {
                setDescription(e.target.value);
                if (errors.description) setErrors((prev) => ({ ...prev, description: '' }));
              }}
              placeholder="Describe general appearance without revealing every unique mark (save secrets for the private section below)..."
              className={`${inputClass} ${errors.description ? 'border-rose-400' : ''}`}
            />
            {errors.description && (
              <p className="mt-1 text-xs font-medium text-rose-600">{errors.description}</p>
            )}

            {privacyWarnings.length > 0 && (
              <div
                role="alert"
                className="mt-2.5 space-y-1 rounded-xl border border-amber-300 bg-amber-50 p-3 text-xs text-amber-900 dark:border-amber-800 dark:bg-amber-950/50 dark:text-amber-200"
              >
                {privacyWarnings.map((w, idx) => (
                  <p key={idx} className="flex items-start gap-2">
                    <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-600 dark:text-amber-400" />
                    <span>{w.message}</span>
                  </p>
                ))}
              </div>
            )}
          </div>

          {/* Image Upload */}
          <div>
            <span className="block text-sm font-semibold text-slate-900 dark:text-white">
              Photos{' '}
              <span className="text-xs font-normal text-slate-500">
                (optional · PNG, JPG, WebP · max 3 MB each · up to {MAX_IMAGES_PER_LISTING})
              </span>
            </span>

            <label
              onDragOver={(e) => {
                e.preventDefault();
                setDragging(true);
              }}
              onDragLeave={() => setDragging(false)}
              onDrop={(e) => {
                e.preventDefault();
                setDragging(false);
                processFiles(e.dataTransfer.files);
              }}
              className={`mt-2 flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed px-6 py-7 text-center transition ${
                dragging
                  ? 'border-indigo-500 bg-indigo-50/70 dark:bg-indigo-950/40'
                  : 'border-slate-300 bg-slate-50/60 hover:border-indigo-400 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800/30 dark:hover:border-indigo-600'
              }`}
            >
              <ImagePlus className="h-7 w-7 text-slate-400" aria-hidden="true" />
              <span className="mt-2 text-sm font-semibold text-slate-800 dark:text-slate-200">
                Drop photos here or click to browse
              </span>
              <span className="mt-0.5 text-xs text-slate-500 dark:text-slate-400">
                Tip: Blur or cover names, ID numbers, or barcodes before uploading.
              </span>
              <input
                type="file"
                accept="image/png,image/jpeg,image/webp"
                multiple
                className="sr-only"
                onChange={(e) => processFiles(e.target.files)}
              />
            </label>

            {uploadError && (
              <p className="mt-2 text-xs font-medium text-rose-600" role="alert">
                {uploadError}
              </p>
            )}

            {images.length > 0 && (
              <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
                {images.map((img, idx) => (
                  <div
                    key={img.id}
                    className="group relative overflow-hidden rounded-xl border border-slate-200 bg-slate-100 dark:border-slate-700 dark:bg-slate-800"
                  >
                    <img src={img.url} alt={img.alt} className="aspect-[4/3] w-full object-cover" />
                    {idx === 0 && (
                      <span className="absolute left-1.5 top-1.5 rounded bg-slate-950/80 px-1.5 py-0.5 text-[10px] font-bold text-white">
                        Cover
                      </span>
                    )}
                    <button
                      type="button"
                      onClick={() => setImages((prev) => prev.filter((item) => item.id !== img.id))}
                      aria-label="Remove photo"
                      className="absolute right-1.5 top-1.5 rounded-lg bg-white/90 p-1 text-rose-600 shadow-sm transition hover:bg-rose-600 hover:text-white"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Optional Reward / Appreciation Note Toggle */}
          <div className="rounded-2xl border border-amber-200/80 bg-amber-50/50 p-4 dark:border-amber-900/60 dark:bg-amber-950/20">
            <label className="flex cursor-pointer items-center justify-between gap-3">
              <span className="flex items-center gap-2.5">
                <span className="flex h-8 w-8 items-center justify-center rounded-lg bg-amber-100 text-amber-700 dark:bg-amber-900/60 dark:text-amber-300">
                  <Gift className="h-4 w-4" aria-hidden="true" />
                </span>
                <span>
                  <span className="block text-sm font-bold text-slate-900 dark:text-white">
                    Add an optional appreciation note
                  </span>
                  <span className="block text-xs text-slate-500 dark:text-slate-400">
                    Totally optional (e.g., coffee voucher). Never offer upfront cash transfers.
                  </span>
                </span>
              </span>
              <input
                type="checkbox"
                checked={hasRewardNote}
                onChange={(e) => setHasRewardNote(e.target.checked)}
                className="h-4.5 w-4.5 rounded border-slate-300 text-amber-600 focus:ring-amber-500"
              />
            </label>

            {hasRewardNote && (
              <input
                type="text"
                value={rewardNote}
                onChange={(e) => setRewardNote(e.target.value)}
                placeholder="e.g., Coffee voucher from Student Union café as a thank-you!"
                aria-label="Appreciation note"
                className="mt-3 w-full rounded-xl border border-amber-200 bg-white px-3.5 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-amber-500 focus:outline-none focus:ring-2 focus:ring-amber-500/20 dark:border-amber-800/80 dark:bg-slate-950 dark:text-white"
              />
            )}
          </div>

          {/* Private Identifying Details + Verification */}
          <div className="space-y-4 rounded-2xl border border-indigo-200 bg-indigo-50/50 p-5 dark:border-indigo-900/70 dark:bg-indigo-950/30">
            <div className="flex items-start gap-2.5">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-indigo-600 text-white">
                <Lock className="h-4 w-4" aria-hidden="true" />
              </div>
              <div>
                <h2 className="text-sm font-bold text-slate-900 dark:text-white">
                  Private Verification Details
                </h2>
                <p className="text-xs text-slate-600 dark:text-slate-400">
                  Your private note is NEVER shown publicly.
                </p>
              </div>
            </div>

            <div>
              <label htmlFor="private-details" className="block text-xs font-semibold text-slate-800 dark:text-slate-200">
                Private Identifying Notes <span className="font-normal text-slate-500">(only visible to you)</span>
              </label>
              <textarea
                id="private-details"
                rows={2}
                value={privateDetails}
                onChange={(e) => setPrivateDetails(e.target.value)}
                placeholder="e.g., Tiny blue sticker inside lid, initials scratched near bottom hinge..."
                className={inputClass}
              />
            </div>

            <div>
              <label htmlFor="verification-q" className="block text-xs font-semibold text-slate-800 dark:text-slate-200">
                Verification Question for Claimants <span className="text-rose-600">*</span>
              </label>
              <input
                id="verification-q"
                type="text"
                value={verificationQuestion}
                onChange={(e) => {
                  setVerificationQuestion(e.target.value);
                  if (errors.verificationQuestion) {
                    setErrors((prev) => ({ ...prev, verificationQuestion: '' }));
                  }
                }}
                placeholder="Ask a question only the real owner can answer..."
                className={inputClass}
              />
              {errors.verificationQuestion && (
                <p className="mt-1 text-xs font-medium text-rose-600">
                  {errors.verificationQuestion}
                </p>
              )}
            </div>

            <div>
              <label htmlFor="secondary-q" className="block text-xs font-semibold text-slate-800 dark:text-slate-200">
                Optional Second Question
              </label>
              <input
                id="secondary-q"
                type="text"
                value={secondaryQuestion}
                onChange={(e) => setSecondaryQuestion(e.target.value)}
                placeholder="e.g., What color case or pocket item was included?"
                className={inputClass}
              />
            </div>
          </div>

          {/* Submit */}
          <div className="flex flex-col-reverse items-stretch justify-between gap-3 border-t border-slate-100 pt-5 sm:flex-row sm:items-center dark:border-slate-800">
            <p className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
              <ShieldCheck className="h-4 w-4 text-emerald-600 dark:text-emerald-400" aria-hidden="true" />
              Posted publicly as <strong className="text-slate-800 dark:text-white">{currentUser.displayName}</strong>
            </p>
            <div className="flex gap-2.5">
              <button
                type="button"
                onClick={() => navigate(existing ? `/listing/${existing.id}` : '/browse')}
                className="rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-xl bg-indigo-600 px-6 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-indigo-700"
              >
                {mode === 'edit' ? 'Save Changes' : 'Publish Listing'}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
