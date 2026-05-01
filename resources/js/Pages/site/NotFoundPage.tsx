import { Link } from '@inertiajs/react';

export default function NotFoundPage() {
    return (
        <div className="max-w-2xl mx-auto px-4 py-20 text-center">
            <h1 className="text-6xl font-bold text-[var(--brand)]">404</h1>
            <p className="text-lg mt-3">পেজটি পাওয়া যায়নি</p>
            <Link href="/" className="inline-block mt-6 text-[var(--brand)] underline">হোমে ফিরুন</Link>
        </div>
    );
}