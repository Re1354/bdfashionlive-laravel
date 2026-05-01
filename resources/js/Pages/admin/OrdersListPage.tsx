import { Link, usePage } from '@inertiajs/react';
import type { Order, OrderStatus } from '@/types/api';
import { Spinner } from '@/Components/ui/Spinner';
import { formatBDT } from '@/lib/format';

const STATUSES: (OrderStatus | 'all')[] = ['all', 'pending', 'confirmed', 'shipped', 'delivered', 'cancelled'];

interface PageProps {
    orders: Order[];
    statusFilter?: OrderStatus;
}

export default function OrdersListPage() {
    const { orders, statusFilter } = usePage<PageProps>().props;
    const filter: OrderStatus | 'all' = statusFilter ?? 'all';
    const statusLabel = (s: OrderStatus | 'all') => s;

    return (
        <div className="space-y-5">
            <div>
                <h1 className="text-2xl font-bold md:text-3xl">অর্ডারসমূহ</h1>
                <p className="mt-1 text-sm text-black/60">{orders?.length ?? 0} {filter === 'all' ? 'all' : filter}</p>
            </div>

            <div className="flex flex-wrap gap-2">
                {STATUSES.map((s) => {
                    const active = filter === s;
                    const href = s === 'all' ? '/admin/orders' : `/admin/orders?status=${s}`;
                    return (
                        <Link
                            key={s}
                            href={href}
                            className={`rounded-full px-3 py-1 text-xs font-semibold capitalize transition ${
                                active ? 'bg-[var(--brand)] text-white' : 'bg-white text-black/70 hover:bg-black/5'
                            }`}
                        >
                            {statusLabel(s)}
                        </Link>
                    );
                })}
            </div>

            <div className="rounded-xl bg-white p-3 shadow-sm">
                {!orders ? (
                    <div className="flex justify-center py-8"><Spinner /></div>
                ) : orders.length === 0 ? (
                    <p className="py-8 text-center text-sm text-black/50">কোনো অর্ডার নেই।</p>
                ) : (
                    <div className="divide-y divide-black/5">
                        {orders.map((o) => (
                            <Link
                                key={o.id}
                                href={`/admin/orders/${o.id}`}
                                className="grid grid-cols-[1fr_auto] items-center gap-3 px-2 py-3 transition hover:bg-black/5"
                            >
                                <div className="min-w-0">
                                    <p className="truncate font-semibold">{o.name}</p>
                                    <p className="truncate text-xs text-black/55">
                                        {o.createdAt ? new Date(o.createdAt).toLocaleString('bn-BD') : ''} · {o.phone} · {o.address}
                                    </p>
                                </div>
                                <div className="shrink-0 text-right">
                                    <p className="font-semibold">{formatBDT(o.total)}</p>
                                    <p className="text-xs capitalize text-black/60">{o.status}</p>
                                </div>
                            </Link>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}