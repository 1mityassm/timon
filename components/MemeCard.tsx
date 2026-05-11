'use client';

import Image from 'next/image';
import { useState } from 'react';
import type { MemeItem } from '@/lib/config';

interface Props {
  meme: MemeItem;
  onClick: () => void;
}

export default function MemeCard({ meme, onClick }: Props) {
  const [hover, setHover] = useState(false);

  return (
    <button
      type="button"
      onClick={onClick}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      className="relative w-full overflow-hidden transition-all"
      style={{
        aspectRatio: '1 / 1',
        borderRadius: 'var(--r-md)',
        border: `1px solid ${hover ? 'var(--border-accent)' : 'var(--border)'}`,
        background: 'var(--bg-surface)',
        boxShadow: hover ? 'var(--shadow-glow-sun)' : 'none',
      }}
    >
      <div
        className="absolute inset-0 transition-transform duration-500"
        style={{
          transform: hover ? 'scale(1.06)' : 'scale(1)',
        }}
      >
        <Image
          src={meme.imageUrl}
          alt={meme.title}
          fill
          sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 25vw"
          style={{ objectFit: 'cover' }}
          unoptimized
        />
      </div>

      <div
        className="absolute top-2 right-2 flex items-center justify-center transition-opacity"
        style={{
          width: 32,
          height: 32,
          borderRadius: '50%',
          background: 'rgba(42,24,10,0.6)',
          color: 'var(--bg-primary)',
          opacity: hover ? 1 : 0,
        }}
      >
        <span className="material-symbols-rounded" style={{ fontSize: 18 }}>
          open_in_full
        </span>
      </div>

      <div
        className="absolute inset-x-0 bottom-0 px-3 py-3 transition-opacity"
        style={{
          background: 'linear-gradient(to top, rgba(42,24,10,0.88), transparent)',
          opacity: hover ? 1 : 0,
        }}
      >
        <div
          style={{
            color: 'var(--bg-primary)',
            fontSize: 13,
            fontWeight: 500,
            textAlign: 'left',
            lineHeight: 1.3,
          }}
        >
          {meme.title}
        </div>
        <div
          style={{
            color: 'rgba(251,239,217,0.8)',
            fontFamily: 'var(--font-mono)',
            fontSize: 11,
            textAlign: 'left',
            marginTop: 2,
          }}
        >
          {meme.author}
        </div>
      </div>
    </button>
  );
}
