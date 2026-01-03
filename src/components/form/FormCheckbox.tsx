import * as React from 'react';
import { useFormContext, Controller } from 'react-hook-form';
import { Checkbox } from '@/components/ui/checkbox';
import { Label } from '@/components/ui/label';
import { cn } from '@/utils/cn';

export interface FormCheckboxProps {
  name: string;
  label: string;
  className?: string;
  disabled?: boolean;
}

export const FormCheckbox: React.FC<FormCheckboxProps> = ({
  name,
  label,
  className,
  disabled = false,
}) => {
  const {
    control,
    formState: { errors },
  } = useFormContext();

  const error = errors[name];

  return (
    <div className={cn('flex items-center space-x-2', className)}>
      <Controller
        name={name}
        control={control}
        render={({ field }) => (
          <Checkbox
            id={name}
            checked={field.value}
            onCheckedChange={field.onChange}
            disabled={disabled}
            className={cn(error && 'border-error')}
          />
        )}
      />
      <Label
        htmlFor={name}
        className={cn(
          'text-sm font-normal cursor-pointer',
          error && 'text-error'
        )}
      >
        {label}
      </Label>
      {error && (
        <p className="text-sm text-error animate-shake">
          {error.message as string}
        </p>
      )}
    </div>
  );
};

FormCheckbox.displayName = 'FormCheckbox';
