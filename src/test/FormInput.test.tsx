import { render, screen } from '@testing-library/react';
import { describe, it, expect } from 'vitest';
import { FormProvider, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { FormInput } from '@/components/form/FormInput';

const testSchema = z.object({
  email: z.string().email('Invalid email'),
});

type TestFormData = z.infer<typeof testSchema>;

function TestWrapper({ children }: { children: React.ReactNode }) {
  const methods = useForm<TestFormData>({
    resolver: zodResolver(testSchema),
    defaultValues: {
      email: '',
    },
  });

  return <FormProvider {...methods}>{children}</FormProvider>;
}

describe('FormInput', () => {
  it('renders input with label', () => {
    render(
      <TestWrapper>
        <FormInput name="email" label="Email Address" />
      </TestWrapper>
    );

    expect(screen.getByLabelText('Email Address')).toBeInTheDocument();
    expect(screen.getByRole('textbox')).toBeInTheDocument();
  });

  it('shows required indicator when required', () => {
    render(
      <TestWrapper>
        <FormInput name="email" label="Email Address" required />
      </TestWrapper>
    );

    expect(screen.getByText('*')).toBeInTheDocument();
  });

  it('applies error styling when there is an error', () => {
    const methods = useForm<TestFormData>({
      resolver: zodResolver(testSchema),
      defaultValues: { email: '' },
    });

    // Trigger validation error
    methods.setError('email', { message: 'Invalid email' });

    render(
      <FormProvider {...methods}>
        <FormInput name="email" label="Email Address" />
      </FormProvider>
    );

    const input = screen.getByRole('textbox');
    expect(input).toHaveClass('border-error');
  });

  it('can be disabled', () => {
    render(
      <TestWrapper>
        <FormInput name="email" label="Email Address" disabled />
      </TestWrapper>
    );

    expect(screen.getByRole('textbox')).toBeDisabled();
  });
});
