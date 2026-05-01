import { useRef, useState } from 'react';

export function HoverZoomImage({ src, alt }: { src: string; alt: string }) {
    const containerRef = useRef<HTMLDivElement>(null);
    const [hovered, setHovered] = useState(false);
    const [pos, setPos] = useState({ x: 50, y: 50 });

    function handleMove(e: React.MouseEvent<HTMLDivElement>) {
        const rect = containerRef.current?.getBoundingClientRect();
        if (!rect) return;
        const x = ((e.clientX - rect.left) / rect.width) * 100;
        const y = ((e.clientY - rect.top) / rect.height) * 100;
        setPos({ x: Math.min(100, Math.max(0, x)), y: Math.min(100, Math.max(0, y)) });
    }

    return (
        <div
            ref={containerRef}
            className="relative aspect-[4/5] overflow-hidden rounded-xl bg-white"
            onMouseEnter={() => setHovered(true)}
            onMouseLeave={() => setHovered(false)}
            onMouseMove={handleMove}
        >
            <img
                src={src}
                alt={alt}
                className="absolute inset-0 h-full w-full object-cover transition-transform duration-300 md:group-hover:scale-105"
            />
            {hovered && (
                <div
                    className="pointer-events-none absolute inset-0 hidden md:block"
                    style={{
                        backgroundImage: `url(${src})`,
                        backgroundRepeat: 'no-repeat',
                        backgroundSize: '220%',
                        backgroundPosition: `${pos.x}% ${pos.y}%`,
                    }}
                    aria-hidden="true"
                />
            )}
        </div>
    );
}