'use client';

import React, { useEffect } from 'react';

interface GlobalErrorProps {
  error: Error & { digest?: string };
  reset: () => void;
}

const CHUNK_RETRY_KEY = 'rilz_chunk_reload_once_v1';

export default function GlobalError({ error, reset }: GlobalErrorProps) {
  useEffect(() => {
    const isChunkError =
      error?.name === 'ChunkLoadError' ||
      /Loading chunk .* failed|ChunkLoadError/i.test(error?.message ?? '');

    if (isChunkError && typeof window !== 'undefined') {
      try {
        const alreadyRetried = window.sessionStorage.getItem(CHUNK_RETRY_KEY);
        if (!alreadyRetried) {
          window.sessionStorage.setItem(CHUNK_RETRY_KEY, '1');
          window.location.reload();
          return;
        }
      } catch {
        // Ignore sessionStorage restrictions
      }
    }
  }, [error]);

  return (
    <html lang="en">
      <body className="min-h-screen flex items-center justify-center bg-[#FAF4EC] text-[#261A1E] p-6 antialiased">
        <div className="max-w-md w-full rounded-[28px] bg-[#FFFDF9] border border-[rgba(112,38,61,0.18)] p-8 text-center space-y-4 shadow-[0_18px_40px_rgba(38,26,30,0.1)]">
          <p className="text-[11px] uppercase tracking-[0.2em] font-semibold text-[#735C63]">
            RILZ ATELIER
          </p>
          <h1 className="font-serif text-2xl font-semibold text-[#261A1E]">
            Reconnecting to the Atelier
          </h1>
          <p className="text-sm text-[#574248] leading-relaxed">
            A display asset took longer than expected to load. Refresh to restore your session cleanly.
          </p>
          <div className="flex items-center justify-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => {
                if (typeof window !== 'undefined') {
                  try {
                    window.sessionStorage.removeItem(CHUNK_RETRY_KEY);
                  } catch {
                    // Ignore
                  }
                  window.location.reload();
                }
              }}
              className="rounded-full bg-[#70263D] hover:bg-[#5B1D30] text-[#FAF4EC] px-6 py-2.5 text-xs font-semibold transition-colors cursor-pointer"
            >
              Reload Page
            </button>
            <button
              type="button"
              onClick={() => reset()}
              className="rounded-full bg-[#E8D5C0] hover:bg-[#E8B9C8] text-[#261A1E] px-5 py-2.5 text-xs font-semibold transition-colors cursor-pointer"
            >
              Try Again
            </button>
          </div>
        </div>
      </body>
    </html>
  );
}
