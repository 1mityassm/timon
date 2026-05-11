'use client';

import { useState } from 'react';
import type { SiteConfig } from '@/lib/config';

interface Props {
  config: SiteConfig;
}

interface CardProps {
  href: string;
  icon: string;
  label: string;
}

function SocialCard({ href, icon, label }: CardProps) {
  const [hover, setHover] = useState(false);
  return (
    <a
      href={href}
      target="_blank"
      rel="noopener noreferrer"
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
      className="flex flex-col items-center justify-center gap-2 px-4 py-5 transition-all"
      style={{
        background: 'var(--bg-surface)',
        border: `1px solid ${hover ? 'var(--accent-sun)' : 'var(--border)'}`,
        borderRadius: 'var(--r-md)',
        transform: hover ? 'translateY(-2px)' : 'translateY(0)',
        boxShadow: hover ? 'var(--shadow-glow-sun)' : 'none',
      }}
    >
      <span
        className="material-symbols-rounded"
        style={{ fontSize: 28, color: hover ? 'var(--accent-sun)' : 'var(--text-primary)' }}
      >
        {icon}
      </span>
      <span style={{ fontSize: 13, color: 'var(--text-secondary)' }}>{label}</span>
    </a>
  );
}

export default function Community({ config }: Props) {
  return (
    <section
      className="px-6 md:px-12 py-20 max-w-5xl mx-auto"
      style={{ position: 'relative', zIndex: 5 }}
    >
      <div className="text-center mb-10">
        <span
          style={{
            fontFamily: 'var(--font-mono)',
            fontSize: 12,
            letterSpacing: '0.2em',
            color: 'var(--text-tertiary)',
            textTransform: 'uppercase',
          }}
        >
          community
        </span>
        <h2
          className="mt-3"
          style={{
            fontFamily: 'var(--font-display)',
            fontSize: 'clamp(36px, 5vw, 56px)',
            color: 'var(--text-primary)',
          }}
        >
          join the watch
        </h2>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        <SocialCard href={config.twitter} icon="mark_chat_unread" label="follow on x" />
        <SocialCard href={config.twitterCommunity} icon="groups" label="x community" />
        <SocialCard href={config.dexscreener} icon="query_stats" label="dexscreener" />
      </div>
    </section>
  );
}
