import TikTokEmbed from './TikTokEmbed';

interface Props {
  text: string;
}

export default function AboutTimon({ text }: Props) {
  const paragraphs = text.split(/\n\n+/).map((p) => p.trim()).filter(Boolean);

  return (
    <section
      className="px-6 md:px-12 py-24 md:py-32 mx-auto text-center"
      style={{ maxWidth: 720, position: 'relative', zIndex: 5 }}
    >
      <span
        style={{
          fontFamily: 'var(--font-mono)',
          fontSize: 12,
          letterSpacing: '0.2em',
          color: 'var(--text-tertiary)',
          textTransform: 'uppercase',
        }}
      >
        about
      </span>

      <h2
        className="mt-4"
        style={{
          fontFamily: 'var(--font-display)',
          fontSize: 'clamp(36px, 5vw, 56px)',
          color: 'var(--text-primary)',
        }}
      >
        what is timon
      </h2>

      <div className="flex flex-col gap-5 mt-6">
        {paragraphs.map((p, i) => (
          <p
            key={i}
            style={{
              fontSize: 19,
              lineHeight: 1.65,
              color: 'var(--text-secondary)',
            }}
          >
            {p}
          </p>
        ))}
      </div>

      <div className="mt-12 mx-auto" style={{ maxWidth: 605 }}>
        <TikTokEmbed videoId="7636494081933184276" username="timon.surik" />

        <div
          className="mt-5 inline-flex items-center justify-center flex-wrap gap-2 px-4 py-2 rounded-full"
          style={{
            background: 'var(--bg-surface)',
            border: '1px solid var(--border)',
            fontFamily: 'var(--font-mono)',
            fontSize: 12,
            letterSpacing: '0.08em',
            color: 'var(--text-secondary)',
          }}
        >
          <span className="material-symbols-rounded" style={{ fontSize: 16, color: 'var(--accent-coral)' }}>
            favorite
          </span>
          <span>~2.4M likes</span>
          <span style={{ color: 'var(--text-tertiary)' }}>•</span>
          <span className="material-symbols-rounded" style={{ fontSize: 16, color: 'var(--accent-sun)' }}>
            visibility
          </span>
          <span>12M views</span>
          <span style={{ color: 'var(--text-tertiary)' }}>•</span>
          <span style={{ color: 'var(--text-tertiary)' }}>origin tiktok</span>
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-center gap-2 mt-12">
        {['meerkat', 'solana', 'next gen'].map((tag) => (
          <span
            key={tag}
            className="px-3 py-1.5 rounded-full"
            style={{
              fontFamily: 'var(--font-mono)',
              fontSize: 12,
              color: 'var(--text-secondary)',
              background: 'var(--bg-surface)',
              border: '1px solid var(--border)',
            }}
          >
            {tag}
          </span>
        ))}
      </div>
    </section>
  );
}
