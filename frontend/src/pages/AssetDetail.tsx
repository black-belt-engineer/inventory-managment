import { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { QRCodeSVG } from 'qrcode.react';
import { api } from '@/lib/api';
import { useAuth } from '@/contexts/auth-context';
import { cn } from '@/lib/utils';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import type { AssetLog, EmployeeListItem } from '@/lib/schemas';

function formatStatus(status: string | null | undefined): string {
  if (!status) return '—';
  return status.replace(/_/g, ' ');
}

/** Turn audit log oldValue/newValue JSON into human-readable text. */
function formatLogEntry(
  entry: AssetLog,
  employees?: EmployeeListItem[] | null
): { title: string; assignedTo?: string } {
  if (entry.action === 'CREATE') {
    return { title: 'Asset registered' };
  }
  if (entry.action === 'STATUS_CHANGE') {
    let oldStatus: string | null = null;
    let newStatus: string | null = null;
    let newOwnerId: string | null = null;
    try {
      if (entry.oldValue) {
        const old = JSON.parse(entry.oldValue) as { status?: string };
        oldStatus = old?.status ?? null;
      }
      if (entry.newValue) {
        const newVal = JSON.parse(entry.newValue) as {
          status?: string;
          ownerId?: string | null;
        };
        newStatus = newVal?.status ?? null;
        newOwnerId = newVal?.ownerId ?? null;
      }
    } catch {
      return { title: 'Status updated' };
    }
    const from = formatStatus(oldStatus);
    const to = formatStatus(newStatus);
    const title =
      from && to ? `Status: ${from} → ${to}` : to ? `Status: ${to}` : 'Status updated';
    const assignedTo =
      newStatus === 'ASSIGNED' && newOwnerId && employees?.length
        ? employees.find((e) => e.id === newOwnerId)?.name ?? undefined
        : undefined;
    return { title, assignedTo };
  }
  if (entry.action === 'UPDATE') {
    return { title: 'Details updated' };
  }
  return { title: entry.action.replace(/_/g, ' ') };
}

/** Allowed next statuses per current status (matches backend status machine). */
const ALLOWED_NEXT_STATUSES: Record<string, string[]> = {
  REGISTERED: ['ASSIGNED'],
  ASSIGNED: ['IN_REPAIR', 'LOST', 'WRITTEN_OFF'],
  IN_REPAIR: ['REGISTERED', 'ASSIGNED', 'LOST', 'WRITTEN_OFF'],
  LOST: [],
  WRITTEN_OFF: [],
};

function StatusBadge({ status }: { status: string }) {
  return (
    <span
      className={cn(
        'inline-flex rounded-full px-2.5 py-0.5 text-xs font-medium',
        status === 'ASSIGNED' &&
          'bg-emerald-500/20 text-emerald-400 dark:bg-emerald-500/20 dark:text-emerald-400',
        status === 'REGISTERED' &&
          'bg-slate-600/80 text-slate-300 dark:bg-slate-700 dark:text-slate-300',
        status === 'IN_REPAIR' &&
          'bg-amber-500/20 text-amber-400 dark:bg-amber-500/20 dark:text-amber-400',
        (status === 'LOST' || status === 'WRITTEN_OFF') &&
          'bg-red-900/50 text-red-300 dark:bg-red-900/50 dark:text-red-300'
      )}
    >
      {status}
    </span>
  );
}

function LogEntry({
  entry,
  employees,
}: {
  entry: AssetLog;
  employees?: EmployeeListItem[] | null;
}) {
  const { title, assignedTo } = formatLogEntry(entry, employees);
  const description = 'description' in entry ? entry.description : null;
  const date = new Date(entry.timestamp).toLocaleString(undefined, {
    dateStyle: 'medium',
    timeStyle: 'short',
  });
  return (
    <li className="flex flex-col gap-2 rounded-lg border border-slate-800 bg-slate-900/50 px-4 py-3 text-sm dark:border-slate-800 dark:bg-slate-900/60">
      <div className="flex flex-col gap-1 sm:flex-row sm:items-baseline sm:justify-between">
        <p className="font-medium text-slate-100 dark:text-slate-100">
          {title}
          {assignedTo != null && (
            <span className="ml-1.5 text-slate-400 dark:text-slate-400">
              · Assigned to {assignedTo}
            </span>
          )}
        </p>
        <time
          className="text-xs text-slate-500 dark:text-slate-500"
          dateTime={entry.timestamp}
        >
          {date}
        </time>
      </div>
      {description && (
        <p className="text-slate-400 dark:text-slate-400">{description}</p>
      )}
    </li>
  );
}

export default function AssetDetail() {
  const { id } = useParams<{ id: string }>();
  const { user, isAdmin } = useAuth();
  const queryClient = useQueryClient();
  const [changeStatusTarget, setChangeStatusTarget] = useState<string>('');
  const [changeStatusEmployeeId, setChangeStatusEmployeeId] = useState<string>('');
  const [changeStatusDescription, setChangeStatusDescription] = useState('');
  const [markInRepairDescription, setMarkInRepairDescription] = useState('');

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
  const log = logQuery.data ?? [];
  const employeesQuery = useQuery({
    queryKey: ['employees'],
    queryFn: () => api.getEmployees(),
    enabled:
      isAdmin &&
      (assetQuery.data?.currentStatus === 'ASSIGNED' ||
        assetQuery.data?.currentStatus === 'IN_REPAIR' ||
        assetQuery.data?.currentStatus === 'REGISTERED' ||
        (logQuery.data?.length ?? 0) > 0),
  });
  const employees = employeesQuery.data ?? null;
  const assigneeName =
    assetQuery.data?.currentStatus === 'ASSIGNED' &&
    assetQuery.data?.ownerId &&
    employeesQuery.data
      ? employeesQuery.data.find((e) => e.id === assetQuery.data?.ownerId)
          ?.name ?? null
      : null;

  const allowedNextStatuses =
    assetQuery.data && ALLOWED_NEXT_STATUSES[assetQuery.data.currentStatus]
      ? ALLOWED_NEXT_STATUSES[assetQuery.data.currentStatus]
      : [];
  const isEmployeeOwner =
    !isAdmin &&
    user?.employeeId &&
    assetQuery.data?.ownerId === user.employeeId &&
    assetQuery.data?.currentStatus === 'ASSIGNED';

  const statusChangeMutation = useMutation({
    mutationFn: () => {
      const payload: Parameters<typeof api.updateAssetStatus>[1] = {
        status: changeStatusTarget,
        description: changeStatusDescription.trim(),
      };
      if (changeStatusTarget === 'ASSIGNED' && changeStatusEmployeeId) {
        payload.ownerType = 'EMPLOYEE';
        payload.ownerId = changeStatusEmployeeId;
      }
      return api.updateAssetStatus(id!, payload);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['asset', id] });
      queryClient.invalidateQueries({ queryKey: ['asset-log', id] });
      queryClient.invalidateQueries({ queryKey: ['assets'] });
      setChangeStatusTarget('');
      setChangeStatusEmployeeId('');
      setChangeStatusDescription('');
    },
  });

  const markInRepairMutation = useMutation({
    mutationFn: () =>
      api.updateAssetStatus(id!, {
        status: 'IN_REPAIR',
        description: markInRepairDescription.trim(),
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['asset', id] });
      queryClient.invalidateQueries({ queryKey: ['asset-log', id] });
      queryClient.invalidateQueries({ queryKey: ['assets'] });
      setMarkInRepairDescription('');
    },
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
  const qrUrl = `${window.location.origin}/assets/${asset.id}`;

  return (
    <div className="space-y-8">
      <div>
        <Button
          variant="outline"
          size="sm"
          className="-ml-2 text-slate-400"
          asChild
        >
          <Link to="/assets">← Back to list</Link>
        </Button>
      </div>
      <div className="grid gap-8 lg:grid-cols-3">
        <div className="space-y-8 lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle className="text-2xl font-semibold" data-asset-id>
                {asset.name}
              </CardTitle>
              <div className="pt-1">
                <StatusBadge status={asset.currentStatus} />
              </div>
            </CardHeader>
            <CardContent>
              <dl className="grid gap-4 text-sm sm:grid-cols-2">
                <div>
                  <dt className="font-medium text-slate-400 dark:text-slate-500">Type</dt>
                  <dd className="mt-0.5 text-slate-100 dark:text-slate-100">{asset.type}</dd>
                </div>
                <div>
                  <dt className="font-medium text-slate-400 dark:text-slate-500">Category</dt>
                  <dd className="mt-0.5 text-slate-100 dark:text-slate-100">{asset.category}</dd>
                </div>
                <div>
                  <dt className="font-medium text-slate-400 dark:text-slate-500">
                    Serial number
                  </dt>
                  <dd className="mt-0.5 font-mono font-semibold text-slate-100 dark:text-slate-50" data-asset-id>
                    {asset.serialNumber}
                  </dd>
                </div>
                <div>
                  <dt className="font-medium text-slate-400 dark:text-slate-500">
                    Registration date
                  </dt>
                  <dd className="mt-0.5 text-slate-100 dark:text-slate-100">
                    {asset.registrationDate}
                  </dd>
                </div>
                {asset.currentStatus === 'ASSIGNED' &&
                  (assigneeName || asset.ownerId) && (
                    <div>
                      <dt className="font-medium text-slate-400 dark:text-slate-500">
                        Assigned to
                      </dt>
                      <dd className="mt-0.5 text-slate-100 dark:text-slate-100">
                        {assigneeName ?? `Employee (${asset.ownerId})`}
                      </dd>
                    </div>
                  )}
              </dl>
            </CardContent>
          </Card>

          {/* Admin: Change status (all allowed transitions; assign when REGISTERED/IN_REPAIR → ASSIGNED) */}
          {isAdmin && allowedNextStatuses.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Change status</CardTitle>
                <p className="text-sm text-slate-400">
                  Update the asset status. A reason or description is required.
                  When assigning to an employee, select the employee below.
                </p>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label>New status</Label>
                  <Select
                    value={changeStatusTarget || undefined}
                    onValueChange={(v) => {
                      setChangeStatusTarget(v);
                      setChangeStatusEmployeeId('');
                    }}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select status" />
                    </SelectTrigger>
                    <SelectContent>
                      {allowedNextStatuses.map((s) => (
                        <SelectItem key={s} value={s}>
                          {s.replace('_', ' ')}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                {changeStatusTarget === 'ASSIGNED' && (
                  <div className="space-y-2">
                    <Label>Employee</Label>
                    <Select
                      value={changeStatusEmployeeId || undefined}
                      onValueChange={setChangeStatusEmployeeId}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select employee" />
                      </SelectTrigger>
                      <SelectContent>
                        {(employeesQuery.data ?? []).map((emp) => (
                          <SelectItem key={emp.id} value={emp.id}>
                            {emp.name}
                            {emp.email ? ` (${emp.email})` : ''}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                )}
                <div className="space-y-2">
                  <Label htmlFor="change-status-description">
                    Reason / description (required)
                  </Label>
                  <Textarea
                    id="change-status-description"
                    placeholder="e.g. Assigned for daily use; or: Device sent for repair"
                    value={changeStatusDescription}
                    onChange={(e) =>
                      setChangeStatusDescription(e.target.value)
                    }
                    rows={3}
                  />
                </div>
                <Button
                  disabled={
                    !changeStatusTarget ||
                    !changeStatusDescription.trim() ||
                    (changeStatusTarget === 'ASSIGNED' &&
                      !changeStatusEmployeeId) ||
                    statusChangeMutation.isPending ||
                    employeesQuery.isLoading
                  }
                  onClick={() => statusChangeMutation.mutate()}
                >
                  {statusChangeMutation.isPending
                    ? 'Updating…'
                    : 'Update status'}
                </Button>
                {statusChangeMutation.isError && (
                  <p className="text-sm text-red-400">
                    {statusChangeMutation.error instanceof Error
                      ? statusChangeMutation.error.message
                      : 'Status update failed'}
                  </p>
                )}
              </CardContent>
            </Card>
          )}

          {/* Employee: Mark as In Repair (only for their assigned asset) */}
          {isEmployeeOwner && (
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Mark as In Repair</CardTitle>
                <p className="text-sm text-slate-400">
                  Report this asset as in need of repair. A description is
                  required.
                </p>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label htmlFor="mark-in-repair-desc">
                    Reason / description (required)
                  </Label>
                  <Textarea
                    id="mark-in-repair-desc"
                    placeholder="e.g. Screen cracked, keyboard not responding"
                    value={markInRepairDescription}
                    onChange={(e) => setMarkInRepairDescription(e.target.value)}
                    rows={3}
                  />
                </div>
                <Button
                  disabled={
                    !markInRepairDescription.trim() ||
                    markInRepairMutation.isPending
                  }
                  onClick={() => markInRepairMutation.mutate()}
                >
                  {markInRepairMutation.isPending
                    ? 'Submitting…'
                    : 'Mark as In Repair'}
                </Button>
                {markInRepairMutation.isError && (
                  <p className="text-sm text-red-400">
                    {markInRepairMutation.error instanceof Error
                      ? markInRepairMutation.error.message
                      : 'Failed to update status'}
                  </p>
                )}
              </CardContent>
            </Card>
          )}

          <Card>
            <CardHeader>
              <CardTitle className="text-lg">Status timeline</CardTitle>
              <p className="text-sm text-slate-400">
                Audit log of status changes and key actions
              </p>
            </CardHeader>
            <CardContent>
              {log.length === 0 ? (
                <p className="text-sm text-slate-500 dark:text-slate-500">
                  No log entries yet.
                </p>
              ) : (
                <ul className="space-y-3">
                  {log.map((entry) => (
                    <LogEntry
                      key={entry.id}
                      entry={entry}
                      employees={employees}
                    />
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
