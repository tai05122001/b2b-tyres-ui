import { useFormContext } from 'react-hook-form';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { cn } from '@/utils/cn';

interface FormTextareaProps {
  name: string;
  label: string;
  placeholder?: string;
  className?: string;
  required?: boolean;
  disabled?: boolean;
  rows?: number;
}

export function FormTextarea({
  name,
  label,
  placeholder,
  className,
  required = false,
  disabled = false,
  rows = 4,
}: FormTextareaProps) {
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
      <Textarea
        id={name}
        placeholder={placeholder}
        disabled={disabled}
        rows={rows}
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
