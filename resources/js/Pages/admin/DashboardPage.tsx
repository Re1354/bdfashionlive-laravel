import { Link, usePage } from '@inertiajs/react';
import { ArrowRight, Clock, Package, ShoppingBag, Tags, TrendingUp } from 'lucide-react';
import {
    Area,
    AreaChart,
    Bar,
    BarChart,
    Cell,
    Pie,
    PieChart,
    ResponsiveContainer,
    Tooltip,
    XAxis,
    YAxis,
} from 'recharts';
import type { OrderStatus } from '@/types/api';
import { Spinner } from '@/Components/ui/Spinner';
import { formatBDT } from '@/lib/format';

const STATUS_COLORS: Record<string, string> = {
    pending: '#f59e0b',
    confirmed: '#3b82f6',
    shipped: '#8b5cf6',
    delivered: '#10b981',
    cancelled: '#ef4444',
};

interface DashboardData {
    stats: { products: number; categories: number; totalOrders: number; pendingOrders: number };
    totalRevenue: number;
    ordersByDay: { date: string; orders: number; revenue: number }[];
    statusGroups: { name: string; value: number }[];
    recentOrders: { id: string; name: string; phone: string; total: number; status: OrderStatus; createdAt: string }[];
}

type PageProps = Partial<DashboardData>;

export default function DashboardPage() {
    const props = usePage<PageProps>().props;
    const dashboard: DashboardData | null = props.stats
        ? {
            stats: props.stats,
            totalRevenue: props.totalRevenue ?? 0,
            ordersByDay: props.ordersByDay ?? [],
            statusGroups: props.statusGroups ?? [],
            recentOrders: props.recentOrders ?? [],
        }
        : null;

    const stats = dashboard ? [
        { label: 'পণ্য', value: dashboard.stats.products, href: '/admin/products', Icon: Package, color: 'text-[var(--brand)]' },
        { label: 'ক্যাটাগরি', value: dashboard.stats.categories, href: '/admin/categories', Icon: Tags, color: 'text-indigo-600' },
        { label: 'মোট অর্ডার', value: dashboard.stats.totalOrders, href: '/admin/orders', Icon: ShoppingBag, color: 'text-emerald-600' },
        { label: 'বিচলিত অর্ডার', value: dashboard.stats.pendingOrders, href: '/admin/orders?status=pending', Icon: Clock, color: 'text-amber-600' },
    ] : [];

    if (!dashboard) {
        return (
            <div className="space-y-6">
                <div>
                    <h1 className="text-xl sm:text-2xl md:text-3xl font-bold">ড্যাশবোর্ড</h1>
                    <p className="mt-1 text-sm text-black/60">আপনার দোকানের সামগ্রিক বিবরণ।</p>
                </div>
                <div className="flex justify-center py-20">
                    <Spinner />
                </div>
            </div>
        );
    }

    return (
        <div className="space-y-4 md:space-y-6">
            <div>
                <h1 className="text-xl sm:text-2xl md:text-3xl font-bold">ড্যাশবোর্ড</h1>
                <p className="mt-1 text-xs sm:text-sm text-black/60">স্বাগতম — আপনার দোকানের সামগ্রিক বিবরণ।</p>
            </div>

            <div className="grid grid-cols-2 lg:grid-cols-4 gap-2 md:gap-4">
                {stats.map((s) => (
                    <Link
                        key={s.label}
                        href={s.href}
                        className="group flex items-center gap-2 md:gap-3 rounded-xl bg-white p-3 md:p-4 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md"
                    >
                        <span className={`grid h-9 w-9 md:h-11 md:w-11 place-items-center rounded-lg bg-black/5 ${s.color}`}>
                            <s.Icon size={18} />
                        </span>
                        <span className="min-w-0 flex-1">
                            <span className="block text-[10px] md:text-[11px] font-semibold uppercase tracking-wide text-black/50">{s.label}</span>
                            <span className="block text-xl md:text-2xl font-bold">{s.value}</span>
                        </span>
                    </Link>
                ))}
            </div>

            <div className="grid gap-4 lg:grid-cols-2">
                <div className="rounded-xl bg-white p-3 md:p-4 shadow-sm">
                    <div className="mb-3 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                        <div>
                            <h2 className="text-sm md:text-base font-bold">অর্ডার · শেষ ৩০ দিন</h2>
                            <p className="text-xs text-black/55">দৈনিক অর্ডার সংখ্যা</p>
                        </div>
                        <span className="flex items-center gap-1.5 rounded-full bg-[var(--brand)]/10 px-2.5 py-1 text-xs font-semibold text-[var(--brand)]">
                            <TrendingUp size={12} />
                            লাইভ
                        </span>
                    </div>
                    <div className="h-[180px] md:h-[220px]">
                        <ResponsiveContainer width="100%" height="100%">
                            <AreaChart data={dashboard.ordersByDay}>
                                <defs>
                                    <linearGradient id="ordersGrad" x1="0" y1="0" x2="0" y2="1">
                                        <stop offset="5%" stopColor="var(--brand)" stopOpacity={0.6} />
                                        <stop offset="95%" stopColor="var(--brand)" stopOpacity={0} />
                                    </linearGradient>
                                </defs>
                                <XAxis dataKey="date" tick={{ fontSize: 10 }} />
                                <YAxis allowDecimals={false} tick={{ fontSize: 10 }} />
                                <Tooltip />
                                <Area type="monotone" dataKey="orders" stroke="var(--brand)" fill="url(#ordersGrad)" />
                            </AreaChart>
                        </ResponsiveContainer>
                    </div>
                </div>

                <div className="rounded-xl bg-white p-3 md:p-4 shadow-sm">
                    <div className="mb-3">
                        <h2 className="text-sm md:text-base font-bold">অর্ডার অনুযায়ী স্থিতি</h2>
                        <p className="text-xs text-black/55">সমগ্র সময়</p>
                    </div>
                    <div className="h-[180px] md:h-[220px]">
                        <ResponsiveContainer width="100%" height="100%">
                            <PieChart>
                                <Pie data={dashboard.statusGroups} dataKey="value" nameKey="name" innerRadius={35} outerRadius={60}>
                                    {dashboard.statusGroups.map((d) => (
                                        <Cell key={d.name} fill={STATUS_COLORS[d.name] ?? '#9ca3af'} />
                                    ))}
                                </Pie>
                                <Tooltip />
                            </PieChart>
                        </ResponsiveContainer>
                    </div>
                </div>
            </div>

            <div className="rounded-xl bg-white p-3 md:p-4 shadow-sm">
                <div className="mb-3">
                    <h2 className="text-sm md:text-base font-bold">রাজস্ব · শেষ ৩০ দিন</h2>
                    <p className="text-xs text-black/55">মোট: {formatBDT(dashboard.totalRevenue)}</p>
                </div>
                <div className="h-[180px] md:h-[220px]">
                    <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={dashboard.ordersByDay}>
                            <XAxis dataKey="date" tick={{ fontSize: 10 }} />
                            <YAxis tick={{ fontSize: 10 }} />
                            <Tooltip formatter={(v) => formatBDT(Number(v))} />
                            <Bar dataKey="revenue" fill="var(--brand)" />
                        </BarChart>
                    </ResponsiveContainer>
                </div>
            </div>

            <div className="rounded-xl bg-white p-3 md:p-5 shadow-sm">
                <div className="mb-3 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                    <h2 className="text-base md:text-lg font-bold">সাম্প্রতিক অর্ডার</h2>
                    <Link href="/admin/orders" className="flex items-center gap-1 text-xs md:text-sm font-semibold text-[var(--brand)] hover:underline">
                        সব দেখুন <ArrowRight size={12} />
                    </Link>
                </div>
                {dashboard.recentOrders.length === 0 ? (
                    <p className="text-sm text-black/55">কোনো অর্ডার নেই।</p>
                ) : (
                    <ul className="divide-y divide-black/5">
                        {dashboard.recentOrders.map((o) => (
                            <li key={o.id} className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 py-2.5 text-sm">
                                <div className="min-w-0">
                                    <Link href={`/admin/orders/${o.id}`} className="truncate font-semibold hover:text-[var(--brand)]">
                                        {o.name}
                                    </Link>
                                    <p className="truncate text-xs text-black/55">
                                        {new Date(o.createdAt).toLocaleString('bn-BD')} · {o.phone}
                                    </p>
                                </div>
                                <div className="shrink-0 text-right">
                                    <p className="font-semibold">{formatBDT(o.total)}</p>
                                    <p className="text-xs capitalize text-black/60">{o.status}</p>
                                </div>
                            </li>
                        ))}
                    </ul>
                )}
            </div>
        </div>
    );
}