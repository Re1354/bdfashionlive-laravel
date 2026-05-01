import { useEffect, useState } from 'react';
import { usePage, Link } from '@inertiajs/react';
import { CheckCircle2, Headphones, RotateCcw, ShieldCheck, Truck, Zap } from 'lucide-react';
import type { Product, ProductsResponse } from '@/types/api';
import { apiGet, ApiError } from '@/lib/api';
import { ProductGallery } from '@/Components/site/ProductGallery';
import { ProductTabs } from '@/Components/site/ProductTabs';
import { AddToCart } from '@/Components/site/AddToCart';
import { ProductCard } from '@/Components/site/ProductCard';
import { FlashCountdown } from '@/Components/site/FlashCountdown';
import { Spinner } from '@/Components/ui/Spinner';
import { formatBDT } from '@/lib/format';

interface PageProps {
    product?: Product;
    slug?: string;
}

export default function ProductPage() {
    const { props } = usePage<PageProps>();
    const slug = props.slug ?? '';

    const [product, setProduct] = useState<Product | null>(props.product ?? null);
    const [related, setRelated] = useState<Product[]>([]);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        if (!slug) return;
        if (product?.slug === slug) return;

        setProduct(null);
        setError(null);
        apiGet<{ product: Product }>(`/products/${encodeURIComponent(slug)}`)
            .then((d) => setProduct(d.product))
            .catch((e) => setError(e instanceof ApiError ? e.message : 'পণ্য পাওয়া যায়নি'));
    }, [slug]);

    useEffect(() => {
        if (!product?.categoryId) return;
        apiGet<ProductsResponse>(`/products?category=${product.category?.slug ?? ''}&pageSize=8`)
            .then((r) => setRelated(r.items.filter((p) => p.id !== product.id).slice(0, 8)))
            .catch(() => {});
    }, [product]);

    if (error) return <div className="mx-auto max-w-3xl py-20 text-center text-black/60">{error}</div>;
    if (!product) return <div className="flex justify-center py-20"><Spinner /></div>;

    const hasOldPrice = product.oldPrice != null && product.oldPrice > product.price;
    const discountPct = hasOldPrice ? Math.round(((product.oldPrice! - product.price) / product.oldPrice!) * 100) : 0;
    const youSave = hasOldPrice ? product.oldPrice! - product.price : 0;

    return (
        <div className="mx-auto w-full max-w-6xl px-4 py-4">
            <section className="rounded-xl bg-[#dde4ef] p-3">
                <div className="grid gap-3 lg:grid-cols-[1fr_1fr]">
                    <ProductGallery images={product.images ?? []} name={product.name} />

                    <div>
                        <h1 className="text-2xl font-bold leading-snug text-[#1a1a1a] md:text-3xl">{product.name}</h1>

                        <div className="mt-3 flex flex-wrap items-center gap-3 text-sm text-black/65">
                            {product.code && (
                                <span>SKU: <span className="font-bold text-black/85">{product.code}</span></span>
                            )}
                            <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-100 px-3 py-1 text-xs font-bold text-emerald-700">
                                <CheckCircle2 size={14} />
                                স্টকে আছে
                            </span>
                            {product.soldCounterEnabled && product.soldCounterText && (
                                <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-100 px-3 py-1 text-xs font-bold text-amber-700">
                                    <Zap size={14} className="fill-amber-500 text-amber-500" />
                                    {product.soldCounterText}
                                </span>
                            )}
                        </div>

                        {product.flashOfferEnabled && product.flashOfferEndsAt && (
                            <FlashCountdown endsAt={product.flashOfferEndsAt} />
                        )}

                        <div className="my-4 h-px border-t border-dashed border-black/15" />

                        <div className="rounded-xl border-2 border-dashed border-rose-300 bg-gradient-to-br from-rose-50 to-white p-5">
                            <div className="flex flex-wrap items-center gap-3">
                                <span className="text-3xl font-extrabold text-[var(--brand)] md:text-4xl">{formatBDT(product.price)}</span>
                                {hasOldPrice && (
                                    <span className="text-lg text-black/45 line-through md:text-xl">{formatBDT(product.oldPrice!)}</span>
                                )}
                                {discountPct > 0 && (
                                    <span className="rounded-full bg-[var(--brand)] px-3 py-1 text-xs font-bold text-white">-{discountPct}%</span>
                                )}
                            </div>
                            {youSave > 0 && (
                                <p className="mt-3 text-sm font-semibold text-emerald-700">
                                    আপনি সাশ্রয় করছেন: <span className="font-extrabold">{formatBDT(youSave)}</span>
                                </p>
                            )}
                        </div>

                        <div className="mt-4">
                            <AddToCart product={product} />
                        </div>

                        <div className="mt-5 grid grid-cols-1 gap-2 rounded-xl bg-[#f1f3f7] p-4 sm:grid-cols-2">
                            <TrustBadge icon={<Truck size={20} className="text-[var(--brand)]" />} title="নিরাপদ ডেলিভারি" subtitle="নির্ভরযোগ্য ডেলিভারি সেবা" />
                            <TrustBadge icon={<RotateCcw size={20} className="text-[var(--brand)]" />} title="সহজ রিটার্ন" subtitle="৩০ দিনের রিটার্ন পলিসি" />
                            <TrustBadge icon={<ShieldCheck size={20} className="text-[var(--brand)]" />} title="১০০% অরিজিনাল" subtitle="মান নিশ্চিত" />
                            <TrustBadge icon={<Headphones size={20} className="text-[var(--brand)]" />} title="২৪/৭ সাপোর্ট" subtitle="নিবেদিত সহায়তা" />
                        </div>

                        {product.category && (
                            <p className="mt-4 text-sm text-black/60">
                                ক্যাটাগরি:{' '}
                                <Link href={`/category/${product.category.slug}`} className="font-semibold text-[var(--brand)] hover:underline">
                                    {product.category.name}
                                </Link>
                            </p>
                        )}
                    </div>
                </div>
            </section>

            <ProductTabs productId={product.id} description={product.description} />

            {related.length > 0 && (
                <section className="mt-6">
                    <h3 className="mb-3 text-xl font-bold md:text-2xl">আরো পণ্য</h3>
                    <div className="grid grid-cols-2 gap-2.5 md:grid-cols-3 lg:grid-cols-4">
                        {related.map((p) => <ProductCard key={p.id} product={p} />)}
                    </div>
                </section>
            )}
        </div>
    );
}

function TrustBadge({ icon, title, subtitle }: { icon: React.ReactNode; title: string; subtitle: string }) {
    return (
        <div className="flex items-center gap-3">
            <div className="grid h-9 w-9 shrink-0 place-items-center rounded-md bg-white shadow-sm">{icon}</div>
            <div className="min-w-0">
                <p className="text-sm font-bold leading-tight text-black/85">{title}</p>
                <p className="text-xs text-black/55">{subtitle}</p>
            </div>
        </div>
    );
}