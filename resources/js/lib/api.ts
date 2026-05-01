export class ApiError extends Error {
    constructor(public status: number, message: string, public data: unknown) {
        super(message);
        this.name = 'ApiError';
    }
}

interface ApiOptions {
    signal?: AbortSignal;
    headers?: Record<string, string>;
}

function normalize(path: string): string {
    if (path.startsWith('/api/')) return path;
    if (path.startsWith('/')) return '/api' + path;
    return '/api/' + path;
}

async function call<T>(method: string, path: string, body?: unknown, opts?: ApiOptions): Promise<T> {
    const init: RequestInit = {
        method,
        credentials: 'include',
        headers: {
            Accept: 'application/json',
            ...(body !== undefined ? { 'Content-Type': 'application/json' } : {}),
            ...opts?.headers,
        },
        signal: opts?.signal,
    };
    if (body !== undefined) init.body = JSON.stringify(body);

    const res = await fetch(normalize(path), init);
    const ct = res.headers.get('content-type') ?? '';
    const parsed: unknown = ct.includes('application/json')
        ? await res.json().catch(() => null)
        : await res.text().catch(() => null);

    if (!res.ok) {
        const msg = (parsed && typeof parsed === 'object' && parsed !== null
            ? (parsed as Record<string, unknown>).error ?? (parsed as Record<string, unknown>).message
            : null) as string | undefined;
        if (res.status === 401 && typeof window !== 'undefined') {
            window.dispatchEvent(new CustomEvent('app:unauthorized'));
        }
        throw new ApiError(res.status, msg ?? res.statusText, parsed);
    }
    return parsed as T;
}

export const apiGet    = <T,>(path: string, opts?: ApiOptions) => call<T>('GET',    path, undefined, opts);
export const apiPost   = <T,>(path: string, body?: unknown, opts?: ApiOptions) => call<T>('POST',   path, body, opts);
export const apiPut    = <T,>(path: string, body?: unknown, opts?: ApiOptions) => call<T>('PUT',    path, body, opts);
export const apiPatch  = <T,>(path: string, body?: unknown, opts?: ApiOptions) => call<T>('PATCH',  path, body, opts);
export const apiDelete = <T,>(path: string, opts?: ApiOptions) => call<T>('DELETE', path, undefined, opts);

export async function apiUpload<T>(path: string, file: File, opts?: ApiOptions): Promise<T> {
    const fd = new FormData();
    fd.append('file', file);
    const res = await fetch(normalize(path), {
        method: 'POST',
        credentials: 'include',
        body: fd,
        headers: { Accept: 'application/json', ...opts?.headers },
        signal: opts?.signal,
    });
    const ct = res.headers.get('content-type') ?? '';
    const parsed: unknown = ct.includes('application/json')
        ? await res.json().catch(() => null)
        : await res.text().catch(() => null);
    if (!res.ok) {
        const msg = (parsed && typeof parsed === 'object' && parsed !== null
            ? (parsed as Record<string, unknown>).error ?? (parsed as Record<string, unknown>).message
            : null) as string | undefined;
        throw new ApiError(res.status, msg ?? res.statusText, parsed);
    }
    return parsed as T;
}