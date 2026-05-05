import { usePage } from "@inertiajs/react";
import type { PageProps as InertiaPageProps } from "@inertiajs/core";
import type { Product } from "@/types/api";
import { ProductForm } from "@/Components/admin/ProductForm";
import { Spinner } from "@/Components/ui/Spinner";

interface PageProps extends InertiaPageProps {
    product: Product;
}

export default function ProductEditPage() {
    const { product } = usePage<PageProps>().props;

    if (!product) {
        return (
            <div className="flex justify-center py-20">
                <Spinner />
            </div>
        );
    }

    return (
        <div className="space-y-4">
            <h1 className="text-2xl font-bold">পণ্য সম্পাদনা</h1>
            <ProductForm product={product} />
        </div>
    );
}
