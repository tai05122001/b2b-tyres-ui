import { useFormContext } from 'react-hook-form';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { cn } from '@/utils/cn';

interface FormInputProps {
  name: string;
  label: string;
  type?: 'text' | 'email' | 'password' | 'number' | 'tel';
  placeholder?: string;
  className?: string;
  required?: boolean;
  disabled?: boolean;
}

export function FormInput({
  name,
  label,
  type = 'text',
  placeholder,
  className,
  required = false,
  disabled = false,
}: FormInputProps) {
  const {
    register,
    formState: { errors },
  } = useFormContext();

  const error = errors[name];

  return (
    <div className={cn('space-y-2', className)}>
      <Label htmlFor={name} className="text-sm font-medium">
        {label}
        {required && <span className="text-error ml-1">*</span>}
      </Label>
      <Input
        id={name}
        type={type}
        placeholder={placeholder}
        disabled={disabled}
        className={cn(
          error && 'border-error focus:border-error focus:ring-error'
        )}
        {...register(name)}
      />
      {error && (
        <p className="text-sm text-error animate-shake">
          {error.message as string}
        </p>
      )}
    </div>
  );
}
