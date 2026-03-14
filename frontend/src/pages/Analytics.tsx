import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { api } from '@/lib/api';
import type { Asset } from '@/lib/schemas';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { ASSET_STATUSES, ASSET_CATEGORIES } from '@/lib/constants';

function isAging(asset: Asset): boolean {
  const reg = new Date(asset.registrationDate);
  const threshold = new Date();
  threshold.setFullYear(threshold.getFullYear() - 3);
  return reg < threshold;
}

export default function Analytics() {
  const { data: assets = [], isLoading, error } = useQuery({
    queryKey: ['assets'],
    queryFn: () => api.getAssets(),
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <p className="text-slate-400 dark:text-slate-500">Loading…</p>
      </div>
    );
  }
  if (error) {
    return (
      <Card className="border-red-900/50 bg-red-950/20">
        <CardContent className="pt-6">
          <p className="text-red-300">
            {error instanceof Error ? error.message : 'Failed to load data'}
          </p>
        </CardContent>
      </Card>
    );
  }

  const byStatus = ASSET_STATUSES.reduce(
    (acc, status) => {
      acc[status] = assets.filter((a) => a.currentStatus === status).length;
      return acc;
    },
    {} as Record<string, number>
  );
  const categoryCounts = assets.reduce(
    (acc, a) => {
      acc[a.category] = (acc[a.category] ?? 0) + 1;
      return acc;
    },
    {} as Record<string, number>
  );
  const categoryOrder = [
    ...ASSET_CATEGORIES,
    ...Object.keys(categoryCounts).filter((c) => !ASSET_CATEGORIES.includes(c as typeof ASSET_CATEGORIES[number])),
  ];
  const agingCount = assets.filter(isAging).length;

  return (
    <div className="space-y-8">
      <div>
        <h1 className="text-2xl font-semibold tracking-tight dark:text-slate-50">
          Analytics &amp; monitoring
        </h1>
        <p className="mt-1 text-sm font-medium text-slate-400 dark:text-slate-500">
          Statistics by category, status, and aging. No charts — summary only.
        </p>
      </div>

      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        <Card className="shadow-sm dark:border-slate-800">
          <CardHeader>
            <CardTitle className="text-base font-semibold dark:text-slate-50">
              Total assets
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-2xl font-semibold tabular-nums text-slate-100 dark:text-slate-50">
              {assets.length}
            </p>
          </CardContent>
        </Card>
        <Card className="shadow-sm dark:border-slate-800">
          <CardHeader>
            <CardTitle className="text-base font-semibold dark:text-slate-50">
              Aging assets
            </CardTitle>
            <p className="text-xs text-slate-400 dark:text-slate-500">
              Registration date &gt; 3 years ago
            </p>
          </CardHeader>
          <CardContent className="flex items-end justify-between">
            <p className="text-2xl font-semibold tabular-nums text-slate-100 dark:text-slate-50">
              {agingCount}
            </p>
            <Link
              to="/risk"
              className="text-sm font-medium text-indigo-400 hover:text-indigo-300 dark:text-indigo-400 dark:hover:text-indigo-300"
            >
              View list →
            </Link>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card className="shadow-sm dark:border-slate-800">
          <CardHeader>
            <CardTitle className="text-base font-semibold dark:text-slate-50">
              By status
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2">
              {ASSET_STATUSES.map((status) => (
                <li
                  key={status}
                  className="flex items-center justify-between text-sm"
                >
                  <span className="text-slate-300 dark:text-slate-400">
                    {status.replace(/_/g, ' ')}
                  </span>
                  <span className="font-medium tabular-nums text-slate-100 dark:text-slate-50">
                    {byStatus[status] ?? 0}
                  </span>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
        <Card className="shadow-sm dark:border-slate-800">
          <CardHeader>
            <CardTitle className="text-base font-semibold dark:text-slate-50">
              By category
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2">
              {categoryOrder.map((category) => (
                <li
                  key={category}
                  className="flex items-center justify-between text-sm"
                >
                  <span className="text-slate-300 dark:text-slate-400">
                    {category}
                  </span>
                  <span className="font-medium tabular-nums text-slate-100 dark:text-slate-50">
                    {categoryCounts[category] ?? 0}
                  </span>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
