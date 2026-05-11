'use client';

import Image from 'next/image';
import { useEffect } from 'react';
import type { MemeItem } from '@/lib/config';

interface Props {
  meme: MemeItem | null;
  onClose: () => void;
}

export default function MemeLightbox({ meme, onClose }: Props) {
  useEffect(() => {
    if (!meme) return;
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handler);
    document.body.style.overflow = 'hidden';
    return () => {
      window.removeEventListener('keydown', handler);
      document.body.style.overflow = '';
    };
  }, [meme, onClose]);

  if (!meme) return null;

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 flex items-center justify-center px-4"
      style={{
        zIndex: 300,
        background: 'rgba(42,24,10,0.82)',
        backdropFilter: 'blur(20px)',
        WebkitBackdropFilter: 'blur(20px)',
        animation: 'fade-up 0.2s ease-out',
      }}
    >
      <button
        onClick={onClose}
        type="button"
        className="absolute top-6 right-6 flex items-center justify-center"
        style={{
          width: 44,
          height: 44,
          borderRadius: '50%',
          background: 'var(--bg-elevated)',
          border: '1px solid var(--border)',
          color: 'var(--text-primary)',
          zIndex: 301,
        }}
        aria-label="close"
      >
        <span className="material-symbols-rounded">close</span>
      </button>

      <div
        onClick={(e) => e.stopPropagation()}
        className="flex flex-col items-center gap-4 max-w-full"
      >
        <div
          className="relative"
          style={{
            maxWidth: '90vw',
            maxHeight: '80vh',
            width: 'min(720px, 90vw)',
            aspectRatio: '1 / 1',
          }}
        >
          <Image
            src={meme.imageUrl}
            alt={meme.title}
            fill
            sizes="90vw"
            style={{ objectFit: 'contain' }}
            unoptimized
          />
        </div>
        <div className="text-center">
          <div
            style={{
              fontFamily: 'var(--font-display)',
              fontSize: 20,
              color: 'var(--bg-primary)',
              marginBottom: 4,
            }}
          >
            {meme.title}
          </div>
          {meme.link ? (
            <a
              href={meme.link}
              target="_blank"
              rel="noopener noreferrer"
              style={{
                fontFamily: 'var(--font-mono)',
                fontSize: 13,
                color: 'var(--accent-saffron)',
              }}
            >
              {meme.author}
            </a>
          ) : (
            <span
              style={{
                fontFamily: 'var(--font-mono)',
                fontSize: 13,
                color: 'rgba(251,239,217,0.7)',
              }}
            >
              {meme.author}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
