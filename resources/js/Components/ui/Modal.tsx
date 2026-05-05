import type { ReactNode } from "react";
import { useEffect } from "react";
import { X } from "lucide-react";

export function Modal({
    open,
    onClose,
    title,
    children,
    footer,
    panelClassName = "max-w-lg",
}: {
    open: boolean;
    onClose: () => void;
    title?: ReactNode;
    children: ReactNode;
    footer?: ReactNode;
    panelClassName?: string;
}) {
    useEffect(() => {
        if (!open) return;
        const onKey = (e: KeyboardEvent) => {
            if (e.key === "Escape") onClose();
        };
        document.addEventListener("keydown", onKey);
        return () => document.removeEventListener("keydown", onKey);
    }, [open, onClose]);

    if (!open) return null;
    return (
        <div
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
            onClick={onClose}
        >
            <div
                className={`bg-white rounded-xl w-full max-h-[90vh] overflow-auto shadow-xl ${panelClassName}`}
                onClick={(e) => e.stopPropagation()}
            >
                <div className="flex items-center justify-between border-b px-5 py-3 gap-2">
                    <div className="font-semibold flex-1">{title}</div>
                    <button
                        onClick={onClose}
                        className="p-1 rounded hover:bg-black/5 shrink-0"
                    >
                        <X size={18} />
                    </button>
                </div>
                <div className="p-5">{children}</div>
                {footer && (
                    <div className="border-t px-5 py-3 flex justify-end gap-2">
                        {footer}
                    </div>
                )}
            </div>
        </div>
    );
}
