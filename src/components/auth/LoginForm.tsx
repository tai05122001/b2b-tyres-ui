import * as React from 'react';
import { useForm, FormProvider } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { FormInput } from '@/components/form/FormInput';
import { FormCheckbox } from '@/components/form/FormCheckbox';
import { LoadingButton } from '@/components/common/LoadingButton';
import { loginSchema } from '@/lib/validation';
import { cn } from '@/utils/cn';

export interface LoginFormData {
  email: string;
  password: string;
  rememberMe: boolean;
}

const loginFormSchema = loginSchema.extend({
  rememberMe: z.boolean(),
});

type LoginFormValues = {
  email: string;
  password: string;
  rememberMe: boolean;
};

export interface LoginFormProps {
  className?: string;
  onSubmit?: (data: LoginFormData) => void | Promise<void>;
}

export const LoginForm: React.FC<LoginFormProps> = ({
  className,
  onSubmit,
}) => {
  const [isLoading, setIsLoading] = React.useState(false);

  const methods = useForm<LoginFormValues>({
    resolver: zodResolver(loginFormSchema),
    defaultValues: {
      email: '',
      password: '',
      rememberMe: false,
    },
    mode: 'onChange',
  });

  const handleSubmit = React.useCallback(
    async (data: LoginFormValues) => {
      setIsLoading(true);
      try {
        await onSubmit?.({
          email: data.email,
          password: data.password,
          rememberMe: data.rememberMe,
        });
      } catch (error) {
        console.error('Login error:', error);
      } finally {
        setIsLoading(false);
      }
    },
    [onSubmit]
  );

  return (
    <FormProvider {...methods}>
      <form
        onSubmit={methods.handleSubmit(handleSubmit)}
        className={cn('w-full space-y-6', className)}
      >
        {/* Logo & Title */}
        <div className="space-y-2 text-center">
          
          <h2 className="text-2xl font-semibold text-foreground">Sign In</h2>
          <p className="text-sm text-muted-foreground">
            Enter your email or username and password to access admin panel.
          </p>
        </div>

        {/* Form Fields */}
        <div className="space-y-4">
          <FormInput
            name="email"
            label="Email or Username"
            type="text"
            placeholder="Enter your email or username"
            required
          />

          <div className="space-y-2">
            <div className="flex items-start justify-between gap-2">
              <div className="flex-1">
                <FormInput
                  name="password"
                  label="Password"
                  type="password"
                  placeholder="Enter your password"
                  required
                />
              </div>
          
            </div>
          </div>

          <FormCheckbox name="rememberMe" label="Remember me" />
        </div>

        {/* Submit Button */}
        <LoadingButton
          type="submit"
          isLoading={isLoading}
          loadingText="Signing in..."
          fullWidth
          size="lg"
        >
          Sign In
        </LoadingButton>
      </form>
    </FormProvider>
  );
};

LoginForm.displayName = 'LoginForm';
