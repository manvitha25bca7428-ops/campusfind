/**
 * Generates crisp, offline-safe SVG artwork data URLs so demo listings render
 * rich editorial visuals immediately with zero broken external image links.
 */

function toDataUrl(svg: string): string {
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

export function createItemArtwork(
  variant:
    | 'earbuds'
    | 'keys'
    | 'bottle'
    | 'backpack'
    | 'idcard'
    | 'glasses'
    | 'hoodie'
    | 'notebook'
    | 'laptop-charger'
    | 'calculator'
    | 'earbuds-case-angle'
    | 'backpack-detail'
): string {
  const styles: Record<string, string> = {
    earbuds: `
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 440">
        <defs>
          <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#EFF6FF"/>
            <stop offset="55%" stop-color="#DBEAFE"/>
            <stop offset="100%" stop-color="#E0E7FF"/>
          </linearGradient>
          <linearGradient id="case" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#FFFFFF"/>
            <stop offset="100%" stop-color="#E2E8F0"/>
          </linearGradient>
          <filter id="sh" x="-20%" y="-20%" width="140%" height="140%">
            <feDropShadow dx="0" dy="18" stdDeviation="16" flood-color="#1E3A8A" flood-opacity="0.18"/>
          </filter>
        </defs>
        <rect width="640" height="440" fill="url(#bg)"/>
        <circle cx="515" cy="95" r="110" fill="#93C5FD" opacity="0.22"/>
        <circle cx="110" cy="370" r="130" fill="#C7D2FE" opacity="0.35"/>
        <rect x="70" y="340" width="500" height="36" rx="18" fill="#1E3A8A" opacity="0.06"/>
        <g filter="url(#sh)" transform="translate(215 112)">
          <rect x="0" y="18" width="210" height="196" rx="64" fill="url(#case)" stroke="#CBD5E1" stroke-width="2"/>
          <path d="M4 90 Q105 104 206 90" fill="none" stroke="#CBD5E1" stroke-width="3"/>
          <rect x="74" y="84" width="62" height="10" rx="5" fill="#94A3B8" opacity="0.5"/>
          <circle cx="105" cy="140" r="6" fill="#10B981"/>
          <ellipse cx="105" cy="40" rx="70" ry="12" fill="#FFFFFF" opacity="0.8"/>
          <rect x="44" y="-8" width="122" height="40" rx="20" fill="#2563EB" opacity="0.12"/>
        </g>
        <g transform="translate(150 220) rotate(-18)" filter="url(#sh)">
          <rect x="16" y="18" width="18" height="62" rx="9" fill="#FFFFFF" stroke="#CBD5E1" stroke-width="1.5"/>
          <circle cx="25" cy="18" r="22" fill="#FFFFFF" stroke="#CBD5E1" stroke-width="1.5"/>
          <ellipse cx="32" cy="18" rx="9" ry="12" fill="#334155"/>
        </g>
        <g transform="translate(450 205) rotate(16)" filter="url(#sh)">
          <rect x="12" y="18" width="18" height="62" rx="9" fill="#FFFFFF" stroke="#CBD5E1" stroke-width="1.5"/>
          <circle cx="21" cy="18" r="22" fill="#FFFFFF" stroke="#CBD5E1" stroke-width="1.5"/>
          <ellipse cx="14" cy="18" rx="9" ry="12" fill="#334155"/>
        </g>
      </svg>
    `,
    'earbuds-case-angle': `
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 440">
        <defs>
          <linearGradient id="bg2" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#E0F2FE"/>
            <stop offset="100%" stop-color="#EEF2FF"/>
          </linearGradient>
          <filter id="sh2" x="-20%" y="-20%" width="140%" height="140%">
            <feDropShadow dx="0" dy="16" stdDeviation="14" flood-color="#0F172A" flood-opacity="0.16"/>
          </filter>
        </defs>
        <rect width="640" height="440" fill="url(#bg2)"/>
        <ellipse cx="320" cy="340" rx="160" ry="26" fill="#0F172A" opacity="0.08"/>
        <g filter="url(#sh2)" transform="translate(200 105) rotate(-8 120 110)">
          <rect x="24" y="54" width="192" height="170" rx="54" fill="#1E293B"/>
          <rect x="34" y="64" width="172" height="150" rx="46" fill="#334155"/>
          <rect x="34" y="64" width="172" height="58" rx="28" fill="#475569"/>
          <circle cx="120" cy="148" r="14" fill="#F8FAFC" opacity="0.14"/>
          <path d="M56 38 C56 12, 184 12, 184 38" fill="none" stroke="#94A3B8" stroke-width="8" stroke-linecap="round"/>
          <rect x="82" y="198" width="76" height="10" rx="5" fill="#38BDF8" opacity="0.5"/>
        </g>
      </svg>
    `,
    keys: `
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 440">
        <defs>
          <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#FFFBEB"/>
            <stop offset="55%" stop-color="#FEF3C7"/>
            <stop offset="100%" stop-color="#FFEDD5"/>
          </linearGradient>
          <linearGradient id="brass" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#FCD34D"/>
            <stop offset="50%" stop-color="#D97706"/>
            <stop offset="100%" stop-color="#B45309"/>
          </linearGradient>
          <linearGradient id="silver" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#F8FAFC"/>
            <stop offset="100%" stop-color="#94A3B8"/>
          </linearGradient>
          <filter id="sh" x="-20%" y="-20%" width="140%" height="140%">
            <feDropShadow dx="0" dy="16" stdDeviation="14" flood-color="#78350F" flood-opacity="0.22"/>
          </filter>
        </defs>
        <rect width="640" height="440" fill="url(#bg)"/>
        <circle cx="520" cy="340" r="140" fill="#FDE68A" opacity="0.35"/>
        <circle cx="130" cy="80" r="110" fill="#FED7AA" opacity="0.45"/>
        <g filter="url(#sh)" transform="translate(20 0)">
          <circle cx="290" cy="145" r="56" fill="none" stroke="url(#silver)" stroke-width="14"/>
          <g transform="translate(290 198) rotate(22)">
            <rect x="-14" y="0" width="28" height="142" rx="8" fill="url(#brass)"/>
            <circle cx="0" cy="-6" r="34" fill="url(#brass)"/>
            <circle cx="0" cy="-6" r="11" fill="#FEF3C7"/>
            <rect x="12" y="88" width="16" height="14" rx="3" fill="url(#brass)"/>
            <rect x="12" y="114" width="22" height="14" rx="3" fill="url(#brass)"/>
          </g>
          <g transform="translate(290 198) rotate(-26)">
            <rect x="-11" y="0" width="22" height="128" rx="6" fill="url(#silver)"/>
            <rect x="-26" y="-26" width="52" height="44" rx="14" fill="url(#silver)"/>
            <circle cx="0" cy="-6" r="8" fill="#FEF3C7"/>
            <rect x="-22" y="82" width="14" height="12" rx="2" fill="url(#silver)"/>
            <rect x="-26" y="102" width="18" height="12" rx="2" fill="url(#silver)"/>
          </g>
          <g transform="translate(328 168) rotate(-8)">
            <rect x="0" y="0" width="96" height="132" rx="26" fill="#0F172A"/>
            <circle cx="48" cy="24" r="7" fill="#FEF3C7"/>
            <rect x="20" y="48" width="56" height="56" rx="16" fill="#2563EB" opacity="0.88"/>
            <circle cx="48" cy="76" r="14" fill="#FFFFFF" opacity="0.28"/>
          </g>
        </g>
      </svg>
    `,
    bottle: `
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 440">
        <defs>
          <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#ECFEFF"/>
            <stop offset="55%" stop-color="#CFFAFE"/>
            <stop offset="100%" stop-color="#E0F2FE"/>
          </linearGradient>
          <linearGradient id="body" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stop-color="#0D9488"/>
            <stop offset="35%" stop-color="#2DD4BF"/>
            <stop offset="72%" stop-color="#0F766E"/>
            <stop offset="100%" stop-color="#115E59"/>
          </linearGradient>
          <filter id="sh" x="-20%" y="-20%" width="140%" height="140%">
            <feDropShadow dx="0" dy="18" stdDeviation="16" flood-color="#134E4A" flood-opacity="0.24"/>
          </filter>
        </defs>
        <rect width="640" height="440" fill="url(#bg)"/>
        <circle cx="130" cy="360" r="140" fill="#99F6E4" opacity="0.35"/>
        <circle cx="520" cy="120" r="120" fill="#BAE6FD" opacity="0.4"/>
        <ellipse cx="320" cy="368" rx="92" ry="18" fill="#134E4A" opacity="0.12"/>
        <g filter="url(#sh)" transform="translate(248 64)">
          <path d="M40 24 C40 -2, 104 -2, 104 24" fill="none" stroke="#0F172A" stroke-width="14" stroke-linecap="round"/>
          <rect x="36" y="22" width="72" height="36" rx="10" fill="#1E293B"/>
          <rect x="26" y="54" width="92" height="22" rx="8" fill="#CBD5E1"/>
          <rect x="4" y="72" width="136" height="226" rx="34" fill="url(#body)"/>
          <rect x="24" y="88" width="16" height="190" rx="8" fill="#FFFFFF" opacity="0.22"/>
          <circle cx="84" cy="196" r="24" fill="#FEF3C7" opacity="0.92"/>
          <path d="M72 204 L84 182 L96 204 Z" fill="#0F766E"/>
          <rect x="52" y="138" width="44" height="20" rx="6" fill="#FFFFFF" opacity="0.22"/>
        </g>
      </svg>
    `,
    backpack: `
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 440">
        <defs>
          <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#ECFDF5"/>
            <stop offset="55%" stop-color="#D1FAE5"/>
            <stop offset="100%" stop-color="#E2E8F0"/>
          </linearGradient>
          <linearGradient id="pack" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#334155"/>
            <stop offset="100%" stop-color="#0F172A"/>
          </linearGradient>
          <filter id="sh" x="-20%" y="-20%" width="140%" height="140%">
            <feDropShadow dx="0" dy="20" stdDeviation="16" flood-color="#0F172A" flood-opacity="0.24"/>
          </filter>
        </defs>
        <rect width="640" height="440" fill="url(#bg)"/>
        <circle cx="520" cy="95" r="120" fill="#6EE7B7" opacity="0.25"/>
        <ellipse cx="320" cy="368" rx="140" ry="20" fill="#0F172A" opacity="0.1"/>
        <g filter="url(#sh)" transform="translate(200 66)">
          <path d="M84 36 C84 0, 156 0, 156 36" fill="none" stroke="#1E293B" stroke-width="18" stroke-linecap="round"/>
          <rect x="18" y="34" width="204" height="258" rx="64" fill="url(#pack)"/>
          <path d="M36 122 C36 68, 204 68, 204 122" fill="#475569" opacity="0.45"/>
          <rect x="46" y="168" width="148" height="104" rx="28" fill="#1E293B" stroke="#475569" stroke-width="3"/>
          <rect x="64" y="192" width="112" height="8" rx="4" fill="#94A3B8"/>
          <rect x="92" y="102" width="56" height="34" rx="8" fill="#D97706"/>
          <rect x="98" y="108" width="44" height="22" rx="4" fill="#B45309"/>
          <circle cx="176" cy="232" r="11" fill="#F59E0B" opacity="0.9"/>
        </g>
      </svg>
    `,
    'backpack-detail': `
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 440">
        <defs>
          <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#F1F5F9"/>
            <stop offset="100%" stop-color="#DCFCE7"/>
          </linearGradient>
        </defs>
        <rect width="640" height="440" fill="url(#bg)"/>
        <rect x="130" y="90" width="380" height="260" rx="34" fill="#1E293B"/>
        <rect x="150" y="110" width="340" height="220" rx="24" fill="#334155"/>
        <rect x="240" y="150" width="160" height="90" rx="14" fill="#D97706"/>
        <line x1="258" y1="195" x2="382" y2="195" stroke="#FEF3C7" stroke-width="5" stroke-dasharray="12 10"/>
        <text x="320" y="294" text-anchor="middle" font-family="Inter, sans-serif" font-size="16" font-weight="600" fill="#E2E8F0">Close-up Zipper &amp; Patch View</text>
      </svg>
    `,
    idcard: `
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 440">
        <defs>
          <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#EEF2FF"/>
            <stop offset="55%" stop-color="#E0E7FF"/>
            <stop offset="100%" stop-color="#DBEAFE"/>
          </linearGradient>
          <linearGradient id="card" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#FFFFFF"/>
            <stop offset="65%" stop-color="#EFF6FF"/>
            <stop offset="100%" stop-color="#DBEAFE"/>
          </linearGradient>
          <filter id="sh" x="-20%" y="-20%" width="140%" height="140%">
            <feDropShadow dx="0" dy="20" stdDeviation="16" flood-color="#312E81" flood-opacity="0.22"/>
          </filter>
        </defs>
        <rect width="640" height="440" fill="url(#bg)"/>
        <circle cx="520" cy="340" r="150" fill="#C7D2FE" opacity="0.4"/>
        <g filter="url(#sh)" transform="translate(132 108) rotate(-5 188 112)">
          <rect x="0" y="0" width="376" height="228" rx="26" fill="url(#card)" stroke="#93C5FD" stroke-width="2"/>
          <rect x="0" y="0" width="376" height="58" rx="26" fill="#1E3A8A"/>
          <rect x="0" y="34" width="376" height="24" fill="#1E3A8A"/>
          <text x="26" y="38" font-family="Plus Jakarta Sans, sans-serif" font-size="18" font-weight="800" fill="#FFFFFF">CAMPUS CARD</text>
          <rect x="294" y="18" width="56" height="24" rx="12" fill="#3B82F6"/>
          <text x="322" y="34" text-anchor="middle" font-family="Inter, sans-serif" font-size="10" font-weight="700" fill="#FFFFFF">REDACTED</text>
          <rect x="26" y="80" width="84" height="104" rx="14" fill="#CBD5E1"/>
          <circle cx="68" cy="116" r="20" fill="#94A3B8"/>
          <path d="M40 168 C40 144, 96 144, 96 168" fill="#94A3B8"/>
          <rect x="130" y="88" width="160" height="16" rx="8" fill="#334155" opacity="0.35"/>
          <rect x="130" y="118" width="118" height="12" rx="6" fill="#64748B" opacity="0.28"/>
          <rect x="130" y="148" width="184" height="26" rx="8" fill="#0F172A" opacity="0.1"/>
          <text x="222" y="165" text-anchor="middle" font-family="Inter, sans-serif" font-size="11" font-weight="700" fill="#1E3A8A">ID DETAILS HIDDEN FOR PRIVACY</text>
          <rect x="130" y="190" width="90" height="12" rx="6" fill="#2563EB" opacity="0.25"/>
        </g>
      </svg>
    `,
    glasses: `
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 440">
        <defs>
          <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#F8FAFC"/>
            <stop offset="100%" stop-color="#E2E8F0"/>
          </linearGradient>
          <filter id="sh" x="-20%" y="-20%" width="140%" height="140%">
            <feDropShadow dx="0" dy="14" stdDeviation="12" flood-color="#0F172A" flood-opacity="0.18"/>
          </filter>
        </defs>
        <rect width="640" height="440" fill="url(#bg)"/>
        <circle cx="320" cy="220" r="165" fill="#FFFFFF" opacity="0.7"/>
        <g filter="url(#sh)" transform="translate(115 162)">
          <path d="M18 46 L72 6" stroke="#1E293B" stroke-width="10" stroke-linecap="round"/>
          <path d="M392 46 L338 6" stroke="#1E293B" stroke-width="10" stroke-linecap="round"/>
          <rect x="18" y="34" width="158" height="106" rx="46" fill="#DBEAFE" fill-opacity="0.45" stroke="#1E293B" stroke-width="14"/>
          <rect x="234" y="34" width="158" height="106" rx="46" fill="#DBEAFE" fill-opacity="0.45" stroke="#1E293B" stroke-width="14"/>
          <path d="M176 72 C192 52, 218 52, 234 72" fill="none" stroke="#1E293B" stroke-width="14" stroke-linecap="round"/>
          <line x1="48" y1="54" x2="88" y2="112" stroke="#FFFFFF" stroke-width="10" stroke-linecap="round" opacity="0.65"/>
          <line x1="264" y1="54" x2="304" y2="112" stroke="#FFFFFF" stroke-width="10" stroke-linecap="round" opacity="0.65"/>
        </g>
      </svg>
    `,
    hoodie: `
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 440">
        <defs>
          <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#FFF1F2"/>
            <stop offset="55%" stop-color="#FFE4E6"/>
            <stop offset="100%" stop-color="#FEE2E2"/>
          </linearGradient>
          <filter id="sh" x="-20%" y="-20%" width="140%" height="140%">
            <feDropShadow dx="0" dy="18" stdDeviation="14" flood-color="#881337" flood-opacity="0.18"/>
          </filter>
        </defs>
        <rect width="640" height="440" fill="url(#bg)"/>
        <g filter="url(#sh)" transform="translate(152 68)">
          <path d="M98 44 Q168 -10 238 44 L318 112 L274 166 L248 142 L248 294 L88 294 L88 142 L62 166 L18 112 Z" fill="#1E3A5F" stroke="#0F172A" stroke-width="3" stroke-linejoin="round"/>
          <path d="M126 42 Q168 92 210 42" fill="none" stroke="#93C5FD" stroke-width="6" stroke-linecap="round"/>
          <line x1="152" y1="68" x2="148" y2="128" stroke="#E2E8F0" stroke-width="5" stroke-linecap="round"/>
          <line x1="184" y1="68" x2="188" y2="128" stroke="#E2E8F0" stroke-width="5" stroke-linecap="round"/>
          <rect x="116" y="198" width="104" height="62" rx="18" fill="#172554"/>
          <rect x="128" y="138" width="80" height="16" rx="8" fill="#FDE68A" opacity="0.85"/>
        </g>
      </svg>
    `,
    notebook: `
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 440">
        <defs>
          <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#F5F3FF"/>
            <stop offset="55%" stop-color="#EDE9FE"/>
            <stop offset="100%" stop-color="#E0E7FF"/>
          </linearGradient>
          <filter id="sh" x="-20%" y="-20%" width="140%" height="140%">
            <feDropShadow dx="0" dy="18" stdDeviation="16" flood-color="#4C1D95" flood-opacity="0.22"/>
          </filter>
        </defs>
        <rect width="640" height="440" fill="url(#bg)"/>
        <g filter="url(#sh)" transform="translate(200 66) rotate(-4 120 154)">
          <rect x="10" y="0" width="224" height="304" rx="22" fill="#5B21B6"/>
          <rect x="0" y="0" width="38" height="304" rx="12" fill="#4C1D95"/>
          <rect x="208" y="18" width="10" height="268" rx="5" fill="#F59E0B"/>
          <rect x="64" y="54" width="122" height="58" rx="10" fill="#FFFFFF" opacity="0.92"/>
          <rect x="78" y="70" width="92" height="10" rx="5" fill="#6D28D9" opacity="0.45"/>
          <rect x="78" y="88" width="66" height="8" rx="4" fill="#94A3B8" opacity="0.5"/>
          <circle cx="122" cy="210" r="32" fill="#DDD6FE" opacity="0.25"/>
        </g>
      </svg>
    `,
    'laptop-charger': `
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 440">
        <defs>
          <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#EFF6FF"/>
            <stop offset="100%" stop-color="#F1F5F9"/>
          </linearGradient>
          <filter id="sh" x="-20%" y="-20%" width="140%" height="140%">
            <feDropShadow dx="0" dy="14" stdDeviation="12" flood-color="#0F172A" flood-opacity="0.16"/>
          </filter>
        </defs>
        <rect width="640" height="440" fill="url(#bg)"/>
        <path d="M180 280 C90 280, 90 120, 240 140 S480 250, 495 160" fill="none" stroke="#94A3B8" stroke-width="12" stroke-linecap="round"/>
        <g filter="url(#sh)" transform="translate(220 142)">
          <rect x="0" y="0" width="170" height="170" rx="28" fill="#FFFFFF" stroke="#CBD5E1" stroke-width="2"/>
          <rect x="24" y="24" width="122" height="122" rx="18" fill="#F8FAFC"/>
          <rect x="74" y="156" width="22" height="22" rx="6" fill="#CBD5E1"/>
        </g>
        <rect x="478" y="114" width="34" height="54" rx="10" fill="#E2E8F0" stroke="#94A3B8" stroke-width="2"/>
      </svg>
    `,
    calculator: `
      <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 640 440">
        <defs>
          <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#F0FDF4"/>
            <stop offset="100%" stop-color="#E0F2FE"/>
          </linearGradient>
          <filter id="sh" x="-20%" y="-20%" width="140%" height="140%">
            <feDropShadow dx="0" dy="18" stdDeviation="15" flood-color="#0F172A" flood-opacity="0.2"/>
          </filter>
        </defs>
        <rect width="640" height="440" fill="url(#bg)"/>
        <g filter="url(#sh)" transform="translate(230 62) rotate(5 90 156)">
          <rect x="0" y="0" width="184" height="316" rx="28" fill="#1E293B"/>
          <rect x="20" y="26" width="144" height="82" rx="12" fill="#BAE6FD"/>
          <path d="M36 90 Q74 42 110 74 T152 46" fill="none" stroke="#0369A1" stroke-width="4" stroke-linecap="round"/>
          <g fill="#475569">
            <rect x="22" y="128" width="28" height="22" rx="6"/>
            <rect x="59" y="128" width="28" height="22" rx="6"/>
            <rect x="96" y="128" width="28" height="22" rx="6"/>
            <rect x="133" y="128" width="28" height="22" rx="6" fill="#2563EB"/>
            <rect x="22" y="164" width="32" height="24" rx="6"/>
            <rect x="64" y="164" width="32" height="24" rx="6"/>
            <rect x="106" y="164" width="32" height="24" rx="6"/>
            <rect x="22" y="200" width="32" height="24" rx="6"/>
            <rect x="64" y="200" width="32" height="24" rx="6"/>
            <rect x="106" y="200" width="32" height="24" rx="6"/>
            <rect x="22" y="236" width="32" height="24" rx="6"/>
            <rect x="64" y="236" width="32" height="24" rx="6"/>
            <rect x="106" y="236" width="54" height="24" rx="6" fill="#10B981"/>
          </g>
        </g>
      </svg>
    `,
  };

  return toDataUrl(styles[variant] ?? styles.earbuds);
}
