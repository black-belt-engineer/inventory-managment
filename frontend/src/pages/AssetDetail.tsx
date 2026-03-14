import { useParams, Link } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { QRCodeSVG } from 'qrcode.react';
import { api } from '@/lib/api';
import { cn } from '@/lib/utils';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';

function StatusBadge({ status }: { status: string }) {
  return (
    <span
      className={cn(
        'inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium',
        status === 'ASSIGNED' && 'bg-emerald-900/50 text-emerald-300',
        status === 'REGISTERED' && 'bg-slate-700 text-slate-300',
        status === 'IN_REPAIR' && 'bg-amber-900/50 text-amber-300',
        (status === 'LOST' || status === 'WRITTEN_OFF') &&
          'bg-red-900/50 text-red-300'
      )}
    >
      {status}
    </span>
  );
}

export default function AssetDetail() {
  const { id } = useParams<{ id: string }>();
  const assetQuery = useQuery({
    queryKey: ['asset', id],
    queryFn: () => api.getAsset(id!),
    enabled: !!id,
  });
  const logQuery = useQuery({
    queryKey: ['asset-log', id],
    queryFn: () => api.getAssetLog(id!),
    enabled: !!id && !!assetQuery.data,
  });

  if (assetQuery.isLoading || !assetQuery.data) {
    return (
      <div className="flex items-center justify-center py-12">
        <p className="text-slate-400">Loading…</p>
      </div>
    );
  }
  if (assetQuery.error) {
    return (
      <div className="space-y-4">
        <Card className="border-red-900/50 bg-red-950/20">
          <CardContent className="pt-6">
            <p className="text-red-300">
              {assetQuery.error instanceof Error
                ? assetQuery.error.message
                : 'Failed to load asset'}
            </p>
            <Button variant="outline" size="sm" className="mt-3" asChild>
              <Link to="/assets">← Back to list</Link>
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  const asset = assetQuery.data;
  const log = logQuery.data ?? [];
  const qrUrl = `${window.location.origin}/assets/${asset.id}`;

  return (
    <div className="space-y-6">
      <div>
        <Button variant="outline" size="sm" className="-ml-2 text-slate-400" asChild>
          <Link to="/assets">← Back to list</Link>
        </Button>
      </div>
      <div className="grid gap-6 lg:grid-cols-3">
        <div className="lg:col-span-2 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-2xl">{asset.name}</CardTitle>
              <div className="pt-1">
                <StatusBadge status={asset.currentStatus} />
              </div>
            </CardHeader>
            <CardContent>
              <dl className="grid gap-4 sm:grid-cols-2 text-sm">
                <div>
                  <dt className="text-slate-400 font-medium">Type</dt>
                  <dd className="mt-0.5 text-slate-100">{asset.type}</dd>
                </div>
                <div>
                  <dt className="text-slate-400 font-medium">Category</dt>
                  <dd className="mt-0.5 text-slate-100">{asset.category}</dd>
                </div>
                <div>
                  <dt className="text-slate-400 font-medium">Serial number</dt>
                  <dd className="mt-0.5 font-mono text-slate-100">
                    {asset.serialNumber}
                  </dd>
                </div>
                <div>
                  <dt className="text-slate-400 font-medium">Registration date</dt>
                  <dd className="mt-0.5 text-slate-100">
                    {asset.registrationDate}
                  </dd>
                </div>
              </dl>
            </CardContent>
          </Card>
          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Status timeline</CardTitle>
              <p className="text-sm text-slate-400">
                Audit log of status changes and key actions
              </p>
            </CardHeader>
            <CardContent>
              {log.length === 0 ? (
                <p className="text-slate-500 text-sm">No log entries yet.</p>
              ) : (
                <ul className="space-y-2">
                  {log.map((entry) => (
                    <li
                      key={entry.id}
                      className="flex flex-wrap items-baseline gap-x-2 gap-y-1 rounded-md border border-slate-800 bg-slate-900/50 px-3 py-2 text-sm"
                    >
                      <span className="font-medium text-slate-300">
                        {entry.action}
                      </span>
                      {entry.oldValue != null && (
                        <span className="text-slate-500">
                          → {entry.newValue ?? ''}
                        </span>
                      )}
                      <span className="text-slate-500 text-xs">
                        {new Date(entry.timestamp).toLocaleString()}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </CardContent>
          </Card>
        </div>
        <div>
          <Card className="sticky top-20">
            <CardHeader>
              <CardTitle className="text-base">QR code</CardTitle>
              <p className="text-sm text-slate-400">
                Scan to open this asset on another device
              </p>
            </CardHeader>
            <CardContent className="flex flex-col items-center pt-2">
              <div className="rounded-lg border border-slate-700 bg-white p-3">
                <QRCodeSVG value={qrUrl} size={180} level="M" />
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
