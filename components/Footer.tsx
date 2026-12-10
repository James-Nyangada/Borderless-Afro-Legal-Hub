import Link from "next/link";
import Image from "next/image";
import { Facebook, Twitter, Linkedin, Instagram, Youtube, Globe, MessageCircle } from "lucide-react";
import NewsletterForm from "@/components/NewsletterForm";
import { getSiteSettings, whatsappUrl, SITE_NAME, LOGO_PATH } from "@/lib/site";
import { getJurisdictions } from "@/lib/tools";

const getSocialIcon = (platform: string) => {
  const p = platform.toLowerCase();
  if (p.includes('facebook')) return <Facebook className="w-5 h-5" />;
  if (p.includes('linkedin')) return <Linkedin className="w-5 h-5" />;
  if (p.includes('instagram')) return <Instagram className="w-5 h-5" />;
  if (p.includes('youtube')) return <Youtube className="w-5 h-5" />;
  if (p.includes('whatsapp')) return <MessageCircle className="w-5 h-5" />;
  if (p.includes('twitter') || p === 'x') return <Twitter className="w-5 h-5" />;
  return <Globe className="w-5 h-5" />;
};

export default async function Footer() {
  // Contact details come from the dashboard (Pages → Contact). Anything empty is hidden (brief P1.2).
  const { email, phone, whatsapp, socialLinks, newsletterHeading, newsletterText, editorialNotice } = await getSiteSettings();
  const hasTools = (await getJurisdictions()).length > 0;
  const whatsappLink = whatsapp ? whatsappUrl(whatsapp) : '';
  const hasContact = Boolean(email || phone || whatsappLink);

  return (
    <div className="bg-charcoal pt-20 rounded-t-[40px] px-4 sm:px-6 lg:px-8 text-white">
      <div className="mx-auto max-w-2xl text-center pb-20 border-b border-white/10">
        <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
          {newsletterHeading || "Subscribe to our newsletter"}
        </h2>
        <p className="mt-4 text-lg text-white/70">
          {newsletterText || "New analysis on cross-border capital, entity formation and relocation across Africa."}
        </p>
        <NewsletterForm />
      </div>

      <footer className="mx-auto max-w-7xl pb-12 pt-16">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-12">
          {/* Logo & Excerpt */}
          <div className="md:col-span-1">
            <Link href="/" className="flex items-center gap-2 mb-6">
              <Image src={LOGO_PATH} alt="" width={40} height={40} className="rounded-full object-cover" />
              <span className="text-xl font-bold text-white">{SITE_NAME}</span>
            </Link>
            <p className="text-white/70 text-sm leading-relaxed mb-6">
              For the global African diaspora deploying capital and building back home; institutional investors and fund managers allocating to African markets; and multi-jurisdictional entrepreneurs establishing or expanding across the continent.
            </p>
            {/* Minimal Social Icons Row below excerpt */}
            {socialLinks.length > 0 && (
               <div className="flex items-center gap-4">
                  {socialLinks.map((link: any, idx: number) => (
                    <a key={idx} href={link.url} target="_blank" rel="noopener noreferrer" className="flex h-11 w-11 items-center justify-center text-white/60 hover:text-gold transition-colors" title={link.platform} aria-label={link.platform}>
                      {getSocialIcon(link.platform)}
                    </a>
                  ))}
               </div>
            )}
          </div>

          {/* Navigation Links */}
          <div>
            <h3 className="text-sm font-semibold text-white/50 mb-6">Navigation</h3>
            <ul className="space-y-4 text-sm">
              <li><Link href="/" className="text-white/70 hover:text-gold transition-colors">Home</Link></li>
              <li><Link href="/categories" className="text-white/70 hover:text-gold transition-colors">Categories</Link></li>
              {hasTools && <li><Link href="/tools/jurisdiction-comparison" className="text-white/70 hover:text-gold transition-colors">Country comparison</Link></li>}
              <li><a href="/rss.xml" className="text-white/70 hover:text-gold transition-colors">RSS feed</a></li>
            </ul>
          </div>
          <div>
            <h3 className="text-sm font-semibold text-white/50 mb-6">Company</h3>
            <ul className="space-y-4 text-sm">
              <li><Link href="/about" className="text-white/70 hover:text-gold transition-colors">About Us</Link></li>
              <li><Link href="/blogs" className="text-white/70 hover:text-gold transition-colors">Blog</Link></li>
              <li><Link href="/contact" className="text-white/70 hover:text-gold transition-colors">Contact</Link></li>
              <li><Link href="/faqs" className="text-white/70 hover:text-gold transition-colors">FAQs</Link></li>
            </ul>
          </div>
          
          {/* Connect Details: only rendered when at least one real detail is set */}
          {hasContact && (
            <div>
              <h3 className="text-sm font-semibold text-white/50 mb-6">Get in touch</h3>
              <ul className="space-y-4 text-sm">
                {email && (
                  <li className="break-all"><a href={`mailto:${email}`} className="text-white/70 hover:text-gold transition-colors">{email}</a></li>
                )}
                {phone && (
                  <li><a href={`tel:${phone.replace(/[^\d+]/g, '')}`} className="text-white/70 hover:text-gold transition-colors">{phone}</a></li>
                )}
                {whatsappLink && (
                  <li><a href={whatsappLink} target="_blank" rel="noopener noreferrer" className="text-white/70 hover:text-gold transition-colors">WhatsApp: {whatsapp}</a></li>
                )}
              </ul>
            </div>
          )}
        </div>

        <div className="mt-16 pt-8 border-t border-white/10">
          <div className="mb-8">
            <h4 className="text-sm font-semibold text-white/70 mb-2">Editorial Notice</h4>
            <p className="text-xs text-white/50 leading-relaxed max-w-4xl">
              {editorialNotice || "Borderless Legal Hub is an independent publication. The views expressed are personal and do not represent those of any employer, client, or organisation. All content is analytical commentary provided for general information only; it does not constitute legal advice and does not create a lawyer–client relationship. Readers should seek qualified professional advice on their specific circumstances."}
            </p>
          </div>
          <div className="flex flex-col sm:flex-row items-center justify-between gap-6">
            <div className="flex flex-col gap-2 text-center sm:text-left">
              <p className="text-sm text-white/80">
                © {new Date().getFullYear()} {SITE_NAME}. All rights reserved.
              </p>
              <p className="text-xs text-white/70">
                Developed by <a href="https://www.afringelimited.co.ke" target="_blank" rel="noopener noreferrer" className="text-white hover:text-gold transition-colors underline underline-offset-2">Afringe Limited</a>
              </p>
            </div>
          <div className="flex items-center gap-6 text-sm">
            <Link href="/privacy" className="text-white/50 hover:text-white transition-colors">Privacy Policy</Link>
            
          </div>
        </div>
        </div>
      </footer>
    </div>
  );
}
