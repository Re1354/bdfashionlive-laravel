import { useState } from "react";
import { router } from "@inertiajs/react";
import { Minus, Plus, ShoppingCart } from "lucide-react";
import { toast } from "sonner";
import type { Product } from "@/types/api";
import { useCartCtx } from "@/providers/CartProvider";
import { Button } from "@/Components/ui/Button";

export function AddToCart({ product }: { product: Product }) {
    const [qty, setQty] = useState(1);
    const { add } = useCartCtx();
    const img = product.images?.[0]?.url;

    const handleAdd = () => {
        add({
            productId: product.id,
            slug: product.slug,
            name: product.name,
            image: img,
            price: product.price,
            quantity: qty,
        });
        toast.success("কার্টে যোগ হয়েছে");
    };

    const handleBuy = () => {
        handleAdd();
        router.visit("/checkout");
    };

    return (
        <div className="flex flex-col gap-3">
            <div className="flex items-center gap-2">
                <span className="text-sm">পরিমাণ:</span>
                <div className="inline-flex items-center border border-black/15 rounded-md">
                    <button
                        onClick={() => setQty((q) => Math.max(1, q - 1))}
                        className="px-3 py-2 hover:bg-black/5"
                    >
                        <Minus size={14} />
                    </button>
                    <span className="px-4">{qty}</span>
                    <button
                        onClick={() => setQty((q) => q + 1)}
                        className="px-3 py-2 hover:bg-black/5"
                    >
                        <Plus size={14} />
                    </button>
                </div>
            </div>
            <div className="flex flex-wrap gap-2">
                <Button
                    variant="outline"
                    onClick={handleAdd}
                    className="flex-1 min-w-[140px]"
                >
                    <ShoppingCart size={16} /> কার্টে যোগ করুন
                </Button>
                <Button onClick={handleBuy} className="flex-1 min-w-[140px]">
                    এখনই কিনুন
                </Button>
            </div>
        </div>
    );
}
