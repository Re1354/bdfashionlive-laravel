import { useState } from 'react';
import { usePage } from '@inertiajs/react';
import { Edit, Trash2, Plus } from 'lucide-react';
import { toast } from 'sonner';
import type { AdminUser, Permission } from '@/types/api';
import { apiDelete, apiPost, apiPut } from '@/lib/api';
import { ALL_PERMISSIONS } from '@/lib/permissions';
import { Button } from '@/Components/ui/Button';
import { Input } from '@/Components/ui/Input';
import { Modal } from '@/Components/ui/Modal';
import { useAuth } from '@/providers/AuthProvider';

interface PageProps {
    users: AdminUser[];
}

export default function UsersPage() {
    const { user: me } = useAuth();
    const { users: initialUsers } = usePage<PageProps>().props;
    const [users, setUsers] = useState<AdminUser[]>(
        initialUsers.map((u) => ({ ...u, permissions: typeof u.permissions === 'string' ? JSON.parse(u.permissions) : u.permissions }))
    );
    const [open, setOpen] = useState(false);
    const [editing, setEditing] = useState<AdminUser | null>(null);
    const [form, setForm] = useState({ name: '', email: '', phone: '', password: '', role: 'manager' as 'owner' | 'manager', permissions: [] as Permission[], active: true });
    const [confirm, setConfirm] = useState<AdminUser | null>(null);

    const normalizeUser = (u: AdminUser): AdminUser => ({
        ...u,
        permissions: typeof u.permissions === 'string' ? JSON.parse(u.permissions) : u.permissions,
    });

    const start = (u: AdminUser | null) => {
        setEditing(u);
        setForm({
            name: u?.name ?? '',
            email: u?.email ?? '',
            phone: u?.phone ?? '',
            password: '',
            role: u?.role ?? 'manager',
            permissions: (u?.permissions ?? []) as Permission[],
            active: u?.active ?? true,
        });
        setOpen(true);
    };

    const save = async () => {
        const body: Record<string, unknown> = {
            name: form.name, email: form.email, phone: form.phone || null,
            role: form.role, permissions: form.permissions, active: form.active,
        };
        if (form.password) body.password = form.password;

        try {
            if (editing) {
                const res = await apiPut<{ user: AdminUser }>(`/admin-users/${editing.id}`, body);
                const updated = normalizeUser(res.user);
                setUsers((prev) => prev.map((u) => (u.id === updated.id ? updated : u)));
            } else {
                const res = await apiPost<{ user: AdminUser }>('/admin-users', body);
                const created = normalizeUser(res.user);
                setUsers((prev) => [...prev, created]);
            }
            toast.success('সংরক্ষিত');
            setOpen(false);
        } catch (e) {
            toast.error(e instanceof Error ? e.message : 'ব্যর্থ');
        }
    };

    const del = async () => {
        if (!confirm) return;
        try {
            await apiDelete(`/admin-users/${confirm.id}`);
            setUsers((prev) => prev.filter((u) => u.id !== confirm.id));
            toast.success('মুছে ফেলা হয়েছে');
            setConfirm(null);
        } catch (e) {
            toast.error(e instanceof Error ? e.message : 'ব্যর্থ');
        }
    };

    const togglePerm = (p: Permission) => {
        setForm((f) => ({
            ...f,
            permissions: f.permissions.includes(p)
                ? f.permissions.filter((x) => x !== p)
                : [...f.permissions, p],
        }));
    };

    return (
        <div className="space-y-4">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 sm:gap-0">
                <h1 className="text-2xl font-bold">অ্যাডমিন ইউজার</h1>
                <Button onClick={() => start(null)}><Plus size={16} /> নতুন</Button>
            </div>

            {/* Desktop Table - Hidden on mobile */}
            <div className="hidden sm:block bg-white rounded-xl overflow-hidden">
                <table className="w-full text-sm">
                    <thead className="bg-gray-50 text-left text-black/60">
                        <tr><th className="p-3">নাম</th><th className="p-3">ইমেইল</th><th className="p-3">রোল</th><th className="p-3">পারমিশন</th><th></th></tr>
                    </thead>
                    <tbody>
                        {users.map((u) => (
                            <tr key={u.id} className="border-t">
                                <td className="p-3">{u.name}{!u.active && <span className="text-xs text-red-600 ml-2">(নিষ্ক্রিয়)</span>}</td>
                                <td className="p-3">{u.email}</td>
                                <td className="p-3">{u.role}</td>
                                <td className="p-3 text-xs text-black/60">{u.role === 'owner' ? 'সব' : (u.permissions as Permission[]).join(', ') || '—'}</td>
                                <td className="p-3">
                                    <div className="flex gap-1">
                                        <button onClick={() => start(u)} className="p-2 hover:bg-black/5 rounded"><Edit size={14} /></button>
                                        {u.id !== me?.id && <button onClick={() => setConfirm(u)} className="p-2 hover:bg-red-50 text-red-600 rounded"><Trash2 size={14} /></button>}
                                    </div>
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {/* Mobile Cards - Visible only on mobile */}
            <div className="sm:hidden space-y-3">
                {users.map((u) => (
                    <div key={u.id} className="bg-white rounded-xl p-4 border border-black/10">
                        <div className="space-y-3">
                            <div className="flex items-start justify-between">
                                <div className="flex-1">
                                    <p className="font-semibold text-base">{u.name}{!u.active && <span className="text-xs text-red-600 ml-2">(নিষ্ক্রিয়)</span>}</p>
                                    <p className="text-xs text-black/60 mt-1">{u.email}</p>
                                </div>
                                <div className="flex gap-1">
                                    <button onClick={() => start(u)} className="p-2 hover:bg-black/5 rounded"><Edit size={16} /></button>
                                    {u.id !== me?.id && <button onClick={() => setConfirm(u)} className="p-2 hover:bg-red-50 text-red-600 rounded"><Trash2 size={16} /></button>}
                                </div>
                            </div>
                            <div className="border-t border-black/10 pt-2">
                                <div className="grid grid-cols-2 gap-2">
                                    <div>
                                        <p className="text-xs text-black/60">রোল</p>
                                        <p className="text-sm font-semibold">{u.role}</p>
                                    </div>
                                    <div>
                                        <p className="text-xs text-black/60">পারমিশন</p>
                                        <p className="text-xs">{u.role === 'owner' ? 'সব' : (u.permissions as Permission[]).join(', ') || '—'}</p>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            <Modal
                open={open}
                onClose={() => setOpen(false)}
                title={editing ? 'ইউজার সম্পাদনা' : 'নতুন ইউজার'}
                footer={<><Button variant="ghost" onClick={() => setOpen(false)}>বাতিল</Button><Button onClick={save}>সংরক্ষণ</Button></>}
            >
                <div className="space-y-3">
                    <div>
                        <label className="block text-sm font-medium mb-1">নাম</label>
                        <Input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} />
                    </div>
                    <div>
                        <label className="block text-sm font-medium mb-1">ইমেইল</label>
                        <Input type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} />
                    </div>
                    <div>
                        <label className="block text-sm font-medium mb-1">ফোন</label>
                        <Input value={form.phone} onChange={(e) => setForm({ ...form, phone: e.target.value })} />
                    </div>
                    <div>
                        <label className="block text-sm font-medium mb-1">পাসওয়ার্ড {editing && <span className="text-xs text-black/60">(পরিবর্তন না হলে খালি রাখুন)</span>}</label>
                        <Input type="password" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} />
                    </div>
                    <div>
                        <label className="block text-sm font-medium mb-1">রোল</label>
                        <select
                            value={form.role}
                            onChange={(e) => setForm({ ...form, role: e.target.value as 'owner' | 'manager' })}
                            className="w-full rounded-md border border-black/15 bg-white px-3 py-2"
                        >
                            <option value="manager">Manager</option>
                            <option value="owner">Owner</option>
                        </select>
                    </div>
                    {form.role !== 'owner' && (
                        <div>
                            <label className="block text-sm font-medium mb-1">পারমিশন</label>
                            <div className="grid grid-cols-2 gap-1">
                                {ALL_PERMISSIONS.map((p) => (
                                    <label key={p} className="flex items-center gap-2 text-sm">
                                        <input type="checkbox" checked={form.permissions.includes(p)} onChange={() => togglePerm(p)} /> {p}
                                    </label>
                                ))}
                            </div>
                        </div>
                    )}
                    <label className="flex items-center gap-2">
                        <input type="checkbox" checked={form.active} onChange={(e) => setForm({ ...form, active: e.target.checked })} /> সক্রিয়
                    </label>
                </div>
            </Modal>

            <Modal
                open={!!confirm}
                onClose={() => setConfirm(null)}
                title="মুছবেন?"
                footer={<><Button variant="ghost" onClick={() => setConfirm(null)}>বাতিল</Button><Button variant="danger" onClick={del}>মুছুন</Button></>}
            >
                <p>"{confirm?.name}" মুছে ফেলা হবে।</p>
            </Modal>
        </div>
    );
}