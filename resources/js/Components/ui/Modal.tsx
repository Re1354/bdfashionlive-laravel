import type { ReactNode } from 'react';
import { useEffect } from 'react';
import { X } from 'lucide-react';

export function Modal({
    open, onClose, title, children, footer,
}: {
    open: boolean;
    onClose: () => void;
    title?: ReactNode;
    children: ReactNode;
    footer?: ReactNode;
}) {
    useEffect(() => {
        if (!open) return;
        const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') onClose(); };
        document.addEventListener('keydown', onKey);
        return () => document.removeEventListener('keydown', onKey);
    }, [open, onClose]);

    if (!open) return null;
    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" onClick={onClose}>
            <div className="bg-white rounded-xl max-w-lg w-full max-h-[90vh] overflow-auto shadow-xl" onClick={(e) => e.stopPropagation()}>
                <div className="flex items-center justify-between border-b px-5 py-3">
                    <div className="font-semibold">{title}</div>
                    <button onClick={onClose} className="p-1 rounded hover:bg-black/5"><X size={18} /></button>
                </div>
                <div className="p-5">{children}</div>
                {footer && <div className="border-t px-5 py-3 flex justify-end gap-2">{footer}</div>}
            </div>
        </div>
    );
}