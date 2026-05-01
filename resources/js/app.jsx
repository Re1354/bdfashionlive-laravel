import '../css/app.css';

import { createInertiaApp } from '@inertiajs/react';
import { resolvePageComponent } from 'laravel-vite-plugin/inertia-helpers';
import { createRoot } from 'react-dom/client';
import { Toaster } from 'sonner';
import { SettingsProvider } from '@/providers/SettingsProvider';
import { AuthProvider } from '@/providers/AuthProvider';
import { CartProvider } from '@/providers/CartProvider';
import SiteLayout from '@/Layouts/site/SiteLayout';
import AdminLayout from '@/Layouts/admin/AdminLayout';

const appName = import.meta.env.VITE_APP_NAME || 'Laravel';

createInertiaApp({
    title: (title) => `${title} - ${appName}`,
    resolve: (name) => {
        const pages = import.meta.glob('./Pages/**/*.{jsx,tsx}');
        const match = Object.keys(pages).find(k => k === `./Pages/${name}.jsx` || k === `./Pages/${name}.tsx`);
        if (match) {
            return pages[match]().then((module) => {
                const page = module.default;

                if (page && !page.layout) {
                    if (name.startsWith('site/')) {
                        page.layout = (pageEl) => <SiteLayout>{pageEl}</SiteLayout>;
                    }
                    if (name.startsWith('admin/') && name !== 'admin/LoginPage') {
                        page.layout = (pageEl) => <AdminLayout>{pageEl}</AdminLayout>;
                    }
                }

                return module;
            });
        }
        return Promise.reject(new Error(`Page not found: ./Pages/${name}.{jsx,tsx}`));
    },
    setup({ el, App, props }) {
        const root = createRoot(el);

        root.render(
            <SettingsProvider>
                <AuthProvider>
                    <CartProvider>
                        <Toaster position="top-center" richColors />
                        <App {...props} />
                    </CartProvider>
                </AuthProvider>
            </SettingsProvider>
        );
    },
    progress: {
        color: '#f18722',
    },
});