import { getJSON } from './api';

export const SITE_NAME = 'Borderless Afro Legal Hub';
export const SITE_TAGLINE = 'Cross-Border Law Across Africa';
export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL || 'https://borderlessafrolegalhub.com').replace(/\/$/, '');
export const SITE_DESCRIPTION =
  'Independent analysis of cross-border capital, entity formation and relocation across Africa, for the diaspora, institutional investors and founders expanding across the continent.';
export const LOGO_PATH = '/logo.jpg';

export type SocialLink = { platform: string; url: string };
export type SiteSettings = {
  email: string;
  phone: string;
  whatsapp: string;
  socialLinks: SocialLink[];
  newsletterHeading: string;
  newsletterText: string;
  editorialNotice: string;
};

// Values seeded by the original template. Treated as empty so they never show (brief P1.2).
const PLACEHOLDERS = new Set([
  '+254 700 000 000',
  '+1 (555) 000-0000',
  '+1 555 000 0000',
  'hello@untitled.com',
  'hello@modernminimal.com',
  'https://wa.me/1234567890',
]);

const clean = (value: unknown) => {
  const text = typeof value === 'string' ? value.trim() : '';
  return text && !PLACEHOLDERS.has(text) ? text : '';
};

// A link to a network's homepage (https://facebook.com) is a placeholder, not a profile.
const isRealProfileUrl = (url: string) => {
  try {
    const parsed = new URL(url);
    return /^https?:$/.test(parsed.protocol) && parsed.pathname.replace(/\/+$/, '') !== '';
  } catch {
    return false;
  }
};

export const whatsappUrl = (number: string) => {
  const digits = number.replace(/[^\d]/g, '');
  return digits ? `https://wa.me/${digits}` : '';
};

/** Site settings edited in the dashboard (Settings → Site settings, brief D9). */
export async function getSiteSettings(): Promise<SiteSettings> {
  const res = await getJSON('/settings', 60);
  let content = res?.data?.settings;
  // Older API without /settings: fall back to Pages → Contact.
  if (!content) {
    const legacy = await getJSON('/pages/contact', 60);
    const c = legacy?.data?.page?.content || {};
    content = { contactEmail: c.email, phone: c.phone, whatsapp: c.whatsapp, socialLinks: c.socialLinks };
  }

  const socialLinks: SocialLink[] = (Array.isArray(content.socialLinks) ? content.socialLinks : [])
    .map((link: any) => ({ platform: clean(link?.platform), url: clean(link?.url) }))
    .filter((link: SocialLink) => link.platform && link.url && isRealProfileUrl(link.url))
    // LinkedIn first: it's where this audience is.
    .sort((a: SocialLink, b: SocialLink) =>
      Number(b.platform.toLowerCase().includes('linkedin')) - Number(a.platform.toLowerCase().includes('linkedin'))
    );

  return {
    email: clean(content.contactEmail),
    phone: clean(content.phone),
    whatsapp: clean(content.whatsapp),
    socialLinks,
    newsletterHeading: clean(content.newsletterHeading),
    newsletterText: clean(content.newsletterText),
    editorialNotice: clean(content.editorialNotice),
  };
}
