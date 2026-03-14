import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { api } from '@/lib/api';
import { useAuth } from '@/contexts/auth-context';
import { ASSET_CATEGORIES, ASSET_TYPES } from '@/lib/constants';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';

export default function AssetCreate() {
  const { isAdmin } = useAuth();
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [name, setName] = useState('');
  const [type, setType] = useState<string>('');
  const [category, setCategory] = useState<string>('');
  const [serialNumber, setSerialNumber] = useState('');
  const [error, setError] = useState<string | null>(null);

  const createMutation = useMutation({
    mutationFn: () =>
      api.createAsset({
        name,
        type: type as string,
        category: category as string,
        serialNumber,
      }),
    onSuccess: (asset) => {
      queryClient.invalidateQueries({ queryKey: ['assets'] });
      navigate(`/assets/${asset.id}`, { replace: true });
    },
    onError: (err) => {
      setError(err instanceof Error ? err.message : 'Failed to create asset');
    },
  });

  if (!isAdmin) {
    return (
      <div className="space-y-4">
        <Card className="border-amber-900/50 bg-amber-950/20">
          <CardContent className="pt-6">
            <p className="text-amber-200">Only admins can create assets.</p>
            <Link
              to="/assets"
              className="mt-3 inline-block text-sm text-slate-400 hover:text-white"
            >
              ← Back to list
            </Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div>
        <Link
          to="/assets"
          className="text-sm font-medium text-slate-400 hover:text-white dark:text-slate-500 dark:hover:text-white"
        >
          ← Back to list
        </Link>
      </div>
      <Card className="max-w-lg shadow-sm dark:border-slate-800">
        <CardHeader>
          <CardTitle className="font-semibold dark:text-slate-50">
            Register new asset
          </CardTitle>
          <CardDescription>
            Enter asset details. The asset will be created with status
            REGISTERED. You can assign it to an employee later from the asset
            detail page.
          </CardDescription>
        </CardHeader>
        <form
          onSubmit={(e) => {
            e.preventDefault();
            setError(null);
            createMutation.mutate();
          }}
        >
          <CardContent className="space-y-5">
            {error && (
              <div className="rounded-md border border-red-900/50 bg-red-950/30 px-3 py-2 text-sm text-red-300">
                {error}
              </div>
            )}
            <div className="space-y-2">
              <Label htmlFor="name">Name</Label>
              <Input
                id="name"
                type="text"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder='e.g. Dell Monitor 24"'
              />
            </div>
            <div className="space-y-2">
              <Label>Type</Label>
              <Select
                value={type || undefined}
                onValueChange={setType}
              >
                <SelectTrigger id="type" aria-required>
                  <SelectValue placeholder="Select type" />
                </SelectTrigger>
                <SelectContent>
                  {ASSET_TYPES.map((t) => (
                    <SelectItem key={t} value={t}>
                      {t}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Category</Label>
              <Select
                value={category || undefined}
                onValueChange={setCategory}
              >
                <SelectTrigger id="category" aria-required>
                  <SelectValue placeholder="Select category" />
                </SelectTrigger>
                <SelectContent>
                  {ASSET_CATEGORIES.map((c) => (
                    <SelectItem key={c} value={c}>
                      {c}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="serialNumber">Serial number</Label>
              <Input
                id="serialNumber"
                type="text"
                required
                value={serialNumber}
                onChange={(e) => setSerialNumber(e.target.value)}
                placeholder="e.g. SN12345678"
              />
            </div>
          </CardContent>
          <CardFooter className="flex gap-4">
            <Button
              type="submit"
              disabled={
                createMutation.isPending || !name || !type || !category || !serialNumber.trim()
              }
            >
              {createMutation.isPending ? 'Creating…' : 'Create asset'}
            </Button>
            <Button type="button" variant="outline" asChild>
              <Link to="/assets">Cancel</Link>
            </Button>
          </CardFooter>
        </form>
      </Card>
    </div>
  );
}
