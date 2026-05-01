import { useEffect, useState } from 'react';
import type { ProductImage } from '@/types/api';
import { HoverZoomImage } from './HoverZoomImage';

export function ProductGallery({ images, name }: { images: ProductImage[]; name: string }) {
    const safe = images.length ? images : [{ id: 'fallback', url: '/product.png', order: 0, productId: '' } as ProductImage];
    const [selected, setSelected] = useState(safe[0]!.url);

    useEffect(() => {
        setSelected(safe[0]!.url);
    }, [images]);

    return (
        <div className="group">
            <HoverZoomImage src={selected} alt={name} />
            {safe.length > 1 && (
                <div className="mt-2 grid grid-cols-4 gap-1.5">
                    {safe.map((img, index) => {
                        const active = img.url === selected;
                        return (
                            <button
                                key={`${img.id}-${index}`}
                                type="button"
                                onClick={() => setSelected(img.url)}
                                className={`relative aspect-[4/3] overflow-hidden rounded border ${active ? 'border-[var(--brand)]' : 'border-black/10'}`}
                                aria-label={`Show image ${index + 1}`}
                            >
                                <img src={img.url} alt="" className="absolute inset-0 h-full w-full object-cover" />
                            </button>
                        );
                    })}
                </div>
            )}
        </div>
    );
}