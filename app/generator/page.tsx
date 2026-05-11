import Nav from '@/components/Nav';
import Footer from '@/components/Footer';
import GeneratorForm from '@/components/GeneratorForm';
import { getConfig } from '@/lib/kv';

export const revalidate = 30;

const STATUS_LABEL: Record<string, string> = {
  in_development: 'in development',
  beta: 'beta',
  live: 'live',
};

export default async function GeneratorPage() {
  const config = await getConfig();
  const statusLabel = STATUS_LABEL[config.generatorStatus] || config.generatorStatus;
  const isLocked = config.generatorStatus === 'in_development';

  return (
    <>
      <Nav config={config} />
      <main
        className="relative pt-32 pb-24 px-6 max-w-5xl mx-auto"
        style={{ minHeight: '100vh', position: 'relative', zIndex: 5, overflow: 'hidden' }}
      >
        <div
          aria-hidden
          style={{
            position: 'absolute',
            inset: '5% -5% auto -5%',
            height: 600,
            background:
              'radial-gradient(circle at 50% 30%, rgba(217,79,60,0.32), transparent 60%), radial-gradient(circle at 80% 60%, rgba(242,180,65,0.32), transparent 60%)',
            filter: 'blur(80px)',
            pointerEvents: 'none',
            zIndex: 1,
          }}
        />

        {[
          { top: '10%', left: '10%', delay: '0s' },
          { top: '15%', right: '8%', delay: '0.7s' },
          { top: '40%', left: '6%', delay: '2.1s' },
          { top: '55%', right: '12%', delay: '3.0s' },
          { bottom: '20%', left: '20%', delay: '1.3s' },
          { bottom: '15%', right: '20%', delay: '4.0s' },
          { top: '70%', left: '50%', delay: '2.5s' },
          { top: '25%', left: '55%', delay: '1.6s' },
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
                i % 2 === 0 ? 'var(--accent-saffron)' : 'var(--accent-coral)',
              animationDelay: pos.delay,
              pointerEvents: 'none',
              zIndex: 2,
              boxShadow:
                i % 2 === 0
                  ? '0 0 12px rgba(242,180,65,0.7)'
                  : '0 0 12px rgba(217,79,60,0.6)',
            }}
          />
        ))}

        <div className="relative flex flex-col items-center text-center" style={{ zIndex: 5 }}>
          <span
            className="material-symbols-rounded spin-slow"
            style={{ fontSize: 88, color: 'var(--accent-coral)' }}
          >
            auto_awesome
          </span>

          <h1
            className="mt-8"
            style={{
              fontFamily: 'var(--font-display)',
              fontSize: 'clamp(48px, 8vw, 88px)',
              letterSpacing: '-0.03em',
              lineHeight: 1,
            }}
          >
            ai meme generator
          </h1>

          <div
            className="inline-flex items-center gap-2 mt-6 px-3 py-1.5 rounded-full"
            style={{
              background: 'rgba(217,79,60,0.12)',
              border: '1px solid rgba(217,79,60,0.3)',
              color: 'var(--accent-coral)',
              fontFamily: 'var(--font-mono)',
              fontSize: 11,
              letterSpacing: '0.18em',
              textTransform: 'uppercase',
            }}
          >
            <span
              className="pulse-dot"
              style={{
                width: 8,
                height: 8,
                borderRadius: '50%',
                background: 'var(--accent-coral)',
                display: 'inline-block',
              }}
            />
            {statusLabel}
          </div>

          <p
            className="mt-6 max-w-xl"
            style={{ color: 'var(--text-secondary)', fontSize: 18, lineHeight: 1.6 }}
          >
            describe a scenario, pick a style, and conjure your own timon. powered by gemini —
            outputs a 1:1 png you can post anywhere.
          </p>

          {isLocked ? (
            <>
              <div
                className="w-full max-w-2xl mt-12 p-6 rounded-2xl"
                style={{
                  background: 'var(--bg-surface)',
                  border: '1px solid var(--border)',
                  opacity: 0.4,
                  pointerEvents: 'none',
                }}
                aria-hidden
              >
                <textarea
                  disabled
                  placeholder="describe your timon..."
                  className="w-full p-4 text-base resize-none"
                  style={{
                    background: 'var(--bg-elevated)',
                    border: '1px solid var(--border)',
                    borderRadius: 'var(--r-md)',
                    color: 'var(--text-secondary)',
                    minHeight: 120,
                    fontFamily: 'var(--font-body)',
                  }}
                />
                <div className="flex flex-wrap gap-2 mt-4">
                  {['classic', 'sunset', 'cyber', 'pixel'].map((preset) => (
                    <span
                      key={preset}
                      className="px-3 py-1.5 rounded-full"
                      style={{
                        background: 'var(--bg-elevated)',
                        border: '1px solid var(--border)',
                        fontFamily: 'var(--font-mono)',
                        fontSize: 12,
                        color: 'var(--text-secondary)',
                      }}
                    >
                      {preset}
                    </span>
                  ))}
                </div>
                <button
                  disabled
                  className="w-full mt-4 px-5 py-3 rounded-full"
                  style={{
                    background: 'var(--accent-coral)',
                    color: 'var(--bg-primary)',
                    fontWeight: 600,
                  }}
                  type="button"
                >
                  generate
                </button>
              </div>

              <a
                href={config.twitter}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 mt-12 px-6 py-3 rounded-full font-medium"
                style={{
                  background: 'var(--accent-coral)',
                  color: 'var(--bg-primary)',
                  boxShadow: 'var(--shadow-glow-coral)',
                  position: 'relative',
                  zIndex: 10,
                }}
              >
                <span className="material-symbols-rounded" style={{ fontSize: 18 }}>
                  notifications_active
                </span>
                get notified
              </a>

              <p
                className="mt-6"
                style={{
                  fontFamily: 'var(--font-mono)',
                  fontSize: 12,
                  letterSpacing: '0.15em',
                  color: 'var(--text-tertiary)',
                  textTransform: 'uppercase',
                }}
              >
                shipping {config.generatorEta}
              </p>
            </>
          ) : (
            <GeneratorForm />
          )}

          <div className="grid grid-cols-1 md:grid-cols-3 gap-3 w-full max-w-3xl mt-12">
            {[
              { icon: 'edit_note', label: 'text-to-timon', desc: 'prompt → meme in seconds' },
              { icon: 'palette', label: 'style presets', desc: 'classic, sunset, cyber, pixel' },
              { icon: 'download', label: 'instant download', desc: 'png export, ready to post' },
            ].map((f) => (
              <div
                key={f.label}
                className="flex flex-col items-center gap-2 p-5 rounded-2xl text-center"
                style={{
                  background: 'var(--bg-surface)',
                  border: '1px solid var(--border)',
                }}
              >
                <span
                  className="material-symbols-rounded"
                  style={{ fontSize: 28, color: 'var(--accent-coral)' }}
                >
                  {f.icon}
                </span>
                <span style={{ fontSize: 14, color: 'var(--text-primary)', fontWeight: 500 }}>
                  {f.label}
                </span>
                <span style={{ fontSize: 12, color: 'var(--text-secondary)' }}>{f.desc}</span>
              </div>
            ))}
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
