import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Html5Qrcode } from 'html5-qrcode';
import { api } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';

function extractAssetIdFromUrl(url: string): string | null {
  try {
    const u = new URL(url);
    const pathMatch = u.pathname.match(/\/assets\/([a-f0-9-]+)/i);
    if (pathMatch) return pathMatch[1];
    const id = u.searchParams.get('asset') || u.searchParams.get('id');
    return id;
  } catch {
    return null;
  }
}

export default function Scanner() {
  const containerRef = useRef<HTMLDivElement>(null);
  const scannerRef = useRef<Html5Qrcode | null>(null);
  const hasStartedRef = useRef(false);
  const [error, setError] = useState<string | null>(null);
  const [status, setStatus] = useState<
    'idle' | 'scanning' | 'found' | 'not-found'
  >('idle');
  const navigate = useNavigate();

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const scanner = new Html5Qrcode('qr-reader');
    scannerRef.current = scanner;
    setStatus('scanning');
    setError(null);
    scanner
      .start(
        { facingMode: 'environment' },
        { fps: 5 },
        (decodedText) => {
          const id = extractAssetIdFromUrl(decodedText) || decodedText.trim();
          if (!id) return;
          if (!hasStartedRef.current) return;
          hasStartedRef.current = false;
          scanner
            .stop()
            .then(() => {
              setStatus('found');
              api
                .getAsset(id)
                .then(() => {
                  navigate(`/assets/${id}`, { replace: true });
                })
                .catch((e) => {
                  setStatus('not-found');
                  setError(
                    e instanceof Error ? e.message : 'Asset not found'
                  );
                });
            })
            .catch(() => {
              // Ignore stop errors (e.g. if already stopped or not started)
            });
        },
        () => {}
      )
      .then(() => {
        hasStartedRef.current = true;
      })
      .catch((e) => {
        setError(e instanceof Error ? e.message : 'Camera error');
        setStatus('idle');
      });
    return () => {
      const current = scannerRef.current;
      scannerRef.current = null;
      if (current && hasStartedRef.current) {
        hasStartedRef.current = false;
        current.stop().catch(() => {});
      }
    };
  }, [navigate]);

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight dark:text-slate-50">
          Scan QR code
        </h1>
        <p className="mt-1 text-sm font-medium text-slate-400 dark:text-slate-500">
          Point your camera at an asset QR code to open its details.
        </p>
      </div>
      <Card className="shadow-sm dark:border-slate-800">
        <CardContent className="pt-6">
          <div
            ref={containerRef}
            id="qr-reader"
            className="overflow-hidden rounded-lg border border-slate-700 [&_.qr-shaded-region]:border-4 [&_.qr-shaded-region]:border-slate-400"
          />
        </CardContent>
      </Card>
      {error && (
        <Card className="border-amber-900/50 bg-amber-950/20">
          <CardContent className="pt-6">
            <p className="text-amber-200">{error}</p>
            {status === 'not-found' && (
              <Button
                variant="outline"
                size="sm"
                className="mt-3"
                onClick={() => {
                  setError(null);
                  setStatus('scanning');
                  const scanner = scannerRef.current;
                  if (!scanner) return;
                  scanner
                    .start(
                      { facingMode: 'environment' },
                      { fps: 5 },
                      (decodedText) => {
                        const id =
                          extractAssetIdFromUrl(decodedText) ||
                          decodedText.trim();
                        if (!id) return;
                        if (!hasStartedRef.current) return;
                        hasStartedRef.current = false;
                        scanner
                          .stop()
                          .then(() => {
                            setStatus('found');
                            api
                              .getAsset(id)
                              .then(() =>
                                navigate(`/assets/${id}`, { replace: true })
                              )
                              .catch((e) => {
                                setStatus('not-found');
                                setError(
                                  e instanceof Error
                                    ? e.message
                                    : 'Asset not found'
                                );
                              });
                          })
                          .catch(() => {});
                      },
                      () => {}
                    )
                    .then(() => {
                      hasStartedRef.current = true;
                    })
                    .catch((e) => {
                      setError(e instanceof Error ? e.message : 'Camera error');
                      setStatus('idle');
                    });
                }}
              >
                Scan again
              </Button>
            )}
          </CardContent>
        </Card>
      )}
    </div>
  );
}
