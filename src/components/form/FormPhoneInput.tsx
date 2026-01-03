import * as React from 'react';
import { useFormContext } from 'react-hook-form';
import ReactCountryFlag from 'react-country-flag';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { cn } from '@/utils/cn';
import { isValidPhoneNumber, AsYouType, getCountries, getCountryCallingCode, type CountryCode } from 'libphonenumber-js';
import { getName } from 'country-list';

/**
 * Country data interface
 */
export interface CountryData {
  code: CountryCode;
  dialCode: string;
  name: string;
}

/**
 * Get country name from country code using country-list library
 */
const getCountryName = (code: CountryCode): string => {
  const name = getName(code);
  return name || code;
};

/**
 * Get all countries with dial codes from libphonenumber-js
 */
export const getCountryCodes = (): CountryData[] => {
  const countries = getCountries();
  
  return countries
    .map((code): CountryData | null => {
      try {
        const dialCode = getCountryCallingCode(code);
        const name = getCountryName(code);
        
        return {
          code,
          dialCode: `+${dialCode}`,
          name,
        };
      } catch {
        // Skip countries that can't be processed
        return null;
      }
    })
    .filter((country): country is CountryData => country !== null)
    .sort((a, b) => a.name.localeCompare(b.name));
};

/**
 * Cached country codes list
 */
export const COUNTRY_CODES = getCountryCodes();

export interface FormPhoneInputProps {
  /** Field name for country code (e.g., 'countryCode') */
  readonly countryCodeName: string;
  /** Field name for phone number (e.g., 'phone') */
  readonly phoneNumberName: string;
  /** Label for the phone input */
  readonly label: string;
  /** Placeholder for phone number input */
  readonly placeholder?: string;
  /** Custom className */
  readonly className?: string;
  /** Whether the field is required */
  readonly required?: boolean;
  /** Whether the field is disabled */
  readonly disabled?: boolean;
  /** Default country code (ISO 2-letter code, e.g., 'VN') */
  readonly defaultCountryCode?: string;
}

export function FormPhoneInput({
  countryCodeName,
  phoneNumberName,
  label,
  placeholder = 'Enter phone number',
  defaultCountryCode = 'VN',
  className,
  required = false,
  disabled = false,
}: FormPhoneInputProps) {
  const {
    watch,
    setValue,
    formState: { errors },
  } = useFormContext();

  const countryCode = watch(countryCodeName) || defaultCountryCode;
  const phoneNumber = watch(phoneNumberName) || '';

  const countryCodeError = errors[countryCodeName];
  const phoneNumberError = errors[phoneNumberName];

  const selectedCountry = COUNTRY_CODES.find((c) => c.code === countryCode) || COUNTRY_CODES[0];

  // Handle country code change
  const handleCountryCodeChange = React.useCallback(
    (value: string) => {
      setValue(countryCodeName, value, { shouldValidate: true });
    },
    [countryCodeName, setValue]
  );

  // Handle phone number change with formatting
  const handlePhoneNumberChange = React.useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const value = e.target.value;
      
      // Use AsYouType formatter for real-time formatting
      try {
        const formatter = new AsYouType(countryCode);
        const formatted = formatter.input(value);
        setValue(phoneNumberName, formatted, { shouldValidate: true });
      } catch {
        // If formatting fails, just set the raw value
        setValue(phoneNumberName, value, { shouldValidate: true });
      }
    },
    [phoneNumberName, setValue, countryCode]
  );

  // Validate phone number
  React.useEffect(() => {
    if (phoneNumber && countryCode) {
      try {
        const fullNumber = `${selectedCountry.dialCode}${phoneNumber.replaceAll(/\D/g, '')}`;
        const isValid = isValidPhoneNumber(fullNumber);
        
        if (phoneNumber && !isValid) {
          // Set error if invalid (but don't show error if field is empty)
          // Validation will be handled by zod schema
        }
      } catch {
        // Ignore validation errors
      }
    }
  }, [phoneNumber, countryCode, selectedCountry.dialCode]);

  return (
    <div className={cn('space-y-2', className)}>
      <Label className="text-sm font-medium">
        {label}
        {required && <span className="text-error ml-1">*</span>}
      </Label>
      <div className="flex items-center gap-2">
        {/* Country Code Select */}
        <Select
          value={countryCode}
          onValueChange={handleCountryCodeChange}
          disabled={disabled}
        >
          <SelectTrigger
            className={cn(
              'w-[100px] h-10 shrink-0',
              countryCodeError && 'border-error focus:border-error focus:ring-error'
            )}
          >
            <SelectValue>
              <div className="flex items-center gap-2">
                <ReactCountryFlag
                  countryCode={selectedCountry.code}
                  svg
                  style={{
                    width: '20px',
                    height: '15px',
                  }}
                  title={selectedCountry.name}
                />
                <span className="text-sm font-medium">{selectedCountry.dialCode}</span>
              </div>
            </SelectValue>
          </SelectTrigger>
          <SelectContent className="max-h-[300px]">
            {COUNTRY_CODES.map((country) => (
              <SelectItem key={country.code} value={country.code}>
                <div className="flex items-center gap-2">
                  <ReactCountryFlag
                    countryCode={country.code}
                    svg
                    style={{
                      width: '20px',
                      height: '15px',
                      flexShrink: 0,
                    }}
                    title={country.name}
                  />
                  <span className="text-sm font-medium">{country.dialCode}</span>
                  <span className="text-xs text-muted-foreground ml-1">{country.name}</span>
                </div>
              </SelectItem>
            ))}
          </SelectContent>
        </Select>

        {/* Phone Number Input */}
        <div className="flex-1">
          <Input
            type="tel"
            placeholder={placeholder}
            disabled={disabled}
            value={phoneNumber}
            onChange={handlePhoneNumberChange}
            className={cn(
              'h-10',
              phoneNumberError && 'border-error focus:border-error focus:ring-error'
            )}
          />
        </div>
      </div>
      
      {/* Error Messages */}
      {countryCodeError && (
        <p className="text-sm text-error animate-shake">
          {countryCodeError.message as string}
        </p>
      )}
      {phoneNumberError && (
        <p className="text-sm text-error animate-shake">
          {phoneNumberError.message as string}
        </p>
      )}
    </div>
  );
}
