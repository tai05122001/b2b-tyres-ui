import * as React from 'react';
import { BaseModal } from '@/components/common/BaseModal';
import { Button } from '@/components/ui/button';
import { LoadingButton } from '@/components/common/LoadingButton';
import { ModalCancelButton } from '@/components/common/ModalCancelButton';
import { Upload, X, FileText, AlertCircle, Download, CheckCircle2, XCircle } from 'lucide-react';
import { toastSuccess, toastError } from '@/utils/toast';
import { downloadCustomerCSVSampleWithoutCode } from '@/utils/csvSampleGenerator';
import { useImportCustomersFromCSV } from '@/hooks/useCustomerService';
import type { ImportCSVResponse } from '@/services/customerService';

export interface ImportCSVModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess?: () => void;
}

export const ImportCSVModal: React.FC<ImportCSVModalProps> = ({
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
        // Show success toast first
        toastSuccess(
          `Successfully imported ${response.successCount} customers from ${file?.name || 'file'}`
        );
        
        handleClose();
        onSuccess?.();
      } else if (response.successCount > 0) {
        // Show warning toast first
        toastSuccess(
          `Đã import thành công ${response.successCount} khách hàng, ${response.failedCount} khách hàng thất bại`
        );
        
        handleClose();
        onSuccess?.();
      } else {
        toastError(`Import failed: ${response.failedCount} customers could not be imported`);
      }
    },
  });

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const selectedFile = e.target.files?.[0];
    if (selectedFile) {
      if (selectedFile.type !== 'text/csv' && !selectedFile.name.endsWith('.csv')) {
        toastError('Please select a valid CSV file');
        return;
      }
      // Check file size (25MB max)
      const maxSize = 25 * 1024 * 1024; // 25MB
      if (selectedFile.size > maxSize) {
        toastError('File size must not exceed 25MB');
        return;
      }
      setFile(selectedFile);
      setImportResult(null); // Reset previous result
    }
  };

  const handleRemoveFile = () => {
    setFile(null);
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleImport = () => {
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
        Cancel
      </ModalCancelButton>
      <LoadingButton
        onClick={handleImport}
        isLoading={importMutation.isPending}
        disabled={!file}
        loadingText="Importing..."
        className="rounded-[4px] min-w-[120px]"
      >
        <Upload className="h-4 w-4 mr-2" />
        Import Customers
      </LoadingButton>
    </div>
  );

  return (
    <BaseModal
      open={open}
      onOpenChange={handleClose}
      title="Import Customers from CSV"
      footer={footer}
      size="lg"
    >
      <div className="space-y-4 max-h-[calc(100vh-200px)] overflow-y-auto">
        <div className="bg-blue-50 dark:bg-blue-900/20 border border-blue-100 dark:border-blue-800 p-4 rounded-md flex gap-3">
          <AlertCircle className="h-5 w-5 text-blue-600 dark:text-blue-400 shrink-0 mt-0.5" />
          <div className="text-sm text-blue-700 dark:text-blue-300 flex-1 min-w-0">
            <p className="font-semibold mb-1">CSV Format Requirements:</p>
            <ul className="list-disc ml-4 space-y-1">
              <li className="break-words">
                Columns: <span className="font-mono text-xs">name,email,phone,whatsappNumber,address,companyName,taxCode,contactPerson,notes,countryDialCode,country</span>
              </li>
              <li>Required columns: <strong>name</strong></li>
              <li>Optional columns: email, phone, whatsappNumber, address, companyName, taxCode, contactPerson, notes, countryDialCode, country</li>
              <li>Encoding: UTF-8</li>
              <li>Maximum file size: 25MB</li>
            </ul>
          </div>
        </div>

        <div className="space-y-2">
          <label className="text-sm font-medium text-foreground">Select CSV File</label>
          {!file ? (
            <div 
              onClick={() => fileInputRef.current?.click()}
              className="border-2 border-dashed border-input hover:border-primary/50 hover:bg-accent/50 transition-all rounded-lg p-8 flex flex-col items-center justify-center cursor-pointer group"
            >
              <div className="h-12 w-12 rounded-full bg-muted flex items-center justify-center mb-3 group-hover:bg-primary/10 transition-colors">
                <Upload className="h-6 w-6 text-muted-foreground group-hover:text-primary transition-colors" />
              </div>
              <p className="text-sm font-medium">Click to upload or drag and drop</p>
              <p className="text-xs text-muted-foreground mt-1">CSV files only (max. 25MB)</p>
              <input 
                type="file" 
                ref={fileInputRef}
                onChange={handleFileChange}
                accept=".csv"
                className="hidden" 
              />
            </div>
          ) : (
            <div className="flex items-center gap-3 p-4 border rounded-lg bg-accent/30">
              <div className="h-10 w-10 rounded bg-blue-100 dark:bg-blue-900/30 flex items-center justify-center">
                <FileText className="h-6 w-6 text-blue-600 dark:text-blue-400" />
              </div>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium truncate">{file.name}</p>
                <p className="text-xs text-muted-foreground">{(file.size / 1024).toFixed(2)} KB</p>
              </div>
              <Button
                variant="ghost"
                size="icon"
                onClick={handleRemoveFile}
                className="h-8 w-8 text-muted-foreground hover:text-destructive"
              >
                <X className="h-4 w-4" />
              </Button>
            </div>
          )}
        </div>

        {importResult && (
          <div className="border rounded-lg p-4 space-y-3">
            <div className="flex items-center justify-between flex-wrap gap-2">
              <h4 className="font-semibold text-sm">Import Results:</h4>
              <div className="flex items-center gap-4 text-sm flex-wrap">
                <div className="flex items-center gap-1.5 text-success">
                  <CheckCircle2 className="h-4 w-4 shrink-0" />
                  <span>Success: {importResult.successCount}</span>
                </div>
                {importResult.failedCount > 0 && (
                  <div className="flex items-center gap-1.5 text-error">
                    <XCircle className="h-4 w-4 shrink-0" />
                    <span>Failed: {importResult.failedCount}</span>
                  </div>
                )}
              </div>
            </div>
            {importResult.errors && importResult.errors.length > 0 && (
              <div className="max-h-48 overflow-y-auto space-y-2">
                <p className="text-xs font-medium text-muted-foreground">Error Details:</p>
                <div className="space-y-1.5">
                  {importResult.errors.map((error) => (
                    <div
                      key={`error-${error.rowNumber}-${error.customerCode || 'no-code'}`}
                      className="text-xs p-2 bg-error/10 border border-error/20 rounded text-error-foreground break-words"
                    >
                      <span className="font-medium">Row {error.rowNumber}:</span>{' '}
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

        <div className="flex justify-center">
          <Button
            type="button"
            variant="link"
            onClick={() => {
              try {
                downloadCustomerCSVSampleWithoutCode('customer-import-sample.csv');
                toastSuccess('Sample CSV file downloaded successfully');
              } catch (error: unknown) {
                const errorMessage = error instanceof Error ? error.message : 'Failed to download sample file';
                toastError(errorMessage);
              }
            }}
            className="text-xs text-primary underline h-auto p-0"
          >
            <Download className="h-4 w-4 mr-1.5 inline" />
            Download Sample CSV Template
          </Button>
        </div>
      </div>
    </BaseModal>
  );
};
