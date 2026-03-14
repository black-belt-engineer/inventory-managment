import { useState, useMemo } from 'react';
import { useQuery } from '@tanstack/react-query';
import {
  useReactTable,
  getCoreRowModel,
  flexRender,
  createColumnHelper,
  type ColumnDef,
} from '@tanstack/react-table';
import { Link } from 'react-router-dom';
import { api } from '@/lib/api';
import { useAuth } from '@/contexts/auth-context';
import type { Asset } from '@/lib/schemas';
import { cn } from '@/lib/utils';
import { ASSET_STATUSES, ASSET_CATEGORIES } from '@/lib/constants';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';

/** True when registration_date is older than 3 years (matches backend RiskService). */
function isAging(asset: Asset): boolean {
  const reg = new Date(asset.registrationDate);
  const threshold = new Date();
  threshold.setFullYear(threshold.getFullYear() - 3);
  return reg < threshold;
}

const columnHelper = createColumnHelper<Asset>();

const columns = [
  columnHelper.accessor('name', { header: 'Name' }),
  columnHelper.accessor('type', { header: 'Type' }),
  columnHelper.accessor('category', { header: 'Category' }),
  columnHelper.accessor('serialNumber', { header: 'Serial' }),
  columnHelper.accessor('currentStatus', {
    header: 'Status',
    cell: (c) => (
      <span
        className={cn(
          'inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium',
          c.getValue() === 'ASSIGNED' &&
            'bg-emerald-500/20 text-emerald-400 dark:bg-emerald-500/20 dark:text-emerald-400',
          c.getValue() === 'REGISTERED' &&
            'bg-slate-600/80 text-slate-300 dark:bg-slate-700 dark:text-slate-300',
          c.getValue() === 'IN_REPAIR' &&
            'bg-amber-500/20 text-amber-400 dark:bg-amber-500/20 dark:text-amber-400',
          (c.getValue() === 'LOST' || c.getValue() === 'WRITTEN_OFF') &&
            'bg-red-900/50 text-red-300 dark:bg-red-900/50 dark:text-red-300'
        )}
      >
        {String(c.getValue())}
      </span>
    ),
  }),
  columnHelper.display({
    id: 'risk',
    header: 'Risk',
    cell: ({ row }) =>
      isAging(row.original) ? (
        <span className="inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium bg-amber-500/20 text-amber-400 dark:bg-amber-500/20 dark:text-amber-400">
          Aging
        </span>
      ) : (
        <span className="text-slate-500 dark:text-slate-500">—</span>
      ),
  }),
  columnHelper.display({
    id: 'actions',
    header: '',
    cell: ({ row }) => (
      <Link
        to={`/assets/${row.original.id}`}
        className="font-medium text-slate-400 hover:text-white"
      >
        View
      </Link>
    ),
  }),
] as ColumnDef<Asset, unknown>[];

function matchesSearch(asset: Asset, query: string): boolean {
  if (!query.trim()) return true;
  const q = query.trim().toLowerCase();
  return (
    asset.name.toLowerCase().includes(q) ||
    asset.serialNumber.toLowerCase().includes(q) ||
    asset.type.toLowerCase().includes(q) ||
    asset.category.toLowerCase().includes(q)
  );
}

export default function Inventory() {
  const { isAdmin } = useAuth();
  const [statusFilter, setStatusFilter] = useState<string>('');
  const [categoryFilter, setCategoryFilter] = useState<string>('');
  const [searchQuery, setSearchQuery] = useState('');

  const { data: assets = [], isLoading } = useQuery({
    queryKey: ['assets'],
    queryFn: () => api.getAssets(),
  });

  const filtered = useMemo(() => {
    let list = assets;
    if (searchQuery.trim()) list = list.filter((a) => matchesSearch(a, searchQuery));
    if (statusFilter)
      list = list.filter((a) => a.currentStatus === statusFilter);
    if (categoryFilter)
      list = list.filter((a) => a.category === categoryFilter);
    return list;
  }, [assets, statusFilter, categoryFilter, searchQuery]);

  const table = useReactTable({
    data: filtered,
    columns,
    getCoreRowModel: getCoreRowModel(),
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <p className="text-slate-400">Loading…</p>
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="space-y-8">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight dark:text-slate-50">
            My Equipment
          </h1>
          <p className="mt-1 text-sm font-medium text-slate-400 dark:text-slate-500">
            Assets currently assigned to you
          </p>
        </div>
        <div className="max-w-sm">
          <Label htmlFor="search-equipment" className="sr-only">
            Search by name or serial
          </Label>
          <Input
            id="search-equipment"
            type="search"
            placeholder="Search by name or serial…"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filtered.map((asset) => (
            <Link
              key={asset.id}
              to={`/assets/${asset.id}`}
              className="block"
            >
              <Card className="transition-colors hover:border-slate-600 hover:bg-slate-900/80">
                <CardHeader className="pb-2">
                  <CardTitle className="text-base font-semibold" data-asset-id>
                    {asset.name}
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-2">
                  <p className="text-sm text-slate-400">
                    {asset.type} · {asset.category}
                  </p>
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
                        'bg-red-900/50 text-red-300'
                    )}
                  >
                    {asset.currentStatus}
                  </span>
                </CardContent>
              </Card>
            </Link>
          ))}
        </div>
        {filtered.length === 0 && (
          <Card>
            <CardContent className="py-12 text-center text-slate-400">
              No assets assigned to you.
            </CardContent>
          </Card>
        )}
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-6">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight dark:text-slate-50">
            Inventory
          </h1>
          <p className="mt-1 text-sm font-medium text-slate-400 dark:text-slate-500">
            All assets. Create and manage from here.
          </p>
        </div>
        <Button asChild>
          <Link to="/assets/new">Add asset</Link>
        </Button>
      </div>

      <div className="flex flex-wrap items-center gap-4">
        <div className="w-full min-w-[200px] max-w-sm">
          <Label htmlFor="search-assets" className="sr-only">
            Search
          </Label>
          <Input
            id="search-assets"
            type="search"
            placeholder="Search by name, serial, type…"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
        <Select
          value={statusFilter || '__all__'}
          onValueChange={(v) => setStatusFilter(v === '__all__' ? '' : v)}
        >
          <SelectTrigger className="w-[180px]">
            <SelectValue placeholder="All statuses" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="__all__">All statuses</SelectItem>
            {ASSET_STATUSES.map((s) => (
              <SelectItem key={s} value={s}>
                {s.replace('_', ' ')}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select
          value={categoryFilter || '__all__'}
          onValueChange={(v) => setCategoryFilter(v === '__all__' ? '' : v)}
        >
          <SelectTrigger className="w-[200px]">
            <SelectValue placeholder="All categories" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="__all__">All categories</SelectItem>
            {ASSET_CATEGORIES.map((c) => (
              <SelectItem key={c} value={c}>
                {c}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <Card className="shadow-sm dark:border-slate-800">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              {table.getHeaderGroups().map((hg) => (
                <tr key={hg.id} className="border-b border-slate-800 dark:border-slate-800">
                  {hg.headers.map((h) => (
                    <th
                      key={h.id}
                      className="px-4 py-3 font-medium text-slate-400 dark:text-slate-500"
                    >
                      {flexRender(
                        h.column.columnDef.header,
                        h.getContext()
                      )}
                    </th>
                  ))}
                </tr>
              ))}
            </thead>
            <tbody>
              {table.getRowModel().rows.map((row) => (
                <tr
                  key={row.id}
                  className="border-b border-slate-800/80 transition-colors hover:bg-slate-800/40 dark:border-slate-800 dark:hover:bg-slate-800/50"
                >
                  {row.getVisibleCells().map((cell) => (
                    <td key={cell.id} className="px-4 py-3">
                      {flexRender(
                        cell.column.columnDef.cell,
                        cell.getContext()
                      )}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {filtered.length === 0 && (
          <div className="px-4 py-12 text-center text-slate-500">
            No assets match the current filters.
          </div>
        )}
      </Card>
    </div>
  );
}
