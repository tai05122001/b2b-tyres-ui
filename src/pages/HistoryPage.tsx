import * as React from 'react';
import { motion } from 'framer-motion';
import { CircleDot, FileText } from 'lucide-react';
import { Breadcrumb } from '@/components/common/Breadcrumb';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/common/Tabs';
import { TyreHistoryTable } from '@/components/history/TyreHistoryTable';
import { RealEstateHistoryTable } from '@/components/history/RealEstateHistoryTable';
import { mockTyreSendHistory, mockRealEstateHistory } from '@/data/mockHistory';
import type { 
  TyreSendHistory, 
  TyreSendHistoryFilters,
  RealEstateHistory,
  RealEstateHistoryFilters
} from '@/types';

const HistoryPage: React.FC = () => {
  // Tyres History State
  const [tyrePage, setTyrePage] = React.useState<number>(1);
  const [tyrePageSize, setTyrePageSize] = React.useState<number>(10);
  const [tyreFilters, setTyreFilters] = React.useState<TyreSendHistoryFilters>({});
  const [tyreSearchValue, setTyreSearchValue] = React.useState<string>('');
  const [tyreFilteredData, setTyreFilteredData] = React.useState<TyreSendHistory[]>(mockTyreSendHistory);
  const [tyreSortBy, setTyreSortBy] = React.useState<string | undefined>('sent_at');
  const [tyreSortDirection, setTyreSortDirection] = React.useState<'asc' | 'desc' | null>('desc');

  // Real Estate History State
  const [rePage, setRePage] = React.useState<number>(1);
  const [rePageSize, setRePageSize] = React.useState<number>(10);
  const [reFilters, setReFilters] = React.useState<RealEstateHistoryFilters>({});
  const [reSearchValue, setReSearchValue] = React.useState<string>('');
  const [reFilteredData, setReFilteredData] = React.useState<RealEstateHistory[]>(mockRealEstateHistory);
  const [reSortBy, setReSortBy] = React.useState<string | undefined>('sent_at');
  const [reSortDirection, setReSortDirection] = React.useState<'asc' | 'desc' | null>('desc');

  const [isLoading] = React.useState<boolean>(false);

  // Apply filters and sorting for Tyres
  React.useEffect(() => {
    let filtered = [...mockTyreSendHistory];
    if (tyreSearchValue) {
      const s = tyreSearchValue.toLowerCase();
      filtered = filtered.filter(i => 
        i.customer_name.toLowerCase().includes(s) || 
        i.customer_email.toLowerCase().includes(s)
      );
    }
    if (tyreFilters.source) filtered = filtered.filter(i => i.source === tyreFilters.source);
    
    if (tyreSortBy && tyreSortDirection) {
      filtered.sort((a, b) => {
        const aVal = a[tyreSortBy as keyof TyreSendHistory];
        const bVal = b[tyreSortBy as keyof TyreSendHistory];
        if (aVal < bVal) return tyreSortDirection === 'asc' ? -1 : 1;
        if (aVal > bVal) return tyreSortDirection === 'asc' ? 1 : -1;
        return 0;
      });
    }
    setTyreFilteredData(filtered);
    setTyrePage(1);
  }, [tyreFilters, tyreSearchValue, tyreSortBy, tyreSortDirection]);

  // Apply filters and sorting for Real Estate
  React.useEffect(() => {
    let filtered = [...mockRealEstateHistory];
    if (reSearchValue) {
      const s = reSearchValue.toLowerCase();
      filtered = filtered.filter(i => 
        i.customer_name.toLowerCase().includes(s) || 
        i.customer_email.toLowerCase().includes(s)
      );
    }
    if (reFilters.source) filtered = filtered.filter(i => i.source === reFilters.source);

    if (reSortBy && reSortDirection) {
      filtered.sort((a, b) => {
        const aVal = a[reSortBy as keyof RealEstateHistory];
        const bVal = b[reSortBy as keyof RealEstateHistory];
        if (aVal < bVal) return reSortDirection === 'asc' ? -1 : 1;
        if (aVal > bVal) return reSortDirection === 'asc' ? 1 : -1;
        return 0;
      });
    }
    setReFilteredData(filtered);
    setRePage(1);
  }, [reFilters, reSearchValue, reSortBy, reSortDirection]);

  const breadcrumbItems = React.useMemo(() => [{ label: 'History' }], []);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="py-6 space-y-4"
    >
      <div className="flex items-center justify-between">
        <h1 className="text-lg font-bold text-foreground">Send History</h1>
        <Breadcrumb items={breadcrumbItems} />
      </div>

      <Tabs defaultValue="tyres" className="w-full">
        <TabsContent value="tyres" className="mt-0">
          <TyreHistoryTable
            data={tyreFilteredData.slice((tyrePage - 1) * tyrePageSize, tyrePage * tyrePageSize)}
            isLoading={isLoading}
            searchValue={tyreSearchValue}
            onSearchChange={setTyreSearchValue}
            currentPage={tyrePage}
            totalPages={Math.ceil(tyreFilteredData.length / tyrePageSize)}
            totalRecords={tyreFilteredData.length}
            pageSize={tyrePageSize}
            onPageChange={setTyrePage}
            onPageSizeChange={setTyrePageSize}
            filters={tyreFilters}
            onFiltersChange={setTyreFilters}
            sortBy={tyreSortBy}
            sortDirection={tyreSortDirection}
            onSort={(key) => {
              if (tyreSortBy === key) {
                setTyreSortDirection(tyreSortDirection === 'asc' ? 'desc' : tyreSortDirection === 'desc' ? null : 'asc');
              } else {
                setTyreSortBy(key);
                setTyreSortDirection('asc');
              }
            }}
            tabs={
              <TabsList className="mb-0">
                <TabsTrigger value="tyres" label="Tyre Send History" icon={CircleDot} />
                <TabsTrigger value="real-estate" label="Real Estate Document History" icon={FileText} />
              </TabsList>
            }
          />
        </TabsContent>

        <TabsContent value="real-estate" className="mt-0">
          <RealEstateHistoryTable
            data={reFilteredData.slice((rePage - 1) * rePageSize, rePage * rePageSize)}
            isLoading={isLoading}
            searchValue={reSearchValue}
            onSearchChange={setReSearchValue}
            currentPage={rePage}
            totalPages={Math.ceil(reFilteredData.length / rePageSize)}
            totalRecords={reFilteredData.length}
            pageSize={rePageSize}
            onPageChange={setRePage}
            onPageSizeChange={setRePageSize}
            filters={reFilters}
            onFiltersChange={setReFilters}
            sortBy={reSortBy}
            sortDirection={reSortDirection}
            onSort={(key) => {
              if (reSortBy === key) {
                setReSortDirection(reSortDirection === 'asc' ? 'desc' : reSortDirection === 'desc' ? null : 'asc');
              } else {
                setReSortBy(key);
                setReSortDirection('asc');
              }
            }}
            tabs={
              <TabsList className="mb-0">
                <TabsTrigger value="tyres" label="Tyre Send History" icon={CircleDot} />
                <TabsTrigger value="real-estate" label="Real Estate Document History" icon={FileText} />
              </TabsList>
            }
          />
        </TabsContent>
      </Tabs>
    </motion.div>
  );
};

HistoryPage.displayName = 'HistoryPage';

export default HistoryPage;
