import { useEffect, useState } from 'react';
import { router } from '@inertiajs/react';
import { toast } from 'sonner';
import { Button } from '@/Components/ui/Button';
import { Input, Label } from '@/Components/ui/Input';
import { useAuth } from '@/providers/AuthProvider';

export default function LoginPage() {
    const { user, login } = useAuth();
    const [busy, setBusy] = useState(false);

    useEffect(() => {
        if (user) {
            router.visit('/admin/dashboard', { replace: true });
        }
    }, [user]);

    const submit = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();
        const form = e.currentTarget;
        const email = (form.elements.namedItem('email') as HTMLInputElement).value;
        const password = (form.elements.namedItem('password') as HTMLInputElement).value;

        try {
            setBusy(true);
            await login(email, password);

            router.visit('/admin/dashboard', { replace: true });
        } catch (e) {
            toast.error(e instanceof Error ? e.message : 'লগইন ব্যর্থ');
        } finally {
            setBusy(false);
        }
    };

    return (
        <div className="min-h-screen grid place-items-center bg-[var(--background)] p-4">
            <form onSubmit={submit} className="bg-white p-8 rounded-2xl shadow-lg w-full max-w-md space-y-4">
                <div className="text-center">
                    <div className="w-12 h-12 rounded-full bg-[var(--brand)] text-white grid place-items-center font-bold mx-auto mb-2">A</div>
                    <h1 className="text-xl font-bold">অ্যাডমিন লগইন</h1>
                </div>
                <div>
                    <Label htmlFor="email">ইমেইল</Label>
                    <Input
                        id="email"
                        name="email"
                        type="email"
                        autoComplete="email"
                        required
                    />
                </div>
                <div>
                    <Label htmlFor="password">পাসওয়ার্ড</Label>
                    <Input
                        id="password"
                        name="password"
                        type="password"
                        autoComplete="current-password"
                        required
                    />
                </div>
                <Button type="submit" className="w-full" disabled={busy}>
                    {busy ? 'লগইন হচ্ছে…' : 'লগইন'}
                </Button>
            </form>
        </div>
    );
}