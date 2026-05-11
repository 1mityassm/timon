'use client';

import { toast } from 'sonner';

interface Props {
  text: string;
  display?: string;
  className?: string;
  iconOnly?: boolean;
}

export default function CopyButton({ text, display, className, iconOnly }: Props) {
  const onClick = async () => {
    try {
      await navigator.clipboard.writeText(text);
      toast.success('copied');
    } catch {
      toast.error('copy failed');
    }
  };

  return (
    <button
      onClick={onClick}
      className={
        className ??
        'inline-flex items-center gap-2 px-3 py-1.5 rounded-full border text-xs transition-colors'
      }
      style={
        className
          ? undefined
          : {
              borderColor: 'var(--border)',
              fontFamily: 'var(--font-mono)',
              color: 'var(--text-secondary)',
            }
      }
      type="button"
      aria-label="copy"
    >
      {!iconOnly && <span>{display ?? text}</span>}
      <span className="material-symbols-rounded" style={{ fontSize: 14 }}>
        content_copy
      </span>
    </button>
  );
}
