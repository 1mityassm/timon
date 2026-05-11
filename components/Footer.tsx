export default function Footer() {
  return (
    <footer
      className="px-6 md:px-12 py-12 mt-12"
      style={{
        borderTop: '1px solid var(--border)',
        color: 'var(--text-tertiary)',
        position: 'relative',
        zIndex: 5,
        background: 'rgba(244,221,176,0.4)',
      }}
    >
      <div className="max-w-3xl mx-auto text-center flex flex-col gap-4">
        <p
          style={{
            fontFamily: 'var(--font-display)',
            fontSize: 18,
            color: 'var(--text-secondary)',
            fontStyle: 'italic',
            letterSpacing: '-0.01em',
          }}
        >
          © timon 2026 · standing tall
        </p>
        <p style={{ fontSize: 12, lineHeight: 1.6 }}>
          $TIMON is a meme coin with no intrinsic value or expectation of financial return.
          meme coins are highly volatile and speculative — you could lose your entire
          investment. nothing on this site constitutes financial advice. always do your own
          research before investing.
        </p>
        <div
          className="flex items-center justify-center gap-3"
          style={{ fontSize: 12 }}
        >
          <a href="#" style={{ color: 'var(--text-secondary)' }}>
            privacy
          </a>
          <span>•</span>
          <a href="#" style={{ color: 'var(--text-secondary)' }}>
            terms
          </a>
        </div>
      </div>
    </footer>
  );
}
