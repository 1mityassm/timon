'use client';

import { useState } from 'react';
import { toast } from 'sonner';

const PRESETS = [
  { id: 'classic', label: 'classic' },
  { id: 'sunset', label: 'sunset' },
  { id: 'cyber', label: 'cyber' },
  { id: 'pixel', label: 'pixel' },
] as const;

export default function GeneratorForm() {
  const [prompt, setPrompt] = useState('');
  const [preset, setPreset] = useState<string>('classic');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<string | null>(null);

  const generate = async () => {
    const p = prompt.trim();
    if (!p) {
      toast.error('describe your timon first');
      return;
    }
    setLoading(true);
    setResult(null);
    try {
      const res = await fetch('/api/generate', {
        method: 'POST',
        headers: { 'content-type': 'application/json' },
        body: JSON.stringify({ prompt: p, preset }),
      });
      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || 'failed to generate');
        return;
      }
      setResult(data.image);
    } catch {
      toast.error('network error — try again');
    } finally {
      setLoading(false);
    }
  };

  const download = async () => {
    if (!result) return;
    try {
      const blob = await (await fetch(result)).blob();
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `timon-${Date.now()}.png`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    } catch {
      toast.error('download failed — long-press the image instead');
    }
  };

  return (
    <div className="w-full max-w-2xl mt-12 flex flex-col gap-5">
      <div
        className="p-6 rounded-2xl flex flex-col gap-4"
        style={{
          background: 'var(--bg-surface)',
          border: '1px solid var(--border)',
        }}
      >
        <textarea
          value={prompt}
          onChange={(e) => setPrompt(e.target.value)}
          placeholder="describe your timon... (as a samurai, in space, dj-ing at a rave)"
          rows={3}
          maxLength={500}
          className="w-full p-4 text-base resize-none outline-none transition-colors"
          style={{
            background: 'var(--bg-elevated)',
            border: '1px solid var(--border)',
            borderRadius: 'var(--r-md)',
            color: 'var(--text-primary)',
            minHeight: 110,
            fontFamily: 'var(--font-body)',
          }}
          disabled={loading}
          onFocus={(e) => (e.currentTarget.style.borderColor = 'var(--border-hover)')}
          onBlur={(e) => (e.currentTarget.style.borderColor = 'var(--border)')}
          onKeyDown={(e) => {
            if ((e.metaKey || e.ctrlKey) && e.key === 'Enter') generate();
          }}
        />
        <div className="flex flex-wrap gap-2">
          {PRESETS.map((p) => {
            const active = preset === p.id;
            return (
              <button
                type="button"
                key={p.id}
                onClick={() => setPreset(p.id)}
                disabled={loading}
                className="px-3 py-1.5 rounded-full transition-colors"
                style={{
                  background: active ? 'var(--accent-sun)' : 'var(--bg-elevated)',
                  border: '1px solid',
                  borderColor: active ? 'var(--accent-sun)' : 'var(--border)',
                  fontFamily: 'var(--font-mono)',
                  fontSize: 12,
                  color: active ? 'var(--bg-primary)' : 'var(--text-secondary)',
                  cursor: loading ? 'not-allowed' : 'pointer',
                }}
              >
                {p.label}
              </button>
            );
          })}
        </div>
        <button
          type="button"
          onClick={generate}
          disabled={loading}
          className="w-full px-5 py-3 rounded-full inline-flex items-center justify-center gap-2 font-medium"
          style={{
            background: 'var(--accent-coral)',
            color: 'var(--bg-primary)',
            opacity: loading ? 0.7 : 1,
            cursor: loading ? 'not-allowed' : 'pointer',
            boxShadow: 'var(--shadow-glow-coral)',
            fontSize: 15,
          }}
        >
          {loading ? (
            <>
              <span
                className="material-symbols-rounded spin-slow"
                style={{ fontSize: 18 }}
              >
                sync
              </span>
              <span>summoning timon...</span>
            </>
          ) : (
            <>
              <span className="material-symbols-rounded" style={{ fontSize: 18 }}>
                auto_awesome
              </span>
              <span>generate</span>
            </>
          )}
        </button>
        <p
          className="text-center"
          style={{
            fontFamily: 'var(--font-mono)',
            fontSize: 11,
            letterSpacing: '0.08em',
            color: 'var(--text-tertiary)',
          }}
        >
          experimental — quality varies. one request every few seconds.
        </p>
      </div>

      {result && (
        <div className="flex flex-col items-center gap-4 fade-up">
          <div
            style={{
              width: '100%',
              maxWidth: 512,
              borderRadius: 'var(--r-lg)',
              overflow: 'hidden',
              border: '1px solid var(--border-hover)',
              boxShadow: 'var(--shadow-soft)',
              background: 'var(--bg-surface)',
            }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={result}
              alt="generated timon"
              style={{ width: '100%', height: 'auto', display: 'block' }}
            />
          </div>
          <div className="flex gap-3">
            <button
              type="button"
              onClick={download}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full font-medium"
              style={{
                background: 'var(--accent-sun)',
                color: 'var(--bg-primary)',
                fontSize: 14,
              }}
            >
              <span className="material-symbols-rounded" style={{ fontSize: 18 }}>
                download
              </span>
              download
            </button>
            <button
              type="button"
              onClick={() => {
                setResult(null);
                setPrompt('');
              }}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full"
              style={{
                border: '1px solid var(--border)',
                color: 'var(--text-secondary)',
                fontSize: 14,
              }}
            >
              <span className="material-symbols-rounded" style={{ fontSize: 18 }}>
                refresh
              </span>
              new one
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
