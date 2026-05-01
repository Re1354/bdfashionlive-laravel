export function formatBDT(amount: number): string {
    return `৳ ${amount.toLocaleString('en-IN')}`;
}

export function formatDate(s: string | undefined): string {
    if (!s) return '';
    try {
        return new Date(s).toLocaleString('bn-BD', {
            year: 'numeric', month: 'short', day: 'numeric',
            hour: '2-digit', minute: '2-digit',
        });
    } catch {
        return s;
    }
}