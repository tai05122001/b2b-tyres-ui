import * as React from 'react';
import { DataTable, type ColumnDef } from '@/components/common/DataTable';
import { FilterInput } from '@/components/form/FilterInput';
import { FilterSelect } from '@/components/common/FilterSelect';
import { cn } from '@/utils/cn';
import type { TyreQuotation, TyreQuotationFilters } from '@/types';
import defaultTyreImage from '@/assets/default.png';
import { Eye } from 'lucide-react';

export interface TyreTableProps {
  tyres: TyreQuotation[];
  isLoading?: boolean;
  searchValue?: string;
  onSearchChange?: (value: string) => void;
  currentPage?: number;
  totalPages?: number;
  totalRecords?: number;
  pageSize?: number;
  onPageChange?: (page: number) => void;
  onPageSizeChange?: (pageSize: number) => void;
  selectedRows?: Set<string | number>;
  onSelectionChange?: (selectedRows: Set<string | number>) => void;
  onMarkupChange?: (id: string, markup: number) => void;
  onGlobalMarkupChange?: (markup: number) => void;
  onSendToCustomers?: () => void;
  onOpenSendModal?: () => void;
  onClearSelection?: () => void;
  onResetFilters?: () => void;
  filters?: TyreQuotationFilters;
  onFiltersChange?: (filters: TyreQuotationFilters) => void;
  /** Sorting props */
  sortBy?: string;
  sortDirection?: 'asc' | 'desc' | null;
  onSort?: (key: string) => void;
  /** Handler for viewing tyre details */
  onView?: (tyre: TyreQuotation) => void;
  /** Loading states for actions */
  actionLoadingStates?: {
    viewing?: string | null;
  };
  className?: string;
  /** Filename filter */
  filenameFilter?: {
    value: string;
    onChange: (value: string) => void;
  };
}

export const TyreTable = React.forwardRef<HTMLDivElement, TyreTableProps>(
  (
    {
      tyres,
      isLoading = false,
      searchValue = '',
      onSearchChange,
      currentPage = 1,
      totalPages = 1,
      totalRecords = 0,
      pageSize = 10,
      onPageChange,
      onPageSizeChange,
      selectedRows: _selectedRows = new Set(),
      onSelectionChange: _onSelectionChange,
      onMarkupChange,
      onGlobalMarkupChange: _onGlobalMarkupChange,
      onSendToCustomers: _onSendToCustomers,
      onOpenSendModal,
      onClearSelection: _onClearSelection,
      onResetFilters,
      filters = {},
      onFiltersChange,
      sortBy,
      sortDirection,
      onSort,
      onView,
      actionLoadingStates,
      filenameFilter,
    },
    _ref
  ) => {

    // Define columns configuration
    const columns: ColumnDef<TyreQuotation>[] = React.useMemo(
      () => [
        {
          key: 'fileName',
          header: 'File Name',
          type: 'text',
          accessor: (item) => item.fileName || '-',
        },
        {
          key: 'image',
          header: 'Image',
          type: 'image',
          accessor: () => null,
          imageConfig: {
            defaultImage: defaultTyreImage,
            alt: 'Tyre image',
            size: 'md',
          },
        },
        {
          key: 'product_name',
          header: 'Product Name',
          type: 'text',
          accessor: (item) => item.product_name,
          sortable: true,
        },
        {
          key: 'pattern',
          header: 'Pattern',
          type: 'text',
          accessor: (item) => item.pattern,
          sortable: true,
        },
        {
          key: 'brand',
          header: 'Brand',
          type: 'text',
          accessor: (item) => item.brand,
          sortable: true,
        },
        {
          key: 'origin',
          header: 'Origin',
          type: 'text',
          accessor: (item) => item.origin,
          sortable: true,
        },
        {
          key: 'supplier_name',
          header: 'Supplier',
          type: 'text',
          accessor: (item) => item.supplier_name || '-',
          sortable: true,
        },
        {
          key: 'load_index',
          header: 'Load Index',
          type: 'number',
          accessor: (item) => item.load_index,
          sortable: true,
        },
        {
          key: 'speed_index',
          header: 'Speed Symbol',
          type: 'text',
          accessor: (item) => item.speed_index,
          sortable: true,
        },
        {
          key: 'quantity',
          header: 'Quantity',
          type: 'custom',
          accessor: (item) => item.quantity,
          sortable: true,
          render: (quantity) => {
            const isLowStock = quantity < 10; // Configurable threshold
            return (
              <span
                className={cn(
                  'text-sm table-dark-text font-medium',
                  isLowStock && 'text-warning'
                )}
              >
                {quantity}
              </span>
            );
          },
        },
        {
          key: 'cif_price',
          header: 'CIF Price',
          type: 'currency',
          accessor: (item) => item.cif_price,
          sortable: true,
        },
        {
          key: 'fob_price',
          header: 'FOB Price',
          type: 'currency',
          accessor: (item) => item.fob_price,
          sortable: true,
        },
        {
          key: 'markup',
          header: 'Markup (+)',
          type: 'editable',
          accessor: (item) => item.markup,
          sortable: true,
          editableConfig: {
            type: 'number',
            min: 0,
            onChange: (value, item) => {
              onMarkupChange?.(item.id, value);
      },
            placeholder: '0.00',
          },
        },
        {
          key: 'cif_price_final',
          header: 'CIF Final Price',
          type: 'currency',
          accessor: (item) => item.cif_price_final,
          sortable: true,
        },
        {
          key: 'fob_price_final',
          header: 'FOB Final Price',
          type: 'currency',
          accessor: (item) => item.fob_price_final,
          sortable: true,
        },
        {
          key: 'qpc',
          header: 'QPC',
          type: 'number',
          accessor: (item) => item.qpc ?? 0,
          sortable: true,
        },
        {
          key: 'actions',
          header: 'Actions',
          type: 'actions',
          accessor: () => null,
          actions: (tyre: TyreQuotation) => {
            const actions = [];
            
            if (onView) {
              actions.push({
                icon: Eye,
                variant: 'info' as const,
                label: 'View details',
                onClick: () => onView(tyre),
                isLoading: actionLoadingStates?.viewing === tyre.id,
              });
            }
            
            return actions;
          },
        },
        {
          key: 'fileImportAt',
          header: 'File Imported',
          type: 'custom',
          accessor: (item) => item.fileImportAt,
          render: (value) => {
            if (!value) return <span className="text-muted-foreground">-</span>;
            try {
              const date = new Date(value);
              return (
                <span className="text-sm text-table-text-color">
                  {date.toLocaleDateString('vi-VN', {
                    year: 'numeric',
                    month: '2-digit',
                    day: '2-digit',
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </span>
              );
            } catch {
              return <span className="text-muted-foreground">-</span>;
            }
          },
        },
      ],
      [onMarkupChange, onView, actionLoadingStates]
    );

    // Handle filter toggle and clear value
    const handleFilterToggle = React.useCallback((key: string, clearValue = false) => {
      if (clearValue) {
        const updatedFilters = { ...filters };
        switch (key) {
          case 'product_name':
            delete updatedFilters.product_name;
            break;
          case 'pattern':
            delete updatedFilters.pattern;
            break;
          case 'brand':
            delete updatedFilters.brand;
            break;
          case 'origin':
            delete updatedFilters.origin;
            break;
          case 'price_range':
            delete updatedFilters.min_price;
            delete updatedFilters.max_price;
            break;
          case 'availability':
            delete updatedFilters.availability;
            break;
          case 'fileName':
            delete updatedFilters.fileName;
            break;
        }
        onFiltersChange?.(updatedFilters);
      }
    }, [filters, onFiltersChange]);

    // Filter options for dropdown (fileName is now in defaultFilter, so removed from here)
    const filterOptions = React.useMemo(
      () => [
        {
          key: 'product_name',
          label: 'By Product Name',
          render: (_isActive: boolean, _onToggle: () => void) => (
            <FilterInput
              label="Product Name"
              placeholder="Enter product name"
              value={filters.product_name || ''}
              onChange={(value) =>
                onFiltersChange?.({ ...filters, product_name: value })
              }
              onClear={() => {
                const updatedFilters = { ...filters };
                delete updatedFilters.product_name;
                onFiltersChange?.(updatedFilters);
              }}
            />
          ),
          onToggle: () => handleFilterToggle('product_name', true),
        },
        {
          key: 'pattern',
          label: 'By Pattern',
          render: (_isActive: boolean, _onToggle: () => void) => (
            <FilterInput
              label="Pattern"
              placeholder="Enter pattern"
              value={filters.pattern || ''}
              onChange={(value) =>
                onFiltersChange?.({ ...filters, pattern: value })
              }
              onClear={() => {
                const updatedFilters = { ...filters };
                delete updatedFilters.pattern;
                onFiltersChange?.(updatedFilters);
              }}
            />
          ),
          onToggle: () => handleFilterToggle('pattern', true),
        },
        {
          key: 'brand',
          label: 'By Brand',
          render: (_isActive: boolean, _onToggle: () => void) => (
            <FilterInput
              label="Brand"
              placeholder="Enter brand name"
              value={filters.brand || ''}
              onChange={(value) =>
                onFiltersChange?.({ ...filters, brand: value })
              }
              onClear={() => {
                const updatedFilters = { ...filters };
                delete updatedFilters.brand;
                onFiltersChange?.(updatedFilters);
              }}
            />
          ),
          onToggle: () => handleFilterToggle('brand', true),
        },
        {
          key: 'origin',
          label: 'By Origin',
          render: (_isActive: boolean, _onToggle: () => void) => (
            <FilterInput
              label="Origin"
              placeholder="Enter origin country"
              value={filters.origin || ''}
              onChange={(value) =>
                onFiltersChange?.({ ...filters, origin: value })
              }
              onClear={() => {
                const updatedFilters = { ...filters };
                delete updatedFilters.origin;
                onFiltersChange?.(updatedFilters);
              }}
            />
          ),
          onToggle: () => handleFilterToggle('origin', true),
        },
        {
          key: 'price_range',
          label: 'By Price Range',
          render: (_isActive: boolean, _onToggle: () => void) => (
            <div className="flex gap-2">
              <FilterInput
                label="Min Price"
                type="number"
                placeholder="Min Price"
                value={filters.min_price?.toString() || ''}
                onChange={(value) =>
                  onFiltersChange?.({
                    ...filters,
                    min_price: value ? Number(value) : undefined,
                  })
                }
                onClear={() => {
                  const updatedFilters = { ...filters };
                  delete updatedFilters.min_price;
                  onFiltersChange?.(updatedFilters);
                }}
              />
              <FilterInput
                label="Max Price"
                type="number"
                placeholder="Enter maximum price"
                value={filters.max_price?.toString() || ''}
                onChange={(value) =>
                  onFiltersChange?.({
                    ...filters,
                    max_price: value ? Number(value) : undefined,
                  })
                }
                onClear={() => {
                  const updatedFilters = { ...filters };
                  delete updatedFilters.max_price;
                  onFiltersChange?.(updatedFilters);
                }}
              />
            </div>
          ),
          onToggle: () => handleFilterToggle('price_range', true),
        },
        {
          key: 'availability',
          label: 'By Availability',
          render: (_isActive: boolean, _onToggle: () => void) => (
            <FilterSelect
              label="Availability"
              value={filters.availability || 'all'}
              onValueChange={(value: string) => {
                const newValue = value === 'all' ? undefined : (value as 'in_stock' | 'out_of_stock' | undefined);
                onFiltersChange?.({
                  ...filters,
                  availability: newValue,
                });
              }}
              placeholder="Availability"
              options={[
                { value: 'all', label: 'All' },
                { value: 'in_stock', label: 'In Stock' },
                { value: 'out_of_stock', label: 'Out of Stock' },
              ]}
              triggerHeight="h-10"
            />
          ),
          onToggle: () => handleFilterToggle('availability', true),
        },
      ],
      [filters, onFiltersChange]
    );

   

    return (
        <DataTable<TyreQuotation>
          data={tyres}
          columns={columns}
          isLoading={isLoading}
          searchValue={searchValue}
          onSearchChange={onSearchChange}
          searchPlaceholder="Search tyres here..."
                currentPage={currentPage}
                totalPages={totalPages}
                totalRecords={totalRecords}
                pageSize={pageSize}
          onPageChange={onPageChange}
          onPageSizeChange={onPageSizeChange}
          sortBy={sortBy}
          sortDirection={sortDirection}
          onSort={onSort}
          emptyMessage="No tyres found."
          loadingMessage="Loading..."
          getRowKey={(tyre) => tyre.id}
          filterOptions={filterOptions}
          defaultFilter={filenameFilter ? {
            value: filenameFilter.value,
            onChange: filenameFilter.onChange,
            label: 'Filename',
            placeholder: 'Enter filename...',
          } : undefined}
          onOpenSendModal={onOpenSendModal}
          onResetFilters={onResetFilters}
              />
    );
  }
);

TyreTable.displayName = 'TyreTable';
