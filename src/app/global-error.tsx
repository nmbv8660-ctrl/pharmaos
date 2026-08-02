'use client';

/**
 * Global Error Boundary — catches client-side errors and displays them.
 *
 * This is CRITICAL for debugging "This page couldn't load" errors.
 * Without this, Next.js swallows the error and shows a generic message
 * with no console output.
 *
 * This component logs the actual error to the console AND displays it
 * on screen so we can see exactly what's failing.
 */

import { useEffect } from 'react';

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // Log the error to console so we can see it in DevTools
    console.error('[GlobalError] Client-side error caught:', error);
    console.error('[GlobalError] Stack:', error.stack);
  }, [error]);

  return (
    <html>
      <body style={{ margin: 0, padding: '20px', fontFamily: 'monospace', background: '#050a15', color: '#e2e8f0' }}>
        <div style={{ maxWidth: '800px', margin: '40px auto' }}>
          <h2 style={{ color: '#ef4444', marginBottom: '16px' }}>
            ⚠️ Application Error
          </h2>
          <p style={{ color: '#94a3b8', marginBottom: '16px' }}>
            A client-side error occurred. Details below:
          </p>
          <pre style={{
            background: '#1e293b',
            padding: '16px',
            borderRadius: '8px',
            overflow: 'auto',
            fontSize: '12px',
            color: '#f87171',
            whiteSpace: 'pre-wrap',
            wordBreak: 'break-all',
          }}>
            {error?.message || 'Unknown error'}
            {'\n\n'}
            {error?.stack || 'No stack trace'}
          </pre>
          <button
            onClick={() => reset()}
            style={{
              marginTop: '16px',
              padding: '8px 16px',
              background: '#02c39a',
              color: '#050a15',
              border: 'none',
              borderRadius: '8px',
              cursor: 'pointer',
              fontWeight: 'bold',
            }}
          >
            Try Again
          </button>
        </div>
      </body>
    </html>
  );
}
