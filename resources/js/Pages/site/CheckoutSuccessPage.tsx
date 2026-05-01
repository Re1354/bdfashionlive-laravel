import { useEffect, useState } from 'react';
import { usePage, Link } from '@inertiajs/react';
import { CheckCircle } from 'lucide-react';
import type { Order } from '@/types/api';
import { apiGet } from '@/lib/api';
import { formatBDT } from '@/lib/format';

interface PageProps {
    orderId?: string;
}

export default function CheckoutSuccessPage() {
    const { props } = usePage<PageProps>();
    const id = props.orderId ?? '';
    const [order, setOrder] = useState<Order | null>(null);

    useEffect(() => {
        if (!id) return;
        apiGet<{ order: Order }>(`/orders/${id}`).then((d) => setOrder(d.order)).catch(() => {});
    }, [id]);

    return (
        <div className="mx-auto w-full max-w-2xl px-4 py-10">
            <section className="rounded-2xl bg-white p-6 shadow-sm sm:p-8">
                <div className="flex items-center gap-3">
                    <CheckCircle className="text-green-500" size={32} />
                    <p className="text-sm font-semibold uppercase tracking-wide text-[var(--brand)]">Thank you!</p>
                </div>
                <h1 className="mt-1 text-3xl font-bold">অর্ডার গ্রহণ করা হয়েছে</h1>
                <p className="mt-3 text-sm text-black/70">
                    আপনার অর্ডার আইডি: <span className="font-mono font-semibold">{id}</span>
                </p>
                <p className="mt-1 text-sm text-black/70">আমরা শীঘ্রই যোগাযোগ করবো।</p>

                {order && (
                    <div className="mt-5 rounded-lg border border-[var(--brand)]/20 bg-[#fff8fc] p-4">
                        <div className="flex justify-between text-sm"><span>Subtotal</span><span>{formatBDT(order.subtotal)}</span></div>
                        <div className="flex justify-between text-sm"><span>Shipping</span><span>{formatBDT(order.shippingCost)}</span></div>
                        <div className="mt-2 flex justify-between text-base font-bold"><span>Total</span><span>{formatBDT(order.total)}</span></div>
                    </div>
                )}

                <Link href="/" className="mt-6 inline-block rounded-md bg-[var(--brand)] px-5 py-2.5 font-semibold text-white hover:bg-[var(--brand-strong)]">
                    শপিং চালিয়ে যান
                </Link>
            </section>
        </div>
    );
}