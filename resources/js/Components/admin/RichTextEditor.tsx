import { useEffect, useRef } from 'react';
import { Bold, Italic, Heading1, Heading2, List, ListOrdered, Quote, Link as LinkIcon, Image as ImageIcon } from 'lucide-react';
import { toast } from 'sonner';
import { apiUpload } from '@/lib/api';

interface Props {
    value: string;
    onChange: (html: string) => void;
}

// Simple HTML textarea editor
// For full rich text, install @tiptap/react and extensions
export function RichTextEditor({ value, onChange }: Props) {
    const ref = useRef<HTMLTextAreaElement>(null);

    const insertTag = (before: string, after: string = '') => {
        const el = ref.current;
        if (!el) return;
        const start = el.selectionStart;
        const end = el.selectionEnd;
        const selected = value.substring(start, end);
        const newValue = value.substring(0, start) + before + selected + after + value.substring(end);
        onChange(newValue);
        setTimeout(() => {
            el.focus();
            el.setSelectionRange(start + before.length, start + before.length + selected.length);
        }, 0);
    };

    const Btn = ({ on, children, title }: { on: () => void; children: React.ReactNode; title?: string }) => (
        <button
            type="button"
            onClick={on}
            title={title}
            className="p-2 rounded hover:bg-black/5"
        >{children}</button>
    );

    return (
        <div className="border border-black/15 rounded-md overflow-hidden">
            <div className="flex flex-wrap gap-1 border-b border-black/10 bg-gray-50 p-1">
                <Btn on={() => insertTag('<strong>', '</strong>')} title="Bold"><Bold size={14} /></Btn>
                <Btn on={() => insertTag('<em>', '</em>')} title="Italic"><Italic size={14} /></Btn>
                <Btn on={() => insertTag('<h1>', '</h1>')} title="H1"><Heading1 size={14} /></Btn>
                <Btn on={() => insertTag('<h2>', '</h2>')} title="H2"><Heading2 size={14} /></Btn>
                <Btn on={() => insertTag('<ul>', '</ul>')} title="Bullets"><List size={14} /></Btn>
                <Btn on={() => insertTag('<ol>', '</ol>')} title="Numbered"><ListOrdered size={14} /></Btn>
                <Btn on={() => insertTag('<blockquote>', '</blockquote>')} title="Quote"><Quote size={14} /></Btn>
                <Btn on={() => {
                    const url = window.prompt('URL:');
                    if (url) insertTag(`<a href="${url}">`, '</a>');
                }} title="Link"><LinkIcon size={14} /></Btn>
            </div>
            <textarea
                ref={ref}
                value={value}
                onChange={(e) => onChange(e.target.value)}
                className="w-full p-3 min-h-[200px] outline-none resize-y"
                placeholder="বিবরণ লিখুন..."
            />
        </div>
    );
}