import { Link, usePage } from '@inertiajs/react';
import { useEffect, useState } from 'react';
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
    { label: 'Dashboard', to: '/admin/dashboard', icon: LayoutDashboard, permission: 'dashboard' },
    { label: 'Products', to: '/admin/products', icon: Package, permission: 'products' },
    { label: 'Categories', to: '/admin/categories', icon: Tags, permission: 'categories' },
    { label: 'Orders', to: '/admin/orders', icon: ClipboardList, permission: 'orders', notify: 'orders' },
    { label: 'Reviews', to: '/admin/reviews', icon: Star, permission: 'reviews', notify: 'reviews' },
    { label: 'Users', to: '/admin/users', icon: Users, permission: 'users' },
    { label: 'Settings', to: '/admin/settings', icon: SettingsIcon, permission: 'settings' },
];

export default function AdminShell({ children }: { children: React.ReactNode }) {
    const { user, logout } = useAuth();
    const { settings } = useSettings();
    const [open, setOpen] = useState(false);
    const [counts, setCounts] = useState<Notifications>({ orders: 0, reviews: 0 });

    useEffect(() => {
        if (!user) return;
        const load = () => apiGet<Notifications>('/admin/notifications').then(setCounts).catch(() => {});
        load();
        const t = setInterval(load, 30_000);
        return () => clearInterval(t);
    }, [user]);

    const onLogout = () => {
        router.post('/admin/logout', {}, {
            onFinish: () => {
                logout();
            }
        });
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
                aria-label="Open menu"
            >
                <Menu size={22} />
            </button>

            {open && (
                <div className="fixed inset-0 z-40 bg-black/40 md:hidden" onClick={() => setOpen(false)} />
            )}

            <aside
                className={`${
                    open ? 'translate-x-0' : '-translate-x-full'
                } fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-black/10 bg-white transition-transform md:static md:translate-x-0 md:shrink-0`}
            >
                <div className="flex items-center justify-between gap-2 border-b border-black/10 px-4 py-3">
                    <Link to="/admin/dashboard" className="flex min-w-0 items-center gap-2">
                        {settings?.logoUrl ? (
                            <img
                                src={settings.logoUrl}
                                alt={settings.siteName}
                                className="h-9 w-auto max-w-[140px] object-contain"
                            />
                        ) : (
                            <span className="truncate text-lg font-extrabold italic text-[var(--brand)]">
                                {settings?.siteName ?? 'Admin'}
                            </span>
                        )}
                        <span className="rounded bg-[var(--brand)]/10 px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wide text-[var(--brand)]">
                            Admin
                        </span>
                    </Link>
                    <button type="button" className="md:hidden" onClick={() => setOpen(false)} aria-label="Close">
                        <X size={20} />
                    </button>
                </div>

                <nav className="flex-1 space-y-1 px-3 py-4 text-sm font-medium">
                    {visible.map((item) => {
                        const Icon = item.icon;
                        const count = item.notify ? counts[item.notify] : 0;
                        return (
                            <Link
                                key={item.to}
                                href={item.to}
                                className={({ isActive }: { isActive: boolean }) =>
                                    `flex items-center gap-3 rounded-md px-3 py-2 transition ${
                                        isActive
                                            ? 'bg-[var(--brand)]/10 text-[var(--brand)]'
                                            : 'text-black/70 hover:bg-black/5'
                                    }`
                                }
                                end={item.to === '/admin/dashboard'}
                            >
                                <span className="relative">
                                    <Icon size={18} />
                                    {count > 0 && (
                                        <span className="absolute -right-1.5 -top-1.5 grid h-2.5 w-2.5 place-items-center rounded-full bg-red-500 ring-2 ring-white" />
                                    )}
                                </span>
                                <span className="flex-1">{item.label}</span>
                                {count > 0 && (
                                    <span className="grid min-w-[20px] place-items-center rounded-full bg-red-500 px-1.5 text-[10px] font-bold text-white">
                                        {count > 99 ? '99+' : count}
                                    </span>
                                )}
                            </Link>
                        );
                    })}
                </nav>

                <div className="border-t border-black/10 p-3">
                    <Link
                        to="/admin/account"
                        className="mb-3 block rounded-md bg-black/5 px-3 py-2 text-xs transition hover:bg-black/10"
                    >
                        <p className="font-semibold">{user?.name}</p>
                        <p className="capitalize text-black/55">{user?.role} · My account</p>
                    </Link>
                    <button
                        type="button"
                        onClick={onLogout}
                        className="flex w-full items-center justify-center gap-2 rounded-md bg-black px-3 py-2 text-sm font-semibold text-white transition hover:bg-black/80"
                    >
                        <LogOut size={16} />
                        Log out
                    </button>
                </div>
            </aside>

            <main className="flex-1 overflow-auto p-4 md:p-6">
                {children}
            </main>
        </>
    );
}