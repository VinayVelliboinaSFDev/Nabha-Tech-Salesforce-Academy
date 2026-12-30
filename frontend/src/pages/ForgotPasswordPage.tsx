import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Link } from 'react-router-dom';
import { z } from 'zod';
import { KeyRound } from 'lucide-react';
import { ApiError, authApi } from '../services/auth';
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

const forgotSchema = z.object({
  email: z.string().trim().email('Enter a valid email address'),
});

type ForgotValues = z.infer<typeof forgotSchema>;

export function ForgotPasswordPage() {
  const [serverError, setServerError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ForgotValues>({
    resolver: zodResolver(forgotSchema),
  });

  const onSubmit = handleSubmit(async (values) => {
    setServerError(null);
    setSuccessMessage(null);
    try {
      const response = await authApi.forgotPassword(values);
      setSuccessMessage(response.message);
    } catch (error) {
      setServerError(
        error instanceof ApiError
          ? error.message
          : 'Unable to process password reset request.',
      );
    }
  });

  return (
    <div className="mx-auto flex max-w-md flex-col justify-center px-4 py-12 sm:px-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <KeyRound className="h-5 w-5 text-nabha-blue dark:text-nabha-cyan" aria-hidden="true" />
            Reset password
          </CardTitle>
          <CardDescription>
            Request a one-time reset token. Tokens are stored hashed and never
            exposed in HTTP responses or logs.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={onSubmit} className="space-y-4" noValidate>
            {serverError && <Alert variant="error">{serverError}</Alert>}
            {successMessage && (
              <Alert variant="ok" className="space-y-1">
                <p className="m-0 font-medium">{successMessage}</p>
                <p className="m-0 text-xs opacity-90">
                  Note: Outbound email delivery is not configured yet in local
                  development.
                </p>
              </Alert>
            )}

            <div className="space-y-1.5">
              <label htmlFor="forgot-email" className="block text-sm font-medium text-fg">
                Account email
              </label>
              <Input
                id="forgot-email"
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

            <Button type="submit" className="w-full" disabled={isSubmitting}>
              {isSubmitting ? 'Submitting…' : 'Send reset request'}
            </Button>

            <div className="flex items-center justify-between text-xs text-fg-secondary">
              <Link
                to="/login"
                className="font-medium text-nabha-blue hover:underline dark:text-nabha-cyan"
              >
                Back to sign in
              </Link>
              <Link
                to="/reset-password"
                className="font-medium text-nabha-blue hover:underline dark:text-nabha-cyan"
              >
                Have a reset token?
              </Link>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
