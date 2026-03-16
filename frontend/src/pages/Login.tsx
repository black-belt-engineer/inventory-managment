import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/auth-context';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';

const loginSchema = z.object({
  email: z.string().email('Invalid email'),
  password: z.string().min(1, 'Password required'),
});
type LoginForm = z.infer<typeof loginSchema>;

export default function Login() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const {
    register,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<LoginForm>({
    resolver: zodResolver(loginSchema),
    defaultValues: { email: '', password: '' },
  });

  async function onSubmit(data: LoginForm) {
    try {
      await login(data.email, data.password);
      navigate('/assets', { replace: true });
    } catch (e) {
      setError('root', {
        type: 'manual',
        message: e instanceof Error ? e.message : 'Login failed',
      });
    }
  }

  return (
    <div className="flex min-h-svh items-center justify-center bg-slate-900 p-6 dark:bg-slate-950">
      <Card className="w-full max-w-sm border-slate-700/80 shadow-sm dark:border-slate-800">
        <CardHeader className="space-y-3 text-center">
          <CardTitle className="text-xl font-semibold dark:text-slate-50">
            Bank Asset Management
          </CardTitle>
          <CardDescription>
            Sign in to access the inventory system
          </CardDescription>
          <div className="space-y-1 text-xs text-left text-slate-300/80">
            <p className="font-semibold text-slate-100">
              Demo credentials (hackathon):
            </p>
            <p>
              <span className="font-medium">Admin</span>: admin@example.com /{' '}
              <span className="font-mono">admin123</span>
            </p>
            <p>
              <span className="font-medium">Employee</span>:
              employee@example.com /{' '}
              <span className="font-mono">emp123</span>
            </p>
          </div>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleSubmit(onSubmit)} className="space-y-5">
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                type="email"
                placeholder="admin@example.com"
                autoComplete="email"
                {...register('email')}
              />
              {errors.email && (
                <p className="text-sm text-red-400">{errors.email.message}</p>
              )}
            </div>
            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                type="password"
                autoComplete="current-password"
                {...register('password')}
              />
              {errors.password && (
                <p className="text-sm text-red-400">
                  {errors.password.message}
                </p>
              )}
            </div>
            {errors.root && (
              <p className="text-sm text-red-400">{errors.root.message}</p>
            )}
            <Button type="submit" className="w-full" disabled={isSubmitting}>
              {isSubmitting ? 'Signing in…' : 'Sign in'}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
