import { useState } from "react";
import { Link, usePage } from "@inertiajs/react";
import type { Order, OrderStatus } from "@/types/api";
import { Spinner } from "@/Components/ui/Spinner";
import { formatBDT } from "@/lib/format";
import { Modal } from "@/Components/ui/Modal";

const STATUSES: (OrderStatus | "all")[] = [
    "all",
    "pending",
    "confirmed",
    "shipped",
    "delivered",
    "cancelled",
];

interface PageProps {
    orders: Order[];
    statusFilter?: OrderStatus;
}

export default function OrdersListPage() {
    const { orders, statusFilter } = usePage<PageProps>().props;
    const filter: OrderStatus | "all" = statusFilter ?? "all";
    const statusLabel = (s: OrderStatus | "all") => s;
    const [preview, setPreview] = useState<"pdf" | "excel" | null>(null);

    const exportUrl = (format: "pdf" | "excel", inline = false) => {
        const params = new URLSearchParams({ format });
        if (filter !== "all") params.set("status", filter);
        if (inline) params.set("inline", "1");
        return `/api/orders/export/bulk?${params.toString()}`;
    };

    return (
        <div className="space-y-5">
            <div>
                <h1 className="text-2xl font-bold md:text-3xl">অর্ডারসমূহ</h1>
                <p className="mt-1 text-sm text-black/60">
                    {orders?.length ?? 0} {filter === "all" ? "all" : filter}
                </p>
            </div>

            <div className="flex items-center justify-between gap-4 rounded-xl bg-white p-3 shadow-sm overflow-x-auto">
                <div className="flex shrink-0 gap-2">
                    {STATUSES.map((s) => {
                        const active = filter === s;
                        const href =
                            s === "all"
                                ? "/admin/orders"
                                : `/admin/orders?status=${s}`;
                        return (
                            <Link
                                key={s}
                                href={href}
                                className={`rounded-full px-3 py-1 text-xs font-semibold capitalize transition ${
                                    active
                                        ? "bg-[var(--brand)] text-white"
                                        : "bg-black/5 text-black/70 hover:bg-black/10"
                                }`}
                            >
                                {statusLabel(s)}
                            </Link>
                        );
                    })}
                </div>

                {filter === "confirmed" && (
                    <div className="flex shrink-0 gap-2">
                        <button
                            onClick={() => setPreview("pdf")}
                            className="rounded-md bg-red-600 px-4 py-2 text-sm font-semibold text-white hover:bg-red-700"
                        >
                            View All Orders (PDF)
                        </button>
                        <button
                            onClick={() => setPreview("excel")}
                            className="rounded-md bg-green-600 px-4 py-2 text-sm font-semibold text-white hover:bg-green-700"
                        >
                            Excel All Orders
                        </button>
                    </div>
                )}
            </div>

            <Modal
                open={!!preview}
                onClose={() => setPreview(null)}
                title={
                    <div className="flex items-center justify-between gap-4 w-full pr-4">
                        <span>
                            {preview === "pdf"
                                ? "All Orders PDF"
                                : "All Orders Excel Preview"}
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
                <div className="h-[85vh] w-full overflow-auto rounded border bg-gray-50">
                    {preview === "pdf" ? (
                        <iframe
                            src={exportUrl(preview, true)}
                            className="h-full w-full border-0"
                            title="All orders PDF preview"
                        />
                    ) : preview === "excel" ? (
                        <div className="p-0">
                            <table className="w-full text-left text-sm text-black/80">
                                <thead className="sticky top-0 bg-gray-100 border-b font-medium text-black/70">
                                    <tr>
                                        <th className="p-4 border-r">
                                            Customer Name
                                        </th>
                                        <th className="p-4 border-r">Phone</th>
                                        <th className="p-4 border-r">
                                            Address
                                        </th>
                                        <th className="p-4 border-r">
                                            COD Amount
                                        </th>
                                        <th className="p-4">Product</th>
                                    </tr>
                                </thead>
                                <tbody className="divide-y bg-white">
                                    {orders.map((order) => (
                                        <tr
                                            key={order.id}
                                            className="hover:bg-black/5 transition"
                                        >
                                            <td className="p-4 border-r align-top font-medium text-black">
                                                {order.name}
                                            </td>
                                            <td className="p-4 border-r align-top whitespace-nowrap">
                                                {order.phone}
                                            </td>
                                            <td className="p-4 border-r align-top max-w-[250px] truncate">
                                                {order.address}
                                            </td>
                                            <td className="p-4 border-r align-top font-semibold">
                                                {formatBDT(order.total)}
                                            </td>
                                            <td className="p-4 align-top">
                                                {order.items
                                                    ?.map(
                                                        (i) =>
                                                            `${i.productName} x${i.quantity}`,
                                                    )
                                                    .join(", ")}
                                            </td>
                                        </tr>
                                    ))}
                                    {orders.length === 0 && (
                                        <tr>
                                            <td
                                                colSpan={5}
                                                className="p-8 text-center text-black/50"
                                            >
                                                No confirmed orders available to
                                                export.
                                            </td>
                                        </tr>
                                    )}
                                </tbody>
                            </table>
                        </div>
                    ) : null}
                </div>
            </Modal>

            <div className="rounded-xl bg-white p-3 shadow-sm">
                {!orders ? (
                    <div className="flex justify-center py-8">
                        <Spinner />
                    </div>
                ) : orders.length === 0 ? (
                    <p className="py-8 text-center text-sm text-black/50">
                        কোনো অর্ডার নেই।
                    </p>
                ) : (
                    <div className="divide-y divide-black/5">
                        {orders.map((o) => (
                            <Link
                                key={o.id}
                                href={`/admin/orders/${o.id}`}
                                className="grid grid-cols-[1fr_auto] items-center gap-3 px-2 py-3 transition hover:bg-black/5"
                            >
                                <div className="min-w-0">
                                    <p className="truncate font-semibold">
                                        {o.name}
                                    </p>
                                    <p className="truncate text-xs text-black/55">
                                        {o.createdAt
                                            ? new Date(
                                                  o.createdAt,
                                              ).toLocaleString("bn-BD")
                                            : ""}{" "}
                                        · {o.phone} · {o.address}
                                    </p>
                                </div>
                                <div className="shrink-0 text-right">
                                    <p className="font-semibold">
                                        {formatBDT(o.total)}
                                    </p>
                                    <p className="text-xs capitalize text-black/60">
                                        {o.status}
                                    </p>
                                </div>
                            </Link>
                        ))}
                    </div>
                )}
            </div>
        </div>
    );
}
