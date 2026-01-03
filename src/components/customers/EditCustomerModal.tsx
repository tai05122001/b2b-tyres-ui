import * as React from 'react';
import { BaseModal } from '@/components/common/BaseModal';
import { Button } from '@/components/ui/button';
import { FormInput } from '@/components/form/FormInput';
import { FormTextarea } from '@/components/form/FormTextarea';
import { FormPhoneInput, COUNTRY_CODES } from '@/components/form/FormPhoneInput';
import { LoadingButton } from '@/components/common/LoadingButton';
import { useForm, FormProvider } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useUpdateCustomer } from '@/hooks/useCustomerService';
import type { UpdateCustomerRequest, CustomerResponse } from '@/services/customerService';
import { cn } from '@/utils/cn';
import { parsePhoneNumber } from 'libphonenumber-js';

const customerSchema = z.object({
  name: z.string().min(1, 'Please enter customer name'),
  email: z
    .string()
    .min(1, 'Please enter email address')
    .refine((val) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val), {
      message: 'Invalid email address',
    }),
  phoneCountryCode: z.string().min(1, 'Please select country code'),
  phone: z.string().min(1, 'Please enter phone number'),
  whatsappCountryCode: z.string().optional(),
  whatsappNumber: z.string().optional(),
  address: z.string().optional(),
  companyName: z.string().optional(),
  taxCode: z.string().optional(),
  contactPerson: z.string().optional(),
  notes: z.string().optional(),
  country: z.string().optional(),
});

type CustomerFormValues = z.infer<typeof customerSchema>;

export interface EditCustomerModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  customer: CustomerResponse | null;
  onSuccess?: () => void;
}

/**
 * Parse phone number to extract country code and phone number
 */
const parsePhone = (phone: string): { countryCode: string; phoneNumber: string } => {
  try {
    const parsed = parsePhoneNumber(phone);
    return {
      countryCode: parsed.country || 'VN',
      phoneNumber: parsed.nationalNumber || phone.replace(/^\+\d+/, ''),
    };
  } catch {
    // Fallback: try to find country code from COUNTRY_CODES
    for (const country of COUNTRY_CODES) {
      if (phone.startsWith(country.dialCode)) {
        return {
          countryCode: country.code,
          phoneNumber: phone.replace(country.dialCode, ''),
        };
      }
    }
    // Default to VN if can't parse
    return {
      countryCode: 'VN',
      phoneNumber: phone.replace(/^\+\d+/, ''),
    };
  }
};

export const EditCustomerModal: React.FC<EditCustomerModalProps> = ({
  open,
  onOpenChange,
  customer,
  onSuccess,
}) => {

  // Parse phone numbers when customer data is available
  const phoneData = React.useMemo(() => {
    if (!customer?.phone) {
      return { countryCode: 'VN', phoneNumber: '' };
    }
    return parsePhone(customer.phone);
  }, [customer?.phone]);

  const whatsappData = React.useMemo(() => {
    if (!customer?.whatsappNumber) {
      return { countryCode: 'VN', phoneNumber: '' };
    }
    return parsePhone(customer.whatsappNumber);
  }, [customer?.whatsappNumber]);

  const methods = useForm<CustomerFormValues>({
    resolver: zodResolver(customerSchema),
    defaultValues: {
      name: customer?.name || '',
      email: customer?.email || '',
      phoneCountryCode: phoneData.countryCode,
      phone: phoneData.phoneNumber,
      whatsappCountryCode: whatsappData.countryCode,
      whatsappNumber: whatsappData.phoneNumber,
      address: customer?.address || '',
      companyName: customer?.companyName || '',
      taxCode: customer?.taxCode || '',
      contactPerson: customer?.contactPerson || '',
      notes: customer?.notes || '',
      country: customer?.country || '',
    },
  });

  // Reset form when customer changes
  React.useEffect(() => {
    if (customer) {
      methods.reset({
        name: customer.name || '',
        email: customer.email || '',
        phoneCountryCode: phoneData.countryCode,
        phone: phoneData.phoneNumber,
        whatsappCountryCode: whatsappData.countryCode,
        whatsappNumber: whatsappData.phoneNumber,
        address: customer.address || '',
        companyName: customer.companyName || '',
        taxCode: customer.taxCode || '',
        contactPerson: customer.contactPerson || '',
        notes: customer.notes || '',
        country: customer.country || '',
      });
    }
  }, [customer, phoneData, whatsappData, methods]);

  // Mutation for updating customer using hook
  const updateCustomerMutation = useUpdateCustomer({
    onSuccess: () => {
      onSuccess?.();
      handleClose();
    },
  });

  const onSubmit = async (data: CustomerFormValues) => {
    if (!customer?.id) {
      return;
    }

    // Get country dial codes
    const phoneCountry = COUNTRY_CODES.find((c) => c.code === data.phoneCountryCode) || COUNTRY_CODES[0];
    const whatsappCountry = data.whatsappCountryCode
      ? COUNTRY_CODES.find((c) => c.code === data.whatsappCountryCode) || COUNTRY_CODES[0]
      : null;

    // Combine country code + phone number (remove all non-digits from phone number)
    const phoneNumber = data.phone.replaceAll(/\D/g, '');
    const fullPhone = phoneNumber ? `${phoneCountry.dialCode}${phoneNumber}` : '';

    // Ensure WhatsApp number always starts with +
    const whatsappNumber = data.whatsappNumber
      ? (() => {
          const dialCode = whatsappCountry?.dialCode || phoneCountry.dialCode;
          const cleanNumber = data.whatsappNumber.replaceAll(/\D/g, '');
          const fullNumber = `${dialCode}${cleanNumber}`;
          // Ensure it starts with +
          return fullNumber.startsWith('+') ? fullNumber : `+${fullNumber}`;
        })()
      : undefined;

    // Map form data to API request format
    const requestData: UpdateCustomerRequest = {
      name: data.name.trim(),
      email: data.email.trim(),
      phone: fullPhone,
      whatsappNumber: whatsappNumber,
      address: data.address?.trim() || undefined,
      companyName: data.companyName?.trim() || undefined,
      taxCode: data.taxCode?.trim() || undefined,
      contactPerson: data.contactPerson?.trim() || undefined,
      notes: data.notes?.trim() || undefined,
      country: data.country?.trim() || undefined,
    };

    updateCustomerMutation.mutate({ id: customer.id, customer: requestData });
  };

  const handleClose = () => {
    methods.reset();
    onOpenChange(false);
  };

  const footer = (
    <div className="flex items-center justify-end gap-2">
      <Button
        type="button"
        variant="outline"
        size="sm"
        onClick={handleClose}
        disabled={updateCustomerMutation.isPending}
        className={cn(
          'gap-2 border-0',
          'rounded-[3.2px]',
          'bg-filter-button-bg text-filter-button-text',
          'h-10 px-4',
          'hover:opacity-90'
        )}
      >
        Cancel
      </Button>
      <LoadingButton
        type="button"
        onClick={methods.handleSubmit(onSubmit)}
        isLoading={updateCustomerMutation.isPending}
        loadingText="Updating..."
        className="rounded-[4px] min-w-[120px]"
      >
        Update Customer
      </LoadingButton>
    </div>
  );

  if (!customer) {
    return null;
  }

  return (
    <BaseModal
      open={open}
      onOpenChange={handleClose}
      title="Edit Customer"
      footer={footer}
      size="3xl"
    >
      <FormProvider {...methods}>
        <form onSubmit={methods.handleSubmit(onSubmit)} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <FormInput
              name="name"
              label="Customer Name"
              placeholder="Enter customer name..."
              required
            />
            <FormInput
              name="email"
              label="Email"
              placeholder="enter@email.com"
              type="email"
              required
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <FormPhoneInput
              countryCodeName="phoneCountryCode"
              phoneNumberName="phone"
              label="Phone"
              placeholder="Enter phone number"
              required
              defaultCountryCode={phoneData.countryCode}
            />
            <FormPhoneInput
              countryCodeName="whatsappCountryCode"
              phoneNumberName="whatsappNumber"
              label="WhatsApp Number"
              placeholder="Enter WhatsApp number (optional)"
              defaultCountryCode={whatsappData.countryCode}
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <FormInput
              name="companyName"
              label="Company Name"
              placeholder="Company name (optional)"
            />
            <FormInput
              name="taxCode"
              label="Tax Code"
              placeholder="Tax code (optional)"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <FormInput
              name="contactPerson"
              label="Contact Person"
              placeholder="Contact person name (optional)"
            />
          </div>

          <div>
            <FormTextarea
              name="address"
              label="Address"
              placeholder="Enter customer address (optional)"
              rows={3}
            />
          </div>

          <div>
            <FormTextarea
              name="notes"
              label="Notes"
              placeholder="Additional notes (optional)"
              rows={3}
            />
          </div>

          <div>
            <FormInput
              name="country"
              label="Country"
              placeholder="Enter country (optional)"
            />
          </div>
        </form>
      </FormProvider>
    </BaseModal>
  );
};

EditCustomerModal.displayName = 'EditCustomerModal';

