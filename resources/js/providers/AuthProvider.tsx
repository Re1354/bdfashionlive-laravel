import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';
import { apiGet, apiPost, ApiError } from '@/lib/api';
import type { AdminUser } from '@/types/api';

interface AuthCtx {
    user: AdminUser | null;
    loading: boolean;
    login: (email: string, password: string) => Promise<void>;
    logout: () => Promise<void>;
    refresh: () => Promise<void>;
}

const Ctx = createContext<AuthCtx | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
    const [user, setUser] = useState<AdminUser | null>(null);
    const [loading, setLoading] = useState(true);

    const refresh = useCallback(async () => {
        try {
            const data = await apiGet<{ user: AdminUser }>('/admin/me');
            setUser(data.user);
        } catch (e) {
            if (e instanceof ApiError && e.status === 401) {
                setUser(null);
            }
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        refresh();
        const onUnauthed = () => setUser(null);
        window.addEventListener('app:unauthorized', onUnauthed);
        return () => window.removeEventListener('app:unauthorized', onUnauthed);
    }, [refresh]);

    const login = useCallback(async (email: string, password: string) => {
        const data = await apiPost<{ user: AdminUser }>('/admin/login', { email, password });
        setUser(data.user);
    }, []);

    const logout = useCallback(async () => {
        try { await apiPost('/admin/logout'); } catch { /* ignore */ }
        setUser(null);
    }, []);

    return <Ctx.Provider value={{ user, loading, login, logout, refresh }}>{children}</Ctx.Provider>;
}

export function useAuth(): AuthCtx {
    const v = useContext(Ctx);
    if (!v) throw new Error('useAuth outside AuthProvider');
    return v;
}