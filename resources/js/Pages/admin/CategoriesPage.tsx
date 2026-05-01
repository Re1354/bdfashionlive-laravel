import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import type { Category } from '@/types/api';
import { apiDelete, apiGet, apiPost, apiPut } from '@/lib/api';
import { Modal } from '@/Components/ui/Modal';
import { Button } from '@/Components/ui/Button';

export default function CategoriesPage() {
    const [items, setItems] = useState<Category[] | null>(null);
    const [newName, setNewName] = useState('');

    const load = () => apiGet<{ items: Category[] }>('/categories').then((d) => setItems(d.items)).catch(() => {});
    useEffect(() => { load(); }, []);

    const create = async () => {
        if (!newName.trim()) return;
        try {
            await apiPost('/categories', { name: newName.trim() });
            setNewName('');
            load();
            toast.success('ক্যাটাগরি তৈরি হয়েছে');
        } catch (e) {
            toast.error(e instanceof Error ? e.message : 'তৈরি ব্যর্থ হয়েছে');
        }
    };

    const update = async (id: string, patch: Partial<Category>) => {
        try {
            await apiPut(`/categories/${id}`, patch);
            load();
            toast.success('ক্যাটাগরি আপডেট হয়েছে');
        } catch (e) {
            toast.error(e instanceof Error ? e.message : 'আপডেট ব্যর্থ হয়েছে');
        }
    };

    const [confirm, setConfirm] = useState<Category | null>(null);

    const del = async () => {
        if (!confirm) return;
        try {
            await apiDelete(`/categories/${confirm.id}`);
            setConfirm(null);
            load();
            toast.success('ক্যাটাগরি মুছে ফেলা হয়েছে');
        } catch (e) {
            toast.error(e instanceof Error ? e.message : 'মুছতে ব্যর্থ হয়েছে');
        }
    };

    return (
        <div className="space-y-6">
            <div>
                <h1 className="text-2xl font-bold md:text-3xl">ক্যাটাগরিসমূহ</h1>
                <p className="mt-1 text-sm text-black/60">এগুলো ন্যাভিগেশন বার এবং ফুটারে দেখা যায়।</p>
            </div>

            <div className="rounded-xl bg-white p-5 shadow-sm">
                <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-black/55">ক্যাটাগরি যোগ করুন</p>
                <div className="flex flex-wrap gap-2">
                    <input
                        type="text"
                        placeholder="ক্যাটাগরির নাম"
                        value={newName}
                        onChange={(e) => setNewName(e.target.value)}
                        onKeyDown={(e) => { if (e.key === 'Enter') create(); }}
                        className="min-w-[200px] flex-1 rounded-md border border-black/15 px-3 py-2 text-sm focus:border-[var(--brand)] focus:outline-none"
                    />
                    <button
                        type="button"
                        onClick={create}
                        className="rounded-md bg-[var(--brand)] px-4 py-2 text-sm font-semibold text-white disabled:opacity-60"
                    >
                        যোগ করুন
                    </button>
                </div>
            </div>

            <div className="rounded-xl bg-white p-5 shadow-sm">
                {!items || items.length === 0 ? (
                    <p className="py-6 text-center text-sm text-black/50">কোনো ক্যাটাগরি নেই।</p>
                ) : (
                    <ul className="divide-y divide-black/5">
                        {items.map((c) => (
                            <li key={c.id} className="grid grid-cols-1 items-center gap-2 py-3 sm:grid-cols-[1fr_100px_auto_auto] sm:gap-3">
                                <input
                                    type="text"
                                    defaultValue={c.name}
                                    onBlur={(e) => { if (e.target.value !== c.name) update(c.id, { name: e.target.value }); }}
                                    className="rounded-md border border-black/15 px-3 py-1.5 text-sm"
                                />
                                <input
                                    type="number"
                                    defaultValue={c.order}
                                    onBlur={(e) => {
                                        const v = Number(e.target.value) || 0;
                                        if (v !== c.order) update(c.id, { order: v });
                                    }}
                                    className="rounded-md border border-black/15 px-3 py-1.5 text-sm"
                                    placeholder="অর্ডার"
                                />
                                <span className="text-xs text-black/55">{c._count?.products ?? 0} টি প্রোডাক্ট</span>
                                <button
                                    type="button"
                                    onClick={() => setConfirm(c)}
                                    className="justify-self-start rounded-md bg-[#d94a45]/10 px-3 py-1.5 text-xs font-semibold text-[#d94a45] hover:bg-[#d94a45]/20 sm:justify-self-end"
                                >
                                    মুছুন
                                </button>
                            </li>
                        ))}
                    </ul>
                )}
            </div>

            <Modal
                open={!!confirm}
                onClose={() => setConfirm(null)}
                title="ক্যাটাগরি মুছবেন?"
                footer={<>
                    <Button variant="ghost" onClick={() => setConfirm(null)}>বাতিল</Button>
                    <Button variant="danger" onClick={del}>মুছুন</Button>
                </>}
            >
                <p>"{confirm?.name}" মুছে ফেলা হবে। এর প্রোডাক্টগুলো ক্যাটাগরি ছাড়া হয়ে যাবে।</p>
            </Modal>
        </div>
    );
}