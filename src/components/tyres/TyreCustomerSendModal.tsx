import * as React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Send, ChevronRight, ChevronLeft } from 'lucide-react';
import { BaseModal } from '@/components/common/BaseModal';
import { DataTable, type ColumnDef, getSelectionColumn } from '@/components/common/DataTable';
import type { SupplierFileResponse } from '@/services/supplierService';
import { StatusIndicator } from '@/components/common/StatusIndicator';
import { ProgressIndicator } from '@/components/common/ProgressIndicator';
import { Button } from '@/components/ui/button';
import { FilterInput } from '@/components/form/FilterInput';
import {
  useActiveCustomers,
} from '@/hooks/useCustomerService';
import { useBulkSendTyres } from '@/hooks/useTyreService';
import { useSearchSuppliersWithFiles } from '@/hooks/useSupplierService';
import { mapCustomerResponseToCustomer } from '@/utils/customerMapper';
import type { Customer, TyreQuotation } from '@/types';
import { toastError } from '@/utils/toast';
import { LoadingButton } from '../common/LoadingButton';
export interface TyreCustomerSendModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  selectedTyres: TyreQuotation[];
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

export const TyreCustomerSendModal: React.FC<TyreCustomerSendModalProps> = ({
  open,
  onOpenChange,
  selectedTyres,
  onSuccess,
}) => {
  const [selectedCustomerRows, setSelectedCustomerRows] = React.useState<Set<string | number>>(new Set());
  const [selectedSupplierFiles, setSelectedSupplierFiles] = React.useState<Set<string>>(new Set()); // Store supplier-file keys (format: "supplierId-filename")
  const [searchValue, setSearchValue] = React.useState('');
  const [countryFilter, setCountryFilter] = React.useState('');
  const [page, setPage] = React.useState(1);
  const [pageSize, setPageSize] = React.useState(10);
  const [currentStep, setCurrentStep] = React.useState<1 | 2>(1); // Step 1: Select suppliers, Step 2: Select customers
  
  // Supplier search and filter states
  const [supplierSearchValue, setSupplierSearchValue] = React.useState('');
  const [supplierAddressFilter, setSupplierAddressFilter] = React.useState('');
  const [supplierPage, setSupplierPage] = React.useState(1);
  const [supplierPageSize, setSupplierPageSize] = React.useState(10);

  // Load suppliers with files from API using search-with-files endpoint
  // Use useMemo to ensure params object reference is stable
  const suppliersWithFilesParams = React.useMemo(
    () => ({
      page: 0,
      size: 1000, // Get large number to get all suppliers with files
      sortBy: 'id' as const,
      sortDir: 'ASC' as const,
      // Only add name if search value exists
      ...(supplierSearchValue.trim() && { name: supplierSearchValue.trim() }),
    }),
    [supplierSearchValue]
  );

  const {
    data: suppliersWithFilesResponse,
    isLoading: isLoadingSuppliers,
  } = useSearchSuppliersWithFiles(
    suppliersWithFilesParams,
    {
      enabled: open && currentStep === 1, // Only fetch when modal is open and step 1 (select suppliers)
    }
  );

  // Use suppliers with files directly (each item is supplier + filename combination)
  const availableSuppliersWithFiles: SupplierFileResponse[] = React.useMemo(() => {
    // If API data not available, return empty array (will show loading or empty message)
    if (!suppliersWithFilesResponse?.data || !Array.isArray(suppliersWithFilesResponse.data)) {
      return [];
    }

    let filtered = suppliersWithFilesResponse.data;

    // Client-side search filtering
    if (supplierSearchValue.trim()) {
      const lowerSearch = supplierSearchValue.toLowerCase();
      filtered = filtered.filter((item) => {
        const supplier = item.supplier;
        return (
          supplier.name.toLowerCase().includes(lowerSearch) ||
          supplier.supplierCode.toLowerCase().includes(lowerSearch) ||
          supplier.email?.toLowerCase().includes(lowerSearch) ||
          supplier.phone?.toLowerCase().includes(lowerSearch)
        );
      });
    }

    // Filter by address
    if (supplierAddressFilter.trim()) {
      const lowerAddressFilter = supplierAddressFilter.toLowerCase();
      filtered = filtered.filter((item) => 
        item.supplier.address?.toLowerCase().includes(lowerAddressFilter)
      );
    }

    // Return sorted by supplier name, then by filename
    return filtered.sort((a, b) => {
      const nameCompare = a.supplier.name.localeCompare(b.supplier.name);
      if (nameCompare !== 0) return nameCompare;
      const filenameA = (a.filename || '').trim();
      const filenameB = (b.filename || '').trim();
      return filenameA.localeCompare(filenameB);
    });
  }, [suppliersWithFilesResponse, supplierSearchValue, supplierAddressFilter]);

  // Get paginated supplier with files data
  const paginatedSuppliers = React.useMemo(() => {
    const start = (supplierPage - 1) * supplierPageSize;
    const end = start + supplierPageSize;
    return availableSuppliersWithFiles.slice(start, end);
  }, [availableSuppliersWithFiles, supplierPage, supplierPageSize]);

  // Supplier pagination data
  const supplierPaginationData = React.useMemo(() => {
    const totalRecords = availableSuppliersWithFiles.length;
    const totalPages = Math.ceil(totalRecords / supplierPageSize);

    return {
      currentPage: supplierPage,
      totalPages,
      totalRecords,
    };
  }, [availableSuppliersWithFiles.length, supplierPage, supplierPageSize]);

  // Reset supplier page when search or filter changes
  React.useEffect(() => {
    setSupplierPage(1);
  }, [supplierSearchValue, supplierAddressFilter]);

  const handleSupplierPageSizeChange = React.useCallback((newPageSize: number) => {
    setSupplierPageSize(newPageSize);
    setSupplierPage(1);
  }, []);

  // Filter options for supplier address
  const supplierFilterOptions = React.useMemo(
    () => [
      {
        key: 'address',
        label: 'By Address',
        render: (_isActive: boolean, _onToggle: () => void) => (
          <FilterInput
            label="Address"
            placeholder="Enter address..."
            value={supplierAddressFilter}
            onChange={(value) => setSupplierAddressFilter(value)}
            onClear={() => setSupplierAddressFilter('')}
          />
        ),
        onToggle: () => {
          if (supplierAddressFilter) {
            setSupplierAddressFilter('');
          }
        },
      },
    ],
    [supplierAddressFilter]
  );

  // Supplier with files table columns definition
  const supplierColumns: ColumnDef<SupplierFileResponse>[] = React.useMemo(
    () => [
      getSelectionColumn<SupplierFileResponse>(),
      {
        key: 'filename',
        header: 'File Name',
        type: 'text',
        accessor: (item) => (item.filename || '').trim() || '-',
        cellClassName: 'text-sm font-mono',
      },
      {
        key: 'supplierName',
        header: 'Supplier Name',
        type: 'text',
        accessor: (item) => item.supplier.name,
      },
      {
        key: 'address',
        header: 'Address',
        type: 'text',
        accessor: (item) => item.supplier.address || '-',
        cellClassName: 'text-xs',
      },
      {
        key: 'phone',
        header: 'Phone',
        type: 'text',
        accessor: (item) => item.supplier.phone || '-',
        cellClassName: 'text-sm',
      },
      {
        key: 'email',
        header: 'Email',
        type: 'text',
        accessor: (item) => item.supplier.email || '-',
        cellClassName: 'text-sm',
      },
    ],
    []
  );

  // Handle supplier with files selection change
  // Store supplier-file keys (format: "supplierId-filename")
  const handleSupplierSelectionChange = React.useCallback(
    (selected: Set<string | number>) => {
      // Store selected supplier-file keys directly
      const keys = new Set<string>();
      selected.forEach((id) => {
        keys.add(String(id));
      });
      setSelectedSupplierFiles(keys);
    },
    []
  );

  // Convert selected supplier-file keys to Set<string | number> for DataTable
  const selectedSupplierIds = React.useMemo(() => {
    return new Set<string | number>(Array.from(selectedSupplierFiles));
  }, [selectedSupplierFiles]);

  // Reset customer selection when supplier files are deselected
  React.useEffect(() => {
    if (selectedSupplierFiles.size === 0) {
      setSelectedCustomerRows(new Set());
    }
  }, [selectedSupplierFiles.size]);

  // Reset step to 1 when modal closes
  React.useEffect(() => {
    if (!open) {
      setCurrentStep(1);
      setSelectedCustomerRows(new Set());
      setSelectedSupplierFiles(new Set());
      setSupplierSearchValue('');
      setSupplierAddressFilter('');
      setSupplierPage(1);
    }
  }, [open]);

  // Fetch active customers using hook (only fetch when modal is open, step 2, and suppliers are selected)
  const {
    data: customersResponse,
    isLoading,
    error,
  } = useActiveCustomers(
    {
      page: page - 1, // Convert from 1-based to 0-based
      size: pageSize,
      sortBy: 'name',
      sortDir: 'ASC',
    },
    {
      enabled: open && currentStep === 2 && selectedSupplierFiles.size > 0, // Only fetch when modal is open, step 2, and supplier files are selected
    }
  );

  // Map API response to Customer format and filter by search and country
  const customersData = React.useMemo(() => {
    if (!customersResponse?.data) {
      return [];
    }
    if (!Array.isArray(customersResponse.data)) {
      return [];
    }
    
    let mapped = customersResponse.data.map((customer) =>
      mapCustomerResponseToCustomer(customer)
    );

    // Client-side search filtering (API doesn't support keyword search for active customers endpoint)
    if (searchValue.trim()) {
      const lowerSearch = searchValue.toLowerCase();
      mapped = mapped.filter((c) => 
        c.name.toLowerCase().includes(lowerSearch) ||
        c.email.toLowerCase().includes(lowerSearch) ||
        c.phone.toLowerCase().includes(lowerSearch) ||
        c.company?.toLowerCase().includes(lowerSearch)
      );
    }

    // Filter by country
    if (countryFilter.trim()) {
      const lowerCountryFilter = countryFilter.toLowerCase();
      mapped = mapped.filter((c) => 
        c.country?.toLowerCase().includes(lowerCountryFilter)
      );
    }

    return mapped;
  }, [customersResponse, searchValue, countryFilter]);

  // Handle API errors
  React.useEffect(() => {
    if (error) {
      toastError('Failed to load customers. Please try again.');
    }
  }, [error]);

  // Get pagination data from API response
  const paginationData = React.useMemo(() => {
    if (!customersResponse?.pagination) {
      return {
        currentPage: page,
        totalPages: 1,
        totalRecords: 0,
      };
    }

    // If search or country filter is applied, use filtered data length for totalRecords
    const totalRecords = (searchValue.trim() || countryFilter.trim())
      ? customersData.length 
      : customersResponse.pagination.totalRecords;

    const totalPages = Math.ceil(totalRecords / pageSize);

    return {
      currentPage: page,
      totalPages,
      totalRecords,
    };
  }, [customersResponse, customersData.length, page, pageSize, searchValue, countryFilter]);

  // Get paginated data
  const paginatedData = React.useMemo(() => {
    const start = (page - 1) * pageSize;
    const end = start + pageSize;
    return customersData.slice(start, end);
  }, [customersData, page, pageSize]);

  // Reset page when search or country filter changes
  React.useEffect(() => {
    setPage(1);
  }, [searchValue, countryFilter]);

  const handlePageSizeChange = React.useCallback((newPageSize: number) => {
    setPageSize(newPageSize);
    setPage(1);
  }, []);

  // Memoize clear selection callbacks to prevent infinite loops
  const handleClearCustomerSelection = React.useCallback(() => {
    setSelectedCustomerRows(new Set());
  }, []);

  const handleClearSupplierSelection = React.useCallback(() => {
    setSelectedSupplierFiles(new Set());
  }, []);

  // Memoize search change handlers to prevent infinite loops
  const handleCustomerSearchChange = React.useCallback((value: string) => {
    setSearchValue(value);
  }, []);

  const handleSupplierSearchChange = React.useCallback((value: string) => {
    setSupplierSearchValue(value);
  }, []);

  // Memoize selection change handlers to prevent infinite loops
  const handleCustomerSelectionChange = React.useCallback((selected: Set<string | number>) => {
    setSelectedCustomerRows(selected);
  }, []);

  // Memoize getRowKey functions to prevent infinite loops
  const getCustomerRowKey = React.useCallback((item: Customer) => item.id, []);
  const getSupplierRowKey = React.useCallback((item: SupplierFileResponse) => {
    const filename = (item.filename || '').trim();
    return `${item.supplier.id}-${filename}`;
  }, []);

  // Filter options for country
  const filterOptions = React.useMemo(
    () => [
      {
        key: 'country',
        label: 'By Country',
        render: (_isActive: boolean, _onToggle: () => void) => (
          <FilterInput
            label="Country"
            placeholder="Enter country..."
            value={countryFilter}
            onChange={(value) => setCountryFilter(value)}
            onClear={() => setCountryFilter('')}
          />
        ),
        onToggle: () => {
          if (countryFilter) {
            setCountryFilter('');
          }
        },
      },
    ],
    [countryFilter]
  );

  const columns: ColumnDef<Customer>[] = React.useMemo(
    () => [
      getSelectionColumn<Customer>(),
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
        key: 'phone',
        header: 'WhatsApp',
        type: 'text',
        accessor: (item) => item.phone,
        sortable: true,
      },
      {
        key: 'country',
        header: 'Country',
        type: 'text',
        accessor: (item) => item.country || '-',
        sortable: true,
      },
      {
        key: 'status',
        header: 'Status',
        type: 'custom',
        accessor: (item) => item.status,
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

  // Mutation for bulk send tyres to customers using hook
  const bulkSendMutation = useBulkSendTyres({
    onSuccess: () => {
      // Close modal and reset selection
      onOpenChange(false);
      setSelectedCustomerRows(new Set());
      setSelectedSupplierFiles(new Set());

      // Call onSuccess callback to reset tyre selection in parent
      onSuccess?.();
    },
  });

  const handleSend = React.useCallback(async () => {
    if (selectedCustomerRows.size === 0) {
      toastError('Please select at least one customer');
      return;
    }

    if (selectedSupplierFiles.size === 0) {
      toastError('Please select at least one supplier with file');
      return;
    }

    // Convert customer IDs from string/number to number
    const customerIds = Array.from(selectedCustomerRows).map((id) => {
      const customerId = typeof id === 'string' ? Number.parseInt(id, 10) : id;
      if (Number.isNaN(customerId)) {
        throw new TypeError(`Invalid customer ID: ${id}`);
      }
      return customerId;
    });

    // Extract file names from selected supplier-file combinations
    const fileNames = Array.from(selectedSupplierFiles)
      .map((key) => {
        // Key format: "supplierId-filename"
        const parts = key.split('-');
        if (parts.length < 2) return null;
        // Get filename (everything after first "-")
        const filename = parts.slice(1).join('-');
        return filename.trim();
      })
      .filter((filename): filename is string => filename !== null && filename !== '');

    if (fileNames.length === 0) {
      toastError('No valid file names found in selection');
      return;
    }

    // Call API with customerIds and fileNames
    bulkSendMutation.mutate({
      customerIds,
      fileNames,
    });
  }, [selectedCustomerRows, selectedSupplierFiles, bulkSendMutation]);

  // Handle Next button (Step 1 -> Step 2)
  const handleNext = React.useCallback(() => {
    if (selectedSupplierFiles.size > 0) {
      setCurrentStep(2);
    }
  }, [selectedSupplierFiles.size]);

  // Handle Previous button (Step 2 -> Step 1)
  const handlePrevious = React.useCallback(() => {
    setCurrentStep(1);
  }, []);

  const footer = (
    <div className="flex items-center justify-between w-full">
      <div className="text-xs text-muted-foreground">
        {currentStep === 1 && (
          <>
            {selectedSupplierFiles.size} file{selectedSupplierFiles.size === 1 ? '' : 's'} selected
          </>
        )}
        {currentStep === 2 && (
          <>
            {selectedSupplierFiles.size} file{selectedSupplierFiles.size === 1 ? '' : 's'} • {selectedCustomerRows.size} customer{selectedCustomerRows.size === 1 ? '' : 's'} selected
          </>
        )}
      </div>
      <div className="flex gap-2">
        {currentStep === 1 && (
          <>
            <Button 
              variant="outline" 
              onClick={() => onOpenChange(false)} 
              disabled={bulkSendMutation.isPending}
            >
              Cancel
            </Button>
            <LoadingButton 
              onClick={handleNext} 
              disabled={selectedSupplierFiles.size === 0} 
              className="gap-2"
            >
              Next
              <ChevronRight className="h-4 w-4" />
            </LoadingButton>
          </>
        )}
        {currentStep === 2 && (
          <>
            <Button 
              variant="outline" 
              onClick={handlePrevious} 
              disabled={bulkSendMutation.isPending}
              className="gap-2"
            >
              <ChevronLeft className="h-4 w-4" />
              Previous
            </Button>
            <Button 
              variant="outline" 
              onClick={() => onOpenChange(false)} 
              disabled={bulkSendMutation.isPending}
            >
              Cancel
            </Button>
            <LoadingButton 
              onClick={handleSend} 
              disabled={bulkSendMutation.isPending || selectedCustomerRows.size === 0 || selectedSupplierFiles.size === 0} 
              isLoading={bulkSendMutation.isPending}
              className="gap-2"
            >
              <Send className="h-4 w-4" />
              {bulkSendMutation.isPending ? 'Sending...' : 'Send Information'}
            </LoadingButton>
          </>
        )}
      </div>
    </div>
  );

  return (
    <BaseModal
      open={open}
      onOpenChange={onOpenChange}
      title={`Send Information (${selectedTyres.length} tyres)`}
      size="5xl"
      contentClassName="max-h-[80vh]"
      footer={footer}
    >
      {/* Progress Indicator */}
      <div className="mb-6">
        <ProgressIndicator
          steps={[
            { number: 1, label: 'Select Supplier' },
            { number: 2, label: 'Select Customer' },
          ]}
          currentStep={currentStep}
        />
      </div>

      {/* Step Content */}
      <AnimatePresence mode="wait">
        {currentStep === 1 && (
          <motion.div
            key="step-1"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 20 }}
            transition={{ duration: 0.3 }}
            className="flex-1"
          >
            <div className="border rounded-md bg-card border-border shadow-sm flex flex-col" data-ignore-outside-click="true">
              <div className="flex-1 overflow-y-auto">
                <DataTable<SupplierFileResponse>
                  data={paginatedSuppliers}
                  columns={supplierColumns}
                  isLoading={isLoadingSuppliers}
                  searchValue={supplierSearchValue}
                  onSearchChange={handleSupplierSearchChange}
                  searchPlaceholder="Search suppliers..."
                  filterOptions={supplierFilterOptions}
                  emptyMessage="No suppliers with files found"
                  loadingMessage="Loading suppliers with files..."
                  selectedRows={selectedSupplierIds}
                  onSelectionChange={handleSupplierSelectionChange}
                  onClearSelection={handleClearSupplierSelection}
                  getRowKey={getSupplierRowKey}
                  currentPage={supplierPaginationData.currentPage}
                  totalPages={supplierPaginationData.totalPages}
                  totalRecords={supplierPaginationData.totalRecords}
                  pageSize={supplierPageSize}
                  onPageChange={setSupplierPage}
                  onPageSizeChange={handleSupplierPageSizeChange}
                  className="border-0 shadow-none"
                />
              </div>
            </div>
          </motion.div>
        )}

        {currentStep === 2 && (
          <motion.div
            key="step-2"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.3 }}
            className="flex-1"
          >
            <div className="border rounded-md" data-ignore-outside-click="true">
              <DataTable<Customer>
                data={paginatedData}
                columns={columns}
                isLoading={isLoading}
                searchValue={searchValue}
                onSearchChange={handleCustomerSearchChange}
                searchPlaceholder="Search customers..."
                filterOptions={filterOptions}
                selectedRows={selectedCustomerRows}
                onSelectionChange={handleCustomerSelectionChange}
                onClearSelection={handleClearCustomerSelection}
                getRowKey={getCustomerRowKey}
                currentPage={paginationData.currentPage}
                totalPages={paginationData.totalPages}
                totalRecords={paginationData.totalRecords}
                pageSize={pageSize}
                onPageChange={setPage}
                onPageSizeChange={handlePageSizeChange}
                className="border-0 shadow-none table-modal-bg"
              />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </BaseModal>
  );
};
