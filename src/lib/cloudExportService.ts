import QRCode from 'qrcode';
import { v4 as uuidv4 } from 'uuid';
import { format } from 'date-fns';
import { 
  Expense, 
  ExportTemplate, 
  CloudService, 
  ExportHistory, 
  ShareableLink, 
  ScheduledExport, 
  CloudExportOptions, 
  CloudExportTemplate,
  CloudExportMethod,
  ExportStatus,
  SyncStatus
} from '@/types';

class CloudExportService {
  private mockDelay = (ms: number) => new Promise(resolve => setTimeout(resolve, ms));

  // Predefined export templates
  getExportTemplates(): ExportTemplate[] {
    return [
      {
        id: 'tax-report',
        name: 'Tax Report',
        description: 'Formatted report for tax filing with expense categorization',
        type: 'tax-report',
        fields: ['date', 'category', 'amount', 'description', 'taxDeductible'],
        filters: { dateRange: true, categories: ['Fuel/Transport', 'Giving/Taxes', 'Other'] },
        format: 'pdf',
        customizable: false
      },
      {
        id: 'monthly-summary',
        name: 'Monthly Summary',
        description: 'Comprehensive monthly expense overview with analytics',
        type: 'monthly-summary',
        fields: ['date', 'category', 'amount', 'description', 'monthlyTotal'],
        filters: { dateRange: true },
        format: 'xlsx',
        customizable: true
      },
      {
        id: 'category-analysis',
        name: 'Category Analysis',
        description: 'Deep dive into spending patterns by category',
        type: 'category-analysis',
        fields: ['category', 'amount', 'percentage', 'trend', 'budget'],
        format: 'csv',
        customizable: true
      },
      {
        id: 'custom',
        name: 'Custom Export',
        description: 'Build your own export with custom fields and formatting',
        type: 'custom',
        fields: ['date', 'category', 'amount', 'description'],
        format: 'csv',
        customizable: true
      }
    ];
  }

  // Cloud service integrations
  getCloudServices(): CloudService[] {
    return [
      {
        id: 'google-sheets',
        name: 'Google Sheets',
        icon: 'sheets',
        connected: true,
        syncStatus: 'synced',
        lastSync: new Date(Date.now() - 1000 * 60 * 15).toISOString(), // 15 minutes ago
        features: ['Real-time sync', 'Collaborative editing', 'Auto-formulas']
      },
      {
        id: 'dropbox',
        name: 'Dropbox',
        icon: 'dropbox',
        connected: true,
        syncStatus: 'synced',
        lastSync: new Date(Date.now() - 1000 * 60 * 60 * 2).toISOString(), // 2 hours ago
        features: ['File backup', 'Version history', 'Team sharing']
      },
      {
        id: 'onedrive',
        name: 'Microsoft OneDrive',
        icon: 'onedrive',
        connected: false,
        syncStatus: 'disconnected',
        features: ['Office integration', 'Large file storage', 'Enterprise security']
      },
      {
        id: 'email',
        name: 'Email',
        icon: 'mail',
        connected: true,
        syncStatus: 'synced',
        lastSync: new Date().toISOString(),
        features: ['Automatic delivery', 'Multiple recipients', 'Scheduling']
      }
    ];
  }

  // Mock export history data
  getExportHistory(): ExportHistory[] {
    return [
      {
        id: '1',
        template: 'monthly-summary',
        method: 'google-sheets',
        status: 'completed',
        createdAt: new Date(Date.now() - 1000 * 60 * 60 * 24).toISOString(),
        completedAt: new Date(Date.now() - 1000 * 60 * 60 * 24 + 30000).toISOString(),
        destination: 'Monthly Expenses - December 2024',
        recordCount: 127,
        fileSize: '2.3 MB',
        shareLink: 'https://docs.google.com/spreadsheets/d/abc123'
      },
      {
        id: '2',
        template: 'tax-report',
        method: 'email',
        status: 'completed',
        createdAt: new Date(Date.now() - 1000 * 60 * 60 * 48).toISOString(),
        completedAt: new Date(Date.now() - 1000 * 60 * 60 * 48 + 45000).toISOString(),
        destination: 'john@example.com, accountant@taxfirm.com',
        recordCount: 89,
        fileSize: '1.8 MB'
      },
      {
        id: '3',
        template: 'category-analysis',
        method: 'dropbox',
        status: 'processing',
        createdAt: new Date(Date.now() - 1000 * 60 * 15).toISOString(),
        destination: '/Exports/Category Analysis 2024.csv',
        recordCount: 234
      }
    ];
  }

  // Generate shareable link with QR code
  async generateShareableLink(expenses: Expense[], options: { 
    isPublic: boolean; 
    password?: string; 
    expiresIn: number; 
  }): Promise<ShareableLink> {
    await this.mockDelay(1000);
    
    const id = uuidv4();
    const url = `https://expensetracker.app/share/${id}`;
    const expiresAt = new Date(Date.now() + options.expiresIn * 60 * 60 * 1000).toISOString();
    
    const qrCodeDataUrl = await QRCode.toDataURL(url, {
      width: 256,
      margin: 2,
      color: { dark: '#1f2937', light: '#ffffff' }
    });

    return {
      id,
      url,
      qrCode: qrCodeDataUrl,
      expiresAt,
      accessCount: 0,
      isPublic: options.isPublic,
      password: options.password
    };
  }

  // Simulate email export
  async exportToEmail(expenses: Expense[], recipients: string[], template: ExportTemplate): Promise<void> {
    await this.mockDelay(2000);
    
    console.log(`Sending export to: ${recipients.join(', ')}`);
    console.log(`Template: ${template.name}`);
    console.log(`Records: ${expenses.length}`);
    
    // In a real app, this would integrate with an email service like SendGrid
    return Promise.resolve();
  }

  // Simulate Google Sheets integration
  async exportToGoogleSheets(expenses: Expense[], sheetName: string, template: ExportTemplate): Promise<string> {
    await this.mockDelay(3000);
    
    console.log(`Creating Google Sheet: ${sheetName}`);
    console.log(`Using template: ${template.name}`);
    console.log(`Exporting ${expenses.length} records`);
    
    // Mock Google Sheets URL
    return `https://docs.google.com/spreadsheets/d/${uuidv4()}`;
  }

  // Simulate cloud storage export
  async exportToCloudStorage(
    expenses: Expense[], 
    service: 'dropbox' | 'onedrive', 
    path: string,
    template: ExportTemplate
  ): Promise<void> {
    await this.mockDelay(2500);
    
    console.log(`Uploading to ${service}: ${path}`);
    console.log(`Template: ${template.name}`);
    console.log(`Records: ${expenses.length}`);
    
    return Promise.resolve();
  }

  // Create scheduled export
  async createScheduledExport(options: CloudExportOptions): Promise<ScheduledExport> {
    await this.mockDelay(500);
    
    const nextRun = this.calculateNextRun(options.schedule!.frequency, options.schedule!.startDate);
    
    return {
      id: uuidv4(),
      template: options.template,
      method: options.method,
      destination: options.destination || 'Unknown',
      frequency: options.schedule!.frequency,
      nextRun,
      enabled: true
    };
  }

  // Get scheduled exports
  getScheduledExports(): ScheduledExport[] {
    return [
      {
        id: '1',
        template: 'monthly-summary',
        method: 'google-sheets',
        destination: 'Monthly Reports Sheet',
        frequency: 'monthly',
        nextRun: new Date(Date.now() + 1000 * 60 * 60 * 24 * 7).toISOString(),
        enabled: true,
        lastRun: new Date(Date.now() - 1000 * 60 * 60 * 24 * 30).toISOString()
      },
      {
        id: '2',
        template: 'tax-report',
        method: 'email',
        destination: 'accountant@taxfirm.com',
        frequency: 'quarterly',
        nextRun: new Date(Date.now() + 1000 * 60 * 60 * 24 * 45).toISOString(),
        enabled: true
      }
    ];
  }

  // Process export with status tracking
  async processExport(expenses: Expense[], options: CloudExportOptions): Promise<ExportHistory> {
    const exportRecord: ExportHistory = {
      id: uuidv4(),
      template: options.template,
      method: options.method,
      status: 'pending',
      createdAt: new Date().toISOString(),
      destination: options.destination || 'Unknown',
      recordCount: expenses.length
    };

    // Simulate processing
    await this.mockDelay(500);
    exportRecord.status = 'processing';

    try {
      switch (options.method) {
        case 'email':
          if (options.emailRecipients) {
            const template = this.getExportTemplates().find(t => t.type === options.template)!;
            await this.exportToEmail(expenses, options.emailRecipients, template);
          }
          break;
        
        case 'google-sheets':
          const template = this.getExportTemplates().find(t => t.type === options.template)!;
          const sheetUrl = await this.exportToGoogleSheets(expenses, 'Export ' + format(new Date(), 'yyyy-MM-dd'), template);
          exportRecord.shareLink = sheetUrl;
          break;
        
        case 'dropbox':
        case 'onedrive':
          const cloudTemplate = this.getExportTemplates().find(t => t.type === options.template)!;
          await this.exportToCloudStorage(expenses, options.method, options.destination || '/export.csv', cloudTemplate);
          break;
      }

      exportRecord.status = 'completed';
      exportRecord.completedAt = new Date().toISOString();
      exportRecord.fileSize = this.calculateFileSize(expenses.length);

    } catch (error) {
      exportRecord.status = 'failed';
      exportRecord.error = 'Export failed due to connection issues';
    }

    return exportRecord;
  }

  // Utility methods
  private calculateNextRun(frequency: string, startDate: string): string {
    const start = new Date(startDate);
    const now = new Date();
    
    switch (frequency) {
      case 'daily':
        return new Date(now.getTime() + 24 * 60 * 60 * 1000).toISOString();
      case 'weekly':
        return new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000).toISOString();
      case 'monthly':
        return new Date(now.getFullYear(), now.getMonth() + 1, start.getDate()).toISOString();
      case 'quarterly':
        return new Date(now.getFullYear(), now.getMonth() + 3, start.getDate()).toISOString();
      default:
        return new Date(now.getTime() + 24 * 60 * 60 * 1000).toISOString();
    }
  }

  private calculateFileSize(recordCount: number): string {
    const bytesPerRecord = 150; // Rough estimate
    const totalBytes = recordCount * bytesPerRecord;
    
    if (totalBytes < 1024) return `${totalBytes} B`;
    if (totalBytes < 1024 * 1024) return `${(totalBytes / 1024).toFixed(1)} KB`;
    return `${(totalBytes / (1024 * 1024)).toFixed(1)} MB`;
  }
}

export const cloudExportService = new CloudExportService();