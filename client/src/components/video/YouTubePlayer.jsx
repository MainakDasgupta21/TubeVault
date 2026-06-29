import { forwardRef, useEffect, useImperativeHandle, useRef, useState } from 'react';

// Singleton loader for the YouTube IFrame API script.
let apiPromise = null;
function loadYouTubeAPI() {
  if (window.YT && window.YT.Player) return Promise.resolve(window.YT);
  if (apiPromise) return apiPromise;

  apiPromise = new Promise((resolve) => {
    const tag = document.createElement('script');
    tag.src = 'https://www.youtube.com/iframe_api';
    const prev = window.onYouTubeIframeAPIReady;
    window.onYouTubeIframeAPIReady = () => {
      prev?.();
      resolve(window.YT);
    };
    document.head.appendChild(tag);
  });
  return apiPromise;
}

// Exposes a `seekTo(seconds)` imperative handle so timestamp pills can control playback.
export const YouTubePlayer = forwardRef(function YouTubePlayer({ videoId }, ref) {
  const containerRef = useRef(null);
  const playerRef = useRef(null);
  const [ready, setReady] = useState(false);

  useImperativeHandle(ref, () => ({
    seekTo: (seconds) => {
      if (playerRef.current?.seekTo) {
        playerRef.current.seekTo(seconds, true);
        playerRef.current.playVideo?.();
      }
    },
  }));

  useEffect(() => {
    let destroyed = false;
    loadYouTubeAPI().then((YT) => {
      if (destroyed || !containerRef.current) return;
      playerRef.current = new YT.Player(containerRef.current, {
        videoId,
        playerVars: {
          rel: 0,
          modestbranding: 1,
          playsinline: 1,
          origin: window.location.origin,
        },
        events: {
          onReady: () => setReady(true),
        },
      });
    });
    return () => {
      destroyed = true;
      if (playerRef.current?.destroy) playerRef.current.destroy();
      playerRef.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [videoId]);

  return (
    <div className="relative aspect-video w-full overflow-hidden rounded-xl border border-border bg-black">
      <div ref={containerRef} className="h-full w-full" />
      {!ready && (
        <div className="pointer-events-none absolute inset-0 flex items-center justify-center bg-black/40">
          <div className="h-8 w-8 animate-spin rounded-full border-2 border-white/30 border-t-white" />
        </div>
      )}
    </div>
  );
});
