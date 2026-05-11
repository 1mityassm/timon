'use client';

import Link from 'next/link';
import { useState } from 'react';
import MemeCard from './MemeCard';
import MemeLightbox from './MemeLightbox';
import type { MemeItem } from '@/lib/config';

interface Props {
  memes: MemeItem[];
  viewAll?: boolean;
  hideHeading?: boolean;
}

export default function MemesGrid({ memes, viewAll, hideHeading }: Props) {
  const [active, setActive] = useState<MemeItem | null>(null);

  if (memes.length === 0) {
    return (
      <section
        className="px-6 md:px-12 py-16 max-w-7xl mx-auto"
        style={{ position: 'relative', zIndex: 5 }}
      >
        {!hideHeading && (
          <div className="text-center mb-12">
            <h2
              style={{
                fontFamily: 'var(--font-display)',
                fontSize: 'clamp(36px, 5vw, 56px)',
                color: 'var(--text-primary)',
              }}
            >
              community memes
            </h2>
          </div>
        )}
        <div
          className="flex flex-col items-center gap-4 py-16 mx-auto"
          style={{
            maxWidth: 480,
            background: 'var(--bg-surface)',
            border: '1px dashed var(--border)',
            borderRadius: 'var(--r-lg)',
          }}
        >
          <span
            className="material-symbols-rounded"
            style={{ fontSize: 56, color: 'var(--text-tertiary)' }}
          >
            image_search
          </span>
          <p style={{ color: 'var(--text-secondary)', textAlign: 'center', maxWidth: 320 }}>
            no memes yet — be the first to share on twitter
          </p>
        </div>
      </section>
    );
  }

  return (
    <section
      className="px-6 md:px-12 py-16 max-w-7xl mx-auto"
      style={{ position: 'relative', zIndex: 5 }}
    >
      {!hideHeading && (
        <div className="flex flex-col md:flex-row md:items-end md:justify-between gap-4 mb-10">
          <div>
            <span
              style={{
                fontFamily: 'var(--font-mono)',
                fontSize: 12,
                letterSpacing: '0.2em',
                color: 'var(--text-tertiary)',
                textTransform: 'uppercase',
              }}
            >
              gallery
            </span>
            <h2
              className="mt-2"
              style={{
                fontFamily: 'var(--font-display)',
                fontSize: 'clamp(36px, 5vw, 56px)',
                color: 'var(--text-primary)',
              }}
            >
              community memes
            </h2>
          </div>
          {viewAll && (
            <Link
              href="/memes"
              className="inline-flex items-center gap-1.5 self-start md:self-auto"
              style={{ color: 'var(--accent-sun)', fontSize: 14 }}
            >
              view all
              <span className="material-symbols-rounded" style={{ fontSize: 18 }}>
                arrow_forward
              </span>
            </Link>
          )}
        </div>
      )}

      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 md:gap-4">
        {memes.map((m) => (
          <MemeCard key={m.id} meme={m} onClick={() => setActive(m)} />
        ))}
      </div>

      <MemeLightbox meme={active} onClose={() => setActive(null)} />
    </section>
  );
}
