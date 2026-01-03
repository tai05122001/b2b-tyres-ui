import * as React from 'react';
import { X, Upload, Send } from 'lucide-react';
import { BaseModal } from '@/components/common/BaseModal';
import { DataTable, type ColumnDef, getSelectionColumn } from '@/components/common/DataTable';
import { StatusIndicator } from '@/components/common/StatusIndicator';
import { Button } from '@/components/ui/button';
import { LoadingButton } from '@/components/common/LoadingButton';
import { FilterInput } from '@/components/form/FilterInput';
import { toastSuccess } from '@/utils/toast';
import type { RealEstateCustomer } from '@/types';

export interface SendInfoModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  customers: RealEstateCustomer[];
  selectedCustomerIds: Set<string | number>;
  onSend: (file: File | null, selectedIds: Set<string | number>) => void;
  isLoading?: boolean;
  onSuccess?: () => void;
}

/**
 * Get status indicator variant
 */
const getStatusIndicatorVariant = (status: string): 'blue' | 'green' | 'red' => {
  switch (status) {
    case 'active':
      return 'green';
    case 'inactive':
      return 'red';
    case 'pending':
      return 'blue';
    default:
      return 'blue';
  }
};

/**
 * Get status label
 */
const getStatusLabel = (status: string): string => {
  switch (status) {
    case 'active':
      return 'Active';
    case 'inactive':
      return 'Inactive';
    case 'pending':
      return 'Pending';
    default:
      return status;
  }
};

export const SendInfoModal: React.FC<SendInfoModalProps> = ({
  open,
  onOpenChange,
  customers,
  selectedCustomerIds,
  onSend,
  isLoading = false,
  onSuccess,
}) => {
  const [file, setFile] = React.useState<File | null>(null);
  const [localSelectedIds, setLocalSelectedIds] = React.useState<Set<string | number>>(selectedCustomerIds);
  const [searchValue, setSearchValue] = React.useState('');
  const [emailFilter, setEmailFilter] = React.useState('');
  const [whatsappFilter, setWhatsappFilter] = React.useState('');
  const [page, setPage] = React.useState(1);
  const [pageSize, setPageSize] = React.useState(10);
  const prevLoadingRef = React.useRef<boolean>(false);
  const hasShownToastRef = React.useRef<boolean>(false);

  React.useEffect(() => {
    setLocalSelectedIds(selectedCustomerIds);
  }, [selectedCustomerIds]);

  // Reset refs when modal opens
  React.useEffect(() => {
    if (open) {
      prevLoadingRef.current = false;
      hasShownToastRef.current = false;
    }
  }, [open]);

  // Show success toast when sending completes successfully
  React.useEffect(() => {
    // Check if loading just finished (was true, now false) and haven't shown toast yet
    if (prevLoadingRef.current && !isLoading && !hasShownToastRef.current) {
      // Loading just finished, show success toast
      const selectedCount = localSelectedIds.size;
      let message = 'Information sent successfully';
      if (selectedCount > 0) {
        const customerText = selectedCount > 1 ? 'customers' : 'customer';
        message = `Information sent successfully to ${selectedCount} ${customerText}`;
      }
      toastSuccess(message);
      hasShownToastRef.current = true;
      // Call onSuccess callback if provided
      onSuccess?.();
    }
    // Update ref for next render
    prevLoadingRef.current = isLoading;
  }, [isLoading, localSelectedIds.size, onSuccess]);

  // Filter customers based on search and filters
  const filteredCustomers = React.useMemo(() => {
    return customers.filter((c) => {
      const lowerSearch = searchValue.toLowerCase();
      const matchesSearch = !searchValue || 
        c.name.toLowerCase().includes(lowerSearch) ||
        c.email.toLowerCase().includes(lowerSearch) ||
        c.whatsapp.toLowerCase().includes(lowerSearch) ||
        c.phone?.toLowerCase().includes(lowerSearch);
      
      const matchesEmail = !emailFilter || 
        c.email.toLowerCase().includes(emailFilter.toLowerCase());
      
      const matchesWhatsapp = !whatsappFilter || 
        c.whatsapp.toLowerCase().includes(whatsappFilter.toLowerCase());

      return matchesSearch && matchesEmail && matchesWhatsapp;
    });
  }, [customers, searchValue, emailFilter, whatsappFilter]);

  const totalRecords = filteredCustomers.length;
  const totalPages = Math.ceil(totalRecords / pageSize);

  // Paginate filtered customers
  const start = (page - 1) * pageSize;
  const end = start + pageSize;
  const paginatedData = filteredCustomers.slice(start, end);

  // Reset page when search or filter changes
  React.useEffect(() => {
    setPage(1);
  }, [searchValue, emailFilter, whatsappFilter]);

  const handlePageSizeChange = React.useCallback((newPageSize: number) => {
    setPageSize(newPageSize);
    setPage(1);
  }, []);

  const handleFileChange = React.useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      setFile(selectedFile);
    }
  }, []);

  const handleSend = React.useCallback(() => {
    onSend(file, localSelectedIds);
  }, [file, localSelectedIds, onSend]);

  const handleClose = React.useCallback(() => {
    setFile(null);
    setLocalSelectedIds(selectedCustomerIds);
    setSearchValue('');
    setEmailFilter('');
    setWhatsappFilter('');
    setPage(1);
    prevLoadingRef.current = false;
    hasShownToastRef.current = false;
    onOpenChange(false);
  }, [onOpenChange, selectedCustomerIds]);

  const filterOptions = React.useMemo(
    () => [
      {
        key: 'email',
        label: 'By Email',
        render: (_isActive: boolean, _onToggle: () => void) => (
          <FilterInput
            label="Email"
            placeholder="Enter email..."
            value={emailFilter}
            onChange={(value) => setEmailFilter(value)}
            onClear={() => setEmailFilter('')}
          />
        ),
        onToggle: () => {
          if (emailFilter) {
            setEmailFilter('');
          }
        },
      },
      {
        key: 'whatsapp',
        label: 'By WhatsApp',
        render: (_isActive: boolean, _onToggle: () => void) => (
          <FilterInput
            label="WhatsApp"
            placeholder="Enter WhatsApp..."
            value={whatsappFilter}
            onChange={(value) => setWhatsappFilter(value)}
            onClear={() => setWhatsappFilter('')}
          />
        ),
        onToggle: () => {
          if (whatsappFilter) {
            setWhatsappFilter('');
          }
        },
      },
    ],
    [emailFilter, whatsappFilter]
  );

  const columns: ColumnDef<RealEstateCustomer>[] = React.useMemo(
    () => [
      getSelectionColumn<RealEstateCustomer>(),
      {
        key: 'name',
        header: 'Customer Name',
        type: 'text',
        accessor: (item) => item.name,
        sortable: true,
      },
      {
        key: 'email',
        header: 'Email',
        type: 'text',
        accessor: (item) => item.email,
        sortable: true,
      },
      {
        key: 'whatsapp',
        header: 'WhatsApp',
        type: 'text',
        accessor: (item) => item.whatsapp,
        sortable: true,
      },
      {
        key: 'phone',
        header: 'Phone',
        type: 'text',
        accessor: (item) => item.phone || '-',
        sortable: true,
      },
      {
        key: 'status',
        header: 'Status',
        type: 'custom',
        accessor: (item) => (item as any).status || 'pending',
        sortable: true,
        render: (status) => (
          <StatusIndicator
            variant={getStatusIndicatorVariant(status as string)}
            label={getStatusLabel(status as string)}
          />
        ),
      },
    ],
    []
  );

  const footer = (
    <div className="flex items-center justify-between w-full">
      <div className="text-xs text-muted-foreground">
        {localSelectedIds.size} customers selected
      </div>
      <div className="flex gap-2">
      <Button
        type="button"
        variant="secondary"
        onClick={handleClose}
        disabled={isLoading}
        className="rounded-[4px] min-w-[80px]"
      >
        Close
      </Button>
      <LoadingButton
        onClick={handleSend}
        isLoading={isLoading}
        loadingText="Sending..."
        disabled={localSelectedIds.size === 0}
        className="rounded-[4px] min-w-[120px]"
      >
        <Send className="h-4 w-4 mr-2" />
        Send Information
      </LoadingButton>
      </div>
    </div>
  );

  return (
    <BaseModal
      open={open}
      onOpenChange={handleClose}
      title="Send Information to Customers"
      footer={footer}
      size="5xl"
      contentClassName="max-h-[80vh]"
    >
        <div className="space-y-6">
          {/* File Upload Section */}
          <div className="space-y-2">
          <div className="text-sm font-medium text-foreground table-dark-text">Upload File</div>
            <div className="flex items-center gap-2">
              <input
                type="file"
                accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"
                onChange={handleFileChange}
                className="hidden"
                id="file-upload"
              />
              <label
                htmlFor="file-upload"
              className="flex items-center gap-2 px-4 py-2 border border-input rounded-[4px] cursor-pointer hover:bg-accent table-dark-border"
              >
              <Upload className="h-4 w-4 text-muted-foreground" />
              <span className="text-sm table-dark-text">
                  {file ? file.name : 'Choose file to upload'}
                </span>
              </label>
              {file && (
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => setFile(null)}
                  className="h-8"
                >
                  <X className="h-4 w-4" />
                </Button>
              )}
            </div>
            <p className="text-xs text-muted-foreground">
              Supported formats: PDF, DOC, DOCX, JPG, JPEG, PNG
            </p>
          </div>

          {/* Customer Selection Section */}
          <div className="space-y-2">
            <div className="text-sm font-medium text-foreground table-dark-text">Select Customers</div>
          <div className="border rounded-md" data-ignore-outside-click="true">
            <DataTable<RealEstateCustomer>
              data={paginatedData}
              columns={columns}
              searchValue={searchValue}
              onSearchChange={setSearchValue}
              searchPlaceholder="Search customers..."
              filterOptions={filterOptions}
              selectedRows={localSelectedIds}
              onSelectionChange={setLocalSelectedIds}
              getRowKey={(item) => item.id}
              currentPage={page}
              totalPages={totalPages}
              totalRecords={totalRecords}
              pageSize={pageSize}
              onPageChange={setPage}
              onPageSizeChange={handlePageSizeChange}
              className="border-0 shadow-none table-modal-bg"
            />
            </div>
          </div>
          </div>
    </BaseModal>
  );
};

SendInfoModal.displayName = 'SendInfoModal';
