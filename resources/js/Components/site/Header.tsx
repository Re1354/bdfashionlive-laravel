import { useEffect, useState } from 'react';
import { Link, usePage } from '@inertiajs/react';
import { ShoppingCart } from 'lucide-react';
import { useSettings } from '@/providers/SettingsProvider';
import { useCartCtx } from '@/providers/CartProvider';
import { apiGet } from '@/lib/api';
import type { Category } from '@/types/api';
import { CartDrawer } from './CartDrawer';

export function Header() {
    const { settings } = useSettings();
    const { count } = useCartCtx();
    const [open, setOpen] = useState(false);
    const [categories, setCategories] = useState<Category[]>([]);
    const { url } = usePage();
    const pathname = url.split('?')[0] ?? '/';
    const onAdmin = pathname.startsWith('/admin');

    useEffect(() => {
        if (onAdmin) return;
        apiGet<{ items: Category[] }>('/categories')
            .then((d) => setCategories(d.items))
            .catch(() => {});
    }, [onAdmin]);

    if (onAdmin) return null;

    return (
        <>
            <header className="sticky top-0 z-30 border-b border-black/5 bg-white/95 backdrop-blur">
                <div className="mx-auto flex max-w-7xl items-center justify-between gap-4 px-4 py-3">
                    <Link href="/" className="flex shrink-0 items-center" aria-label={settings?.siteName ?? 'Home'}>
                        {settings?.logoUrl ? (
                            <img
                                src={settings.logoUrl}
                                alt={settings.siteName}
                                className="h-14 w-14 rounded-full object-cover ring-2 ring-[var(--brand)]/30 sm:h-16 sm:w-16"
                            />
                        ) : (
                            <div className="grid h-14 w-14 place-items-center rounded-full bg-[var(--brand)] text-xl font-bold text-white sm:h-16 sm:w-16">
                                {(settings?.siteName ?? 'A')[0]}
                            </div>
                        )}
                    </Link>

                    {categories.length > 0 && (
                        <nav className="hidden flex-wrap items-center gap-x-5 gap-y-1 text-sm font-semibold text-[var(--brand)] md:flex">
                            {categories.map((c, i) => (
                                <span key={c.id} className="flex items-center gap-5">
                                    <Link href={`/category/${c.slug}`} className="hover:text-[var(--brand-strong)]">
                                        {c.name}
                                    </Link>
                                    {i < categories.length - 1 && <span className="text-black/30">|</span>}
                                </span>
                            ))}
                        </nav>
                    )}

                    <button
                        onClick={() => setOpen(true)}
                        className="relative inline-flex items-center gap-2 rounded-md px-3 py-2 hover:bg-black/5"
                        aria-label="Open cart"
                    >
                        <ShoppingCart size={20} />
                        {count > 0 && (
                            <span className="absolute -right-1 -top-1 grid h-5 min-w-[20px] place-items-center rounded-full bg-[var(--brand)] px-1 text-xs text-white">
                                {count}
                            </span>
                        )}
                    </button>
                </div>

                {categories.length > 0 && (
                    <nav className="no-scrollbar flex items-center gap-4 overflow-x-auto border-t border-black/5 bg-white px-4 py-2 text-sm font-semibold text-[var(--brand)] md:hidden">
                        {categories.map((c) => (
                            <Link key={c.id} href={`/category/${c.slug}`} className="shrink-0 whitespace-nowrap hover:text-[var(--brand-strong)]">
                                {c.name}
                            </Link>
                        ))}
                    </nav>
                )}
            </header>
            <CartDrawer open={open} onClose={() => setOpen(false)} />
        </>
    );
}