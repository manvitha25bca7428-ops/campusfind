import { useEffect, useState } from 'react';
import QRCode from 'qrcode';
import { Download, Printer, ShieldCheck } from 'lucide-react';
import { Listing } from '../../types';
import { CAMPUS_ZONE_MAP } from '../../data/constants';
import { formatShortDate } from '../../utils/date';
import { Modal } from '../ui/Modal';

interface QrPosterModalProps {
  open: boolean;
  onClose: () => void;
  listing: Listing;
}

export function QrPosterModal({ open, onClose, listing }: QrPosterModalProps) {
  const [qrUrl, setQrUrl] = useState<string>('');
  const zone = CAMPUS_ZONE_MAP[listing.locationZone];
  const shareUrl = `${window.location.origin}${window.location.pathname}#/listing/${listing.id}`;

  useEffect(() => {
    if (!open) return;
    let active = true;
    QRCode.toDataURL(shareUrl, {
      width: 280,
      margin: 2,
      color: {
        dark: '#0f172a',
        light: '#ffffff',
      },
    })
      .then((url) => {
        if (active) setQrUrl(url);
      })
      .catch(() => {
        if (active) setQrUrl('');
      });
    return () => {
      active = false;
    };
  }, [open, shareUrl]);

  const handlePrint = () => {
    window.print();
  };

  const handleDownloadQr = () => {
    if (!qrUrl) return;
    const link = document.createElement('a');
    link.href = qrUrl;
    link.download = `campusfind-qr-${listing.id}.png`;
    link.click();
  };

  const isLost = listing.type === 'lost';

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Printable Noticeboard QR Poster"
      subtitle="Share on campus bulletin boards without exposing your personal contact details."
      maxWidth="lg"
    >
      {/* Printable Flyer Area */}
      <div
        id="qr-poster-print-area"
        className="overflow-hidden rounded-2xl border-2 border-slate-900 bg-white text-slate-900 shadow-lg"
      >
        <div
          className={`px-5 py-3 text-center text-white ${
            isLost ? 'bg-lost-600' : 'bg-found-600'
          }`}
        >
          <p className="text-[10px] font-bold uppercase tracking-[0.22em] opacity-90">
            CampusFind · Noticeboard Flyer
          </p>
          <h3 className="mt-0.5 font-display text-2xl font-extrabold tracking-tight">
            {isLost ? 'LOST ITEM' : 'FOUND ITEM'}
          </h3>
        </div>

        <div className="p-4 text-center sm:p-5">
          <h4 className="font-display text-lg font-extrabold text-slate-900">
            {listing.title}
          </h4>
          <p className="mt-1 text-xs text-slate-600">
            {zone.label} · {isLost ? 'Lost' : 'Found'} on {formatShortDate(listing.eventDate)}
          </p>

          {listing.rewardNote && (
            <p className="mx-auto mt-2.5 inline-block rounded-full border border-amber-300 bg-amber-50 px-3 py-0.5 text-[11px] font-semibold text-amber-900">
              Appreciation note: {listing.rewardNote}
            </p>
          )}

          <div className="mt-4 flex flex-col items-center justify-center gap-4 sm:flex-row sm:gap-6">
            {listing.images[0] && (
              <img
                src={listing.images[0].url}
                alt={listing.images[0].alt}
                className="h-28 w-40 rounded-xl border border-slate-200 object-cover"
              />
            )}

            <div className="flex flex-col items-center">
              {qrUrl ? (
                <img
                  src={qrUrl}
                  alt={`QR code for ${listing.title}`}
                  className="h-28 w-28 rounded-xl border border-slate-200 p-1"
                />
              ) : (
                <div className="flex h-28 w-28 items-center justify-center rounded-xl border border-dashed border-slate-300 text-xs text-slate-400">
                  Generating QR...
                </div>
              )}
              <span className="mt-1 text-[10px] font-bold uppercase tracking-wider text-slate-700">
                Scan to Verify &amp; Claim
              </span>
            </div>
          </div>

          <p className="mx-auto mt-3 max-w-md text-[11px] leading-relaxed text-slate-600">
            {listing.description.slice(0, 150)}
            {listing.description.length > 150 ? '…' : ''}
          </p>

          <div className="mt-3.5 flex items-center justify-center gap-1.5 rounded-xl bg-slate-100 px-3.5 py-2 text-[11px] font-semibold text-slate-700">
            <ShieldCheck className="h-4 w-4 text-emerald-600" aria-hidden="true" />
            Safe desk pickup only: {zone.nearestSafeDesk}
          </div>
          <p className="mt-1.5 text-[10px] text-slate-400">
            No personal phone/email printed · Private ownership verification happens on CampusFind
          </p>
        </div>
      </div>

      {/* Actions */}
      <div className="no-print mt-4 flex flex-wrap justify-end gap-2.5">
        <button
          type="button"
          onClick={handleDownloadQr}
          disabled={!qrUrl}
          className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
        >
          <Download className="h-4 w-4" aria-hidden="true" />
          Download QR PNG
        </button>
        <button
          type="button"
          onClick={handlePrint}
          className="inline-flex items-center gap-1.5 rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-bold text-white shadow-sm transition hover:bg-indigo-700"
        >
          <Printer className="h-4 w-4" aria-hidden="true" />
          Print Poster
        </button>
      </div>
    </Modal>
  );
}
