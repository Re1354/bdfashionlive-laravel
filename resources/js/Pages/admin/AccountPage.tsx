import { useState } from 'react';
import { toast } from 'sonner';
import { apiPost } from '@/lib/api';
import { useAuth } from '@/providers/AuthProvider';
import { Button } from '@/Components/ui/Button';
import { Input } from '@/Components/ui/Input';

export default function AccountPage() {
    const { user } = useAuth();
    const [current, setCurrent] = useState('');
    const [next, setNext] = useState('');
    const [busy, setBusy] = useState(false);

    const submit = async (e: React.FormEvent) => {
        e.preventDefault();
        if (next.length < 6) {
            toast.error('পাসওয়ার্ড কমপক্ষে ৬ অক্ষরের হতে হবে');
            return;
        }
        setBusy(true);
        try {
            await apiPost('/admin/me/password', { currentPassword: current, newPassword: next });
            toast.success('পাসওয়ার্ড আপডেট হয়েছে');
            setCurrent('');
            setNext('');
        } catch (e) {
            toast.error(e instanceof Error ? e.message : 'ব্যর্থ');
        } finally {
            setBusy(false);
        }
    };

    return (
        <div className="space-y-5">
            <div>
                <h1 className="text-2xl font-bold md:text-3xl">আমার অ্যাকাউন্ট</h1>
                <p className="mt-1 text-sm text-black/60">
                    আপনার পাসওয়ার্ড আপডেট করুন। অ্যাকাউন্ট মালিকরা ব্যবহারকারী পেজে অন্যান্য ব্যবহারকারীও ম্যানেজ করতে পারবেন।
                </p>
            </div>

            <div className="rounded-xl bg-white p-5 shadow-sm">
                <div className="mb-4 grid gap-1 text-sm">
                    <p>
                        <span className="text-black/55">নাম: </span>
                        <span className="font-semibold">{user?.name}</span>
                    </p>
                    <p>
                        <span className="text-black/55">ইমেইল: </span>
                        <span className="font-semibold">{user?.email}</span>
                    </p>
                    <p>
                        <span className="text-black/55">রোল: </span>
                        <span className="font-semibold capitalize">{user?.role}</span>
                    </p>
                </div>

                <form onSubmit={submit} className="space-y-3 border-t border-black/5 pt-4">
                    <h2 className="font-semibold">পাসওয়ার্ড পরিবর্তন</h2>
                    <div>
                        <label className="block text-sm font-medium mb-1">বর্তমান পাসওয়ার্ড</label>
                        <Input type="password" value={current} onChange={(e) => setCurrent(e.target.value)} required />
                    </div>
                    <div>
                        <label className="block text-sm font-medium mb-1">নতুন পাসওয়ার্ড</label>
                        <Input type="password" value={next} onChange={(e) => setNext(e.target.value)} required />
                    </div>
                    <Button type="submit" disabled={busy}>{busy ? 'আপডেট হচ্ছে…' : 'পাসওয়ার্ড আপডেট করুন'}</Button>
                </form>
            </div>
        </div>
    );
}