import { useEffect, useState } from 'react';

function getRemaining(target: number): { h: number; m: number; s: number; total: number } {
    const total = Math.max(0, target - Date.now());
    const s = Math.floor(total / 1000);
    return {
        h: Math.floor(s / 3600),
        m: Math.floor((s % 3600) / 60),
        s: s % 60,
        total,
    };
}

const BN_DIGITS = ['০', '১', '২', '৩', '৪', '৫', '৬', '৭', '৮', '৯'];
const toBn = (n: number) => String(n).padStart(2, '0').replace(/\d/g, (d) => BN_DIGITS[Number(d)]);

export function FlashCountdown({ endsAt }: { endsAt: string }) {
    const target = new Date(endsAt).getTime();
    const [now, setNow] = useState(() => getRemaining(target));

    useEffect(() => {
        if (Number.isNaN(target)) return;
        const id = setInterval(() => setNow(getRemaining(target)), 1000);
        return () => clearInterval(id);
    }, [target]);

    if (Number.isNaN(target) || now.total <= 0) return null;

    const display = `${toBn(now.h)}:${toBn(now.m)}:${toBn(now.s)}`;

    return (
        <div className="mt-3 flex items-center justify-between gap-3 rounded-xl bg-gradient-to-r from-rose-600 via-red-600 to-orange-500 px-4 py-3 text-white shadow-md">
            <span className="flex items-center gap-2 text-sm font-bold sm:text-base">
                <svg
                    xmlns="http://www.w3.org/2000/svg"
                    width="20"
                    height="20"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    className="animate-pulse"
                    aria-hidden="true"
                >
                    <path d="M5 22h14" />
                    <path d="M5 2h14" />
                    <path d="M17 22v-4.172a2 2 0 0 0-.586-1.414L12 12l-4.414 4.414A2 2 0 0 0 7 17.828V22" />
                    <path d="M7 2v4.172a2 2 0 0 0 .586 1.414L12 12l4.414-4.414A2 2 0 0 0 17 6.172V2" />
                </svg>
                <span>অফার শেষ হবে:</span>
            </span>
            <span className="font-mono text-2xl font-extrabold tracking-wider tabular-nums [animation:pulse_1s_ease-in-out_infinite] sm:text-3xl">
                {display}
            </span>
        </div>
    );
}