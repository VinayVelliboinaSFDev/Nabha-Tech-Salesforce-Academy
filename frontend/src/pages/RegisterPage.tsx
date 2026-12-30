import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Link, useNavigate } from 'react-router-dom';
import { z } from 'zod';
import { UserPlus } from 'lucide-react';
import { useAuth } from '../app/AuthContext';
import { ApiError } from '../services/auth';
import {
  Alert,
  Button,
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  Input,
} from '../components/ui';

const registerSchema = z.object({
  fullName: z
    .string()
    .trim()
    .min(2, 'Full name must be at least 2 characters')
    .max(100),
  email: z.string().trim().email('Enter a valid email address'),
  password: z
    .string()
    .min(10, 'Password must be at least 10 characters long')
    .max(128),
});

type RegisterFormValues = z.infer<typeof registerSchema>;

export function RegisterPage() {
  const { register: registerAccount } = useAuth();
  const navigate = useNavigate();
  const [serverError, setServerError] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<RegisterFormValues>({
    resolver: zodResolver(registerSchema),
  });

  const onSubmit = handleSubmit(async (values) => {
    setServerError(null);
    try {
      await registerAccount(values.fullName, values.email, values.password);
      navigate('/dashboard', { replace: true });
    } catch (error) {
      setServerError(
        error instanceof ApiError
          ? error.message
          : 'Unable to create account. Please try again.',
      );
    }
  });

  return (
    <div className="mx-auto flex max-w-md flex-col justify-center px-4 py-12 sm:px-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <UserPlus className="h-5 w-5 text-nabha-blue dark:text-nabha-cyan" aria-hidden="true" />
            Create account
          </CardTitle>
          <CardDescription>
            Register as a student. Admin permissions cannot be self-assigned.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={onSubmit} className="space-y-4" noValidate>
            {serverError && <Alert variant="error">{serverError}</Alert>}

            <div className="space-y-1.5">
              <label htmlFor="reg-name" className="block text-sm font-medium text-fg">
                Full name
              </label>
              <Input
                id="reg-name"
                type="text"
                autoComplete="name"
                hasError={Boolean(errors.fullName)}
                {...register('fullName')}
              />
              {errors.fullName && (
                <p className="m-0 text-xs text-red-600 dark:text-red-400">
                  {errors.fullName.message}
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <label htmlFor="reg-email" className="block text-sm font-medium text-fg">
                Email
              </label>
              <Input
                id="reg-email"
                type="email"
                autoComplete="email"
                hasError={Boolean(errors.email)}
                {...register('email')}
              />
              {errors.email && (
                <p className="m-0 text-xs text-red-600 dark:text-red-400">
                  {errors.email.message}
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="reg-password"
                className="block text-sm font-medium text-fg"
              >
                Password (min. 10 characters)
              </label>
              <Input
                id="reg-password"
                type="password"
                autoComplete="new-password"
                hasError={Boolean(errors.password)}
                {...register('password')}
              />
              {errors.password && (
                <p className="m-0 text-xs text-red-600 dark:text-red-400">
                  {errors.password.message}
                </p>
              )}
            </div>

            <Button type="submit" className="w-full" disabled={isSubmitting}>
              {isSubmitting ? 'Creating account…' : 'Create student account'}
            </Button>

            <p className="m-0 text-center text-sm text-fg-secondary">
              Already have an account?{' '}
              <Link
                to="/login"
                className="font-semibold text-nabha-blue hover:underline dark:text-nabha-cyan"
              >
                Sign in
              </Link>
            </p>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
