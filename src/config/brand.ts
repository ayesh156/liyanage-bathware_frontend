/**
 * Merge-friendly white-label brand configuration.
 * Switches between the production store identity and the AquaCraft Bathware
 * demo identity when `VITE_DEMO_MODE === 'true'`.
 */

export interface BrandConfig {
  isDemo: boolean;
  name: string;
  namePrefix: string;
  nameHighlight: string;
  nameSinhala: string;
  shortName: string;
  tagline: string;
  address: string;
  addressSinhala: string;
  phone: string;
  email: string;
  website: string;
  logoUrl: string;
  receiptLogoUrl: string;
  logoAlt: string;
  footerCredit: string;
  cipherPrefix: string;
}

/**
 * High-contrast monochrome-friendly inline SVG badge so logos render
 * crisply both on-screen and on 80mm thermal receipts with zero broken images.
 */
const DEMO_SVG_LOGO =
  'data:image/svg+xml;utf8,' +
  encodeURIComponent(
    '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" fill="none">' +
      '<rect width="64" height="64" rx="16" fill="#0f172a"/>' +
      '<rect x="3" y="3" width="58" height="58" rx="13" stroke="#06b6d4" stroke-width="3"/>' +
      '<path d="M32 13C24 23 19 30.5 19 37.5C19 44.956 24.82 51 32 51C39.18 51 45 44.956 45 37.5C45 30.5 40 23 32 13Z" fill="#ffffff"/>' +
      '<path d="M26 38.5C26 42.09 28.686 45 32 45" stroke="#0f172a" stroke-width="3" stroke-linecap="round"/>' +
    '</svg>'
  );

const isDemoMode = import.meta.env.VITE_DEMO_MODE === 'true';
const baseUrl = import.meta.env.BASE_URL || '/';

/**
 * Active brand metadata consumed across layouts, login, receipts, and invoices.
 */
export const BRAND: BrandConfig = isDemoMode
  ? {
      isDemo: true,
      name: 'AquaCraft Bathware & Hardware',
      namePrefix: 'AquaCraft',
      nameHighlight: 'Bathware',
      nameSinhala: 'ඇක්වාක්‍රාෆ්ට් බාත්වෙයාර්',
      shortName: 'AquaCraft POS',
      tagline: 'Powered by Nebula Infinite',
      address: 'No. 114, Galle Road, Matara',
      addressSinhala: 'නො. 114, ගාලු පාර, මාතර',
      phone: '078-3233760 / 041-2228890',
      email: 'hello@nebulainfinite.com',
      website: 'nebulainfinite.com',
      logoUrl: DEMO_SVG_LOGO,
      receiptLogoUrl: DEMO_SVG_LOGO,
      logoAlt: 'AquaCraft Logo',
      footerCredit: 'Software by nebulainfinite - 078 3233 760',
      cipherPrefix: 'ACQ',
    }
  : {
      isDemo: false,
      name: 'Liyanage Bathware',
      namePrefix: 'Liyanage',
      nameHighlight: 'Hardware',
      nameSinhala: 'ලියනගේ බාත්වෙයාර්',
      shortName: 'Liyanage POS',
      tagline: 'Enterprise Bathware POS System',
      address: 'Hakmana Rd, Deiyandara',
      addressSinhala: 'හක්මන පාර, දෙයියන්දර',
      phone: '070-5237647 / 070-2629352',
      email: 'liyanagehardware1986@gmail.com',
      website: 'www.liyanage.lk',
      logoUrl: `${baseUrl}logo.jpg`,
      receiptLogoUrl: `${baseUrl}inv_logo.png`,
      logoAlt: 'LHD Logo',
      footerCredit: 'Software by nebulainfinite - 078 3233 760',
      cipherPrefix: 'LHD',
    };
