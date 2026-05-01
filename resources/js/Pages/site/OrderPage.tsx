import { useEffect, useState } from 'react';
import { usePage, router } from '@inertiajs/react';
import { toast } from 'sonner';
import type { Order, Product, ProductsResponse } from '@/types/api';
import { apiGet, apiPost } from '@/lib/api';
import { Spinner } from '@/Components/ui/Spinner';
import { Button } from '@/Components/ui/Button';
import { Input, Textarea, Label } from '@/Components/ui/Input';
import { useSettings } from '@/providers/SettingsProvider';
import { formatBDT } from '@/lib/format';

interface PageProps {
    slug?: string;
}

export default function OrderPage() {
    const { props } = usePage<PageProps>();
    const slug = props.slug ?? '';
    const { settings } = useSettings();
    const [product, setProduct] = useState<Product | null>(null);
    const [name, setName] = useState('');
    const [phone, setPhone] = useState('');
    const [address, setAddress] = useState('');
    const [shipping, setShipping] = useState<'inside' | 'outside'>('inside');
    const [qty, setQty] = useState(1);
    const [submitting, setSubmitting] = useState(false);
    const [success, setSuccess] = useState<string | null>(null);

    useEffect(() => {
        if (!slug) return;
        apiGet<ProductsResponse>(`/products?search=${encodeURIComponent(slug)}`).then((r) => {
            const p = r.items.find((x) => x.slug === slug);
            setProduct(p ?? null);
        });
    }, [slug]);

    if (!product) return <div className="flex justify-center py-20"><Spinner /></div>;

    const shippingCost = shipping === 'inside' ? settings?.shippingInside ?? 80 : settings?.shippingOutside ?? 150;
    const total = product.price * qty + shippingCost;

    const submit = async () => {
        if (!name.trim() || !phone.trim() || !address.trim()) {
            toast.error('সব তথ্য পূরণ করুন');
            return;
        }
        setSubmitting(true);
        try {
            const res = await apiPost<{ order: Order }>('/orders', {
                name, phone, address, shipping,
                items: [{
                    productId: product.id,
                    productName: product.name,
                    productImage: product.images?.[0]?.url,
                    quantity: qty,
                    unitPrice: product.price,
                }],
            });
            setSuccess(res.order.id);
            toast.success('অর্ডার গ্রহণ হয়েছে');
        } catch (e) {
            toast.error(e instanceof Error ? e.message : 'অর্ডার ব্যর্থ');
        } finally {
            setSubmitting(false);
        }
    };

    if (success) {
        return (
            <div className="max-w-xl mx-auto px-4 py-12 text-center bg-white rounded-xl border my-6">
                <h1 className="text-2xl font-bold text-green-600">ধন্যবাদ!</h1>
                <p className="mt-2">অর্ডার আইডি: <code className="bg-black/5 px-2 py-1 rounded">{success}</code></p>
            </div>
        );
    }

    return (
        <div className="max-w-2xl mx-auto px-4 py-6">
            <h1 className="text-4xl font-bold mb-8">অর্ডার করুন</h1>
            <div className="bg-white p-6 rounded-xl border space-y-6">
                <div className="flex gap-3">
                    {product.images?.[0] && <img src={product.images[0].url} alt={product.name} className="w-28 h-32 object-cover rounded" />}
                    <div>
                        <h2 className="font-bold text-2xl">{product.name}</h2>
                        <p className="text-[var(--brand)] font-extrabold text-3xl">{formatBDT(product.price)}</p>
                    </div>
                </div>
                <div><Label className="font-bold text-xl mb-3">নাম</Label><Input value={name} onChange={(e) => setName(e.target.value)} className="text-xl py-4 px-4 font-bold" /></div>
                <div><Label className="font-bold text-xl mb-3">মোবাইল</Label><Input value={phone} onChange={(e) => setPhone(e.target.value)} className="text-xl py-4 px-4 font-bold" /></div>
                <div><Label className="font-bold text-xl mb-3">ঠিকানা</Label><Textarea value={address} onChange={(e) => setAddress(e.target.value)} className="text-xl py-4 px-4 font-bold" /></div>
                <div className="flex items-center gap-3">
                    <Label className="font-bold text-xl">পরিমাণ:</Label>
                    <Input type="number" min={1} value={qty} onChange={(e) => setQty(Math.max(1, parseInt(e.target.value, 10) || 1))} className="w-28 text-xl py-4 px-4 font-bold" />
                </div>
                <div>
                    <Label className="font-bold text-xl mb-3 block">ডেলিভারি</Label>
                    <div className="space-y-3">
                        <label className="flex gap-2 text-xl font-bold"><input type="radio" checked={shipping === 'inside'} onChange={() => setShipping('inside')} />ঢাকার ভিতরে — {formatBDT(settings?.shippingInside ?? 80)}</label>
                        <label className="flex gap-2 text-xl font-bold"><input type="radio" checked={shipping === 'outside'} onChange={() => setShipping('outside')} />ঢাকার বাইরে — {formatBDT(settings?.shippingOutside ?? 150)}</label>
                    </div>
                </div>
                <div className="border-t pt-4 flex justify-between font-bold text-2xl"><span>মোট</span><span className="text-[var(--brand)] text-3xl">{formatBDT(total)}</span></div>
                <Button className="w-full text-2xl py-5 font-bold" onClick={submit} disabled={submitting}>{submitting ? 'অর্ডার দেওয়া হচ্ছে…' : 'অর্ডার নিশ্চিত করুন'}</Button>
            </div>
        </div>
    );
}