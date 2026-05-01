import { useEffect, useState } from 'react';
import { usePage } from '@inertiajs/react';
import type { ProductsResponse, SiteSetting } from '@/types/api';
import { apiGet } from '@/lib/api';
import { ProductGrid } from '@/Components/site/ProductGrid';
import { Spinner } from '@/Components/ui/Spinner';

const PAGE_SIZE = 16;

interface PageProps {
    products?: import('@/types/api').Product[];
    productsTotal?: number;
    settings?: SiteSetting | null;
}

export default function HomePage() {
    const { props } = usePage<PageProps>();
    const boot = props.products ? { items: props.products, total: props.productsTotal ?? props.products.length, page: 1, pageSize: PAGE_SIZE } : null;
    const [data, setData] = useState<ProductsResponse | null>(boot);
    const [loading, setLoading] = useState(!boot);
    const settings = props.settings ?? null;

    useEffect(() => {
        if (boot) return;
        setLoading(true);
        apiGet<ProductsResponse>(`/products?page=1&pageSize=${PAGE_SIZE}`)
            .then(setData)
            .finally(() => setLoading(false));
    }, []);

    const totalPages = data ? Math.max(1, Math.ceil(data.total / data.pageSize)) : 1;

    return (
        <div className="max-w-7xl mx-auto px-4 py-6">
            {settings?.heroMessage && (
                <div className="bg-gradient-to-r from-[var(--brand)] to-[var(--brand-strong)] text-white rounded-xl p-6 mb-6">
                    <h1 className="text-xl md:text-2xl font-bold">{settings.heroMessage}</h1>
                </div>
            )}
            {loading && !data ? (
                <div className="flex justify-center py-20"><Spinner /></div>
            ) : (
                <ProductGrid items={data?.items ?? []} page={1} totalPages={totalPages} basePath="/" />
            )}
        </div>
    );
}