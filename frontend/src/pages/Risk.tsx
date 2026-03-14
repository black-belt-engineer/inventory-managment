import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { api } from '@/lib/api';
import { cn } from '@/lib/utils';
import { Card, CardContent } from '@/components/ui/card';
import { Button } from '@/components/ui/button';

export default function Risk() {
  const { data: aging = [], isLoading, error } = useQuery({
    queryKey: ['risk', 'aging'],
    queryFn: () => api.getAgingAssets(),
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <p className="text-slate-400">Loading…</p>
      </div>
    );
  }
  if (error) {
    return (
      <Card className="border-red-900/50 bg-red-950/20">
        <CardContent className="pt-6">
          <p className="text-red-300">
            {error instanceof Error
              ? error.message
              : 'Failed to load aging assets'}
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight">
          Risk Dashboard
        </h1>
        <p className="mt-1 text-sm text-slate-400">
          Assets with registration date older than 3 years (Aging). Plan
          maintenance or replacement.
        </p>
      </div>
      {aging.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center text-slate-400">
            No aging assets.
          </CardContent>
        </Card>
      ) : (
        <Card>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-800">
                  <th className="px-4 py-3 font-medium text-slate-400">Name</th>
                  <th className="px-4 py-3 font-medium text-slate-400">Type</th>
                  <th className="px-4 py-3 font-medium text-slate-400">
                    Category
                  </th>
                  <th className="px-4 py-3 font-medium text-slate-400">
                    Registration date
                  </th>
                  <th className="px-4 py-3 font-medium text-slate-400">Status</th>
                  <th className="px-4 py-3 font-medium text-slate-400"></th>
                </tr>
              </thead>
              <tbody>
                {aging.map((asset) => (
                  <tr
                    key={asset.id}
                    className="border-b border-slate-800/80 transition-colors hover:bg-slate-800/40"
                  >
                    <td className="px-4 py-3 font-medium text-slate-100">
                      {asset.name}
                    </td>
                    <td className="px-4 py-3 text-slate-300">{asset.type}</td>
                    <td className="px-4 py-3 text-slate-300">
                      {asset.category}
                    </td>
                    <td className="px-4 py-3 text-slate-300">
                      {asset.registrationDate}
                    </td>
                    <td className="px-4 py-3">
                      <span
                        className={cn(
                          'inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium',
                          asset.currentStatus === 'ASSIGNED' &&
                            'bg-emerald-900/50 text-emerald-300',
                          asset.currentStatus === 'REGISTERED' &&
                            'bg-slate-700 text-slate-300',
                          asset.currentStatus === 'IN_REPAIR' &&
                            'bg-amber-900/50 text-amber-300',
                          (asset.currentStatus === 'LOST' ||
                            asset.currentStatus === 'WRITTEN_OFF') &&
                            'bg-red-900/50 text-red-300'
                        )}
                      >
                        {asset.currentStatus}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <Button variant="outline" size="sm" asChild>
                        <Link to={`/assets/${asset.id}`}>View</Link>
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      )}
    </div>
  );
}
