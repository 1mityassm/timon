'use client';

import Script from 'next/script';

interface Props {
  videoId: string;
  username: string;
}

export default function TikTokEmbed({ videoId, username }: Props) {
  const cite = `https://www.tiktok.com/@${username}/video/${videoId}`;
  return (
    <>
      <blockquote
        className="tiktok-embed"
        cite={cite}
        data-video-id={videoId}
        style={{
          maxWidth: 605,
          minWidth: 325,
          margin: '0 auto',
          background: 'transparent',
        }}
      >
        <section>
          <a target="_blank" rel="noopener noreferrer" href={cite}>
            @{username} on tiktok
          </a>
        </section>
      </blockquote>
      <Script
        src="https://www.tiktok.com/embed.js"
        strategy="afterInteractive"
        async
      />
    </>
  );
}
