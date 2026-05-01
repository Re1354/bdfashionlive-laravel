export function Spinner({ size = 24 }: { size?: number }) {
    return (
        <div
            className="inline-block rounded-full border-2 border-current border-t-transparent animate-spin"
            style={{ width: size, height: size, color: 'var(--brand)' }}
            aria-label="Loading"
            role="status"
        />
    );
}