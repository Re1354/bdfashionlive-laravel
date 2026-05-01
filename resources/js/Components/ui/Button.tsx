import type { ButtonHTMLAttributes } from 'react';

type Variant = 'primary' | 'outline' | 'ghost' | 'danger';
type Size = 'sm' | 'md' | 'lg';

interface Props extends ButtonHTMLAttributes<HTMLButtonElement> {
    variant?: Variant;
    size?: Size;
}

const variantClasses: Record<Variant, string> = {
    primary: 'bg-[var(--brand)] hover:bg-[var(--brand-strong)] text-white',
    outline: 'border border-[var(--brand)] text-[var(--brand)] hover:bg-[var(--brand)] hover:text-white',
    ghost: 'text-[var(--foreground)] hover:bg-black/5',
    danger: 'bg-red-600 hover:bg-red-700 text-white',
};

const sizeClasses: Record<Size, string> = {
    sm: 'px-3 py-1.5 text-sm',
    md: 'px-4 py-2',
    lg: 'px-5 py-2.5 text-lg',
};

export function Button({ variant = 'primary', size = 'md', className = '', ...rest }: Props) {
    const cls = `inline-flex items-center justify-center gap-2 rounded-md font-medium transition disabled:opacity-50 disabled:cursor-not-allowed ${variantClasses[variant]} ${sizeClasses[size]} ${className}`;
    return <button className={cls} {...rest} />;
}