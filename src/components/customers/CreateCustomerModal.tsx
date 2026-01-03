import * as React from 'react';
import { BaseModal } from '@/components/common/BaseModal';
import { Button } from '@/components/ui/button';
import { FormInput } from '@/components/form/FormInput';
import { FormTextarea } from '@/components/form/FormTextarea';
import { FormPhoneInput, COUNTRY_CODES } from '@/components/form/FormPhoneInput';
import { LoadingButton } from '@/components/common/LoadingButton';
import { ModalCancelButton } from '@/components/common/ModalCancelButton';
import { useForm, FormProvider } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import {
  useCreateCustomer,
  useGenerateCustomerCode,
} from '@/hooks/useCustomerService';
import type { CreateCustomerRequest } from '@/services/customerService';
import { toastError } from '@/utils/toast';
import { RefreshCw } from 'lucide-react';

const customerSchema = z.object({
  customerCode: z.string().min(1, 'Please enter customer code'),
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

export interface CreateCustomerModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess?: () => void;
}

export const CreateCustomerModal: React.FC<CreateCustomerModalProps> = ({
  open,
  onOpenChange,
  onSuccess,
}) => {
  const methods = useForm<CustomerFormValues>({
    resolver: zodResolver(customerSchema),
    defaultValues: {
      customerCode: '',
      name: '',
      email: '',
      phoneCountryCode: 'VN',
      phone: '',
      whatsappCountryCode: 'VN',
      whatsappNumber: '',
      address: '',
      companyName: '',
      taxCode: '',
      contactPerson: '',
      notes: '',
      country: '',
    },
  });

  // Query for generating customer code
  const { refetch: refetchCode, isFetching: isGeneratingCode } = useGenerateCustomerCode({
    enabled: false, // Only fetch when button is clicked
  });

  // Handle generate customer code
  const handleGenerateCode = React.useCallback(async () => {
    try {
      const result = await refetchCode();
      if (result.data?.customerCode) {
        methods.setValue('customerCode', result.data.customerCode);
      }
    } catch (error: any) {
      toastError(
        `Failed to generate customer code: ${error?.response?.data?.message || error?.message || 'Unknown error'}`
      );
    }
  }, [methods, refetchCode]);

  // Mutation for creating customer using hook
  const createCustomerMutation = useCreateCustomer({
    onSuccess: () => {
      onSuccess?.();
      handleClose();
    },
  });

  const onSubmit = async (data: CustomerFormValues) => {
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
    const requestData: CreateCustomerRequest = {
      customerCode: data.customerCode.trim(),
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

    createCustomerMutation.mutate(requestData);
  };

  const handleClose = () => {
    methods.reset();
    onOpenChange(false);
  };

  const footer = (
    <div className="flex items-center justify-end gap-2">
      <ModalCancelButton 
        onClick={handleClose} 
        isLoading={createCustomerMutation.isPending}
      >
        Cancel
      </ModalCancelButton>
      <LoadingButton
        type="button"
        onClick={methods.handleSubmit(onSubmit)}
        isLoading={createCustomerMutation.isPending}
        loadingText="Creating..."
        className="rounded-[4px] min-w-[120px]"
      >
        Create Customer
      </LoadingButton>
    </div>
  );

  return (
    <BaseModal
      open={open}
      onOpenChange={handleClose}
      title="Create New Customer"
      footer={footer}
      size="3xl"
    >
      <FormProvider {...methods}>
        <form onSubmit={methods.handleSubmit(onSubmit)} className="space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="space-y-2">
              <div className="flex items-center gap-2">
                <FormInput
                  name="customerCode"
                  label="Customer Code"
                  placeholder="Enter customer code..."
                  required
                  className="flex-1"
                />
                <Button
                  type="button"
                  variant="outline"
                  size="icon"
                  onClick={handleGenerateCode}
                  disabled={isGeneratingCode || createCustomerMutation.isPending}
                  className="mt-6 h-10 w-10 shrink-0 rounded-[3.2px]"
                  title="Generate customer code automatically"
                >
                  <RefreshCw className={`h-4 w-4 ${isGeneratingCode ? 'animate-spin' : ''}`} />
                </Button>
              </div>
            </div>
            <FormInput
              name="name"
              label="Customer Name"
              placeholder="Enter customer name..."
              required
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <FormInput
              name="email"
              label="Email"
              placeholder="enter@email.com"
              type="email"
              required
            />
            <FormPhoneInput
              countryCodeName="phoneCountryCode"
              phoneNumberName="phone"
              label="Phone"
              placeholder="Enter phone number"
              required
              defaultCountryCode="VN"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <FormPhoneInput
              countryCodeName="whatsappCountryCode"
              phoneNumberName="whatsappNumber"
              label="WhatsApp Number"
              placeholder="Enter WhatsApp number (optional)"
              defaultCountryCode="VN"
            />
            <FormInput
              name="companyName"
              label="Company Name"
              placeholder="Company name "
              required
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <FormInput
              name="taxCode"
              label="Tax Code"
              placeholder="Tax code (optional)"
            />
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
