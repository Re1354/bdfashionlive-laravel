import type { ReactNode } from 'react';
import { Sidebar } from '@/Components/admin/Sidebar';

interface Props {
    children: ReactNode;
}

export default function AdminLayout({ children }: Props) {
    return (
        <div className="flex min-h-screen">
            <Sidebar />
            <main className="flex-1 overflow-auto p-4 md:p-6">{children}</main>
        </div>
    );
}
