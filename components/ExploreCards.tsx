'use client';

import Link from 'next/link';
import { useState } from 'react';

interface CardProps {
  href: string;
  icon: string;
  title: string;
  body: string;
  cta: string;
  accent: 'sun' | 'coral';
  badge?: string;
}

function Card({ href, icon, title, body, cta, accent, badge }: CardProps) {
  const [hover, setHover] = useState(false);
  const accentColor = accent === 'sun' ? 'var(--accent-sun)' : 'var(--accent-coral)';
  const glow = accent === 'sun' ? 'var(--shadow-glow-sun)' : 'var(--shadow-glow-coral)';

  return (
    <Link
      href={href}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      className="block p-8 transition-all duration-300"
      style={{
        background: 'var(--bg-surface)',
        border: `1px solid ${hover ? 'var(--border-hover)' : 'var(--border)'}`,
        borderRadius: 'var(--r-lg)',
        boxShadow: hover ? glow : 'none',
        transform: hover ? 'translateY(-4px)' : 'translateY(0)',
      }}
    >
      <div className="flex items-start justify-between mb-5">
        <span
          className="material-symbols-rounded transition-transform"
          style={{
            fontSize: 48,
            color: accentColor,
            transform: hover ? 'scale(1.1)' : 'scale(1)',
          }}
        >
          {icon}
        </span>
        {badge && (
          <span
            className="px-2.5 py-1 rounded-full"
            style={{
              fontFamily: 'var(--font-mono)',
              fontSize: 10,
              letterSpacing: '0.12em',
              background: 'rgba(217,79,60,0.15)',
              color: 'var(--accent-coral)',
              border: '1px solid rgba(217,79,60,0.3)',
            }}
          >
            {badge}
          </span>
        )}
      </div>
      <h3
        style={{
          fontFamily: 'var(--font-display)',
          fontSize: 28,
          color: 'var(--text-primary)',
          marginBottom: 10,
        }}
      >
        {title}
      </h3>
      <p style={{ color: 'var(--text-secondary)', maxWidth: 360, marginBottom: 20 }}>{body}</p>
      <span
        className="inline-flex items-center gap-1.5 text-sm"
        style={{ color: accentColor }}
      >
        {cta}
        <span className="material-symbols-rounded" style={{ fontSize: 18 }}>
          arrow_forward
        </span>
      </span>
    </Link>
  );
}

export default function ExploreCards() {
  return (
    <section
      className="px-6 md:px-12 py-16 md:py-24 max-w-7xl mx-auto"
      style={{ position: 'relative', zIndex: 5 }}
    >
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <Card
          href="/memes"
          icon="collections"
          title="meme gallery"
          body="browse the full archive of timon — every sunset, every silhouette, every sentinel pose."
          cta="explore"
          accent="sun"
        />
        <Card
          href="/generator"
          icon="auto_awesome"
          title="ai generator"
          body="conjure your own timon. prompt → meerkat. one click, one png."
          cta="preview"
          accent="coral"
        />
      </div>
    </section>
  );
}
