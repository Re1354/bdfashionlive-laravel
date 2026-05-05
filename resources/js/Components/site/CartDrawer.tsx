import { Link } from "@inertiajs/react";
import { X, Trash2 } from "lucide-react";
import { useCartCtx } from "@/providers/CartProvider";
import { formatBDT } from "@/lib/format";
import { Button } from "@/Components/ui/Button";

export function CartDrawer({
    open,
    onClose,
}: {
    open: boolean;
    onClose: () => void;
}) {
    const { items, setQuantity, remove, subtotal, count } = useCartCtx();

    if (!open) return null;
    return (
        <div className="fixed inset-0 z-40 bg-black/50" onClick={onClose}>
            <aside
                className="absolute right-0 top-0 bottom-0 w-full max-w-md bg-white shadow-xl flex flex-col"
                onClick={(e) => e.stopPropagation()}
            >
                <div className="flex items-center justify-between border-b px-5 py-3">
                    <div className="font-semibold">আপনার কার্ট ({count})</div>
                    <button
                        onClick={onClose}
                        className="p-1 rounded hover:bg-black/5"
                    >
                        <X size={18} />
                    </button>
                </div>
                <div className="flex-1 overflow-auto px-5 py-3">
                    {items.length === 0 ? (
                        <p className="text-center text-black/60 py-12">
                            কার্ট খালি
                        </p>
                    ) : (
                        items.map((item) => (
                            <div
                                key={item.productId}
                                className="flex gap-3 py-3 border-b"
                            >
                                <img
                                    src={item.image ?? "/product.png"}
                                    alt=""
                                    className="w-16 h-20 object-cover rounded"
                                />
                                <div className="flex-1 min-w-0">
                                    <Link
                                        href={`/product/${item.slug}`}
                                        onClick={onClose}
                                        className="text-sm font-medium line-clamp-2"
                                    >
                                        {item.name}
                                    </Link>
                                    <div className="text-[var(--brand)] text-sm font-semibold">
                                        {formatBDT(item.price)}
                                    </div>
                                    <div className="flex items-center gap-2 mt-2">
                                        <button
                                            onClick={() =>
                                                setQuantity(
                                                    item.productId,
                                                    item.quantity - 1,
                                                )
                                            }
                                            className="w-7 h-7 border rounded"
                                        >
                                            -
                                        </button>
                                        <span className="text-sm">
                                            {item.quantity}
                                        </span>
                                        <button
                                            onClick={() =>
                                                setQuantity(
                                                    item.productId,
                                                    item.quantity + 1,
                                                )
                                            }
                                            className="w-7 h-7 border rounded"
                                        >
                                            +
                                        </button>
                                        <button
                                            onClick={() =>
                                                remove(item.productId)
                                            }
                                            className="ml-auto text-red-600 p-1"
                                        >
                                            <Trash2 size={14} />
                                        </button>
                                    </div>
                                </div>
                            </div>
                        ))
                    )}
                </div>
                <div className="border-t px-5 py-4 space-y-2">
                    <div className="flex justify-between font-semibold">
                        <span>সাবটোটাল</span>
                        <span>{formatBDT(subtotal)}</span>
                    </div>
                    <Link href="/checkout" onClick={onClose}>
                        <Button
                            className="w-full"
                            disabled={items.length === 0}
                        >
                            চেকআউট
                        </Button>
                    </Link>
                </div>
            </aside>
        </div>
    );
}
