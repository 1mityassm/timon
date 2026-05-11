'use client';

import Link from 'next/link';
import Image from 'next/image';
import { toast } from 'sonner';
import type { SiteConfig } from '@/lib/config';

interface Props {
  config: SiteConfig;
}

export default function Hero({ config }: Props) {
  const copyCA = async () => {
    try {
      await navigator.clipboard.writeText(config.ca);
      toast.success('ca copied');
    } catch {
      toast.error('copy failed');
    }
  };

  return (
    <section
      className="relative w-full px-6 md:px-12 pt-32 md:pt-36 pb-20"
      style={{ minHeight: '90vh', zIndex: 5, overflow: 'hidden' }}
    >
      {/* big sun rising behind the horizon — bottom-right */}
      <div
        aria-hidden
        className="sun-pulse"
        style={{
          position: 'absolute',
          right: '-12%',
          bottom: '-22%',
          width: 'min(640px, 70vw)',
          height: 'min(640px, 70vw)',
          borderRadius: '50%',
          background:
            'radial-gradient(circle, rgba(242,180,65,0.95) 0%, rgba(224,122,44,0.75) 35%, rgba(217,79,60,0.0) 70%)',
          filter: 'blur(2px)',
          pointerEvents: 'none',
          zIndex: 1,
        }}
      />
      <div
        aria-hidden
        className="sun-spin"
        style={{
          position: 'absolute',
          right: '-2%',
          bottom: '-8%',
          width: 'min(220px, 36vw)',
          height: 'min(220px, 36vw)',
          borderRadius: '50%',
          background:
            'radial-gradient(circle, rgba(255,225,150,0.95) 0%, rgba(242,180,65,0.75) 55%, rgba(242,180,65,0) 80%)',
          boxShadow: '0 0 120px rgba(242,180,65,0.5)',
          pointerEvents: 'none',
          zIndex: 2,
          transformOrigin: 'center',
        }}
      />

      {/* horizon line — thin dune silhouette */}
      <svg
        aria-hidden
        viewBox="0 0 1440 80"
        preserveAspectRatio="none"
        style={{
          position: 'absolute',
          left: 0,
          right: 0,
          bottom: 0,
          width: '100%',
          height: 80,
          opacity: 0.4,
          pointerEvents: 'none',
          zIndex: 2,
        }}
      >
        <path
          d="M0,60 C180,30 320,70 520,50 C700,32 860,72 1080,46 C1240,30 1360,58 1440,42 L1440,80 L0,80 Z"
          fill="var(--accent-clay)"
        />
      </svg>

      <div className="max-w-7xl mx-auto grid grid-cols-1 lg:grid-cols-2 gap-12 lg:gap-16 items-center relative" style={{ zIndex: 5 }}>
        <div className="flex flex-col gap-6">
          <span
            className="inline-flex items-center gap-2 self-start px-3 py-1.5 rounded-full"
            style={{
              background: 'var(--bg-elevated)',
              color: 'var(--accent-clay)',
              fontFamily: 'var(--font-mono)',
              fontSize: 12,
              border: '1px solid var(--border-accent)',
            }}
          >
            <span>🦫</span>
            <span>watching the timeline</span>
          </span>

          <h1
            style={{
              fontFamily: 'var(--font-display)',
              fontWeight: 700,
              fontSize: 'clamp(80px, 14vw, 200px)',
              letterSpacing: '-0.04em',
              lineHeight: 0.9,
              color: 'var(--text-primary)',
              fontVariationSettings: "'opsz' 144, 'SOFT' 50",
            }}
          >
            {config.name}
          </h1>

          <p
            style={{
              fontFamily: 'var(--font-display)',
              fontSize: 'clamp(20px, 3vw, 28px)',
              color: 'var(--text-secondary)',
              maxWidth: 480,
              lineHeight: 1.3,
              fontStyle: 'italic',
            }}
          >
            {config.tagline}
          </p>

          <div className="flex flex-col gap-2 mt-2 max-w-full">
            <span
              style={{
                fontFamily: 'var(--font-mono)',
                fontSize: 11,
                letterSpacing: '0.2em',
                color: 'var(--text-tertiary)',
                textTransform: 'uppercase',
              }}
            >
              contract address
            </span>
            <code
              style={{
                fontFamily: 'var(--font-mono)',
                fontSize: 13,
                color: 'var(--text-secondary)',
                wordBreak: 'break-all',
                background: 'var(--bg-surface)',
                padding: '10px 14px',
                borderRadius: 'var(--r-md)',
                border: '1px solid var(--border)',
                maxWidth: 480,
              }}
            >
              {config.ca}
            </code>
            <button
              onClick={copyCA}
              className="self-start inline-flex items-center gap-2 px-3 py-1.5 rounded-full"
              style={{
                border: '1px solid var(--border)',
                fontFamily: 'var(--font-mono)',
                fontSize: 12,
                color: 'var(--text-secondary)',
                marginTop: 4,
              }}
              type="button"
            >
              <span className="material-symbols-rounded" style={{ fontSize: 14 }}>
                content_copy
              </span>
              <span>copy</span>
            </button>
          </div>

          <div className="flex flex-wrap gap-3 mt-4" style={{ position: 'relative', zIndex: 10 }}>
            <Link
              href="/memes"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full font-medium transition-transform"
              style={{
                background: 'var(--accent-sun)',
                color: 'var(--bg-primary)',
                boxShadow: 'var(--shadow-glow-sun)',
              }}
              onMouseEnter={(e) => {
                (e.currentTarget as HTMLAnchorElement).style.transform = 'translateY(-2px)';
              }}
              onMouseLeave={(e) => {
                (e.currentTarget as HTMLAnchorElement).style.transform = 'translateY(0)';
              }}
            >
              <span className="material-symbols-rounded" style={{ fontSize: 20 }}>
                collections
              </span>
              browse memes
            </Link>
            <Link
              href="/generator"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full font-medium transition-colors"
              style={{
                border: '1px solid var(--border-hover)',
                color: 'var(--text-primary)',
              }}
              onMouseEnter={(e) => {
                (e.currentTarget as HTMLAnchorElement).style.borderColor = 'var(--accent-coral)';
                (e.currentTarget as HTMLAnchorElement).style.boxShadow = 'var(--shadow-glow-coral)';
              }}
              onMouseLeave={(e) => {
                (e.currentTarget as HTMLAnchorElement).style.borderColor = 'var(--border-hover)';
                (e.currentTarget as HTMLAnchorElement).style.boxShadow = 'none';
              }}
            >
              <span className="material-symbols-rounded" style={{ fontSize: 20 }}>
                auto_awesome
              </span>
              try generator
            </Link>
          </div>
        </div>

        <div className="relative flex items-center justify-center" style={{ minHeight: 380 }}>
          <div
            aria-hidden
            style={{
              position: 'absolute',
              inset: '-15%',
              background:
                'radial-gradient(circle at 50% 50%, rgba(224,122,44,0.45), transparent 55%), radial-gradient(circle at 35% 65%, rgba(242,180,65,0.4), transparent 60%)',
              filter: 'blur(80px)',
              pointerEvents: 'none',
              zIndex: 1,
            }}
          />

          <div
            className="heat-shimmer"
            style={{
              position: 'relative',
              zIndex: 2,
              borderRadius: 'var(--r-lg)',
              overflow: 'hidden',
              border: '1px solid var(--border)',
              boxShadow: 'var(--shadow-soft), var(--shadow-glow-sun)',
              background: 'var(--bg-surface)',
              width: 'min(420px, 85%)',
              aspectRatio: '1 / 1',
            }}
          >
            <Image
              src={config.heroImage}
              alt={config.name}
              fill
              sizes="(max-width: 1024px) 85vw, 420px"
              style={{ objectFit: 'cover' }}
              priority
              unoptimized
            />
          </div>

          {[
            { top: '8%', left: '12%', delay: '0s' },
            { top: '20%', right: '8%', delay: '1.4s' },
            { top: '70%', left: '6%', delay: '2.8s' },
            { bottom: '10%', right: '14%', delay: '4.2s' },
            { top: '45%', right: '2%', delay: '5.6s' },
            { top: '55%', left: '18%', delay: '2.1s' },
          ].map((pos, i) => (
            <span
              key={i}
              aria-hidden
              className="dust-drift"
              style={{
                position: 'absolute',
                ...pos,
                width: 6 + (i % 3) * 2,
                height: 6 + (i % 3) * 2,
                borderRadius: '50%',
                background:
                  i % 2 === 0 ? 'var(--accent-saffron)' : 'var(--accent-sun)',
                animationDelay: pos.delay,
                pointerEvents: 'none',
                zIndex: 2,
                boxShadow:
                  i % 2 === 0
                    ? '0 0 12px rgba(242,180,65,0.75)'
                    : '0 0 12px rgba(224,122,44,0.7)',
              }}
            />
          ))}
        </div>
      </div>
    </section>
  );
}
