/**
 * Generate CSV sample file for customer import
 * Based on backend format:
 * - Header: customerCode,name,email,phone,whatsappNumber,address,companyName,taxCode,contactPerson,notes
 * - Required: customerCode, name
 * - Optional: email, phone, whatsappNumber, address, companyName, taxCode, contactPerson, notes
 */

export interface CSVSampleRow {
  customerCode: string;
  countryDialCode?: string; // Country dial code (e.g., 84, 44, 1)
  name: string;
  email?: string;
  phone?: string;
  whatsappNumber?: string;
  address?: string;
  companyName?: string;
  taxCode?: string;
  contactPerson?: string;
  notes?: string;
  country?: string; // Country name (e.g., Vietnam, United Kingdom)
}

/**
 * Convert CSV data to CSV string format
 * Handles escaping commas and quotes in values
 */
const escapeCSVValue = (value: string | undefined): string => {
  if (!value) return '';
  
  // If value contains comma, quote, or newline, wrap in quotes and escape quotes
  if (value.includes(',') || value.includes('"') || value.includes('\n')) {
    return `"${value.replace(/"/g, '""')}"`;
  }
  
  return value;
};

/**
 * Convert array of rows to CSV string
 */
const convertToCSV = (rows: CSVSampleRow[]): string => {
  // Header row with countryDialCode and country at the end
  const header = [
    'customerCode',
    'name',
    'email',
    'phone',
    'whatsappNumber',
    'address',
    'companyName',
    'taxCode',
    'contactPerson',
    'notes',
    'countryDialCode',
    'country',
  ].join(',');

  // Data rows
  const dataRows = rows.map((row) => {
    return [
      escapeCSVValue(row.customerCode),
      escapeCSVValue(row.name),
      escapeCSVValue(row.email),
      escapeCSVValue(row.phone),
      escapeCSVValue(row.whatsappNumber),
      escapeCSVValue(row.address),
      escapeCSVValue(row.companyName),
      escapeCSVValue(row.taxCode),
      escapeCSVValue(row.contactPerson),
      escapeCSVValue(row.notes),
      escapeCSVValue(row.countryDialCode),
      escapeCSVValue(row.country),
    ].join(',');
  });

  return [header, ...dataRows].join('\n');
};

/**
 * Generate sample CSV data for customer import
 * @returns Array of sample customer rows
 */
export const generateCustomerCSVSample = (): CSVSampleRow[] => {
  return [
    {
      customerCode: 'CUST00001',
      name: 'John Doe',
      email: 'john.doe@example.com',
      phone: '+84123456789',
      whatsappNumber: '+84123456789',
      address: '123 Main Street, Ho Chi Minh City',
      companyName: 'ABC Company Ltd',
      taxCode: '1234567890',
      contactPerson: 'John Doe',
      notes: 'VIP Customer',
      countryDialCode: '84', // Vietnam
      country: 'Vietnam',
    },
    {
      customerCode: 'CUST00002',
      name: 'Jane Smith',
      email: 'jane.smith@example.com',
      phone: '+84987654321',
      whatsappNumber: '+84987654321',
      address: '456 Business Avenue, Hanoi',
      companyName: 'XYZ Corporation',
      taxCode: '0987654321',
      contactPerson: 'Jane Smith',
      notes: 'Regular customer',
      countryDialCode: '84', // Vietnam
      country: 'Vietnam',
    },
    {
      customerCode: 'CUST00003',
      name: 'Bob Johnson',
      email: 'bob.johnson@example.com',
      phone: '+84111222333',
      address: '789 Industrial Road, Da Nang',
      companyName: 'DEF Industries',
      taxCode: '1122334455',
      contactPerson: 'Bob Johnson',
      countryDialCode: '84', // Vietnam
      country: 'Vietnam',
    },
  ];
};

/**
 * Convert array of rows to CSV string without customerCode column
 */
const convertToCSVWithoutCustomerCode = (rows: Omit<CSVSampleRow, 'customerCode'>[]): string => {
  // Header row without customerCode, with countryDialCode and country at the end
  const header = [
    'name',
    'email',
    'phone',
    'whatsappNumber',
    'address',
    'companyName',
    'taxCode',
    'contactPerson',
    'notes',
    'countryDialCode',
    'country',
  ].join(',');

  // Data rows without customerCode
  const dataRows = rows.map((row) => {
    return [
      escapeCSVValue(row.name),
      escapeCSVValue(row.email),
      escapeCSVValue(row.phone),
      escapeCSVValue(row.whatsappNumber),
      escapeCSVValue(row.address),
      escapeCSVValue(row.companyName),
      escapeCSVValue(row.taxCode),
      escapeCSVValue(row.contactPerson),
      escapeCSVValue(row.notes),
      escapeCSVValue(row.countryDialCode),
      escapeCSVValue(row.country),
    ].join(',');
  });

  return [header, ...dataRows].join('\n');
};

/**
 * Generate sample CSV data without customerCode
 * @returns Array of sample customer rows without customerCode
 */
export const generateCustomerCSVSampleWithoutCode = (): Omit<CSVSampleRow, 'customerCode'>[] => {
  return [
    {
      name: 'John Doe',
      email: 'john.doe@example.com',
      phone: '+84123456789',
      whatsappNumber: '+84123456789',
      address: '123 Main Street, Ho Chi Minh City',
      companyName: 'ABC Company Ltd',
      taxCode: '1234567890',
      contactPerson: 'John Doe',
      notes: 'VIP Customer',
      countryDialCode: '84', // Vietnam
      country: 'Vietnam',
    },
    {
      name: 'Jane Smith',
      email: 'jane.smith@example.com',
      phone: '+84987654321',
      whatsappNumber: '+84987654321',
      address: '456 Business Avenue, Hanoi',
      companyName: 'XYZ Corporation',
      taxCode: '0987654321',
      contactPerson: 'Jane Smith',
      notes: 'Regular customer',
      countryDialCode: '84', // Vietnam
      country: 'Vietnam',
    },
    {
      name: 'Bob Johnson',
      email: 'bob.johnson@example.com',
      phone: '+44123456789',
      address: '789 Industrial Road, London',
      companyName: 'DEF Industries',
      taxCode: '1122334455',
      contactPerson: 'Bob Johnson',
      countryDialCode: '44', // United Kingdom
      country: 'United Kingdom',
    },
  ];
};

/**
 * Download CSV sample file
 * @param filename - Name of the file to download (default: 'customer-import-sample.csv')
 */
export const downloadCustomerCSVSample = (filename = 'customer-import-sample.csv'): void => {
  const sampleData = generateCustomerCSVSample();
  const csvContent = convertToCSV(sampleData);
  
  // Add BOM for UTF-8 to ensure Excel opens it correctly
  const BOM = '\uFEFF';
  const blob = new Blob([BOM + csvContent], { type: 'text/csv;charset=utf-8;' });
  
  // Create download link
  const link = document.createElement('a');
  const url = URL.createObjectURL(blob);
  
  link.setAttribute('href', url);
  link.setAttribute('download', filename);
  link.style.visibility = 'hidden';
  
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  
  // Clean up
  URL.revokeObjectURL(url);
};

/**
 * Download CSV sample file without customerCode column
 * @param filename - Name of the file to download (default: 'customer-import-sample.csv')
 */
export const downloadCustomerCSVSampleWithoutCode = (filename = 'customer-import-sample.csv'): void => {
  const sampleData = generateCustomerCSVSampleWithoutCode();
  const csvContent = convertToCSVWithoutCustomerCode(sampleData);
  
  // Add BOM for UTF-8 to ensure Excel opens it correctly
  const BOM = '\uFEFF';
  const blob = new Blob([BOM + csvContent], { type: 'text/csv;charset=utf-8;' });
  
  // Create download link
  const link = document.createElement('a');
  const url = URL.createObjectURL(blob);
  
  link.setAttribute('href', url);
  link.setAttribute('download', filename);
  link.style.visibility = 'hidden';
  
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  
  // Clean up
  URL.revokeObjectURL(url);
};

