import { Link } from '@inertiajs/react';
import type { Product } from '@/types/api';
import { ProductCard } from './ProductCard';

interface Props {
    items: Product[];
    page?: number;
    totalPages?: number;
    basePath?: string;
}

export function ProductGrid({ items, page, totalPages, basePath = '/' }: Props) {
    if (!items.length) {
        return <p className="text-center py-12 text-black/60">কোনো পণ্য পাওয়া যায়নি।</p>;
    }
    return (
        <>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-4">
                {items.map((p) => <ProductCard key={p.id} product={p} />)}
            </div>
            {page !== undefined && totalPages !== undefined && totalPages > 1 && (
                <div className="mt-8 flex items-center justify-center gap-2">
                    {Array.from({ length: totalPages }).map((_, i) => {
                        const n = i + 1;
                        const active = n === page;
                        const href = n === 1 ? basePath : `${basePath}?page=${n}`;
                        return (
                            <Link
                                key={n}
                                href={href}
                                className={`min-w-[36px] h-9 px-3 grid place-items-center rounded-md text-sm font-medium ${active ? 'bg-[var(--brand)] text-white' : 'bg-white border border-black/15 hover:border-[var(--brand)]'}`}
                            >
                                {n}
                            </Link>
                        );
                    })}
                </div>
            )}
        </>
    );
}