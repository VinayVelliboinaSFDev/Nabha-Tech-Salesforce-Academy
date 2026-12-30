import { useState } from 'react';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { Link } from 'react-router-dom';
import { z } from 'zod';
import { ShieldCheck } from 'lucide-react';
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

const resetSchema = z.object({
  token: z.string().trim().min(32, 'Enter a valid reset token'),
  newPassword: z
    .string()
    .min(10, 'New password must be at least 10 characters long')
    .max(128),
});

type ResetValues = z.infer<typeof resetSchema>;

export function ResetPasswordPage() {
  const [serverError, setServerError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm<ResetValues>({
    resolver: zodResolver(resetSchema),
  });

  const onSubmit = handleSubmit(async (values) => {
    setServerError(null);
    setSuccessMessage(null);
    try {
      const response = await authApi.resetPassword(values);
      setSuccessMessage(response.message);
      reset();
    } catch (error) {
      setServerError(
        error instanceof ApiError
          ? error.message
          : 'Unable to reset password. The token may be invalid or expired.',
      );
    }
  });

  return (
    <div className="mx-auto flex max-w-md flex-col justify-center px-4 py-12 sm:px-6">
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <ShieldCheck className="h-5 w-5 text-nabha-blue dark:text-nabha-cyan" aria-hidden="true" />
            Set new password
          </CardTitle>
          <CardDescription>
            Completing a reset revokes all active refresh sessions for your
            account.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={onSubmit} className="space-y-4" noValidate>
            {serverError && <Alert variant="error">{serverError}</Alert>}
            {successMessage && (
              <Alert variant="ok" className="space-y-1">
                <p className="m-0 font-medium">{successMessage}</p>
                <p className="m-0 text-xs">
                  <Link
                    to="/login"
                    className="font-semibold underline"
                  >
                    Sign in with your new password
                  </Link>
                </p>
              </Alert>
            )}

            <div className="space-y-1.5">
              <label htmlFor="reset-token" className="block text-sm font-medium text-fg">
                Reset token
              </label>
              <Input
                id="reset-token"
                type="text"
                autoComplete="off"
                hasError={Boolean(errors.token)}
                {...register('token')}
              />
              {errors.token && (
                <p className="m-0 text-xs text-red-600 dark:text-red-400">
                  {errors.token.message}
                </p>
              )}
            </div>

            <div className="space-y-1.5">
              <label
                htmlFor="reset-password"
                className="block text-sm font-medium text-fg"
              >
                New password (min. 10 characters)
              </label>
              <Input
                id="reset-password"
                type="password"
                autoComplete="new-password"
                hasError={Boolean(errors.newPassword)}
                {...register('newPassword')}
              />
              {errors.newPassword && (
                <p className="m-0 text-xs text-red-600 dark:text-red-400">
                  {errors.newPassword.message}
                </p>
              )}
            </div>

            <Button type="submit" className="w-full" disabled={isSubmitting}>
              {isSubmitting ? 'Updating password…' : 'Update password'}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
