import { createContext, useContext, type ReactNode } from 'react';
import { useCart } from '@/hooks/useCart';

type CartCtx = ReturnType<typeof useCart>;

const Ctx = createContext<CartCtx | undefined>(undefined);

export function CartProvider({ children }: { children: ReactNode }) {
    const cart = useCart();
    return <Ctx.Provider value={cart}>{children}</Ctx.Provider>;
}

export function useCartCtx(): CartCtx {
    const v = useContext(Ctx);
    if (!v) throw new Error('useCartCtx outside CartProvider');
    return v;
}