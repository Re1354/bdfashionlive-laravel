import { useState } from 'react';
import { Link, router } from '@inertiajs/react';
import { ShieldCheck, Trash2, X } from 'lucide-react';
import { toast } from 'sonner';
import type { Order } from '@/types/api';
import { useCartCtx } from '@/providers/CartProvider';
import { useSettings } from '@/providers/SettingsProvider';
import { apiPost } from '@/lib/api';
import { formatBDT } from '@/lib/format';

export default function CheckoutPage() {
    const { items, subtotal, remove, setQuantity, clear } = useCartCtx();
    const { settings } = useSettings();
    const [name, setName] = useState('');
    const [phone, setPhone] = useState('');
    const [address, setAddress] = useState('');
    const [shipping, setShipping] = useState<'inside' | 'outside'>('inside');
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const [zoomedImage, setZoomedImage] = useState<string | null>(null);

    const shippingInside = settings?.shippingInside ?? 80;
    const shippingOutside = settings?.shippingOutside ?? 150;
    const shippingCost = shipping === 'inside' ? shippingInside : shippingOutside;
    const total = subtotal + shippingCost;

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setError(null);
        if (items.length === 0) {
            setError('আপনার কার্ট খালি।');
            return;
        }
        setSubmitting(true);
        try {
            const res = await apiPost<{ order: Order }>('/orders', {
                name,
                phone,
                address,
                shipping,
                items: items.map((i) => ({
                    productId: i.productId,
                    productName: i.name,
                    productImage: i.image,
                    quantity: i.quantity,
                    unitPrice: i.price,
                })),
            });
            clear();
            router.get(`/checkout/success/${res.order.id}`);
            toast.success('অর্ডার সফল হয়েছে');
        } catch (e) {
            setError(e instanceof Error ? e.message : 'অর্ডার ব্যর্থ');
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <>
            {zoomedImage && (
                <div
                    className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4"
                    onClick={() => setZoomedImage(null)}
                >
                    <button
                        type="button"
                        aria-label="Close zoom"
                        className="absolute right-4 top-4 grid h-10 w-10 place-items-center rounded-full bg-white/20 text-white transition hover:bg-white/40"
                        onClick={() => setZoomedImage(null)}
                    >
                        <X size={18} />
                    </button>
                    <div className="relative max-h-[90vh] w-full max-w-lg overflow-hidden rounded-xl" onClick={(e) => e.stopPropagation()}>
                        <img src={zoomedImage} alt="Zoomed" className="h-auto w-full object-contain" />
                    </div>
                </div>
            )}

            <div className="mx-auto w-full max-w-5xl px-4 py-6">
                <p className="mb-5 text-center text-xl font-bold leading-7 sm:text-2xl">
                    অর্ডারটি কনফার্ম করতে ফর্মটি সঠিক ভাবে পূরণ করে নিচের{' '}
                    <span className="text-[var(--brand)] underline">অর্ডার কনফার্ম করুন</span> বাটনে ক্লিক করুন।
                </p>

                <form onSubmit={handleSubmit} className="grid gap-6 md:grid-cols-[1fr_1.1fr]">
                    <section className="rounded-xl bg-white p-5 shadow-sm">
                        <h2 className="mb-4 text-3xl font-bold">Billing details</h2>
                        <div className="grid gap-5">
                            <div>
                                <label className="mb-3 block text-xl font-bold">
                                    আপনার নাম <span className="text-[var(--brand)]">*</span>
                                </label>
                                <input
                                    type="text"
                                    required
                                    value={name}
                                    onChange={(e) => setName(e.target.value)}
                                    className="w-full rounded-md border border-black/20 px-4 py-4 text-xl font-bold focus:border-[var(--brand)] focus:outline-none"
                                />
                            </div>
                            <div>
                                <label className="mb-3 block text-xl font-bold">
                                    মোবাইল নাম্বার <span className="text-[var(--brand)]">*</span>
                                </label>
                                <input
                                    type="tel"
                                    required
                                    value={phone}
                                    onChange={(e) => setPhone(e.target.value)}
                                    placeholder="১১ ডিজিটের হাইফেন ছাড়া লিখুন"
                                    className="w-full rounded-md border border-black/20 px-4 py-4 text-xl font-bold focus:border-[var(--brand)] focus:outline-none"
                                />
                            </div>
                            <div>
                                <label className="mb-3 block text-xl font-bold">
                                    সম্পূর্ণ ঠিকানা <span className="text-[var(--brand)]">*</span>
                                </label>
                                <input
                                    type="text"
                                    required
                                    value={address}
                                    onChange={(e) => setAddress(e.target.value)}
                                    placeholder="গ্রাম, জেলা, থানা বিস্তারিত দিন"
                                    className="w-full rounded-md border border-black/20 px-4 py-4 text-xl font-bold focus:border-[var(--brand)] focus:outline-none"
                                />
                            </div>
                        </div>

                        <div className="mt-6">
                            <h3 className="mb-4 text-2xl font-bold">Shipping</h3>
                            <div className="grid gap-3">
                                <label className="flex cursor-pointer items-center justify-between rounded-md border border-black/10 px-4 py-4 transition hover:border-[var(--brand)]/40">
                                    <span className="flex items-center gap-2 text-xl font-bold">
                                        <input
                                            type="radio"
                                            name="shipping"
                                            checked={shipping === 'inside'}
                                            onChange={() => setShipping('inside')}
                                            className="accent-[var(--brand)]"
                                        />
                                        ঢাকা সিটির ভেতরে:
                                    </span>
                                    <span className="text-xl font-bold">{formatBDT(shippingInside)}</span>
                                </label>
                                <label className="flex cursor-pointer items-center justify-between rounded-md border border-black/10 px-4 py-4 transition hover:border-[var(--brand)]/40">
                                    <span className="flex items-center gap-2 text-xl font-bold">
                                        <input
                                            type="radio"
                                            name="shipping"
                                            checked={shipping === 'outside'}
                                            onChange={() => setShipping('outside')}
                                            className="accent-[var(--brand)]"
                                        />
                                        ঢাকা সিটির বাইরে:
                                    </span>
                                    <span className="text-xl font-bold">{formatBDT(shippingOutside)}</span>
                                </label>
                            </div>
                        </div>
                    </section>

                    <section className="rounded-xl bg-white p-5 shadow-sm">
                        <h2 className="mb-4 text-3xl font-bold">Your order</h2>

                        {items.length === 0 ? (
                            <p className="py-8 text-center text-sm text-black/60">
                                আপনার কার্ট খালি।{' '}
                                <Link href="/" className="font-semibold text-[var(--brand)] underline">
                                    শপিং চালিয়ে যান
                                </Link>
                            </p>
                        ) : (
                            <ul className="flex flex-col gap-3">
                                {items.map((item) => (
                                    <li
                                        key={item.productId}
                                        className="grid grid-cols-[56px_1fr_auto] items-center gap-3 border-b border-black/10 pb-3"
                                    >
                                        <button
                                            type="button"
                                            aria-label={`Zoom image of ${item.name}`}
                                            className="relative h-14 w-14 overflow-hidden rounded-md border border-black/10 transition hover:opacity-80"
                                            onClick={() => item.image && setZoomedImage(item.image)}
                                        >
                                            <img
                                                src={item.image ?? '/product.png'}
                                                alt={item.name}
                                                className="absolute inset-0 h-full w-full object-cover"
                                            />
                                        </button>
                                        <div className="min-w-0">
                                            <p className="line-clamp-2 text-lg font-semibold leading-6">{item.name}</p>
                                            <div className="mt-1 flex items-center gap-2 text-base">
                                                <label className="text-black/55 font-semibold">Qty:</label>
                                                <input
                                                    type="number"
                                                    min={1}
                                                    value={item.quantity}
                                                    onChange={(e) =>
                                                        setQuantity(item.productId, Math.max(1, Number(e.target.value) || 1))
                                                    }
                                                    className="w-16 rounded border border-black/15 px-2 py-1 text-base font-bold"
                                                />
                                                <span className="text-black/55 font-semibold">× {formatBDT(item.price)}</span>
                                            </div>
                                        </div>
                                        <div className="flex flex-col items-end gap-1">
                                            <p className="whitespace-nowrap text-lg font-bold">
                                                {formatBDT(item.quantity * item.price)}
                                            </p>
                                            <button
                                                type="button"
                                                onClick={() => remove(item.productId)}
                                                className="flex items-center gap-1 text-sm text-[#d94a45] hover:underline font-semibold"
                                            >
                                                <Trash2 size={14} />
                                                remove
                                            </button>
                                        </div>
                                    </li>
                                ))}
                            </ul>
                        )}

                        <div className="mt-5 space-y-3 border-t border-black/10 pt-4">
                            <div className="flex items-center justify-between text-lg">
                                <span className="text-black/60 font-semibold">Subtotal</span>
                                <span className="font-bold">{formatBDT(subtotal)}</span>
                            </div>
                            <div className="flex items-center justify-between text-lg">
                                <span className="text-black/60 font-semibold">Shipping</span>
                                <span className="font-bold">{formatBDT(shippingCost)}</span>
                            </div>
                            <div className="flex items-center justify-between text-2xl font-bold">
                                <span>Total</span>
                                <span className="text-[var(--brand)]">{formatBDT(total)}</span>
                            </div>
                        </div>

                        <p className="mt-4 flex items-center justify-center gap-2 text-center text-base leading-6 text-black/70 font-semibold">
                            <ShieldCheck size={14} className="text-emerald-500" />
                            অগ্রিম ছাড়া অর্ডার করুন — পণ্য হাতে পেয়ে পেমেন্ট করুন
                        </p>

                        {error && (
                            <p className="mt-3 rounded-md bg-[#ffe4ec] px-3 py-2 text-center text-sm font-semibold text-[var(--brand-strong)]">
                                {error}
                            </p>
                        )}

                        <button
                            type="submit"
                            disabled={submitting || items.length === 0}
                            className="mt-3 w-full rounded-lg bg-[var(--brand)] py-3 text-base font-bold text-white shadow transition hover:bg-[var(--brand-strong)] disabled:opacity-60"
                        >
                            {submitting ? 'Processing...' : `অর্ডার কনফার্ম করুন ${formatBDT(total)}`}
                        </button>
                    </section>
                </form>
            </div>
        </>
    );
}