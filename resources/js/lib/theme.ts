import type { SiteSetting } from '@/types/api';

export function applyTheme(s: SiteSetting): void {
    const root = document.documentElement.style;
    root.setProperty('--brand', s.primaryColor);
    root.setProperty('--brand-strong', s.primaryColorStrong);
    root.setProperty('--accent', s.accentColor);
    root.setProperty('--background', s.backgroundColor);
    root.setProperty('--foreground', s.textColor);
}