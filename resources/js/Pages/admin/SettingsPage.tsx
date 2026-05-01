import { useEffect, useState } from 'react';
import { Palette, Plus, RotateCcw, Trash2 } from 'lucide-react';
import { toast } from 'sonner';
import { usePage } from '@inertiajs/react';
import type { CustomerCareLink, SiteSetting } from '@/types/api';
import { apiPut } from '@/lib/api';
import { applyTheme } from '@/lib/theme';
import { Button } from '@/Components/ui/Button';
import { Input, Textarea } from '@/Components/ui/Input';
import { ImageUploader } from '@/Components/admin/ImageUploader';
import { useSettings } from '@/providers/SettingsProvider';

const COLOR_DEFAULTS = {
    primaryColor: '#ec0a75',
    primaryColorStrong: '#c8006a',
    accentColor: '#f59e0b',
    backgroundColor: '#f5f5f7',
    textColor: '#121212',
} as const;

const COLOR_FIELDS: { key: keyof typeof COLOR_DEFAULTS; label: string }[] = [
    { key: 'primaryColor', label: 'Primary brand' },
    { key: 'primaryColorStrong', label: 'Primary (hover)' },
    { key: 'accentColor', label: 'Accent' },
    { key: 'backgroundColor', label: 'Background' },
    { key: 'textColor', label: 'Text' },
];

interface PageProps {
    settings: SiteSetting;
}

export default function SettingsPage() {
    const { settings: initial } = usePage<PageProps>().props;
    const { refresh } = useSettings();
    const [form, setForm] = useState<SiteSetting>(initial);
    const [busy, setBusy] = useState(false);

    useEffect(() => {
        setForm(initial);
    }, [initial]);

    useEffect(() => {
        applyTheme(form);
    }, [
        form.primaryColor,
        form.primaryColorStrong,
        form.accentColor,
        form.backgroundColor,
        form.textColor,
    ]);

    const set = <K extends keyof SiteSetting>(k: K, v: SiteSetting[K]) => setForm({ ...form, [k]: v });

    const save = async () => {
        setBusy(true);
        try {
            const res = await apiPut<{ settings: SiteSetting }>('/settings', form);
            setForm(res.settings);
            await refresh();
            toast.success('সংরক্ষিত');
        } catch (e) {
            toast.error(e instanceof Error ? e.message : 'ব্যর্থ');
        } finally {
            setBusy(false);
        }
    };

    const resetColors = () => setForm({ ...form, ...COLOR_DEFAULTS });

    const careLinks: CustomerCareLink[] = form.customerCareLinks ?? [];
    const updateCareLink = (i: number, patch: Partial<CustomerCareLink>) => {
        const next = careLinks.map((row, idx) => (idx === i ? { ...row, ...patch } : row));
        set('customerCareLinks', next);
    };
    const addCareLink = () => set('customerCareLinks', [...careLinks, { label: '', url: '' }]);
    const removeCareLink = (i: number) => set('customerCareLinks', careLinks.filter((_, idx) => idx !== i));

    return (
        <div className="max-w-3xl space-y-4">
            <h1 className="text-2xl font-bold md:text-3xl">সাইট সেটিংস</h1>
            <div className="space-y-4 rounded-xl bg-white p-4">
                <div>
                    <label className="block text-sm font-medium mb-1">সাইটের নাম</label>
                    <Input value={form.siteName} onChange={(e) => set('siteName', e.target.value)} />
                </div>
                <div>
                    <label className="block text-sm font-medium mb-1">হিরো বার্তা</label>
                    <Textarea value={form.heroMessage} onChange={(e) => set('heroMessage', e.target.value)} />
                </div>
                <div>
                    <label className="block text-sm font-medium mb-1">ফুটার পরিচিতি</label>
                    <Textarea value={form.footerAbout} onChange={(e) => set('footerAbout', e.target.value)} />
                </div>
                <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                        <label className="block text-sm font-medium mb-1">ঢাকার ভিতরে শিপিং (৳)</label>
                        <Input type="number" value={form.shippingInside} onChange={(e) => set('shippingInside', parseInt(e.target.value, 10) || 0)} />
                    </div>
                    <div>
                        <label className="block text-sm font-medium mb-1">ঢাকার বাইরে শিপিং (৳)</label>
                        <Input type="number" value={form.shippingOutside} onChange={(e) => set('shippingOutside', parseInt(e.target.value, 10) || 0)} />
                    </div>
                </div>
                <ImageUploader label="লোগো" value={form.logoUrl ?? null} onChange={(u) => set('logoUrl', u)} />
            </div>

            <div className="space-y-4 rounded-xl bg-white p-4">
                <h2 className="font-semibold">ফুটার যোগাযোগ</h2>
                <div className="grid gap-4 sm:grid-cols-3">
                    <div>
                        <label className="block text-sm font-medium mb-1">ঠিকানা</label>
                        <Input value={form.address ?? ''} onChange={(e) => set('address', e.target.value)} placeholder="Savar, Dhaka" />
                    </div>
                    <div>
                        <label className="block text-sm font-medium mb-1">ফোন</label>
                        <Input value={form.phone ?? ''} onChange={(e) => set('phone', e.target.value)} placeholder="01951017146" />
                    </div>
                    <div>
                        <label className="block text-sm font-medium mb-1">সাপোর্ট ইমেইল</label>
                        <Input value={form.supportEmail ?? ''} onChange={(e) => set('supportEmail', e.target.value)} placeholder="support@example.com" />
                    </div>
                </div>
            </div>

            <div className="space-y-4 rounded-xl bg-white p-4">
                <h2 className="font-semibold">সোশ্যাল লিঙ্ক</h2>
                <div className="grid gap-4 sm:grid-cols-2">
                    <div>
                        <label className="block text-sm font-medium mb-1">Facebook URL</label>
                        <Input value={form.facebookUrl ?? ''} onChange={(e) => set('facebookUrl', e.target.value)} placeholder="https://facebook.com/..." />
                    </div>
                    <div>
                        <label className="block text-sm font-medium mb-1">Instagram URL</label>
                        <Input value={form.instagramUrl ?? ''} onChange={(e) => set('instagramUrl', e.target.value)} placeholder="https://instagram.com/..." />
                    </div>
                    <div>
                        <label className="block text-sm font-medium mb-1">YouTube URL</label>
                        <Input value={form.youtubeUrl ?? ''} onChange={(e) => set('youtubeUrl', e.target.value)} placeholder="https://youtube.com/..." />
                    </div>
                    <div>
                        <label className="block text-sm font-medium mb-1">WhatsApp URL</label>
                        <Input value={form.whatsappUrl ?? ''} onChange={(e) => set('whatsappUrl', e.target.value)} placeholder="https://wa.me/..." />
                    </div>
                </div>
            </div>

            <div className="space-y-4 rounded-xl bg-white p-4">
                <h2 className="font-semibold">নিউজলেটার</h2>
                <div>
                    <label className="block text-sm font-medium mb-1">নিউজলেটার বিবরণ</label>
                    <Textarea value={form.newsletterText ?? ''} onChange={(e) => set('newsletterText', e.target.value)} placeholder="Subscribe to get special offers..." />
                </div>
            </div>

            <div className="space-y-4 rounded-xl bg-white p-4">
                <div className="flex items-center justify-between">
                    <h2 className="font-semibold">কাস্টমার কেয়ার লিঙ্ক</h2>
                    <button
                        type="button"
                        onClick={addCareLink}
                        className="flex items-center gap-1 rounded-md bg-[var(--brand)] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[var(--brand-strong)]"
                    >
                        <Plus size={12} /> লিঙ্ক যোগ করুন
                    </button>
                </div>
                {careLinks.length === 0 && (
                    <p className="text-xs text-black/55">কোনো লিঙ্ক যোগ করা হয়নি। উপরে "লিঙ্ক যোগ করুন" বোতামে ক্লিক করুন।</p>
                )}
                <div className="space-y-3">
                    {careLinks.map((row, i) => (
                        <div key={i} className="grid grid-cols-1 gap-2 sm:grid-cols-[1fr_2fr_auto]">
                            <Input value={row.label} onChange={(e) => updateCareLink(i, { label: e.target.value })} placeholder="লেবেল (যেমন, অর্ডার ট্র্যাক করুন)" />
                            <Input value={row.url} onChange={(e) => updateCareLink(i, { url: e.target.value })} placeholder="URL বা #" />
                            <button
                                type="button"
                                onClick={() => removeCareLink(i)}
                                aria-label="Remove link"
                                className="grid h-10 w-10 place-items-center rounded-md border border-red-200 text-red-600 hover:bg-red-50"
                            >
                                <Trash2 size={14} />
                            </button>
                        </div>
                    ))}
                </div>
            </div>

            <div className="space-y-4 rounded-xl bg-white p-4">
                <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                        <Palette size={18} className="text-[var(--brand)]" />
                        <h2 className="font-semibold">থিম রঙ</h2>
                    </div>
                    <button
                        type="button"
                        onClick={resetColors}
                        className="flex items-center gap-1 rounded-md border border-black/15 px-3 py-1.5 text-xs font-semibold hover:bg-black/5"
                    >
                        <RotateCcw size={12} />
                        রিসেট
                    </button>
                </div>
                <p className="text-xs text-black/55">
                    প্রিভিউ এই পেজে তাৎক্ষণিক আপডেট হয়। সংরক্ষণ করলে প্যালেট পাবলিক সাইট এবং অ্যাডমিন প্যানেলে সব ব্যবহারকারীর জন্য প্রয়োগ হয়।
                </p>
                <div className="grid gap-4 sm:grid-cols-2">
                    {COLOR_FIELDS.map(({ key, label }) => (
                        <div key={key}>
                            <label className="block text-sm font-medium mb-1">{label}</label>
                            <div className="flex gap-2">
                                <input
                                    type="color"
                                    value={form[key]}
                                    onChange={(e) => set(key, e.target.value)}
                                    className="h-10 w-12 rounded border cursor-pointer"
                                />
                                <Input value={form[key]} onChange={(e) => set(key, e.target.value)} />
                            </div>
                        </div>
                    ))}
                </div>
            </div>

            <Button onClick={save} disabled={busy}>
                {busy ? 'সংরক্ষণ হচ্ছে…' : 'সংরক্ষণ করুন'}
            </Button>
        </div>
    );
}