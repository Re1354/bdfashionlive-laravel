import { useEffect, useState } from 'react';
import { Star, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import type { Review } from '@/types/api';
import { apiGet, apiPost, apiUpload } from '@/lib/api';
import { Button } from '@/Components/ui/Button';
import { Input, Textarea, Label } from '@/Components/ui/Input';

export function ProductTabs({ productId, description }: { productId: string; description: string }) {
    const [tab, setTab] = useState<'description' | 'reviews'>('description');
    const [reviews, setReviews] = useState<Review[]>([]);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (tab !== 'reviews') return;
        setLoading(true);
        apiGet<{ reviews: Review[] }>(`/reviews?productId=${productId}`)
            .then((d) => setReviews(d.reviews))
            .finally(() => setLoading(false));
    }, [tab, productId]);

    return (
        <div>
            <div className="flex border-b">
                {(['description', 'reviews'] as const).map((t) => (
                    <button
                        key={t}
                        onClick={() => setTab(t)}
                        className={`px-4 py-2 font-medium ${tab === t ? 'text-[var(--brand)] border-b-2 border-[var(--brand)]' : 'text-black/60'}`}
                    >
                        {t === 'description' ? 'বিবরণ' : 'রিভিউ'}
                    </button>
                ))}
            </div>
            <div className="mt-4">
                {tab === 'description' ? (
                    <div className="prose max-w-none" dangerouslySetInnerHTML={{ __html: description }} />
                ) : loading ? (
                    <Loader2 className="animate-spin mx-auto" />
                ) : (
                    <div className="space-y-4">
                        {reviews.map((r) => (
                            <div key={r.id} className="bg-white p-4 rounded-lg border border-black/10">
                                <div className="flex items-center gap-2">
                                    <span className="font-semibold">{r.name}</span>
                                    <div className="flex items-center text-amber-500">
                                        {Array.from({ length: 5 }).map((_, i) => (
                                            <Star key={i} size={14} fill={i < r.rating ? 'currentColor' : 'none'} />
                                        ))}
                                    </div>
                                </div>
                                <p className="mt-2 text-sm">{r.comment}</p>
                                {r.images.length > 0 && (
                                    <div className="flex gap-2 mt-2">
                                        {r.images.map((img, i) => <img key={i} src={img} alt="" className="w-20 h-20 object-cover rounded" />)}
                                    </div>
                                )}
                            </div>
                        ))}
                        <ReviewForm productId={productId} />
                    </div>
                )}
            </div>
        </div>
    );
}

function ReviewForm({ productId }: { productId: string }) {
    const [name, setName] = useState('');
    const [phone, setPhone] = useState('');
    const [rating, setRating] = useState(5);
    const [comment, setComment] = useState('');
    const [imgs, setImgs] = useState<string[]>([]);
    const [submitting, setSubmitting] = useState(false);

    const upload = async (file: File) => {
        if (imgs.length >= 5) return;
        try {
            const r = await apiUpload<{ url: string }>('/reviews/upload', file);
            setImgs((prev) => [...prev, r.url]);
        } catch (e) {
            toast.error(e instanceof Error ? e.message : 'আপলোড ব্যর্থ');
        }
    };

    const submit = async () => {
        if (!name.trim() || !comment.trim()) {
            toast.error('নাম এবং মন্তব্য দরকার');
            return;
        }
        setSubmitting(true);
        try {
            await apiPost('/reviews', { productId, name, phone, comment, rating, images: imgs });
            toast.success('রিভিউ পাঠানো হয়েছে — অনুমোদনের অপেক্ষায়');
            setName(''); setPhone(''); setComment(''); setRating(5); setImgs([]);
        } catch (e) {
            toast.error(e instanceof Error ? e.message : 'পাঠাতে ব্যর্থ');
        } finally {
            setSubmitting(false);
        }
    };

    return (
        <div className="mt-6 bg-white p-4 rounded-lg border">
            <h3 className="font-semibold mb-3">রিভিউ লিখুন</h3>
            <div className="grid sm:grid-cols-2 gap-3">
                <div><Label>নাম</Label><Input value={name} onChange={(e) => setName(e.target.value)} /></div>
                <div><Label>মোবাইল</Label><Input value={phone} onChange={(e) => setPhone(e.target.value)} /></div>
            </div>
            <div className="mt-3">
                <Label>রেটিং</Label>
                <div className="flex gap-1">
                    {[1, 2, 3, 4, 5].map((n) => (
                        <button key={n} onClick={() => setRating(n)} className="text-amber-500"><Star size={20} fill={n <= rating ? 'currentColor' : 'none'} /></button>
                    ))}
                </div>
            </div>
            <div className="mt-3"><Label>মন্তব্য</Label><Textarea value={comment} onChange={(e) => setComment(e.target.value)} /></div>
            <div className="mt-3">
                <Label>ছবি (সর্বোচ্চ ৫টি)</Label>
                <input type="file" accept="image/*" onChange={(e) => { const f = e.target.files?.[0]; if (f) upload(f); e.target.value = ''; }} />
                {imgs.length > 0 && (
                    <div className="flex gap-2 mt-2 flex-wrap">
                        {imgs.map((u, i) => (
                            <div key={i} className="relative">
                                <img src={u} alt="" className="w-20 h-20 object-cover rounded" />
                                <button onClick={() => setImgs((prev) => prev.filter((_, j) => j !== i))} className="absolute -top-1 -right-1 bg-red-600 text-white rounded-full w-5 h-5 text-xs">×</button>
                            </div>
                        ))}
                    </div>
                )}
            </div>
            <div className="mt-4">
                <Button onClick={submit} disabled={submitting}>{submitting ? 'পাঠানো হচ্ছে…' : 'জমা দিন'}</Button>
            </div>
        </div>
    );
}