import { useState } from 'react';
import { Link, usePage } from '@inertiajs/react';
import { useSettings } from '@/providers/SettingsProvider';

const QUICK_LINKS: Array<{ label: string; to: string }> = [
    { label: 'Home', to: '/' },
    { label: 'Shop', to: '/' },
    { label: 'Cart', to: '/checkout' },
    { label: 'About Us', to: '/about' },
    { label: 'Contact', to: '/contact' },
];

function ChevronWrap({ children }: { children: React.ReactNode }) {
    return (
        <span className="group inline-flex items-center gap-1.5 text-sm text-white/65 transition hover:text-[var(--brand)]">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" className="text-[var(--brand)]" aria-hidden="true">
                <path d="m9 18 6-6-6-6" />
            </svg>
            <span className="transition group-hover:translate-x-0.5">{children}</span>
        </span>
    );
}

function isExternalHref(href: string): boolean {
    return href.startsWith('http') || href.startsWith('mailto:') || href.startsWith('tel:') || href === '#';
}

function ColumnHeading({ children }: { children: React.ReactNode }) {
    return (
        <div className="mb-5">
            <h4 className="text-base font-extrabold tracking-wide uppercase text-white">{children}</h4>
            <span className="mt-2 block h-[3px] w-12 rounded-full bg-gradient-to-r from-[var(--brand)] via-rose-500 to-orange-500" />
        </div>
    );
}

function SocialIcon({ href, label, children }: { href?: string | null; label: string; children: React.ReactNode }) {
    if (!href) return null;
    return (
        <a
            href={href}
            target="_blank"
            rel="noreferrer"
            aria-label={label}
            className="grid h-10 w-10 place-items-center rounded-full bg-white/[0.06] text-white/70 ring-1 ring-white/10 transition hover:bg-[var(--brand)] hover:text-white"
        >
            {children}
        </a>
    );
}

export function Footer() {
    const { settings } = useSettings();
    const { url } = usePage();
    const pathname = url.split('?')[0] ?? '/';
    const [email, setEmail] = useState('');

    const address = settings?.address ?? '';
    const phone = settings?.phone ?? '';
    const supportEmail = settings?.supportEmail ?? '';
    const newsletterText = settings?.newsletterText ?? '';
    const careLinks = settings?.customerCareLinks ?? [];

    const onSubscribe = (e: React.FormEvent) => {
        e.preventDefault();
        setEmail('');
    };

    return (
        <footer className="mt-12 bg-gradient-to-br from-[#1a0d12] via-[#150a0e] to-[#0f0708] text-white">
            <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 sm:py-14">
                <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
                    <div>
                        {settings?.logoUrl ? (
                            <Link href="/" className="mb-5 inline-block">
                                <img
                                    src={settings.logoUrl}
                                    alt={settings.siteName}
                                    className="h-20 w-20 rounded-full object-cover ring-2 ring-[var(--brand)]/40"
                                />
                            </Link>
                        ) : (
                            <div className="mb-5 text-2xl font-extrabold italic text-[var(--brand)]">
                                {settings?.siteName ?? 'Alponaa'}
                            </div>
                        )}
                        {settings?.footerAbout && (
                            <p className="text-sm leading-6 text-white/65">{settings.footerAbout}</p>
                        )}

                        <ul className="mt-6 space-y-3 text-sm">
                            {address && (
                                <li className="flex items-start gap-3">
                                    <span className="mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-full bg-[var(--brand)]/15 text-[var(--brand)]">
                                        <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                                            <path d="M12 2a8 8 0 0 0-8 8c0 5.4 7 11.5 7.3 11.7a1 1 0 0 0 1.4 0C13 21.5 20 15.4 20 10a8 8 0 0 0-8-8Zm0 11a3 3 0 1 1 0-6 3 3 0 0 1 0 6Z" />
                                        </svg>
                                    </span>
                                    <span className="text-white/80">{address}</span>
                                </li>
                            )}
                            {phone && (
                                <li className="flex items-start gap-3">
                                    <span className="mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-full bg-[var(--brand)]/15 text-[var(--brand)]">
                                        <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                                            <path d="M6.6 10.8a15.1 15.1 0 0 0 6.6 6.6l2.2-2.2a1 1 0 0 1 1-.25 11.4 11.4 0 0 0 3.6.57 1 1 0 0 1 1 1V20a1 1 0 0 1-1 1A17 17 0 0 1 3 4a1 1 0 0 1 1-1h3.5a1 1 0 0 1 1 1 11.4 11.4 0 0 0 .57 3.6 1 1 0 0 1-.25 1Z" />
                                        </svg>
                                    </span>
                                    <a href={`tel:${phone}`} className="text-white/80 hover:text-[var(--brand)]">{phone}</a>
                                </li>
                            )}
                            {supportEmail && (
                                <li className="flex items-start gap-3">
                                    <span className="mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-full bg-[var(--brand)]/15 text-[var(--brand)]">
                                        <svg width="14" height="14" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                                            <path d="M4 4h16a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2Zm0 4 8 5 8-5" />
                                        </svg>
                                    </span>
                                    <a href={`mailto:${supportEmail}`} className="break-all text-white/80 hover:text-[var(--brand)]">{supportEmail}</a>
                                </li>
                            )}
                        </ul>
                    </div>

                    <div>
                        <ColumnHeading>Quick Links</ColumnHeading>
                        <ul className="space-y-3">
                            {QUICK_LINKS.map((l) => (
                                <li key={l.label}>
                                    <Link href={l.to} className={pathname === l.to ? 'text-[var(--brand)]' : ''}>
                                        <ChevronWrap>{l.label}</ChevronWrap>
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </div>

                    <div>
                        <ColumnHeading>Customer Care</ColumnHeading>
                        {careLinks.length === 0 ? (
                            <p className="text-sm text-white/50">No links configured.</p>
                        ) : (
                            <ul className="space-y-3">
                                {careLinks.map((l, i) => {
                                    const href = l.url || '#';
                                    return (
                                        <li key={`${l.label}-${i}`}>
                                            {isExternalHref(href) ? (
                                                <a href={href} target={href.startsWith('http') ? '_blank' : undefined} rel="noreferrer">
                                                    <ChevronWrap>{l.label}</ChevronWrap>
                                                </a>
                                            ) : (
                                                <Link href={href}>
                                                    <ChevronWrap>{l.label}</ChevronWrap>
                                                </Link>
                                            )}
                                        </li>
                                    );
                                })}
                            </ul>
                        )}
                    </div>

                    <div>
                        <ColumnHeading>Newsletter</ColumnHeading>
                        {newsletterText && (
                            <p className="mb-4 text-sm leading-6 text-white/65">{newsletterText}</p>
                        )}
                        <form onSubmit={onSubscribe} className="flex overflow-hidden rounded-lg bg-white/[0.04] ring-1 ring-white/10 focus-within:ring-[var(--brand)]/60">
                            <input
                                type="email"
                                required
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                placeholder="Enter your email"
                                className="min-w-0 flex-1 bg-transparent px-4 py-3 text-sm text-white placeholder:text-white/40 focus:outline-none"
                            />
                            <button
                                type="submit"
                                aria-label="Subscribe"
                                className="grid w-12 place-items-center bg-gradient-to-br from-rose-500 to-[var(--brand)] text-white transition hover:opacity-90"
                            >
                                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                                    <path d="M22 2 11 13" />
                                    <path d="M22 2 15 22l-4-9-9-4z" />
                                </svg>
                            </button>
                        </form>

                        <div className="mt-6 space-y-3">
                            <div className="flex items-center gap-2">
                                <a href="tel:+01830890106" className="flex items-center gap-2 text-sm text-white/70 hover:text-[var(--brand)] transition">
                                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                        <path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z" />
                                    </svg>
                                    <span>+01830890106</span>
                                </a>
                            </div>
                            <div className="flex items-center gap-2">
                                <a href="https://wa.me/01830890106?text=Hello%20Alponaa" target="_blank" rel="noreferrer" className="flex items-center gap-2 text-sm text-white/70 hover:text-[var(--brand)] transition">
                                    <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor">
                                        <path d="M17.5 14.4c-.3-.2-1.7-.9-2-1-.3-.1-.5-.2-.7.1-.2.3-.8 1-1 1.2-.2.2-.4.2-.7.1-.3-.2-1.2-.5-2.4-1.5-.9-.8-1.5-1.8-1.7-2.1-.2-.3 0-.5.1-.6.1-.1.3-.4.5-.6.2-.2.2-.3.3-.5.1-.2.1-.4 0-.5 0-.1-.7-1.6-.9-2.2-.2-.6-.5-.5-.7-.5h-.6c-.2 0-.5.1-.8.4-.3.3-1 1-1 2.4 0 1.4 1 2.8 1.2 3 .1.2 2 3 4.8 4.2 1.7.7 2.3.8 3.1.7.5-.1 1.7-.7 1.9-1.4.2-.7.2-1.2.2-1.4-.1-.1-.3-.2-.6-.3zM12 2C6.5 2 2 6.5 2 12c0 1.8.5 3.5 1.3 5L2 22l5.1-1.3c1.4.8 3.1 1.3 4.9 1.3 5.5 0 10-4.5 10-10S17.5 2 12 2z" />
                                    </svg>
                                    <span>WhatsApp</span>
                                </a>
                            </div>
                        </div>

                        <div className="mt-5 flex items-center gap-3">
                            <SocialIcon href={settings?.facebookUrl} label="Facebook">
                                <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                                    <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z" />
                                </svg>
                            </SocialIcon>
                            <SocialIcon href={settings?.instagramUrl} label="Instagram">
                                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                                    <rect x="2" y="2" width="20" height="20" rx="5" ry="5" />
                                    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
                                    <line x1="17.5" y1="6.5" x2="17.51" y2="6.5" />
                                </svg>
                            </SocialIcon>
                            <SocialIcon href={settings?.youtubeUrl} label="YouTube">
                                <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                                    <path d="M23 7.5s-.2-1.6-.9-2.3c-.8-.9-1.7-.9-2.1-1C17 4 12 4 12 4s-5 0-8 .2c-.4.1-1.3.1-2.1 1C1.2 5.9 1 7.5 1 7.5S.8 9.4.8 11.3v1.4c0 1.9.2 3.8.2 3.8s.2 1.6.9 2.3c.8.9 1.9.9 2.4 1 1.7.2 7.7.2 7.7.2s5 0 8-.2c.4-.1 1.3-.1 2.1-1 .7-.7.9-2.3.9-2.3s.2-1.9.2-3.8v-1.4c0-1.9-.2-3.8-.2-3.8zM9.7 15.2V8.6l6.4 3.3-6.4 3.3z" />
                                </svg>
                            </SocialIcon>
                            <SocialIcon href={settings?.whatsappUrl} label="WhatsApp">
                                <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
                                    <path d="M17.5 14.4c-.3-.2-1.7-.9-2-1-.3-.1-.5-.2-.7.1-.2.3-.8 1-1 1.2-.2.2-.4.2-.7.1-.3-.2-1.2-.5-2.4-1.5-.9-.8-1.5-1.8-1.7-2.1-.2-.3 0-.5.1-.6.1-.1.3-.4.5-.6.2-.2.2-.3.3-.5.1-.2.1-.4 0-.5 0-.1-.7-1.6-.9-2.2-.2-.6-.5-.5-.7-.5h-.6c-.2 0-.5.1-.8.4-.3.3-1 1-1 2.4 0 1.4 1 2.8 1.2 3 .1.2 2 3 4.8 4.2 1.7.7 2.3.8 3.1.7.5-.1 1.7-.7 1.9-1.4.2-.7.2-1.2.2-1.4-.1-.1-.3-.2-.6-.3zM12 2C6.5 2 2 6.5 2 12c0 1.8.5 3.5 1.3 5L2 22l5.1-1.3c1.4.8 3.1 1.3 4.9 1.3 5.5 0 10-4.5 10-10S17.5 2 12 2z" />
                                </svg>
                            </SocialIcon>
                        </div>
                    </div>
                </div>

                <div className="mt-10 flex flex-col items-center gap-2 border-t border-white/10 pt-6 text-center text-xs text-white/40 sm:flex-row sm:justify-between">
                    <span>© {new Date().getFullYear()} {settings?.siteName ?? 'Alponaa'}. All rights reserved.</span>
                </div>
            </div>
        </footer>
    );
}