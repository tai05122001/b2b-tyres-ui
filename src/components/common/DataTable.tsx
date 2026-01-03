import * as React from 'react';
import { Search, Plus, Filter, X, Send, Upload, ArrowUpDown, ChevronUp, ChevronDown, type LucideIcon } from 'lucide-react';
import {
  Table,
  TableHeader,
  TableBody,
  TableHead,
  TableRow,
  TableCell,
} from '@/components/ui/table';
import { FilterInput } from '@/components/form/FilterInput';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
  DropdownMenuCheckboxItem,
  DropdownMenuItem,
  DropdownMenuSeparator,
} from '@/components/ui/dropdown-menu';
import { Badge } from '@/components/ui/badge';
import { TableCheckbox } from '@/components/common/TableCheckbox';
import { LoadingButton } from '@/components/common/LoadingButton';
import { Pagination } from '@/components/common/Pagination';
import { TableActionButton } from '@/components/common/TableActionButton';
import { Tooltip } from '@/components/common/Tooltip';
import { cn } from '@/utils/cn';
import { formatCurrencyUSD } from '@/utils/string';
import { debounce } from '@/utils/helpers';

/**
 * Column type definition
 */
export type ColumnType = 'text' | 'number' | 'currency' | 'badge' | 'badgeColumn' | 'image' | 'actions' | 'custom' | 'checkbox' | 'editable';

/**
 * Badge configuration for badge type columns
 */
export interface BadgeConfig {
  variant?: 
    | 'success' 
    | 'warning' 
    | 'error' 
    | 'info' 
    | 'default' 
    | 'primary' 
    | 'secondary' 
    | 'danger' 
    | 'dark' 
    | 'purple' 
    | 'pink' 
    | 'orange'
    | ((value: any) => 'success' | 'warning' | 'error' | 'info' | 'default' | 'primary' | 'secondary' | 'danger' | 'dark' | 'purple' | 'pink' | 'orange');
  label: string | ((value: any) => string);
}

/**
 * Image configuration for image type columns
 */
export interface ImageConfig {
  defaultImage?: string;
  alt?: string | ((item: any) => string);
  size?: 'sm' | 'md' | 'lg';
}

/**
 * Action button configuration
 */
export interface ActionButtonConfig {
  icon: LucideIcon;
  variant?: 'default' | 'danger' | 'info' | 'success' | 'warning' | 'confirm';
  label: string;
  onClick: (item: any) => void;
  isLoading?: boolean;
}

/**
 * Editable field configuration
 */
export interface EditableConfig<T = any> {
  /** Callback when value changes */
  onChange: (value: number, item: T) => void;
  /** Minimum value (optional) */
  min?: number;
  /** Maximum value (optional) */
  max?: number;
  /** Step value (optional) */
  step?: number;
  /** Placeholder text */
  placeholder?: string;
  /** Input type */
  type?: 'number' | 'text';
}

/**
 * Column definition
 */
export interface ColumnDef<T = any> {
  /** Unique key for the column */
  key: string;
  /** Header label */
  header: string;
  /** Column type */
  type: ColumnType;
  /** Function to access the value from item */
  accessor: (item: T) => any;
  /** Optional custom render function (for custom type) */
  render?: (value: any, item: T) => React.ReactNode;
  /** Optional className for the cell */
  cellClassName?: string;
  /** Optional className for the header */
  headerClassName?: string;
  /** Configuration for badge type */
  badgeConfig?: BadgeConfig;
  /** Configuration for image type */
  imageConfig?: ImageConfig;
  /** Configuration for actions type - can be array or function */
  actions?: ActionButtonConfig[] | ((item: T) => ActionButtonConfig[]);
  /** Currency format options (for currency type) */
  currencyOptions?: {
    locale?: string;
    currency?: string;
  };
  /** Configuration for editable type */
  editableConfig?: EditableConfig<T>;
  /** Whether the column is sortable */
  sortable?: boolean;
}

/**
 * DataTable props
 */
export interface DataTableProps<T = any> {
  /** Data array */
  data: T[];
  /** Column definitions */
  columns: ColumnDef<T>[];
  /** Loading state */
  isLoading?: boolean;
  /** Search value */
  searchValue?: string;
  /** Search change handler */
  onSearchChange?: (value: string) => void;
  /** Search placeholder */
  searchPlaceholder?: string;
  /** Sorting props */
  sortBy?: string;
  sortDirection?: 'asc' | 'desc' | null;
  onSort?: (key: string) => void;
  /** Pagination props */
  currentPage?: number;
  totalPages?: number;
  totalRecords?: number;
  pageSize?: number;
  onPageChange?: (page: number) => void;
  onPageSizeChange?: (pageSize: number) => void;
  /** Add button props */
  onAdd?: () => void;
  addButtonLabel?: string;
  isAdding?: boolean;
  /** Import CSV button props */
  onImportCSV?: () => void;
  isImporting?: boolean;
  /** Empty state message */
  emptyMessage?: string;
  /** Loading message */
  loadingMessage?: string;
  /** Custom className */
  className?: string;
  /** Get unique key for each item */
  getRowKey?: (item: T, index: number) => string | number;
  /** Custom render for empty state */
  renderEmpty?: () => React.ReactNode;
  /** Custom render for loading state */
  renderLoading?: () => React.ReactNode;
  /** Selection props */
  selectedRows?: Set<string | number>;
  onSelectionChange?: (selectedRows: Set<string | number>) => void;
  /** Custom header render (for checkbox select all) */
  renderHeader?: (column: ColumnDef<T>) => React.ReactNode;
  /** Filter panel props */
  filters?: React.ReactNode;
  /** Filter options for dropdown */
  filterOptions?: Array<{
    key: string;
    label: string;
    render: (isActive: boolean, onToggle: () => void) => React.ReactNode;
    onToggle?: () => void;
  }>;
  /** Clear selection button props */
  onClearSelection?: () => void;
  /** Send to customers button props */
  onSendToCustomers?: () => void;
  /** Loading state for send to customers */
  isSending?: boolean;
  /** Open send modal button props (always visible, not dependent on selection) */
  onOpenSendModal?: () => void;
  /** Reset all filters */
  onResetFilters?: () => void;
  /** Tabs to display above search bar */
  tabs?: React.ReactNode;
  /** Default filter input that is always visible (not in dropdown) */
  defaultFilter?: {
    value: string;
    onChange: (value: string) => void;
    label?: string;
    placeholder?: string;
  };
}

/**
 * Helper to create a selection (checkbox) column definition
 */
export const getSelectionColumn = <T,>(): ColumnDef<T> => ({
  key: 'selection',
  header: '',
  type: 'checkbox',
  accessor: () => null,
});

/**
 * Format currency value
 * Uses formatCurrencyUSD for USD with half round up to 2 decimals
 */
const formatCurrency = (
  value: number,
  locale: string = 'en-US',
  currency: string = 'USD'
): string => {
  // Use formatCurrencyUSD for USD currency (half round up to 2 decimals)
  if (currency === 'USD') {
    return formatCurrencyUSD(value);
  }
  
  // Use standard formatting for other currencies
  return new Intl.NumberFormat(locale, {
    style: 'currency',
    currency,
    minimumFractionDigits: 2,
  }).format(value);
};

/**
 * Render cell content based on column type
 */
const renderCell = <T,>(
  column: ColumnDef<T>,
  item: T,
  value: any,
  selectedRows?: Set<string | number>,
  rowKey?: string | number,
  onRowSelectionChange?: (checked: boolean, key: string | number) => void
): React.ReactNode => {
  // Custom render function takes priority
  if (column.type === 'custom' && column.render) {
    return column.render(value, item);
  }

  switch (column.type) {
    case 'checkbox': {
      const isChecked = selectedRows?.has(rowKey!) ?? false;
      return (
        <TableCheckbox
          checked={isChecked}
          onCheckedChange={(checked) => {
            if (rowKey !== undefined && onRowSelectionChange) {
              onRowSelectionChange(checked as boolean, rowKey);
            }
          }}
          aria-label={`Select row ${rowKey}`}
        />
      );
    }

    case 'editable': {
      if (!column.editableConfig) {
        return <span className="text-sm text-table-text-color">{String(value ?? '')}</span>;
      }
      const editableConfig = column.editableConfig;
      const editableValue = value ?? '';
      
      return (
        <FilterInput
          type={editableConfig.type || 'number'}
          value={String(editableValue)}
          onChange={(inputValue) => {
            const newValue = editableConfig.type === 'number' 
              ? Number.parseFloat(inputValue) || 0 
              : inputValue;
            
            if (editableConfig.type === 'number') {
              const numValue = newValue as number;
              if (editableConfig.min !== undefined && numValue < editableConfig.min) {
                return;
              }
              if (editableConfig.max !== undefined && numValue > editableConfig.max) {
                return;
              }
              editableConfig.onChange(numValue, item);
            } else {
              editableConfig.onChange(newValue as number, item);
            }
          }}
          min={editableConfig.min}
          max={editableConfig.max}
          step={editableConfig.step}
          placeholder={editableConfig.placeholder}
          showClearButton={false}
          className="w-24 h-8 text-sm"
        />
      );
    }
    case 'text':
      return <span className="text-sm text-table-text-color">{value ?? ''}</span>;

    case 'number':
      return (
        <span className="text-sm text-table-text-color">
          {value != null ? Number(value).toLocaleString() : ''}
        </span>
      );

    case 'currency': {
      const currencyValue = value != null ? Number(value) : 0;
      const locale = column.currencyOptions?.locale || 'en-US';
      const currency = column.currencyOptions?.currency || 'USD';
      return (
        <span className="font-medium text-sm text-table-text-color">
          {formatCurrency(currencyValue, locale, currency)}
        </span>
      );
    }

    case 'badgeColumn':
    case 'badge': {
      const badgeLabel = column.badgeConfig
        ? (typeof column.badgeConfig.label === 'function'
          ? column.badgeConfig.label(value)
            : column.badgeConfig.label)
        : (typeof value === 'string' 
            ? value.split('_').map(word => word.charAt(0).toUpperCase() + word.slice(1).toLowerCase()).join(' ')
            : String(value ?? ''));

      let badgeVariant = column.badgeConfig
        ? (typeof column.badgeConfig.variant === 'function'
          ? column.badgeConfig.variant(value)
            : column.badgeConfig.variant || 'default')
        : 'default';

      // If no config or default variant, try to match value with available variants
      if ((!column.badgeConfig || badgeVariant === 'default') && value) {
        const variants = ['success', 'warning', 'error', 'info', 'primary', 'secondary', 'danger', 'dark', 'purple', 'pink', 'orange', 'destructive'];
        const lowerValue = String(value).toLowerCase().replace(/_/g, '');
        // Check exact match or mapped match
        const matchedVariant = variants.find(v => lowerValue === v || lowerValue === v.replace(/_/g, ''));
        if (matchedVariant) {
          badgeVariant = matchedVariant as any;
        }
      }
      
      return (
        <Badge
          variant={badgeVariant as any}
          className="whitespace-nowrap"
        >
          {badgeLabel}
        </Badge>
      );
    }

    case 'image': {
      const imageConfig = column.imageConfig || {};
      const imageUrl = value || imageConfig.defaultImage || '';
      const altText =
        typeof imageConfig.alt === 'function'
          ? imageConfig.alt(item)
          : imageConfig.alt || '';
      const imageSize = imageConfig.size || 'md';
      
      const sizeClasses = {
        sm: 'h-8 w-8',
        md: 'h-12 w-12',
        lg: 'h-16 w-16',
      };

      return (
        <div
          className={cn(
            'rounded-md bg-muted flex items-center justify-center overflow-hidden flex-shrink-0',
            sizeClasses[imageSize]
          )}
        >
          <img
            src={imageUrl}
            alt={altText}
            className="max-h-full max-w-full object-contain object-center"
          />
        </div>
      );
    }

    case 'actions': {
      if (!column.actions) {
        return null;
      }
      const actionList = typeof column.actions === 'function' 
        ? column.actions(item)
        : column.actions;
      
      if (!actionList || actionList.length === 0) {
        return null;
      }
      
      return (
        <div className="flex items-center justify-start gap-2">
          {actionList.map((action, index) => (
            <TableActionButton
              key={`${action.label}-${index}`}
              icon={action.icon}
              variant={action.variant || 'default'}
              aria-label={action.label}
              onClick={() => action.onClick(item)}
              isLoading={action.isLoading}
            />
          ))}
        </div>
      );
    }

    default:
      return <span className="text-sm text-table-text-color">{String(value ?? '')}</span>;
  }
};

/**
 * DataTable - A reusable data table component
 * 
 * @example
 * ```tsx
 * const columns: ColumnDef<Tyre>[] = [
 *   {
 *     key: 'name',
 *     header: 'Product Name',
 *     type: 'text',
 *     accessor: (item) => item.name,
 *   },
 *   {
 *     key: 'price',
 *     header: 'Price',
 *     type: 'currency',
 *     accessor: (item) => item.price,
 *   },
 * ];
 * 
 * <DataTable
 *   data={tyres}
 *   columns={columns}
 *   isLoading={isLoading}
 *   searchValue={search}
 *   onSearchChange={setSearch}
 *   currentPage={1}
 *   totalPages={10}
 *   totalRecords={100}
 *   onPageChange={setPage}
 * />
 * ```
 */
export const DataTable = <T,>(
  props: DataTableProps<T>
) => {
  const {
    data,
    columns,
    isLoading = false,
    searchValue = '',
    onSearchChange,
    searchPlaceholder = 'Search...',
    sortBy,
    sortDirection,
    onSort,
    currentPage = 1,
    totalPages = 1,
    totalRecords = 0,
    pageSize = 10,
    onPageChange,
    onPageSizeChange,
    onAdd,
    addButtonLabel = 'Add',
    isAdding = false,
    onImportCSV,
    isImporting = false,
    emptyMessage = 'No data found.',
    loadingMessage = 'Loading...',
    className,
    getRowKey = (_, index) => index,
    renderEmpty,
    renderLoading,
    selectedRows,
    onSelectionChange,
    renderHeader,
    filters,
    filterOptions,
    onClearSelection,
    onSendToCustomers,
    isSending = false,
    onOpenSendModal,
    onResetFilters,
    tabs,
    defaultFilter,
  } = props;

  // Local state for search input to update UI immediately
  const [localSearchValue, setLocalSearchValue] = React.useState<string>(searchValue || '');
  
  // Sync local state with prop when it changes externally (e.g., filter reset)
  React.useEffect(() => {
    setLocalSearchValue(searchValue || '');
  }, [searchValue]);

  // Create debounced search handler with 2 second delay
  const debouncedSearchRef = React.useRef<ReturnType<typeof debounce> | null>(null);
  
  React.useEffect(() => {
    if (onSearchChange) {
      debouncedSearchRef.current = debounce((value: string) => {
        onSearchChange(value);
      }, 2000);
    }
    
    return () => {
      // Cleanup: clear any pending debounced calls on unmount
      if (debouncedSearchRef.current) {
        // The debounce function doesn't expose clear method, but it will be cleaned up on unmount
        debouncedSearchRef.current = null;
      }
    };
  }, [onSearchChange]);

  const handleSearchChange = React.useCallback(
    (value: string) => {
      // Update local search value immediately for UI responsiveness
      setLocalSearchValue(value);
      
      // The debounced function will call API after 2 seconds of no typing
      if (debouncedSearchRef.current) {
        debouncedSearchRef.current(value);
      } else {
        // Fallback: call immediately if debounce not initialized
        onSearchChange?.(value);
      }
    },
    [onSearchChange]
  );

  const defaultRenderEmpty = React.useCallback(() => {
    return (
      <TableRow className="bg-table-bg">
        <TableCell colSpan={columns.length} className="h-32 text-center text-table-text-color">
          <div className="text-table-text-color">{emptyMessage}</div>
        </TableCell>
      </TableRow>
    );
  }, [columns.length, emptyMessage]);

  const defaultRenderLoading = React.useCallback(() => {
    return (
      <TableRow className="bg-table-bg">
        <TableCell colSpan={columns.length} className="h-32 text-center text-table-text-color">
          <div className="text-table-text-color">{loadingMessage}</div>
        </TableCell>
      </TableRow>
    );
  }, [columns.length, loadingMessage]);

  // Handle row selection
  const handleRowSelectionChange = React.useCallback(
    (checked: boolean, rowKey: string | number) => {
      if (!onSelectionChange) return;
      
      const newSelection = new Set(selectedRows || []);
      if (checked) {
        newSelection.add(rowKey);
      } else {
        newSelection.delete(rowKey);
      }
      onSelectionChange(newSelection);
    },
    [selectedRows, onSelectionChange]
  );

  // Handle select all
  const handleSelectAll = React.useCallback(
    (checked: boolean) => {
      if (!onSelectionChange) return;
      
      if (checked) {
        const allKeys = new Set(data.map((item, idx) => getRowKey(item, idx)));
        onSelectionChange(allKeys);
      } else {
        onSelectionChange(new Set());
      }
    },
    [data, getRowKey, onSelectionChange]
  );

  const allSelected = data.length > 0 && data.every((item, idx) => 
    selectedRows?.has(getRowKey(item, idx))
  );

  const [activeFilters, setActiveFilters] = React.useState<Set<string>>(new Set());
  const [isFilterDropdownOpen, setIsFilterDropdownOpen] = React.useState(false);

  const handleFilterToggle = React.useCallback((key: string) => {
    setActiveFilters((prev) => {
      const next = new Set(prev);
      if (next.has(key)) {
        next.delete(key);
      } else {
        next.add(key);
      }
      return next;
    });
  }, []);

  const hasActiveFilters = activeFilters.size > 0;

  // Handle clear all filters
  const handleClearAllFilters = React.useCallback(() => {
    // Clear all active filter values by calling onToggle for each active filter
    if (filterOptions) {
      activeFilters.forEach((key) => {
        const option = filterOptions.find((opt) => opt.key === key);
        if (option?.onToggle) {
          option.onToggle();
        }
      });
    }
    // Clear active filters state
    setActiveFilters(new Set());
    // Call onResetFilters if provided
    onResetFilters?.();
    // Close dropdown
    setIsFilterDropdownOpen(false);
  }, [filterOptions, activeFilters, onResetFilters]);

  // Reset active filters when filters prop changes (external reset)
  React.useEffect(() => {
    if (!filters) {
      setActiveFilters(new Set());
    }
  }, [filters]);

  return (
    <div
      data-ignore-outside-click="true"
      className={cn(
        'w-full',
        'bg-table-bg',
        'border',
        'border-card-border-width',
        'border-table-border-color',
        'rounded-sm',
        'shadow-card-box-shadow',
        'p-0',
        className
      )}
    >
      <div
        className={cn(
          'bg-table-bg rounded-t-card-border-radius',
          'py-card-cap-padding-y',
          'px-card-cap-padding-x',
          'bg-card-cap-bg'
        )}
      >
        {tabs && (
          <div className="mb-4">
            {tabs}
          </div>
        )}
        <div className="flex items-center justify-between gap-4 p-4">
          {onSearchChange && (
            <div className="relative w-full max-w-sm">
              <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground pointer-events-none z-10" />
              <FilterInput
                type="text"
                placeholder={searchPlaceholder}
                value={localSearchValue}
                onChange={handleSearchChange}
                className={cn(
                  'pl-9'
                )}
              />
            </div>
          )}
          <div className="flex items-center gap-2">
            {onImportCSV && (
              <LoadingButton
                onClick={onImportCSV}
                isLoading={isImporting}
                loadingText="Importing..."
                className={cn(
                  'gap-2 border-0',
                  'rounded-[3.2px]',
                  'bg-filter-button-bg text-filter-button-text',
                  'h-10 px-4'
                )}
                tooltip="Import data from CSV file"
              >
                <Upload className="h-4 w-4" />
                Import from CSV
              </LoadingButton>
            )}
            {filterOptions && (
              <DropdownMenu 
                open={isFilterDropdownOpen} 
                onOpenChange={setIsFilterDropdownOpen}
                modal={false}
              >
                <Tooltip content="Open filter options">
                  <DropdownMenuTrigger asChild>
                    <Button
                      variant="outline"
                      size="sm"
                      className={cn(
                        'gap-2 border-0',
                        'rounded-[3.2px]',
                        'bg-filter-button-bg text-filter-button-text',
                        'h-10 px-4',
                        hasActiveFilters && 'hover:opacity-90'
                      )}
                    >
                      <Filter className="h-4 w-4" />
                      Filter
                    </Button>
                  </DropdownMenuTrigger>
                </Tooltip>
                <DropdownMenuContent 
                  align="end" 
                  className="w-48 bg-filter-select-bg text-table-text-color z-[100] max-h-[300px] overflow-y-auto"
                  sideOffset={8}
                  data-ignore-outside-click="true"
                  onCloseAutoFocus={(e) => {
                    // Prevent focus trap from interfering with scrollbar
                    e.preventDefault();
                  }}
                >
                  {filterOptions.map((option) => (
                    <DropdownMenuCheckboxItem
                      key={option.key}
                      checked={activeFilters.has(option.key)}
                      onCheckedChange={(checked) => {
                        handleFilterToggle(option.key);
                        // Clear filter value when unchecking
                        if (!checked && option.onToggle) {
                          option.onToggle();
                        }
                      }}
                      className="text-table-text-color"
                    >
                      {option.label}
                    </DropdownMenuCheckboxItem>
                  ))}
                  {hasActiveFilters && (
                    <>
                      <DropdownMenuSeparator className="bg-border" />
                      <DropdownMenuItem
                        onClick={handleClearAllFilters}
                        className="text-table-text-color focus:bg-accent focus:text-accent-foreground cursor-pointer"
                      >
                        Clear all
                      </DropdownMenuItem>
                    </>
                  )}
                </DropdownMenuContent>
              </DropdownMenu>
            )}
            {onAdd && (
              <LoadingButton
                onClick={onAdd}
                isLoading={isAdding}
                loadingText="Adding..."
                className="gap-2 whitespace-nowrap rounded-[3.2px] h-10 px-4"
                tooltip={`Add new ${addButtonLabel.toLowerCase()}`}
              >
                <Plus className="h-4 w-4" />
                {addButtonLabel}
              </LoadingButton>
            )}
            {onOpenSendModal && (
              <LoadingButton
                onClick={onOpenSendModal}
                isLoading={isSending && !selectedRows?.size}
                loadingText="Sending..."
                className="gap-2 rounded-[3.2px] h-10 px-4"
                tooltip="Send information to customers"
              >
                <Send className="h-4 w-4" />
                Send Information
              </LoadingButton>
            )}
            {selectedRows && selectedRows.size > 0 && onClearSelection && (
              <LoadingButton
                onClick={onClearSelection}
                variant="outline"
                size="sm"
                className={cn(
                  'gap-2 border-0',
                  'rounded-[3.2px]',
                  'bg-filter-button-bg text-filter-button-text',
                  'h-10 px-4',
                  'hover:opacity-90'
                )}
                tooltip="Deselect all rows"
              >
                <X className="h-4 w-4" />
                Clear Selection
              </LoadingButton>
            )}
            {selectedRows && selectedRows.size > 0 && onSendToCustomers && (
              <LoadingButton
                onClick={onSendToCustomers}
                isLoading={isSending}
                loadingText="Sending..."
                className="gap-2 rounded-[3.2px] h-10 px-4"
                tooltip="Send information to selected customers"
              >
                <Send className="h-4 w-4" />
                Send Information
              </LoadingButton>
            )}
          </div>
        </div>
      </div>
      {(filters || (filterOptions && hasActiveFilters) || defaultFilter) && (
        <div
          className={cn(
            'bg-table-bg border-b border-table-border-color',
          )}
        >
          {filters && !filterOptions && !defaultFilter ? (
            // Custom filters (render as-is)
            filters
          ) : (
            // Default filter and/or active filters from dropdown
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 p-4">
              {/* Default filter - always visible */}
              {defaultFilter && (
                <div className="relative">
                  <FilterInput
                    label={defaultFilter.label}
                    placeholder={defaultFilter.placeholder || 'Enter value...'}
                    value={defaultFilter.value}
                    onChange={defaultFilter.onChange}
                    onClear={() => defaultFilter.onChange('')}
                  />
            </div>
              )}
              {/* Active filters from dropdown */}
              {filterOptions && hasActiveFilters && filterOptions
                .filter((option) => activeFilters.has(option.key))
                .map((option) => (
                  <div key={option.key} className="relative">
                    {option.render(true, () => handleFilterToggle(option.key))}
                  </div>
                ))}
            </div>
          )}
        </div>
      )}
      <div
        className={cn(
          'bg-light-bg dark:bg-dark-bg',
        )}
      >
        <div className="overflow-x-auto">
          <Table className="w-full">
            <TableHeader className="bg-table-header-bg">
                {columns.map((column) => (
                  <TableHead
                    key={column.key}
                    className={cn(
                      'h-12 font-semibold text-table-text-color whitespace-nowrap ',
                      column.sortable && 'cursor-pointer select-none hover:bg-muted/50 transition-colors',
                      column.type === 'actions' && 'sticky right-0 z-20 bg-gray-200 dark:bg-gray-800',
                      column.headerClassName
                    )}
                    onClick={() => column.sortable && onSort?.(column.key)}
                  >
                    <div className="flex items-center gap-2">
                      {column.type === 'checkbox' && onSelectionChange ? (
                        <TableCheckbox
                          checked={allSelected}
                          onCheckedChange={handleSelectAll}
                          aria-label="Select all"
                        />
                      ) : renderHeader ? (
                        renderHeader(column)
                      ) : (
                        <>
                          <span>{column.header}</span>
                          {column.sortable && (
                            <div className="flex flex-col">
                              {sortBy === column.key ? (
                                sortDirection === 'asc' ? (
                                  <ChevronUp className="h-3 w-3 text-primary" />
                                ) : (
                                  <ChevronDown className="h-3 w-3 text-primary" />
                                )
                              ) : (
                                <ArrowUpDown className="h-3 w-3 text-muted-foreground opacity-50" />
                              )}
                            </div>
                          )}
                        </>
                      )}
                    </div>
                  </TableHead>
                ))}
            </TableHeader>
            <TableBody className="bg-light bg-table-bg">
              {(() => {
                if (isLoading) {
                  return renderLoading ? renderLoading() : defaultRenderLoading();
                }
                if (data.length === 0) {
                  return renderEmpty ? renderEmpty() : defaultRenderEmpty();
                }
                return data.map((item, index) => {
                  const rowKey = getRowKey(item, index);
                  return (
                    <TableRow
                      key={rowKey}
                      className={cn(
                        'bg-table-bg border-b border-table-border-color',
                        'table-dark-no-hover'
                      )}
                    >
                      {columns.map((column) => {
                        const value = column.accessor(item);
                        return (
                          <TableCell
                            key={column.key}
                            className={cn(
                              'py-4',
                              column.type === 'actions' && 'sticky right-0 z-10 bg-table-bg shadow-[4px_0_6px_-2px_rgba(0,0,0,0.1)]',
                              column.cellClassName
                            )}
                          >
                            {renderCell(
                              column,
                              item,
                              value,
                              selectedRows,
                              rowKey,
                              handleRowSelectionChange
                            )}
                          </TableCell>
                        );
                      })}
                    </TableRow>
                  );
                });
              })()}
            </TableBody>
          </Table>
        </div>

        {(() => {
          if (isLoading || data.length === 0 || !onPageChange) return null;
          return (
            <div
              className={cn(
                'bg-light bg-table-bg border-t border-table-border-color',
                'py-card-spacer-y',
                'px-card-spacer-x',
              )}
            >
              <Pagination
                currentPage={currentPage}
                totalPages={totalPages}
                totalRecords={totalRecords}
                pageSize={pageSize}
                onPageChange={onPageChange}
                onPageSizeChange={onPageSizeChange}
              />
            </div>
          );
        })()}
      </div>
    </div>
  );
};

DataTable.displayName = 'DataTable';
