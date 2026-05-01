import { useState } from 'react';
import { Link, router } from '@inertiajs/react';
import type { Product } from '@/types/api';
import { toast } from 'sonner';
import { useCartCtx } from '@/providers/CartProvider';
import { formatBDT } from '@/lib/format';

export function ProductCard({ product }: { product: Product }) {
    const { add } = useCartCtx();
    const images = product.images?.length ? product.images : [{ id: 'fallback', url: '/product.png', order: 0, productId: '' }];
    const [selectedIdx, setSelectedIdx] = useState(0);
    const selectedImage = images[selectedIdx]?.url ?? '/product.png';
    
    const discount = product.oldPrice && product.oldPrice > product.price
        ? Math.round(((product.oldPrice - product.price) / product.oldPrice) * 100)
        : null;

    const buyNow = (e: React.MouseEvent) => {
        e.preventDefault();
        e.stopPropagation();
        add({
            productId: product.id,
            slug: product.slug,
            name: product.name,
            image: selectedImage,
            price: product.price,
            quantity: 1,
        });
        toast.success('কার্টে যোগ হয়েছে');
        router.visit('/checkout');
    };

    return (
        <div className="bg-white rounded-xl overflow-hidden shadow-sm hover:shadow-md transition">
            <Link href={`/product/${product.slug}`} className="block group">
                <div className="relative aspect-[3/4] bg-gray-100 overflow-hidden">
                    <img
                        src={selectedImage}
                        alt={product.name}
                        loading="lazy"
                        className="absolute inset-0 w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                    {discount !== null && (
                        <div className="absolute top-2 left-2 bg-[var(--brand)] text-white text-xs font-bold px-2 py-1 rounded">
                            -{discount}%
                        </div>
                    )}
                </div>
            </Link>

            {images.length > 1 && (
                <div className="px-3 pt-2 grid grid-cols-3 gap-1">
                    {images.slice(0, 3).map((img, idx) => {
                        const active = idx === selectedIdx;
                        return (
                            <button
                                key={`${img.id}-${idx}`}
                                type="button"
                                onClick={() => setSelectedIdx(idx)}
                                className={`relative aspect-square overflow-hidden rounded border transition ${active ? 'border-[var(--brand)] border-2' : 'border-black/10'}`}
                                aria-label={`Show image ${idx + 1}`}
                            >
                                <img src={img.url} alt="" className="absolute inset-0 h-full w-full object-cover" />
                            </button>
                        );
                    })}
                </div>
            )}

            <div className="p-3">
                <Link href={`/product/${product.slug}`} className="block">
                    <h3 className="text-sm font-medium line-clamp-2 min-h-[2.5em]">{product.name}</h3>
                </Link>
                <div className="mt-2 flex items-baseline gap-2">
                    <span className="text-[var(--brand)] font-bold">{formatBDT(product.price)}</span>
                    {product.oldPrice && (
                        <span className="text-xs text-black/50 line-through">{formatBDT(product.oldPrice)}</span>
                    )}
                </div>
                <button
                    type="button"
                    onClick={buyNow}
                    className="mt-3 w-full rounded-md bg-[var(--brand)] px-3 py-2 text-sm font-semibold text-white transition hover:bg-[var(--brand-strong)]"
                >
                    এখনই কিনুন
                </button>
            </div>
        </div>
    );
}