import { useEffect, useState } from 'react';
import { usePage } from '@inertiajs/react';
import type { Category, ProductsResponse } from '@/types/api';
import { apiGet } from '@/lib/api';
import { ProductGrid } from '@/Components/site/ProductGrid';
import { Spinner } from '@/Components/ui/Spinner';

const PAGE_SIZE = 16;

interface PageProps {
    category?: Category;
}

export default function CategoryPage() {
    const { props } = usePage<PageProps>();
    const slug = props.category?.slug ?? '';
    const initialCategory = props.category ?? null;

    const [category, setCategory] = useState<Category | null>(initialCategory);
    const [data, setData] = useState<ProductsResponse | null>(null);
    const [loading, setLoading] = useState(true);
    const [page, setPage] = useState(1);

    useEffect(() => {
        if (!slug) return;
        if (category && category.slug === slug) return;
        apiGet<{ items: Category[] }>('/categories').then((r) => {
            setCategory(r.items.find((c) => c.slug === slug) ?? null);
        });
    }, [slug]);

    useEffect(() => {
        if (!slug) return;
        setLoading(true);
        apiGet<ProductsResponse>(`/products?category=${slug}&page=${page}&pageSize=${PAGE_SIZE}`)
            .then(setData)
            .finally(() => setLoading(false));
    }, [slug, page]);

    const totalPages = data ? Math.max(1, Math.ceil(data.total / data.pageSize)) : 1;

    return (
        <div className="max-w-7xl mx-auto px-4 py-6">
            <h1 className="text-2xl font-bold mb-4">{category?.name ?? slug}</h1>
            {loading && !data ? (
                <div className="flex justify-center py-20"><Spinner /></div>
            ) : (
                <ProductGrid items={data?.items ?? []} page={page} totalPages={totalPages} basePath={`/category/${slug}`} />
            )}
        </div>
    );
}