import * as React from 'react';
import { BaseModal } from '@/components/common/BaseModal';
import { Button } from '@/components/ui/button';
import { LoadingButton } from '@/components/common/LoadingButton';
import { ModalCancelButton } from '@/components/common/ModalCancelButton';
import { Upload, FileText, X, AlertCircle, CheckCircle2, XCircle, Download } from 'lucide-react';
import { toast } from 'sonner';
import { useImportCustomersFromCSV } from '@/hooks/useCustomerService';
import type { ImportCSVResponse } from '@/services/customerService';
import { downloadCustomerCSVSample } from '@/utils/csvSampleGenerator';

export interface ImportCSVCustomerModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess?: () => void;
}

export const ImportCSVCustomerModal: React.FC<ImportCSVCustomerModalProps> = ({
  open,
  onOpenChange,
  onSuccess,
}) => {
  const [file, setFile] = React.useState<File | null>(null);
  const [importResult, setImportResult] = React.useState<ImportCSVResponse | null>(null);
  const fileInputRef = React.useRef<HTMLInputElement>(null);

  // Mutation for importing customers from CSV using hook
  const importMutation = useImportCustomersFromCSV({
    onSuccess: (response) => {
      setImportResult(response);
      
      if (response.failedCount === 0) {
        toast.success(
          `Đã import thành công ${response.successCount} khách hàng từ file ${file?.name || ''}`
        );
        
        // Close modal first
        handleClose();
        
        // Then call onSuccess callback to reset table state
        onSuccess?.();
      } else if (response.successCount > 0) {
        toast.warning(
          `Đã import thành công ${response.successCount} khách hàng, ${response.failedCount} khách hàng thất bại`
        );
        
        // Close modal first
        handleClose();
        
        // Then call onSuccess callback to reset table state
        onSuccess?.();
      } else {
        toast.error(`Import thất bại: ${response.failedCount} khách hàng không thể import`);
      }
    },
  });

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      if (selectedFile.type !== 'text/csv' && !selectedFile.name.endsWith('.csv')) {
        toast.error('Vui lòng chỉ chọn file định dạng .csv');
        return;
      }
      // Check file size (25MB max)
      const maxSize = 25 * 1024 * 1024; // 25MB
      if (selectedFile.size > maxSize) {
        toast.error('Dung lượng file tối đa 25MB');
        return;
      }
      setFile(selectedFile);
      setImportResult(null); // Reset previous result
    }
  };

  const handleUpload = () => {
    if (!file) return;
    setImportResult(null);
    importMutation.mutate(file);
  };

  const handleClose = () => {
    if (!importMutation.isPending) {
      setFile(null);
      setImportResult(null);
      onOpenChange(false);
    }
  };

  const footer = (
    <div className="flex items-center justify-end gap-2">
      <ModalCancelButton onClick={handleClose} isLoading={importMutation.isPending}>
        Đóng
      </ModalCancelButton>
      <LoadingButton
        onClick={handleUpload}
        isLoading={importMutation.isPending}
        loadingText="Đang xử lý..."
        disabled={!file}
        className="rounded-[4px] min-w-[120px]"
      >
        Bắt đầu Import
      </LoadingButton>
    </div>
  );

  return (
    <BaseModal
      open={open}
      onOpenChange={handleClose}
      title="Import khách hàng từ CSV"
      footer={footer}
      size="md"
    >
      <div className="space-y-6">
        <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-100 dark:border-blue-800 p-4 rounded-md flex gap-3">
          <AlertCircle className="h-5 w-5 text-blue-600 dark:text-blue-400 shrink-0 mt-0.5" />
          <div className="text-sm text-blue-700 dark:text-blue-300">
            <p className="font-semibold mb-1">Hướng dẫn CSV Format:</p>
            <ul className="list-disc pl-4 space-y-1">
              <li>Header row: customerCode,name,email,phone,whatsappNumber,address,companyName,taxCode,contactPerson,notes,countryDialCode,country</li>
              <li>Các cột bắt buộc: <strong>customerCode</strong>, <strong>name</strong></li>
              <li>Các cột tùy chọn: email, phone, whatsappNumber, address, companyName, taxCode, contactPerson, notes, countryDialCode, country</li>
              <li>Encoding: UTF-8</li>
              <li>Dung lượng file tối đa 5MB</li>
            </ul>
          </div>
        </div>

        {file === null ? (
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="w-full border-2 border-dashed border-muted-foreground/25 rounded-lg p-10 flex flex-col items-center justify-center gap-3 cursor-pointer hover:bg-accent/50 transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
          >
            <div className="h-12 w-12 rounded-full bg-muted flex items-center justify-center">
              <Upload className="h-6 w-6 text-muted-foreground" />
            </div>
            <div className="text-center">
              <p className="text-sm font-medium">Click để chọn file CSV</p>
              <p className="text-xs text-muted-foreground mt-1">hoặc kéo thả file vào đây</p>
            </div>
            <input 
              type="file" 
              ref={fileInputRef}
              onChange={handleFileChange}
              accept=".csv"
              className="hidden"
            />
          </button>
        ) : (
          <div className="border rounded-lg p-4 flex items-center justify-between bg-accent/30">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded bg-blue-100 dark:bg-blue-900/40 flex items-center justify-center">
                <FileText className="h-5 w-5 text-blue-600 dark:text-blue-400" />
              </div>
              <div>
                <p className="text-sm font-medium truncate max-w-[200px]">{file.name}</p>
                <p className="text-xs text-muted-foreground">{(file.size / 1024).toFixed(2)} KB</p>
              </div>
            </div>
            <Button 
              type="button" 
              variant="ghost" 
              size="icon" 
              onClick={() => setFile(null)}
              className="h-8 w-8 text-muted-foreground hover:text-foreground"
            >
              <X className="h-4 w-4" />
            </Button>
          </div>
        )}

        {importResult && (
          <div className="border rounded-lg p-4 space-y-3">
            <div className="flex items-center justify-between">
              <h4 className="font-semibold text-sm">Kết quả Import:</h4>
              <div className="flex items-center gap-4 text-sm">
                <div className="flex items-center gap-1.5 text-success">
                  <CheckCircle2 className="h-4 w-4" />
                  <span>Thành công: {importResult.successCount}</span>
                </div>
                {importResult.failedCount > 0 && (
                  <div className="flex items-center gap-1.5 text-error">
                    <XCircle className="h-4 w-4" />
                    <span>Thất bại: {importResult.failedCount}</span>
                  </div>
                )}
              </div>
            </div>
            {importResult.errors && importResult.errors.length > 0 && (
              <div className="max-h-48 overflow-y-auto space-y-2">
                <p className="text-xs font-medium text-muted-foreground">Chi tiết lỗi:</p>
                <div className="space-y-1.5">
                  {importResult.errors.map((error) => (
                    <div
                      key={`error-${error.rowNumber}-${error.customerCode || 'no-code'}`}
                      className="text-xs p-2 bg-error/10 border border-error/20 rounded text-error-foreground"
                    >
                      <span className="font-medium">Dòng {error.rowNumber}:</span>{' '}
                      {error.customerCode && (
                        <span className="text-muted-foreground">({error.customerCode})</span>
                      )}{' '}
                      {error.errorMessage}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        <div className="text-center">
          <Button
            type="button"
            variant="link"
            onClick={() => {
              try {
                downloadCustomerCSVSample('customer-import-sample.csv');
                toast.success('Đã tải file mẫu thành công');
              } catch (error: unknown) {
                const errorMessage = error instanceof Error ? error.message : 'Không thể tải file mẫu';
                toast.error(errorMessage);
              }
            }}
            className="text-sm text-primary hover:underline font-medium h-auto p-0"
          >
            <Download className="h-4 w-4 mr-1.5 inline" />
            Tải file mẫu template.csv
          </Button>
        </div>
      </div>
    </BaseModal>
  );
};
