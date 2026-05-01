import type { ReactNode } from 'react';
import { Header } from '@/Components/site/Header';
import { Footer } from '@/Components/site/Footer';
import { ScrollToTop } from '@/Components/site/ScrollToTop';

interface Props {
    children: ReactNode;
}

export default function SiteLayout({ children }: Props) {
    return (
        <div className="flex min-h-screen flex-col">
            <Header />
            <main className="flex-1">{children}</main>
            <Footer />
            <ScrollToTop />
        </div>
    );
}