import { useEffect, useState } from 'react';
import { Link, usePage } from '@inertiajs/react';
import { Check, Star, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import type { Review } from '@/types/api';
import { apiDelete, apiPatch } from '@/lib/api';

type Filter = 'all' | 'pending' | 'approved';

interface PageProps {
    reviews: Review[];
    filter: Filter;
    pendingCount?: number;
}

export default function ReviewsPage() {
    const { reviews: initialReviews, filter, pendingCount: pendingCountFromProps } = usePage<PageProps>().props;
    const [reviews, setReviews] = useState<Review[]>(initialReviews ?? []);

    useEffect(() => {
        setReviews(initialReviews ?? []);
    }, [initialReviews]);

    const pendingCount = pendingCountFromProps ?? reviews.filter((r) => !r.approved).length;

    const approve = async (id: string) => {
        try {
            await apiPatch(`/reviews/${id}`, { approved: true });
            setReviews((prev) => prev.map((r) => (r.id === id ? { ...r, approved: true } : r)));
            toast.success('অনুমোদিত');
        } catch (e) {
            toast.error(e instanceof Error ? e.message : 'ব্যর্থ');
        }
    };

    const del = async (id: string) => {
        if (!confirm('এই রিভিউ মুছবেন?')) return;
        try {
            await apiDelete(`/reviews/${id}`);
            setReviews((prev) => prev.filter((r) => r.id !== id));
            toast.success('মুছে ফেলা হয়েছে');
        } catch (e) {
            toast.error(e instanceof Error ? e.message : 'ব্যর্থ');
        }
    };

    return (
        <div className="space-y-5">
            <div>
                <h1 className="text-2xl font-bold md:text-3xl">রিভিউ</h1>
                <p className="mt-1 text-sm text-black/60">
                    {reviews?.length ?? 0} {filter === 'all' ? 'সব' : filter === 'pending' ? 'বিচলিত' : 'অনুমোদিত'} · {pendingCount} অনুমোদনের অপেক্ষায়
                </p>
            </div>

            <div className="flex flex-wrap gap-2">
                {(['all', 'pending', 'approved'] as const).map((f) => {
                    const active = filter === f;
                    const href = f === 'all' ? '/admin/reviews' : `/admin/reviews?filter=${f}`;
                    return (
                        <Link
                            key={f}
                            href={href}
                            className={`flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold capitalize transition ${
                                active ? 'bg-[var(--brand)] text-white' : 'bg-white text-black/70 hover:bg-black/5'
                            }`}
                        >
                            {f === 'all' ? 'সব' : f === 'pending' ? 'বিচলিত' : 'অনুমোদিত'}
                            {f === 'pending' && pendingCount > 0 && (
                                <span
                                    className={`rounded-full px-1.5 text-[10px] font-bold ${
                                        active ? 'bg-white text-[var(--brand)]' : 'bg-amber-100 text-amber-700'
                                    }`}
                                >
                                    {pendingCount}
                                </span>
                            )}
                        </Link>
                    );
                })}
            </div>

            {!reviews ? (
                <p className="rounded-xl bg-white p-8 text-center text-sm text-black/55 shadow-sm">কোনো রিভিউ নেই।</p>
            ) : reviews.length === 0 ? (
                <p className="rounded-xl bg-white p-8 text-center text-sm text-black/55 shadow-sm">কোনো রিভিউ নেই।</p>
            ) : (
                <div className="space-y-3">
                    {reviews.map((r) => (
                        <div key={r.id} className="rounded-xl bg-white p-4 shadow-sm">
                            <div className="flex flex-wrap items-start justify-between gap-3">
                                <div className="min-w-0 flex-1">
                                    <div className="flex flex-wrap items-center gap-2">
                                        <span className="font-semibold">{r.name}</span>
                                        <div className="flex text-amber-500">
                                            {Array.from({ length: 5 }).map((_, i) => (
                                                <Star key={i} size={12} fill={i < r.rating ? 'currentColor' : 'none'} />
                                            ))}
                                        </div>
                                        {r.product && <span className="text-xs text-black/60">— {r.product.name}</span>}
                                        {!r.approved && (
                                            <span className="rounded-full bg-amber-100 px-2 py-0.5 text-[10px] font-semibold text-amber-700">
                                                বিচলিত
                                            </span>
                                        )}
                                    </div>
                                    {(r.phone || r.contact || r.email) && (
                                        <p className="mt-1 text-xs text-black/60">{r.phone || r.email || r.contact}</p>
                                    )}
                                    <p className="mt-2 text-sm">{r.comment}</p>
                                    {r.images.length > 0 && (
                                        <div className="mt-2 flex flex-wrap gap-2">
                                            {r.images.map((u, i) => (
                                                <img key={i} src={u} alt="" className="h-16 w-16 rounded object-cover" />
                                            ))}
                                        </div>
                                    )}
                                </div>
                                <div className="flex shrink-0 gap-1.5">
                                    {!r.approved && (
                                        <button
                                            type="button"
                                            onClick={() => approve(r.id)}
                                            className="grid h-9 w-9 place-items-center rounded-md border border-emerald-200 bg-white text-emerald-600 transition hover:bg-emerald-50"
                                            aria-label="অনুমোদন"
                                        >
                                            <Check size={16} />
                                        </button>
                                    )}
                                    <button
                                        type="button"
                                        onClick={() => del(r.id)}
                                        className="grid h-9 w-9 place-items-center rounded-md border border-red-200 bg-white text-red-600 transition hover:bg-red-50"
                                        aria-label="মুছুন"
                                    >
                                        <Trash2 size={16} />
                                    </button>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}