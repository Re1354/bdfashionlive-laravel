import { ProductForm } from '@/Components/admin/ProductForm';

export default function ProductNewPage() {
    return (
        <div className="space-y-4">
            <h1 className="text-2xl font-bold">নতুন পণ্য</h1>
            <ProductForm />
        </div>
    );
}