'use client';

import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import { useState, useEffect } from 'react';
import { toast } from 'sonner';
import type { SiteConfig } from '@/lib/config';

interface Props {
  config: SiteConfig;
}

export default function Nav({ config }: Props) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    setOpen(false);
  }, [pathname]);

  const links = [
    { href: '/', label: 'home', icon: 'home' },
    { href: '/memes', label: 'memes', icon: 'collections' },
    { href: '/generator', label: 'generator', icon: 'auto_awesome' },
  ];

  const caShort =
    config.ca.length > 12 ? `${config.ca.slice(0, 4)}...${config.ca.slice(-4)}` : config.ca;

  const copyCA = async () => {
    try {
      await navigator.clipboard.writeText(config.ca);
      toast.success('ca copied');
    } catch {
      toast.error('copy failed');
    }
  };

  return (
    <>
      <nav
        className="fixed top-0 left-0 right-0 px-6 md:px-10 flex items-center justify-between"
        style={{
          height: 72,
          zIndex: 100,
          background: 'rgba(251,239,217,0.75)',
          backdropFilter: 'blur(20px)',
          WebkitBackdropFilter: 'blur(20px)',
          borderBottom: '1px solid var(--border)',
        }}
      >
        <Link href="/" className="flex items-center gap-3">
          <span
            className="overflow-hidden inline-flex items-center justify-center"
            style={{
              width: 32,
              height: 32,
              borderRadius: '50%',
              background: 'var(--bg-elevated)',
              border: '1px solid var(--border)',
            }}
          >
            {config.heroImage ? (
              <Image
                src={config.heroImage}
                alt={config.name}
                width={32}
                height={32}
                style={{ objectFit: 'cover' }}
                unoptimized
              />
            ) : (
              <span style={{ fontSize: 18 }}>🦫</span>
            )}
          </span>
          <span
            className="text-2xl"
            style={{
              fontFamily: 'var(--font-display)',
              fontWeight: 600,
              letterSpacing: '-0.03em',
            }}
          >
            {config.name}
          </span>
        </Link>

        <div className="hidden md:flex items-center gap-7">
          {links.map((l) => {
            const active = pathname === l.href;
            return (
              <Link
                key={l.href}
                href={l.href}
                className="flex items-center gap-1.5 text-sm transition-colors"
                style={{
                  opacity: active ? 1 : 0.7,
                  color: active ? 'var(--accent-sun)' : 'var(--text-primary)',
                }}
              >
                <span className="material-symbols-rounded" style={{ fontSize: 18 }}>
                  {l.icon}
                </span>
                {l.label}
              </Link>
            );
          })}
        </div>

        <div className="flex items-center gap-2 md:gap-3">
          <button
            onClick={copyCA}
            className="flex items-center gap-2 rounded-full transition-colors"
            style={{
              border: '1px solid var(--border)',
              fontFamily: 'var(--font-mono)',
              fontSize: 12,
              color: 'var(--text-secondary)',
              padding: '8px 12px',
              maxWidth: '60vw',
            }}
            onMouseEnter={(e) => {
              (e.currentTarget as HTMLButtonElement).style.borderColor = 'var(--accent-sun)';
              (e.currentTarget as HTMLButtonElement).style.color = 'var(--text-primary)';
            }}
            onMouseLeave={(e) => {
              (e.currentTarget as HTMLButtonElement).style.borderColor = 'var(--border)';
              (e.currentTarget as HTMLButtonElement).style.color = 'var(--text-secondary)';
            }}
            type="button"
            aria-label="copy contract address"
          >
            <span className="hidden sm:inline">CA:&nbsp;</span>
            <span>{caShort}</span>
            <span className="material-symbols-rounded" style={{ fontSize: 14 }}>
              content_copy
            </span>
          </button>

          <button
            className="md:hidden flex items-center justify-center"
            onClick={() => setOpen(!open)}
            aria-label="menu"
            type="button"
            style={{
              width: 40,
              height: 40,
              borderRadius: 12,
              border: '1px solid var(--border)',
              flexShrink: 0,
            }}
          >
            <span className="material-symbols-rounded">{open ? 'close' : 'menu'}</span>
          </button>
        </div>
      </nav>

      {open && (
        <div
          className="md:hidden fixed inset-0 flex flex-col items-center justify-center gap-8 px-6"
          style={{
            zIndex: 99,
            background: 'rgba(251,239,217,0.97)',
            backdropFilter: 'blur(24px)',
            WebkitBackdropFilter: 'blur(24px)',
            paddingTop: 72,
          }}
        >
          {links.map((l) => {
            const active = pathname === l.href;
            return (
              <Link
                key={l.href}
                href={l.href}
                className="flex items-center gap-3 text-2xl"
                style={{
                  fontFamily: 'var(--font-display)',
                  color: active ? 'var(--accent-sun)' : 'var(--text-primary)',
                }}
              >
                <span className="material-symbols-rounded" style={{ fontSize: 28 }}>
                  {l.icon}
                </span>
                {l.label}
              </Link>
            );
          })}
          <button
            onClick={copyCA}
            className="flex items-center gap-2 px-4 py-2 rounded-full"
            style={{
              border: '1px solid var(--border)',
              fontFamily: 'var(--font-mono)',
              fontSize: 13,
              color: 'var(--text-secondary)',
            }}
            type="button"
          >
            <span>CA: {caShort}</span>
            <span className="material-symbols-rounded" style={{ fontSize: 16 }}>
              content_copy
            </span>
          </button>
          <div className="flex items-center gap-4">
            <a
              href={config.twitter}
              target="_blank"
              rel="noopener noreferrer"
              style={{ color: 'var(--text-secondary)' }}
            >
              <span className="material-symbols-rounded">mark_chat_unread</span>
            </a>
            <a
              href={config.dexscreener}
              target="_blank"
              rel="noopener noreferrer"
              style={{ color: 'var(--text-secondary)' }}
            >
              <span className="material-symbols-rounded">query_stats</span>
            </a>
          </div>
        </div>
      )}
    </>
  );
}
