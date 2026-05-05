import { useState } from "react";
import { usePage } from "@inertiajs/react";
import type { PageProps as InertiaPageProps } from "@inertiajs/core";
import { toast } from "sonner";
import type { Order, OrderStatus } from "@/types/api";
import { apiPatch } from "@/lib/api";
import { Spinner } from "@/Components/ui/Spinner";
import { Button } from "@/Components/ui/Button";
import { formatBDT } from "@/lib/format";
import { Modal } from "@/Components/ui/Modal";

const STATUSES: OrderStatus[] = [
    "pending",
    "confirmed",
    "shipped",
    "delivered",
    "cancelled",
];

interface PageProps extends InertiaPageProps {
    order: Order;
}

export default function OrderDetailPage() {
    const { order } = usePage<PageProps>().props;
    const [status, setStatus] = useState<OrderStatus>(
        order?.status ?? "pending",
    );
    const [preview, setPreview] = useState<"pdf" | "excel" | null>(null);

    const exportUrl = (format: "pdf" | "excel", inline = false) => {
        const params = new URLSearchParams({ format });
        if (inline) params.set("inline", "1");
        return `/api/orders/${order.id}/export?${params.toString()}`;
    };

    if (!order) {
        return (
            <div className="flex justify-center py-20">
                <Spinner />
            </div>
        );
    }

    const save = async () => {
        try {
            await apiPatch(`/orders/${order.id}`, { status });
            toast.success("Status updated");
        } catch (e) {
            toast.error(e instanceof Error ? e.message : "Update failed");
        }
    };

    return (
        <div className="space-y-5">
            <div>
                <h1 className="text-2xl font-bold md:text-3xl">Order</h1>
                <p className="mt-1 font-mono text-sm text-black/55">
                    #{order.id}
                </p>
            </div>

            <div className="grid gap-5 md:grid-cols-[1.2fr_1fr]">
                <section className="rounded-xl bg-white p-5 shadow-sm">
                    <h2 className="mb-3 text-lg font-bold">Items</h2>
                    <ul className="divide-y divide-black/5">
                        {order.items?.map((it, i) => (
                            <li
                                key={it.id ?? i}
                                className="grid grid-cols-[56px_1fr_auto] items-center gap-3 py-3"
                            >
                                <div className="relative h-14 w-14 overflow-hidden rounded-md bg-black/5">
                                    <img
                                        src={it.productImage ?? "/product.png"}
                                        alt={it.productName}
                                        className="absolute inset-0 h-full w-full object-cover"
                                    />
                                </div>
                                <div className="min-w-0">
                                    <p className="line-clamp-2 text-sm">
                                        {it.productName}
                                    </p>
                                    <p className="text-xs text-black/55">
                                        {it.quantity} ×{" "}
                                        {formatBDT(it.unitPrice)}
                                    </p>
                                </div>
                                <p className="text-sm font-semibold">
                                    {formatBDT(it.quantity * it.unitPrice)}
                                </p>
                            </li>
                        ))}
                    </ul>
                    <div className="mt-3 space-y-1 border-t border-black/10 pt-3 text-sm">
                        <div className="flex justify-between">
                            <span>Subtotal</span>
                            <span>{formatBDT(order.subtotal)}</span>
                        </div>
                        <div className="flex justify-between">
                            <span>Shipping ({order.shipping})</span>
                            <span>{formatBDT(order.shippingCost)}</span>
                        </div>
                        <div className="flex justify-between text-base font-bold">
                            <span>Total</span>
                            <span>{formatBDT(order.total)}</span>
                        </div>
                    </div>
                </section>

                <section className="space-y-5">
                    <div className="rounded-xl bg-white p-5 shadow-sm">
                        <h2 className="mb-3 text-lg font-bold">Customer</h2>
                        <p className="text-sm">
                            <strong>{order.name}</strong>
                        </p>
                        <p className="text-sm text-black/70">{order.phone}</p>
                        <p className="mt-1 text-sm text-black/70">
                            {order.address}
                        </p>
                        {order.createdAt && (
                            <p className="mt-2 text-xs text-black/55">
                                Placed on{" "}
                                {new Date(order.createdAt).toLocaleString()}
                            </p>
                        )}
                    </div>

                    <div className="rounded-xl bg-white p-5 shadow-sm">
                        <div className="mb-3 flex items-center justify-between gap-4">
                            <h2 className="shrink-0 text-lg font-bold">
                                Status
                            </h2>
                            <div className="flex shrink-0 gap-2">
                                <button
                                    onClick={() => setPreview("pdf")}
                                    className="rounded bg-red-50 px-3 py-1.5 text-xs font-semibold text-red-600 hover:bg-red-100"
                                >
                                    View PDF
                                </button>
                                <button
                                    onClick={() => setPreview("excel")}
                                    className="rounded bg-green-50 px-3 py-1.5 text-xs font-semibold text-green-700 hover:bg-green-100"
                                >
                                    View Excel
                                </button>
                            </div>
                        </div>
                        <div className="flex gap-2">
                            <select
                                value={status}
                                onChange={(e) =>
                                    setStatus(e.target.value as OrderStatus)
                                }
                                className="flex-1 rounded-md border border-black/15 bg-white px-3 py-2 text-sm capitalize"
                            >
                                {STATUSES.map((s) => (
                                    <option key={s} value={s}>
                                        {s}
                                    </option>
                                ))}
                            </select>
                            <Button onClick={save}>Save</Button>
                        </div>
                    </div>
                </section>
            </div>

            <Modal
                open={!!preview}
                onClose={() => setPreview(null)}
                title={
                    <div className="flex items-center justify-between gap-4 w-full pr-4">
                        <span>
                            {preview === "pdf" ? "Order PDF" : "Order Excel"}
                        </span>
                        <a
                            href={preview ? exportUrl(preview) : "#"}
                            download
                            className={`rounded px-4 py-1.5 text-sm font-semibold text-white ${preview === "pdf" ? "bg-red-600 hover:bg-red-700" : "bg-green-600 hover:bg-green-700"}`}
                        >
                            Download {preview === "pdf" ? "PDF" : "Excel"}
                        </a>
                    </div>
                }
                panelClassName="max-w-7xl w-[95vw]"
            >
                <div className="h-[85vh] w-full overflow-hidden rounded border bg-gray-50">
                    {preview && (
                        <iframe
                            src={exportUrl(preview, true)}
                            className="h-full w-full border-0"
                            title={
                                preview === "pdf"
                                    ? "Order PDF preview"
                                    : "Order Excel preview"
                            }
                        />
                    )}
                </div>
            </Modal>
        </div>
    );
}
