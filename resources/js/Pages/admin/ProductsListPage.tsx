import { useEffect, useState } from 'react';
import { Link, router, usePage } from '@inertiajs/react';
import { Pencil, Plus, Search, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import type { ProductsResponse } from '@/types/api';
import { apiDelete, apiGet } from '@/lib/api';
import { Button } from '@/Components/ui/Button';
import { Modal } from '@/Components/ui/Modal';
import { Spinner } from '@/Components/ui/Spinner';
import { formatBDT } from '@/lib/format';

const PAGE_SIZE = 20;

export default function ProductsListPage() {
    const { url } = usePage();
    const [pathnameRaw, queryString = ''] = url.split('?');
    const pathname = pathnameRaw || '/admin/products';
    const params = new URLSearchParams(queryString);
    const page = parseInt(params.get('page') ?? '1', 10) || 1;
    const search = params.get('q') ?? '';
    const [data, setData] = useState<ProductsResponse | null>(null);
    const [confirm, setConfirm] = useState<{ id: string; name: string } | null>(null);
    const [busy, setBusy] = useState(false);
    const [searchInput, setSearchInput] = useState(search);

    const load = () => {
        setData(null);
        const qs = new URLSearchParams({ page: String(page), pageSize: String(PAGE_SIZE) });
        if (search) qs.set('search', search);
        apiGet<ProductsResponse>(`/products?${qs}`).then(setData);
    };

    useEffect(() => { setSearchInput(search); }, [search]);
    useEffect(load, [page, search]);

    const setParams = (next: URLSearchParams) => {
        const qs = next.toString();
        router.visit(qs ? `${pathname}?${qs}` : pathname, {
            preserveScroll: true,
            replace: true,
        });
    };

    const submitSearch = (e: React.FormEvent) => {
        e.preventDefault();
        const next = new URLSearchParams(params);
        if (searchInput) next.set('q', searchInput); else next.delete('q');
        next.set('page', '1');
        setParams(next);
    };

    const del = async () => {
        if (!confirm) return;
        setBusy(true);
        try {
            await apiDelete(`/products/${confirm.id}`);
            toast.success('মুছে ফেলা হয়েছে');
            setConfirm(null);
            load();
        } catch (e) {
            toast.error(e instanceof Error ? e.message : 'মুছতে ব্যর্থ');
        } finally {
            setBusy(false);
        }
    };

    const totalPages = data ? Math.max(1, Math.ceil(data.total / data.pageSize)) : 1;

    return (
        <div className="space-y-4 md:space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-3">
                <div>
                    <h1 className="text-xl sm:text-2xl md:text-3xl font-bold">পণ্যসমূহ</h1>
                    <p className="mt-1 text-xs sm:text-sm text-black/60">{data?.total ?? 0} টি পণ্য</p>
                </div>
                <Link
                    href="/admin/products/new"
                    className="flex items-center justify-center gap-2 rounded-md bg-[var(--brand)] px-3 py-2 sm:px-4 text-sm font-semibold text-white transition hover:bg-[var(--brand-strong)] w-full sm:w-auto"
                >
                    <Plus size={16} />
                    নতুন পণ্য
                </Link>
            </div>

            <form onSubmit={submitSearch} className="flex flex-col sm:flex-row gap-2">
                <div className="flex flex-1 items-center gap-2 rounded-md border border-black/15 bg-white px-3">
                    <Search size={16} className="text-black/40 shrink-0" />
                    <input
                        type="text"
                        value={searchInput}
                        onChange={(e) => setSearchInput(e.target.value)}
                        placeholder="নাম বা কোড দিয়ে খুঁজুন…"
                        className="w-full py-2 text-sm outline-none"
                    />
                </div>
                <button type="submit" className="rounded-md bg-black px-4 py-2 text-sm font-semibold text-white">
                    খুঁজুন
                </button>
            </form>

            <div className="rounded-xl bg-white p-2 sm:p-3 shadow-sm overflow-x-auto">
                {!data ? (
                    <div className="flex justify-center py-8"><Spinner /></div>
                ) : data.items.length === 0 ? (
                    <p className="py-8 text-center text-sm text-black/50">কোনো পণ্য নেই।</p>
                ) : (
                    <div className="divide-y divide-black/5 min-w-[500px]">
                        {data.items.map((p) => {
                            const img = p.images?.[0]?.url ?? '/product.png';
                            return (
                                <div
                                    key={p.id}
                                    className="grid grid-cols-[48px_1fr_auto_auto] sm:grid-cols-[56px_1fr_auto_auto] items-center gap-2 sm:gap-3 px-1 sm:px-2 py-2 sm:py-3 transition hover:bg-black/5"
                                >
                                    <Link
                                        href={`/admin/products/${p.id}/edit`}
                                        className="relative block h-12 w-12 sm:h-14 sm:w-14 overflow-hidden rounded-md bg-black/5 shrink-0"
                                    >
                                        <img src={img} alt={p.name} className="absolute inset-0 h-full w-full object-cover" />
                                    </Link>
                                    <Link href={`/admin/products/${p.id}/edit`} className="min-w-0">
                                        <p className="line-clamp-1 text-sm font-semibold">{p.name}</p>
                                        <p className="truncate text-xs text-black/55">
                                            {p.code ? `#${p.code} · ` : ''}
                                            {p.category?.name ?? 'অবিন্যস্ত'} · slug: {p.slug}
                                        </p>
                                    </Link>
                                    <div className="shrink-0 text-right">
                                        <p className="text-sm font-bold">{formatBDT(p.price)}</p>
                                        {p.oldPrice ? (
                                            <p className="text-xs text-black/45 line-through">{formatBDT(p.oldPrice)}</p>
                                        ) : null}
                                    </div>
                                    <div className="flex shrink-0 items-center gap-1">
                                        <Link
                                            href={`/admin/products/${p.id}/edit`}
                                            title="সম্পাদনা করুন"
                                            className="grid h-8 w-8 sm:h-9 sm:w-9 place-items-center rounded-md border border-black/15 bg-white text-black/70 transition hover:bg-black/5"
                                        >
                                            <Pencil size={14} />
                                        </Link>
                                        <button
                                            type="button"
                                            onClick={() => setConfirm({ id: p.id, name: p.name })}
                                            className="grid h-8 w-8 sm:h-9 sm:w-9 place-items-center rounded-md border border-red-200 bg-white text-red-600 transition hover:bg-red-50"
                                            aria-label={`মুছুন ${p.name}`}
                                        >
                                            <Trash2 size={14} />
                                        </button>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>

            {data && totalPages > 1 && (
                <nav className="flex flex-wrap items-center justify-center gap-1 sm:gap-2">
                    {Array.from({ length: totalPages }).map((_, i) => {
                        const n = i + 1;
                        const next = new URLSearchParams(params);
                        next.set('page', String(n));
                        const active = n === page;
                        return (
                            <button
                                type="button"
                                key={n}
                                onClick={() => setParams(next)}
                                className={`min-w-[32px] sm:min-w-[36px] rounded px-2 sm:px-3 py-1.5 text-xs sm:text-sm font-semibold transition ${
                                    active ? 'bg-[var(--brand)] text-white' : 'bg-white text-black/70 hover:bg-[var(--brand)]/10'
                                }`}
                            >
                                {n}
                            </button>
                        );
                    })}
                </nav>
            )}

            <Modal
                open={!!confirm}
                onClose={() => setConfirm(null)}
                title="পণ্য মুছবেন?"
                footer={<>
                    <Button variant="ghost" onClick={() => setConfirm(null)}>বাতিল</Button>
                    <Button variant="danger" onClick={del} disabled={busy}>মুছুন</Button>
                </>}
            >
                <p>এই পণ্য স্থায়ীভাবে মুছে যাবে: <strong>{confirm?.name}</strong></p>
            </Modal>
        </div>
    );
}