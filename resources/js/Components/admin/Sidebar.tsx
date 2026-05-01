import { useEffect, useState } from 'react';
import { Link, router, usePage } from '@inertiajs/react';
import {
    ClipboardList,
    LayoutDashboard,
    LogOut,
    Menu,
    Package,
    Settings as SettingsIcon,
    Star,
    Tags,
    Users,
    X,
} from 'lucide-react';
import type { Notifications, Permission } from '@/types/api';
import { useAuth } from '@/providers/AuthProvider';
import { useSettings } from '@/providers/SettingsProvider';
import { can } from '@/lib/permissions';
import { apiGet } from '@/lib/api';

interface MenuItem {
    label: string;
    to: string;
    icon: typeof LayoutDashboard;
    permission: Permission;
    notify?: keyof Notifications;
}

const MENU: MenuItem[] = [
    { label: 'ড্যাশবোর্ড', to: '/admin/dashboard', icon: LayoutDashboard, permission: 'dashboard' },
    { label: 'পণ্যসমূহ', to: '/admin/products', icon: Package, permission: 'products' },
    { label: 'ক্যাটাগরিসমূহ', to: '/admin/categories', icon: Tags, permission: 'categories' },
    { label: 'অর্ডারসমূহ', to: '/admin/orders', icon: ClipboardList, permission: 'orders', notify: 'orders' },
    { label: 'রিভিউ', to: '/admin/reviews', icon: Star, permission: 'reviews', notify: 'reviews' },
    { label: 'ব্যবহারকারী', to: '/admin/users', icon: Users, permission: 'users' },
    { label: 'সেটিংস', to: '/admin/settings', icon: SettingsIcon, permission: 'settings' },
];

export function Sidebar() {
    const { user, logout } = useAuth();
    const { settings } = useSettings();
    const { url } = usePage();
    const pathname = url.split('?')[0] ?? '/';
    const [open, setOpen] = useState(false);
    const [counts, setCounts] = useState<Notifications>({ orders: 0, reviews: 0 });

    useEffect(() => {
        if (!user) return;
        const load = () => apiGet<Notifications>('/admin/notifications').then(setCounts).catch(() => {});
        load();
        const t = setInterval(load, 30_000);
        return () => clearInterval(t);
    }, [user]);

    useEffect(() => {
        setOpen(false);
    }, [pathname]);

    const onLogout = async () => {
        await logout();
        router.visit('/admin/login');
    };

    const visible = MENU.filter(item => {
        return item.to === '/admin/users' ? user?.role === 'owner' : can(user, item.permission);
    });

    return (
        <>
            <button
                type="button"
                onClick={() => setOpen(true)}
                className="fixed bottom-4 right-4 z-30 grid h-12 w-12 place-items-center rounded-full bg-[var(--brand)] text-white shadow-lg md:hidden"
                aria-label="মেনু খুলুন"
            >
                <Menu size={22} />
            </button>

            {open && (
                <div className="fixed inset-0 z-40 bg-black/40 md:hidden" onClick={() => setOpen(false)} />
            )}

            <aside
                className={`${
                    open ? 'translate-x-0' : '-translate-x-full'
                } fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-black/10 bg-white transition-transform md:static md:translate-x-0`}
            >
                <div className="flex items-center justify-between gap-2 border-b border-black/10 px-3 md:px-4 py-2 md:py-3">
                    <Link href="/admin/dashboard" className="flex min-w-0 items-center gap-2">
                        {settings?.logoUrl ? (
                            <img
                                src={settings.logoUrl}
                                alt={settings.siteName}
                                className="h-8 md:h-9 w-auto max-w-[120px] md:max-w-[140px] object-contain"
                            />
                        ) : (
                            <span className="truncate text-base md:text-lg font-extrabold italic text-[var(--brand)]">
                                {settings?.siteName ?? 'Alponaa'}
                            </span>
                        )}
                        <span className="rounded bg-[var(--brand)]/10 px-1.5 py-0.5 text-[9px] md:text-[10px] font-bold uppercase tracking-wide text-[var(--brand)]">
                            অ্যাডমিন
                        </span>
                    </Link>
                    <button type="button" className="md:hidden p-1" onClick={() => setOpen(false)} aria-label="বন্ধ করুন">
                        <X size={20} />
                    </button>
                </div>

                <nav className="flex-1 space-y-0.5 md:space-y-1 px-2 md:px-3 py-2 md:py-4 text-xs md:text-sm font-medium overflow-y-auto">
                    {visible.map((item) => {
                        const Icon = item.icon;
                        const count = item.notify ? counts[item.notify] : 0;

                        const isActive = item.to === '/admin/dashboard'
                            ? pathname === item.to
                            : pathname === item.to || pathname.startsWith(item.to + '/');

                        return (
                            <Link
                                key={item.to}
                                href={item.to}
                                className={`flex items-center gap-2 md:gap-3 rounded-md px-2 md:px-3 py-2 transition ${
                                    isActive
                                        ? 'bg-[var(--brand)]/10 text-[var(--brand)]'
                                        : 'text-black/70 hover:bg-black/5'
                                }`}
                            >
                                <span className="relative shrink-0">
                                    <Icon size={16} />
                                    {count > 0 && (
                                        <span className="absolute -right-1.5 -top-1.5 grid h-2.5 w-2.5 place-items-center rounded-full bg-red-500 ring-2 ring-white" />
                                    )}
                                </span>
                                <span className="flex-1 truncate">{item.label}</span>
                                {count > 0 && (
                                    <span className="grid min-w-[18px] md:min-w-[20px] place-items-center rounded-full bg-red-500 px-1 text-[9px] md:text-[10px] font-bold text-white">
                                        {count > 99 ? '৯৯+' : count}
                                    </span>
                                )}
                            </Link>
                        );
                    })}
                </nav>

                <div className="border-t border-black/10 p-2 md:p-3">
                    <Link
                        href="/admin/account"
                        className="mb-2 md:mb-3 block rounded-md bg-black/5 px-2 md:px-3 py-1.5 md:py-2 text-[10px] md:text-xs transition hover:bg-black/10"
                    >
                        <p className="font-semibold truncate">{user?.name}</p>
                        <p className="text-black/55 capitalize">{user?.role === 'owner' ? 'মালিক' : 'ম্যানেজার'} · আমার অ্যাকাউন্ট</p>
                    </Link>
                    <button
                        type="button"
                        onClick={onLogout}
                        className="flex w-full items-center justify-center gap-1.5 md:gap-2 rounded-md bg-black px-2 md:px-3 py-1.5 md:py-2 text-xs md:text-sm font-semibold text-white transition hover:bg-black/80"
                    >
                        <LogOut size={14} />
                        লগআউট
                    </button>
                </div>
            </aside>
        </>
    );
}