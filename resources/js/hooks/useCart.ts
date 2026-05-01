import { useCallback, useEffect, useSyncExternalStore } from 'react';
import type { CartItem } from '@/types/api';

const KEY = 'alponaa_cart_v1';

type Listener = () => void;
const listeners = new Set<Listener>();
let memory: CartItem[] | null = null;
const SERVER_SNAPSHOT: CartItem[] = [];

function read(): CartItem[] {
    if (memory) return memory;
    if (typeof window === 'undefined') return SERVER_SNAPSHOT;
    try {
        const raw = window.localStorage.getItem(KEY);
        memory = raw ? (JSON.parse(raw) as CartItem[]) : [];
    } catch {
        memory = [];
    }
    return memory;
}

function write(next: CartItem[]) {
    memory = next;
    if (typeof window !== 'undefined') {
        window.localStorage.setItem(KEY, JSON.stringify(next));
    }
    listeners.forEach((l) => l());
}

function subscribe(l: Listener) {
    listeners.add(l);
    return () => { listeners.delete(l); };
}

export function useCart() {
    const items = useSyncExternalStore(subscribe, read, () => SERVER_SNAPSHOT);

    useEffect(() => {
        const onStorage = (e: StorageEvent) => {
            if (e.key === KEY) {
                memory = null;
                listeners.forEach((l) => l());
            }
        };
        window.addEventListener('storage', onStorage);
        return () => window.removeEventListener('storage', onStorage);
    }, []);

    const add = useCallback((item: Omit<CartItem, 'quantity'> & { quantity?: number }) => {
        const current = read();
        const qty = item.quantity ?? 1;
        const idx = current.findIndex((i) => i.productId === item.productId);
        if (idx >= 0) {
            const next = [...current];
            const existing = next[idx]!;
            next[idx] = { ...existing, quantity: existing.quantity + qty };
            write(next);
        } else {
            write([...current, { ...item, quantity: qty }]);
        }
    }, []);

    const setQuantity = useCallback((productId: string, quantity: number) => {
        const current = read();
        if (quantity <= 0) {
            write(current.filter((i) => i.productId !== productId));
            return;
        }
        write(current.map((i) => (i.productId === productId ? { ...i, quantity } : i)));
    }, []);

    const remove = useCallback((productId: string) => {
        write(read().filter((i) => i.productId !== productId));
    }, []);

    const clear = useCallback(() => { write([]); }, []);

    const subtotal = items.reduce((s, i) => s + i.quantity * i.price, 0);
    const count = items.reduce((s, i) => s + i.quantity, 0);

    return { items, add, remove, setQuantity, clear, subtotal, count };
}