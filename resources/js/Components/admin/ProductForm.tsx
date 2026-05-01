import { usePage, router } from '@inertiajs/react';
import { Clock, Zap } from 'lucide-react';
import { toast } from 'sonner';
import type { Category, Product } from '@/types/api';
import { apiPost, apiPut } from '@/lib/api';
import { Button } from '@/Components/ui/Button';
import { Input, Label, Textarea } from '@/Components/ui/Input';
import { MultiImageUploader } from '@/Components/admin/ImageUploader';
import { RichTextEditor } from '@/Components/admin/RichTextEditor';
import { useState, useEffect } from 'react';

interface Props {
    product?: Product;
}

function toLocalInput(value: string | null | undefined): string {
    if (!value) return '';
    const d = new Date(value);
    if (Number.isNaN(d.getTime())) return '';
    const pad = (n: number) => String(n).padStart(2, '0');
    return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

export function ProductForm({ product }: Props) {
    const { categories: initialCategories } = usePage().props as { categories: Category[] };
    const [categories] = useState<Category[]>(initialCategories ?? []);

    const [name, setName] = useState(product?.name ?? '');
    const [slug, setSlug] = useState(product?.slug ?? '');
    const [code, setCode] = useState(product?.code ?? '');
    const [price, setPrice] = useState(product?.price ?? 0);
    const [oldPrice, setOldPrice] = useState(product?.oldPrice ?? 0);
    const [onSale, setOnSale] = useState(product?.onSale ?? true);
    const [featured, setFeatured] = useState(product?.featured ?? false);
    const [categoryId, setCategoryId] = useState(product?.categoryId ?? '');
    const [description, setDescription] = useState(product?.description ?? '');
    const [images, setImages] = useState<string[]>(product?.images?.map((i) => i.url) ?? []);
    const [flashOfferEnabled, setFlashOfferEnabled] = useState(product?.flashOfferEnabled ?? false);
    const [flashOfferEndsAt, setFlashOfferEndsAt] = useState(toLocalInput(product?.flashOfferEndsAt));
    const [soldCounterEnabled, setSoldCounterEnabled] = useState(product?.soldCounterEnabled ?? false);
    const [soldCounterText, setSoldCounterText] = useState(product?.soldCounterText ?? '50+ sold in last 1 hour');

    const submit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (!name.trim()) {
            toast.error('নাম দরকার');
            return;
        }
        const body = {
            name,
            slug: slug || undefined,
            code: code || undefined,
            price,
            oldPrice: oldPrice || undefined,
            onSale,
            featured,
            categoryId: categoryId || undefined,
            description,
            images,
            flashOfferEnabled,
            flashOfferEndsAt: flashOfferEnabled && flashOfferEndsAt ? new Date(flashOfferEndsAt).toISOString() : null,
            soldCounterEnabled,
            soldCounterText: soldCounterEnabled ? soldCounterText : null,
        };

        try {
            if (product) {
                await apiPut(`/products/${product.id}`, body);
                toast.success('আপডেট হয়েছে');
            } else {
                await apiPost('/products', body);
                toast.success('তৈরি হয়েছে');
            }
            router.visit('/admin/products');
        } catch (e) {
            toast.error(e instanceof Error ? e.message : 'সংরক্ষণ ব্যর্থ');
        }
    };

    return (
        <form onSubmit={submit} className="max-w-3xl space-y-4">
            <div className="grid gap-4 sm:grid-cols-2">
                <div><Label>নাম</Label><Input value={name} onChange={(e) => setName(e.target.value)} required /></div>
                <div><Label>স্ল্যাগ (অপশনাল)</Label><Input value={slug} onChange={(e) => setSlug(e.target.value)} /></div>
                <div><Label>কোড</Label><Input value={code ?? ''} onChange={(e) => setCode(e.target.value)} /></div>
                <div>
                    <Label>ক্যাটাগরি</Label>
                    <select value={categoryId ?? ''} onChange={(e) => setCategoryId(e.target.value)} className="w-full rounded-md border border-black/15 bg-white px-3 py-2">
                        <option value="">— কোনো ক্যাটাগরি নয় —</option>
                        {categories.map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
                    </select>
                </div>
                <div><Label>মূল্য</Label><Input type="number" min={0} value={price} onChange={(e) => setPrice(parseInt(e.target.value, 10) || 0)} required /></div>
                <div><Label>পূর্বের মূল্য (অপশনাল)</Label><Input type="number" min={0} value={oldPrice ?? 0} onChange={(e) => setOldPrice(parseInt(e.target.value, 10) || 0)} /></div>
            </div>

            <div className="flex flex-wrap gap-4">
                <label className="flex items-center gap-2"><input type="checkbox" checked={onSale} onChange={(e) => setOnSale(e.target.checked)} /> সেলে আছে</label>
                <label className="flex items-center gap-2"><input type="checkbox" checked={featured} onChange={(e) => setFeatured(e.target.checked)} /> ফিচার্ড</label>
            </div>

            <fieldset className="rounded-xl border border-amber-200 bg-amber-50/50 p-4">
                <legend className="flex items-center gap-1.5 px-2 text-sm font-semibold text-amber-700">
                    <Zap size={14} /> Sold-recently badge
                </legend>
                <label className="flex items-center gap-2 text-sm">
                    <input type="checkbox" checked={soldCounterEnabled} onChange={(e) => setSoldCounterEnabled(e.target.checked)} />
                    Show on product page
                </label>
                {soldCounterEnabled && (
                    <div className="mt-3">
                        <Label>Badge text</Label>
                        <Input value={soldCounterText} onChange={(e) => setSoldCounterText(e.target.value)} placeholder="50+ sold in last 1 hour" />
                        <p className="mt-1 text-xs text-black/55">Tip: keep it short. Shown with a ⚡ icon above the price.</p>
                    </div>
                )}
            </fieldset>

            <fieldset className="rounded-xl border border-rose-200 bg-rose-50/50 p-4">
                <legend className="flex items-center gap-1.5 px-2 text-sm font-semibold text-rose-700">
                    <Clock size={14} /> Flash offer countdown
                </legend>
                <label className="flex items-center gap-2 text-sm">
                    <input type="checkbox" checked={flashOfferEnabled} onChange={(e) => setFlashOfferEnabled(e.target.checked)} />
                    Show on product page
                </label>
                {flashOfferEnabled && (
                    <div className="mt-3">
                        <Label>Ends at</Label>
                        <Input
                            type="datetime-local"
                            value={flashOfferEndsAt}
                            onChange={(e) => setFlashOfferEndsAt(e.target.value)}
                            required
                        />
                        <p className="mt-1 text-xs text-black/55">Live countdown shows until this date/time, then hides automatically.</p>
                    </div>
                )}
            </fieldset>

            <MultiImageUploader value={images} onChange={setImages} />

            <div>
                <Label>বিবরণ</Label>
                <RichTextEditor value={description} onChange={setDescription} />
            </div>

            <div className="flex gap-2">
                <Button type="submit">{product ? 'আপডেট' : 'তৈরি করুন'}</Button>
                <Button type="button" variant="ghost" onClick={() => router.visit('/admin/products')}>বাতিল</Button>
            </div>
        </form>
    );
}