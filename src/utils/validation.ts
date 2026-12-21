export const ALLOWED_IMAGE_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
export const MAX_IMAGE_SIZE_BYTES = 3 * 1024 * 1024; // 3 MB
export const MAX_IMAGES_PER_LISTING = 4;

export function validateImageFile(file: File): string | null {
  if (!ALLOWED_IMAGE_TYPES.includes(file.type)) {
    return `"${file.name}" is not supported. Please upload a PNG, JPG, or WebP image.`;
  }
  if (file.size > MAX_IMAGE_SIZE_BYTES) {
    return `"${file.name}" exceeds the 3 MB size limit. Please choose a smaller image.`;
  }
  return null;
}

export function validateEmail(email: string): string | null {
  const trimmed = email.trim();
  if (!trimmed) return 'Please enter your email address.';
  const pattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!pattern.test(trimmed)) return 'Please enter a valid email address.';
  return null;
}

export function toPrivacySafeDisplayName(fullName: string): string {
  const parts = fullName.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return 'Campus Member';
  if (parts.length === 1) return parts[0];
  return `${parts[0]} ${parts[parts.length - 1][0].toUpperCase()}.`;
}

export interface PrivacyWarning {
  kind: 'email' | 'phone' | 'id' | 'room';
  message: string;
}

/**
 * Lightweight client-side detector that gently warns users if they accidentally
 * include personal contact info, ID digits, or exact room numbers in public text.
 */
export function scanForPrivateInfo(text: string): PrivacyWarning[] {
  const warnings: PrivacyWarning[] = [];
  if (/[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}/.test(text)) {
    warnings.push({
      kind: 'email',
      message: 'Looks like an email address. Remove personal contact info from public fields.',
    });
  }
  if (/(?:\+?\d{1,3}[\s.-]?)?(?:\(\d{3}\)|\d{3})[\s.-]?\d{3}[\s.-]?\d{4}/.test(text)) {
    warnings.push({
      kind: 'phone',
      message: 'Looks like a phone number. Keep contact details private until a claim is accepted.',
    });
  }
  if (/\b(?:room|rm|apt|suite|dorm)\s*#?\s*\d{2,4}[a-z]?\b/i.test(text)) {
    warnings.push({
      kind: 'room',
      message: 'Avoid exact room or dorm numbers in public listings—use the general campus zone instead.',
    });
  }
  if (/\b\d{8,10}\b/.test(text)) {
    warnings.push({
      kind: 'id',
      message: 'Detected a long number sequence. Never post student ID, card, or serial numbers publicly.',
    });
  }
  return warnings;
}

export function generateId(prefix: string): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}_${crypto.randomUUID().slice(0, 8)}`;
  }
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 7)}`;
}
