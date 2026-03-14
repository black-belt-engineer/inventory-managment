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
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight dark:text-slate-50">
          Risk Dashboard
        </h1>
        <p className="mt-1 text-sm font-medium text-slate-400 dark:text-slate-500">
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
        <Card className="shadow-sm">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-800 dark:border-slate-800">
                  <th className="px-4 py-3 font-medium text-slate-400 dark:text-slate-500">Name</th>
                  <th className="px-4 py-3 font-medium text-slate-400 dark:text-slate-500">Type</th>
                  <th className="px-4 py-3 font-medium text-slate-400 dark:text-slate-500">
                    Category
                  </th>
                  <th className="px-4 py-3 font-medium text-slate-400 dark:text-slate-500">
                    Registration date
                  </th>
                  <th className="px-4 py-3 font-medium text-slate-400 dark:text-slate-500">Status</th>
                  <th className="px-4 py-3 font-medium text-slate-400 dark:text-slate-500"></th>
                </tr>
              </thead>
              <tbody>
                {aging.map((asset) => (
                  <tr
                    key={asset.id}
                    className="border-b border-slate-800/80 transition-colors hover:bg-slate-800/40 dark:border-slate-800 dark:hover:bg-slate-800/50"
                  >
                    <td className="px-4 py-3 font-semibold text-slate-100 dark:text-slate-50" data-asset-id>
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
                            'bg-emerald-500/20 text-emerald-400 dark:bg-emerald-500/20 dark:text-emerald-400',
                          asset.currentStatus === 'REGISTERED' &&
                            'bg-slate-600/80 text-slate-300 dark:bg-slate-700 dark:text-slate-300',
                          asset.currentStatus === 'IN_REPAIR' &&
                            'bg-amber-500/20 text-amber-400 dark:bg-amber-500/20 dark:text-amber-400',
                          (asset.currentStatus === 'LOST' ||
                            asset.currentStatus === 'WRITTEN_OFF') &&
                            'bg-red-900/50 text-red-300 dark:bg-red-900/50 dark:text-red-300'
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
