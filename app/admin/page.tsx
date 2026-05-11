'use client';

import { useState, useEffect } from 'react';
import { toast } from 'sonner';
import { sha256 } from '@/lib/hash';
import { DEFAULT_CONFIG, type SiteConfig, type MemeItem } from '@/lib/config';

type Tab = 'site' | 'socials' | 'memes';

const HASH_KEY = 'timon_admin_hash';

export default function AdminPage() {
  const [unlocked, setUnlocked] = useState(false);
  const [hash, setHash] = useState<string | null>(null);
  const [password, setPassword] = useState('');
  const [verifying, setVerifying] = useState(false);
  const [config, setConfig] = useState<SiteConfig | null>(null);
  const [tab, setTab] = useState<Tab>('site');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    const saved = typeof window !== 'undefined' ? sessionStorage.getItem(HASH_KEY) : null;
    if (!saved) return;
    (async () => {
      const res = await fetch('/api/config?action=verify', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ hash: saved }),
      });
      if (res.ok) {
        setHash(saved);
        setUnlocked(true);
      } else {
        sessionStorage.removeItem(HASH_KEY);
      }
    })();
  }, []);

  useEffect(() => {
    if (!unlocked) return;
    (async () => {
      try {
        const res = await fetch('/api/config');
        const data = (await res.json()) as SiteConfig;
        setConfig(data);
      } catch {
        setConfig(DEFAULT_CONFIG);
      }
    })();
  }, [unlocked]);

  const onUnlock = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!password) return;
    setVerifying(true);
    try {
      const h = await sha256(password);
      const res = await fetch('/api/config?action=verify', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ hash: h }),
      });
      if (res.ok) {
        sessionStorage.setItem(HASH_KEY, h);
        setHash(h);
        setUnlocked(true);
        toast.success('unlocked');
      } else {
        toast.error('invalid password');
      }
    } catch {
      toast.error('something went wrong');
    } finally {
      setVerifying(false);
      setPassword('');
    }
  };

  const onSave = async () => {
    if (!config || !hash) return;
    setSaving(true);
    try {
      const res = await fetch('/api/config', {
        method: 'PUT',
        headers: {
          'content-type': 'application/json',
          'x-admin-hash': hash,
        },
        body: JSON.stringify(config),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(`failed: ${data.error ?? 'unknown'}`);
      } else {
        toast.success('saved');
        const refresh = await fetch('/api/config');
        if (refresh.ok) {
          const fresh = (await refresh.json()) as SiteConfig;
          setConfig(fresh);
        }
      }
    } catch (err) {
      toast.error(`failed: ${(err as Error).message}`);
    } finally {
      setSaving(false);
    }
  };

  if (!unlocked) {
    return (
      <main
        className="min-h-screen flex items-center justify-center px-6"
        style={{ position: 'relative', zIndex: 5 }}
      >
        <form
          onSubmit={onUnlock}
          className="w-full max-w-sm flex flex-col gap-5 p-8"
          style={{
            background: 'var(--bg-surface)',
            border: '1px solid var(--border)',
            borderRadius: 'var(--r-lg)',
          }}
        >
          <div className="text-center">
            <span
              className="material-symbols-rounded"
              style={{ fontSize: 40, color: 'var(--accent-sun)' }}
            >
              lock
            </span>
            <h1
              className="mt-2"
              style={{ fontFamily: 'var(--font-display)', fontSize: 32 }}
            >
              admin
            </h1>
          </div>
          <input
            type="password"
            placeholder="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="px-4 py-3 outline-none transition-colors"
            style={{
              background: 'var(--bg-elevated)',
              border: '1px solid var(--border)',
              borderRadius: 'var(--r-md)',
              color: 'var(--text-primary)',
              fontFamily: 'var(--font-mono)',
            }}
            onFocus={(e) => (e.currentTarget.style.borderColor = 'var(--border-hover)')}
            onBlur={(e) => (e.currentTarget.style.borderColor = 'var(--border)')}
            autoFocus
          />
          <button
            type="submit"
            disabled={verifying}
            className="px-5 py-3 rounded-full font-medium"
            style={{
              background: 'var(--accent-sun)',
              color: 'var(--bg-primary)',
              opacity: verifying ? 0.6 : 1,
            }}
          >
            {verifying ? 'verifying...' : 'unlock'}
          </button>
        </form>
      </main>
    );
  }

  if (!config) {
    return (
      <main className="min-h-screen flex items-center justify-center" style={{ zIndex: 5 }}>
        <span className="material-symbols-rounded spin-slow" style={{ fontSize: 32 }}>
          sync
        </span>
      </main>
    );
  }

  const update = <K extends keyof SiteConfig>(key: K, value: SiteConfig[K]) => {
    setConfig({ ...config, [key]: value });
  };

  return (
    <main
      className="min-h-screen px-6 md:px-10 py-10 md:py-14"
      style={{ position: 'relative', zIndex: 5 }}
    >
      <div className="max-w-6xl mx-auto">
        <header className="flex items-center justify-between mb-10">
          <div className="flex items-center gap-3">
            <span
              className="material-symbols-rounded"
              style={{ fontSize: 28, color: 'var(--accent-sun)' }}
            >
              admin_panel_settings
            </span>
            <h1 style={{ fontFamily: 'var(--font-display)', fontSize: 28 }}>admin</h1>
          </div>
          <button
            type="button"
            onClick={() => {
              sessionStorage.removeItem(HASH_KEY);
              setHash(null);
              setUnlocked(false);
            }}
            className="text-sm px-3 py-2 rounded-full"
            style={{
              border: '1px solid var(--border)',
              color: 'var(--text-secondary)',
            }}
          >
            log out
          </button>
        </header>

        <div className="grid grid-cols-1 md:grid-cols-[200px_1fr] gap-6 md:gap-10">
          <nav
            className="flex md:flex-col gap-1 overflow-x-auto md:overflow-visible"
            aria-label="admin tabs"
          >
            {(['site', 'socials', 'memes'] as Tab[]).map((t) => {
              const active = tab === t;
              return (
                <button
                  key={t}
                  type="button"
                  onClick={() => setTab(t)}
                  className="px-4 py-2.5 text-left transition-colors flex-shrink-0"
                  style={{
                    background: active ? 'var(--bg-elevated)' : 'transparent',
                    border: '1px solid',
                    borderColor: active ? 'var(--border-hover)' : 'transparent',
                    borderRadius: 'var(--r-md)',
                    color: active ? 'var(--text-primary)' : 'var(--text-secondary)',
                    fontSize: 14,
                    fontWeight: active ? 500 : 400,
                  }}
                >
                  {t}
                </button>
              );
            })}
          </nav>

          <div className="flex flex-col gap-5">
            {tab === 'site' && <SiteTab config={config} onChange={update} />}
            {tab === 'socials' && <SocialsTab config={config} onChange={update} />}
            {tab === 'memes' && (
              <MemesTab
                memes={config.memes}
                onChange={(memes) => update('memes', memes)}
              />
            )}

            <div className="flex justify-end mt-4">
              <button
                type="button"
                onClick={onSave}
                disabled={saving}
                className="px-6 py-3 rounded-full font-medium inline-flex items-center gap-2"
                style={{
                  background: 'var(--accent-sun)',
                  color: 'var(--bg-primary)',
                  boxShadow: 'var(--shadow-glow-sun)',
                  opacity: saving ? 0.6 : 1,
                }}
              >
                <span className="material-symbols-rounded" style={{ fontSize: 18 }}>
                  save
                </span>
                {saving ? 'saving...' : 'save changes'}
              </button>
            </div>
          </div>
        </div>
      </div>
    </main>
  );
}

function Field({
  label,
  children,
  hint,
}: {
  label: string;
  children: React.ReactNode;
  hint?: string;
}) {
  return (
    <label className="flex flex-col gap-2">
      <span
        style={{
          fontFamily: 'var(--font-mono)',
          fontSize: 11,
          letterSpacing: '0.16em',
          color: 'var(--text-tertiary)',
          textTransform: 'uppercase',
        }}
      >
        {label}
      </span>
      {children}
      {hint && (
        <span style={{ fontSize: 12, color: 'var(--text-tertiary)' }}>{hint}</span>
      )}
    </label>
  );
}

function inputStyle(mono = false): React.CSSProperties {
  return {
    background: 'var(--bg-elevated)',
    border: '1px solid var(--border)',
    borderRadius: 'var(--r-md)',
    color: 'var(--text-primary)',
    padding: '10px 14px',
    fontFamily: mono ? 'var(--font-mono)' : 'var(--font-body)',
    fontSize: mono ? 13 : 15,
    outline: 'none',
    width: '100%',
  };
}

function SiteTab({
  config,
  onChange,
}: {
  config: SiteConfig;
  onChange: <K extends keyof SiteConfig>(k: K, v: SiteConfig[K]) => void;
}) {
  return (
    <>
      <Field label="name">
        <input
          value={config.name}
          onChange={(e) => onChange('name', e.target.value)}
          style={inputStyle()}
        />
      </Field>
      <Field label="tagline">
        <input
          value={config.tagline}
          onChange={(e) => onChange('tagline', e.target.value)}
          style={inputStyle()}
        />
      </Field>
      <Field label="contract address" hint="solana mint address — full string">
        <input
          value={config.ca}
          onChange={(e) => onChange('ca', e.target.value)}
          style={inputStyle(true)}
        />
      </Field>
      <Field label="hero image url" hint="local path like /timon-hero.png or remote https url">
        <input
          value={config.heroImage}
          onChange={(e) => onChange('heroImage', e.target.value)}
          style={inputStyle(true)}
        />
      </Field>
      <Field label="about text">
        <textarea
          value={config.aboutText}
          onChange={(e) => onChange('aboutText', e.target.value)}
          rows={4}
          style={{ ...inputStyle(), resize: 'vertical', minHeight: 100 }}
        />
      </Field>
      <Field label="generator status">
        <select
          value={config.generatorStatus}
          onChange={(e) =>
            onChange('generatorStatus', e.target.value as SiteConfig['generatorStatus'])
          }
          style={inputStyle()}
        >
          <option value="in_development">in_development</option>
          <option value="beta">beta</option>
          <option value="live">live</option>
        </select>
      </Field>
      <Field label="generator eta">
        <input
          value={config.generatorEta}
          onChange={(e) => onChange('generatorEta', e.target.value)}
          style={inputStyle()}
        />
      </Field>
    </>
  );
}

function SocialsTab({
  config,
  onChange,
}: {
  config: SiteConfig;
  onChange: <K extends keyof SiteConfig>(k: K, v: SiteConfig[K]) => void;
}) {
  return (
    <>
      <Field label="twitter / x">
        <input
          value={config.twitter}
          onChange={(e) => onChange('twitter', e.target.value)}
          style={inputStyle(true)}
        />
      </Field>
      <Field label="x community">
        <input
          value={config.twitterCommunity}
          onChange={(e) => onChange('twitterCommunity', e.target.value)}
          style={inputStyle(true)}
        />
      </Field>
      <Field label="dexscreener">
        <input
          value={config.dexscreener}
          onChange={(e) => onChange('dexscreener', e.target.value)}
          style={inputStyle(true)}
        />
      </Field>
    </>
  );
}

function MemesTab({
  memes,
  onChange,
}: {
  memes: MemeItem[];
  onChange: (memes: MemeItem[]) => void;
}) {
  const [draft, setDraft] = useState<Partial<MemeItem>>({});
  const [editingId, setEditingId] = useState<string | null>(null);

  const addMeme = () => {
    if (!draft.title || !draft.imageUrl || !draft.author) {
      toast.error('title, image url and author required');
      return;
    }
    const item: MemeItem = {
      id:
        typeof crypto !== 'undefined' && 'randomUUID' in crypto
          ? crypto.randomUUID()
          : `m_${Date.now()}_${Math.random().toString(36).slice(2)}`,
      title: draft.title,
      imageUrl: draft.imageUrl,
      author: draft.author,
      link: draft.link || undefined,
      createdAt: Date.now(),
    };
    onChange([item, ...memes]);
    setDraft({});
  };

  const move = (i: number, dir: -1 | 1) => {
    const next = [...memes];
    const j = i + dir;
    if (j < 0 || j >= next.length) return;
    [next[i], next[j]] = [next[j], next[i]];
    onChange(next);
  };

  const remove = (id: string) => {
    onChange(memes.filter((m) => m.id !== id));
    if (editingId === id) setEditingId(null);
  };

  const updateMeme = (id: string, patch: Partial<MemeItem>) => {
    onChange(memes.map((m) => (m.id === id ? { ...m, ...patch } : m)));
  };

  return (
    <>
      <div
        className="p-5 rounded-2xl flex flex-col gap-3"
        style={{
          background: 'var(--bg-surface)',
          border: '1px solid var(--border)',
        }}
      >
        <h2
          style={{
            fontFamily: 'var(--font-display)',
            fontSize: 18,
            color: 'var(--text-primary)',
          }}
        >
          add meme
        </h2>
        <input
          placeholder="title"
          value={draft.title ?? ''}
          onChange={(e) => setDraft({ ...draft, title: e.target.value })}
          style={inputStyle()}
        />
        <input
          placeholder="image url (https://...)"
          value={draft.imageUrl ?? ''}
          onChange={(e) => setDraft({ ...draft, imageUrl: e.target.value })}
          style={inputStyle(true)}
        />
        <input
          placeholder="author (e.g. @username)"
          value={draft.author ?? ''}
          onChange={(e) => setDraft({ ...draft, author: e.target.value })}
          style={inputStyle()}
        />
        <input
          placeholder="optional link"
          value={draft.link ?? ''}
          onChange={(e) => setDraft({ ...draft, link: e.target.value })}
          style={inputStyle(true)}
        />
        <button
          type="button"
          onClick={addMeme}
          className="self-start px-4 py-2 rounded-full inline-flex items-center gap-2"
          style={{
            background: 'var(--accent-saffron)',
            color: 'var(--text-primary)',
            fontWeight: 500,
            fontSize: 14,
          }}
        >
          <span className="material-symbols-rounded" style={{ fontSize: 16 }}>
            add
          </span>
          add
        </button>
      </div>

      <div className="flex flex-col gap-3">
        {memes.length === 0 ? (
          <p style={{ color: 'var(--text-tertiary)', fontSize: 14 }}>no memes yet.</p>
        ) : (
          memes.map((m, i) => (
            <div
              key={m.id}
              className="p-4 rounded-xl flex flex-col gap-3"
              style={{
                background: 'var(--bg-surface)',
                border: '1px solid var(--border)',
              }}
            >
              <div className="flex items-center gap-3">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={m.imageUrl}
                  alt={m.title}
                  width={48}
                  height={48}
                  style={{
                    width: 48,
                    height: 48,
                    objectFit: 'cover',
                    borderRadius: 8,
                    background: 'var(--bg-elevated)',
                  }}
                />
                <div className="flex-1 min-w-0">
                  <div
                    style={{
                      fontSize: 14,
                      color: 'var(--text-primary)',
                      overflow: 'hidden',
                      textOverflow: 'ellipsis',
                      whiteSpace: 'nowrap',
                    }}
                  >
                    {m.title}
                  </div>
                  <div
                    style={{
                      fontSize: 12,
                      color: 'var(--text-secondary)',
                      fontFamily: 'var(--font-mono)',
                    }}
                  >
                    {m.author}
                  </div>
                </div>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    aria-label="up"
                    onClick={() => move(i, -1)}
                    disabled={i === 0}
                    className="p-1.5 rounded-md"
                    style={{
                      border: '1px solid var(--border)',
                      color: 'var(--text-secondary)',
                      opacity: i === 0 ? 0.3 : 1,
                    }}
                  >
                    <span className="material-symbols-rounded" style={{ fontSize: 16 }}>
                      arrow_upward
                    </span>
                  </button>
                  <button
                    type="button"
                    aria-label="down"
                    onClick={() => move(i, 1)}
                    disabled={i === memes.length - 1}
                    className="p-1.5 rounded-md"
                    style={{
                      border: '1px solid var(--border)',
                      color: 'var(--text-secondary)',
                      opacity: i === memes.length - 1 ? 0.3 : 1,
                    }}
                  >
                    <span className="material-symbols-rounded" style={{ fontSize: 16 }}>
                      arrow_downward
                    </span>
                  </button>
                  <button
                    type="button"
                    aria-label="edit"
                    onClick={() => setEditingId(editingId === m.id ? null : m.id)}
                    className="p-1.5 rounded-md"
                    style={{
                      border: '1px solid var(--border)',
                      color: 'var(--accent-coral)',
                    }}
                  >
                    <span className="material-symbols-rounded" style={{ fontSize: 16 }}>
                      edit
                    </span>
                  </button>
                  <button
                    type="button"
                    aria-label="remove"
                    onClick={() => remove(m.id)}
                    className="p-1.5 rounded-md"
                    style={{
                      border: '1px solid var(--border)',
                      color: 'var(--accent-clay)',
                    }}
                  >
                    <span className="material-symbols-rounded" style={{ fontSize: 16 }}>
                      delete
                    </span>
                  </button>
                </div>
              </div>

              {editingId === m.id && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                  <input
                    value={m.title}
                    onChange={(e) => updateMeme(m.id, { title: e.target.value })}
                    placeholder="title"
                    style={inputStyle()}
                  />
                  <input
                    value={m.author}
                    onChange={(e) => updateMeme(m.id, { author: e.target.value })}
                    placeholder="author"
                    style={inputStyle()}
                  />
                  <input
                    value={m.imageUrl}
                    onChange={(e) => updateMeme(m.id, { imageUrl: e.target.value })}
                    placeholder="image url"
                    style={inputStyle(true)}
                  />
                  <input
                    value={m.link ?? ''}
                    onChange={(e) =>
                      updateMeme(m.id, { link: e.target.value || undefined })
                    }
                    placeholder="link (optional)"
                    style={inputStyle(true)}
                  />
                </div>
              )}
            </div>
          ))
        )}
      </div>
    </>
  );
}
