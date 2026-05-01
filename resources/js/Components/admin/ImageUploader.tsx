import { useRef, useState } from 'react';
import { Upload, X, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { apiUpload } from '@/lib/api';

interface SingleProps {
    value: string | null;
    onChange: (url: string | null) => void;
    label?: string;
    endpoint?: string;
}

export function ImageUploader({ value, onChange, label = 'ছবি', endpoint = '/upload' }: SingleProps) {
    const ref = useRef<HTMLInputElement>(null);
    const [busy, setBusy] = useState(false);

    const upload = async (file: File) => {
        setBusy(true);
        try {
            const r = await apiUpload<{ url: string }>(endpoint, file);
            onChange(r.url);
            toast.success('আপলোড সফল');
        } catch (e) {
            toast.error(e instanceof Error ? e.message : 'আপলোড ব্যর্থ');
        } finally {
            setBusy(false);
        }
    };

    const onPick = (e: React.ChangeEvent<HTMLInputElement>) => {
        const f = e.target.files?.[0];
        if (f) upload(f);
        e.target.value = '';
    };

    const onDrop = (e: React.DragEvent) => {
        e.preventDefault();
        const f = e.dataTransfer.files?.[0];
        if (f) upload(f);
    };

    return (
        <div>
            {label && <label className="block text-sm font-medium mb-1">{label}</label>}
            <div
                onDragOver={(e) => e.preventDefault()}
                onDrop={onDrop}
                className="border-2 border-dashed border-black/20 rounded-lg p-4 text-center cursor-pointer hover:border-[var(--brand)]"
                onClick={() => ref.current?.click()}
            >
                {value ? (
                    <div className="relative inline-block">
                        <img src={value} alt="" className="aspect-[3/4] w-32 object-cover rounded" />
                        <button
                            type="button"
                            onClick={(e) => { e.stopPropagation(); onChange(null); }}
                            className="absolute -top-2 -right-2 bg-red-600 text-white rounded-full w-6 h-6"
                        >
                            <X size={14} className="mx-auto" />
                        </button>
                    </div>
                ) : busy ? (
                    <Loader2 className="animate-spin mx-auto" />
                ) : (
                    <div className="text-sm text-black/60 flex flex-col items-center gap-2">
                        <Upload size={20} />
                        <span>ক্লিক বা ড্র্যাগ করে আপলোড</span>
                    </div>
                )}
                <input ref={ref} type="file" accept="image/*" hidden onChange={onPick} />
            </div>
        </div>
    );
}

interface MultiProps {
    value: string[];
    onChange: (urls: string[]) => void;
    label?: string;
    endpoint?: string;
    max?: number;
}

export function MultiImageUploader({ value, onChange, label = 'ছবি (একাধিক)', endpoint = '/upload', max = 10 }: MultiProps) {
    const ref = useRef<HTMLInputElement>(null);
    const [busy, setBusy] = useState(false);

    const upload = async (files: FileList) => {
        setBusy(true);
        try {
            const arr = Array.from(files).slice(0, max - value.length);
            const urls: string[] = [];
            for (const f of arr) {
                const r = await apiUpload<{ url: string }>(endpoint, f);
                urls.push(r.url);
            }
            onChange([...value, ...urls]);
        } catch (e) {
            toast.error(e instanceof Error ? e.message : 'আপলোড ব্যর্থ');
        } finally {
            setBusy(false);
        }
    };

    return (
        <div>
            {label && <label className="block text-sm font-medium mb-1">{label}</label>}
            <div
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => { e.preventDefault(); if (e.dataTransfer.files?.length) upload(e.dataTransfer.files); }}
                className="border-2 border-dashed border-black/20 rounded-lg p-4"
            >
                <div className="grid grid-cols-3 sm:grid-cols-5 gap-2">
                    {value.map((u, i) => (
                        <div key={i} className="relative">
                            <img src={u} alt="" className="aspect-[3/4] w-full object-cover rounded" />
                            <button
                                type="button"
                                onClick={() => onChange(value.filter((_, j) => j !== i))}
                                className="absolute -top-1 -right-1 bg-red-600 text-white rounded-full w-5 h-5 text-xs"
                            >×</button>
                        </div>
                    ))}
                    {value.length < max && (
                        <button
                            type="button"
                            onClick={() => ref.current?.click()}
                            className="aspect-[3/4] grid place-items-center border-2 border-dashed border-black/20 rounded text-black/60 hover:border-[var(--brand)]"
                        >
                            {busy ? <Loader2 className="animate-spin" size={20} /> : <Upload size={20} />}
                        </button>
                    )}
                </div>
                <input ref={ref} type="file" accept="image/*" multiple hidden onChange={(e) => { if (e.target.files?.length) upload(e.target.files); e.target.value = ''; }} />
            </div>
        </div>
    );
}