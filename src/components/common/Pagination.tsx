import * as React from 'react';
import { ArrowRight, ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { FilterSelect } from '@/components/common/FilterSelect';
import { cn } from '@/utils/cn';

export interface PaginationProps {
  currentPage: number;
  totalPages: number;
  totalRecords: number;
  pageSize: number;
  onPageChange: (page: number) => void;
  onPageSizeChange?: (pageSize: number) => void;
  className?: string;
}

export const Pagination = React.forwardRef<HTMLDivElement, PaginationProps>(
  ({ currentPage, totalPages, totalRecords, pageSize, onPageChange, onPageSizeChange, className }, ref) => {
    const startRecord = totalRecords === 0 ? 0 : (currentPage - 1) * pageSize + 1;
    const endRecord = Math.min(currentPage * pageSize, totalRecords);

    const handlePrevious = React.useCallback(() => {
      if (currentPage > 1) {
        onPageChange(currentPage - 1);
      }
    }, [currentPage, onPageChange]);

    const handleNext = React.useCallback(() => {
      if (currentPage < totalPages) {
        onPageChange(currentPage + 1);
      }
    }, [currentPage, totalPages, onPageChange]);

    const handlePageClick = React.useCallback(
      (page: number) => {
        if (page >= 1 && page <= totalPages && page !== currentPage) {
          onPageChange(page);
        }
      },
      [totalPages, currentPage, onPageChange]
    );

    // Generate page numbers to display
    const getPageNumbers = React.useMemo(() => {
      const pages: (number | 'ellipsis')[] = [];
      const maxVisible = 5;

      if (totalPages <= maxVisible) {
        // Show all pages if total is less than max visible
        for (let i = 1; i <= totalPages; i++) {
          pages.push(i);
        }
      } else {
        // Always show first page
        pages.push(1);

        if (currentPage <= 3) {
          // Show first 4 pages, then ellipsis, then last page
          for (let i = 2; i <= 4; i++) {
            pages.push(i);
          }
          pages.push('ellipsis');
          pages.push(totalPages);
        } else if (currentPage >= totalPages - 2) {
          // Show first page, ellipsis, then last 4 pages
          pages.push('ellipsis');
          for (let i = totalPages - 3; i <= totalPages; i++) {
            pages.push(i);
          }
        } else {
          // Show first page, ellipsis, current-1, current, current+1, ellipsis, last page
          pages.push('ellipsis');
          for (let i = currentPage - 1; i <= currentPage + 1; i++) {
            pages.push(i);
          }
          pages.push('ellipsis');
          pages.push(totalPages);
        }
      }

      return pages;
    }, [currentPage, totalPages]);

    return (
      <div
        ref={ref}
        data-ignore-outside-click="true"
        onPointerDown={(e) => e.stopPropagation()}
        onMouseDown={(e) => e.stopPropagation()}
        onClick={(e) => e.stopPropagation()}
        className={cn(
          'flex items-center justify-between w-full p-4',
          className
        )}
      >
        <div className="flex items-center gap-4">
          <div className="text-sm text-table-text-color whitespace-nowrap">
            Showing <span className="font-semibold">{startRecord}</span> to <span className="font-semibold">{endRecord}</span> of <span className="font-semibold">{totalRecords}</span> Results
          </div>
        </div>

        <div className="flex items-center gap-4">
          {onPageSizeChange && (
            <FilterSelect
              value={String(pageSize)}
              onValueChange={(value) => onPageSizeChange(Number(value))}
              options={[
                { value: '5', label: '5' },
                { value: '10', label: '10' },
                { value: '20', label: '20' },
                { value: '50', label: '50' },
                { value: '100', label: '100' },
              ]}
              triggerHeight="h-8"
              className="w-[70px]"
              placement="top"
            />
          )}

          <div className="flex items-center gap-1.5">
          <Button
            variant="outline"
            size="icon"
            onClick={handlePrevious}
            disabled={currentPage === 1}
            aria-label="Previous page"
            className={cn(
              'h-6 w-6 border-0 [&_svg]:!h-[14px] [&_svg]:!w-[14px]',
              'bg-pagination-bg text-pagination-color'
            )}
          >
            <ArrowLeft />
          </Button>

          {getPageNumbers.map((page, index) => {
            if (page === 'ellipsis') {
              return (
                <span
                  key={`ellipsis-${index}`}
                  className="px-2 text-sm text-table-text-color"
                >
                  ...
                </span>
              );
            }

            return (
              <Button
                key={page}
                variant={currentPage === page ? 'default' : 'outline'}
                size="sm"
                onClick={() => handlePageClick(page)}
                className={cn(
                  'h-8 w-8 min-w-8 p-0 cursor-pointer',
                  currentPage === page 
                    ? 'bg-pagination-page-active-bg text-white border-0 rounded-full' 
                    : 'bg-transparent text-table-text-color border-0 hover:bg-pagination-page-hover-bg hover:text-pagination-page-hover-text hover:rounded-full'
                )}
                aria-label={`Go to page ${page}`}
                aria-current={currentPage === page ? 'page' : undefined}
              >
                {page}
              </Button>
            );
          })}

          <Button
            variant="outline"
            size="icon"
            onClick={handleNext}
            disabled={currentPage === totalPages}
            aria-label="Next page"
            className={cn(
              'h-6 w-6 border-0 [&_svg]:!h-[14px] [&_svg]:!w-[14px]',
              'bg-pagination-bg text-pagination-color'
            )}
          >
            <ArrowRight />
          </Button>
        </div>
      </div>
      </div>
    );
  }
);

Pagination.displayName = 'Pagination';
