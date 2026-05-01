import type { InputHTMLAttributes, TextareaHTMLAttributes } from 'react';

const baseInput = 'w-full rounded-md border border-black/15 bg-white px-3 py-2 outline-none focus:border-[var(--brand)] focus:ring-2 focus:ring-[var(--brand)]/20';

export function Input({ className = '', error, ...rest }: InputHTMLAttributes<HTMLInputElement> & { error?: string }) {
    return (
        <>
            <input className={`${baseInput} ${error ? 'border-red-500 focus:border-red-500 focus:ring-red-500/20' : ''} ${className}`} {...rest} />
            {error && <p className="mt-1 text-xs text-red-600">{error}</p>}
        </>
    );
}

export function Textarea({ className = '', rows = 4, ...rest }: TextareaHTMLAttributes<HTMLTextAreaElement>) {
    return <textarea rows={rows} className={`${baseInput} ${className}`} {...rest} />;
}

export function Label({ children, htmlFor }: { children: React.ReactNode; htmlFor?: string }) {
    return <label htmlFor={htmlFor} className="block text-sm font-medium mb-1">{children}</label>;
}