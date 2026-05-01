import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';
import { apiGet } from '@/lib/api';
import { applyTheme } from '@/lib/theme';
import type { SiteSetting } from '@/types/api';

interface SettingsCtx {
    settings: SiteSetting | null;
    loading: boolean;
    refresh: () => Promise<void>;
}

const Ctx = createContext<SettingsCtx | undefined>(undefined);

export function SettingsProvider({ children }: { children: ReactNode }) {
    const initial = (window as any).__BOOTSTRAP__?.settings ?? null;
    const [settings, setSettings] = useState<SiteSetting | null>(initial);
    const [loading, setLoading] = useState<boolean>(!initial);

    const refresh = useCallback(async () => {
        try {
            const data = await apiGet<{ settings: SiteSetting }>('/settings');
            setSettings(data.settings);
            applyTheme(data.settings);
        } catch {
            // keep current
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        if (initial) applyTheme(initial);
        refresh();
    }, [refresh, initial]);

    return <Ctx.Provider value={{ settings, loading, refresh }}>{children}</Ctx.Provider>;
}

export function useSettings(): SettingsCtx {
    const v = useContext(Ctx);
    if (!v) throw new Error('useSettings outside SettingsProvider');
    return v;
}