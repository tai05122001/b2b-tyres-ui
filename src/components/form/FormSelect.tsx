import { useFormContext } from 'react-hook-form';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { cn } from '@/utils/cn';

interface FormSelectProps {
  name: string;
  label: string;
  placeholder?: string;
  className?: string;
  required?: boolean;
  disabled?: boolean;
  options: Array<{ value: string; label: string }>;
}

export function FormSelect({
  name,
  label,
  placeholder = 'Chọn một tùy chọn',
  className,
  required = false,
  disabled = false,
  options,
}: FormSelectProps) {
  const {
    formState: { errors },
    setValue,
    watch,
  } = useFormContext();

  const error = errors[name];
  const value = watch(name);

  return (
    <div className={cn('space-y-2', className)}>
      <Label htmlFor={name} className="text-sm font-medium">
        {label}
        {required && <span className="text-error ml-1">*</span>}
      </Label>
      <Select
        value={value}
        onValueChange={newValue => setValue(name, newValue)}
        disabled={disabled}
      >
        <SelectTrigger
          className={cn(
            error && 'border-error focus:border-error focus:ring-error'
          )}
        >
          <SelectValue placeholder={placeholder} />
        </SelectTrigger>
        <SelectContent>
          {options.map(option => (
            <SelectItem key={option.value} value={option.value}>
              {option.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      {error && (
        <p className="text-sm text-error animate-shake">
          {error.message as string}
        </p>
      )}
    </div>
  );
}
