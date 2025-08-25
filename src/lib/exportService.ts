import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import { format, parseISO } from 'date-fns';
import { Expense, ExportOptions, ExportFilters, ExportPreview, ExpenseCategory } from '@/types';

class AdvancedExportService {
  private filterExpenses(expenses: Expense[], filters: ExportFilters): Expense[] {
    return expenses.filter(expense => {
      const expenseDate = parseISO(expense.date);
      
      if (filters.categories && filters.categories.length > 0) {
        if (!filters.categories.includes(expense.category)) {
          return false;
        }
      }
      
      if (filters.dateFrom) {
        const fromDate = parseISO(filters.dateFrom);
        if (expenseDate < fromDate) return false;
      }
      
      if (filters.dateTo) {
        const toDate = parseISO(filters.dateTo);
        if (expenseDate > toDate) return false;
      }
      
      return true;
    });
  }

  generatePreview(expenses: Expense[], filters: ExportFilters): ExportPreview {
    const filteredData = this.filterExpenses(expenses, filters);
    const uniqueCategories = Array.from(new Set(filteredData.map(e => e.category))) as ExpenseCategory[];
    
    return {
      data: filteredData,
      totalRecords: expenses.length,
      filteredRecords: filteredData.length,
      dateRange: {
        from: filters.dateFrom,
        to: filters.dateTo
      },
      categories: uniqueCategories
    };
  }

  private generateCSV(expenses: Expense[], includeHeaders: boolean = true): string {
    const headers = ['Date', 'Category', 'Amount', 'Description'];
    const rows = expenses.map(expense => [
      format(parseISO(expense.date), 'yyyy-MM-dd'),
      expense.category,
      expense.amount.toFixed(2),
      `"${expense.description.replace(/"/g, '""')}"`
    ]);
    
    const csvContent = includeHeaders 
      ? [headers, ...rows].map(row => row.join(',')).join('\n')
      : rows.map(row => row.join(',')).join('\n');
    
    return csvContent;
  }

  private generateJSON(expenses: Expense[]): string {
    const exportData = {
      exportedAt: new Date().toISOString(),
      totalRecords: expenses.length,
      data: expenses.map(expense => ({
        date: expense.date,
        category: expense.category,
        amount: expense.amount,
        description: expense.description,
        id: expense.id
      }))
    };
    
    return JSON.stringify(exportData, null, 2);
  }

  private generatePDF(expenses: Expense[], filename: string): void {
    const doc = new jsPDF();
    const pageWidth = doc.internal.pageSize.width;
    
    doc.setFontSize(18);
    doc.text('Expense Report', pageWidth / 2, 22, { align: 'center' });
    
    doc.setFontSize(12);
    doc.text(`Generated on: ${format(new Date(), 'PPP')}`, 14, 35);
    doc.text(`Total Records: ${expenses.length}`, 14, 42);
    
    const totalAmount = expenses.reduce((sum, expense) => sum + expense.amount, 0);
    doc.text(`Total Amount: $${totalAmount.toFixed(2)}`, 14, 49);
    
    const tableColumn = ['Date', 'Category', 'Amount', 'Description'];
    const tableRows = expenses.map(expense => [
      format(parseISO(expense.date), 'MMM dd, yyyy'),
      expense.category,
      `$${expense.amount.toFixed(2)}`,
      expense.description.length > 40 
        ? expense.description.substring(0, 37) + '...' 
        : expense.description
    ]);

    autoTable(doc, {
      head: [tableColumn],
      body: tableRows,
      startY: 60,
      styles: {
        fontSize: 10,
        cellPadding: 3,
      },
      headStyles: {
        fillColor: [66, 139, 202],
        textColor: [255, 255, 255],
        fontStyle: 'bold'
      },
      alternateRowStyles: {
        fillColor: [245, 245, 245]
      },
      columnStyles: {
        0: { cellWidth: 25 },
        1: { cellWidth: 30 },
        2: { cellWidth: 25 },
        3: { cellWidth: 'auto' }
      }
    });

    doc.save(`${filename}.pdf`);
  }

  async exportData(expenses: Expense[], options: ExportOptions): Promise<void> {
    const filteredExpenses = this.filterExpenses(expenses, options.filters);
    
    switch (options.format) {
      case 'csv':
        const csvContent = this.generateCSV(filteredExpenses, options.includeHeaders);
        this.downloadFile(csvContent, `${options.filename}.csv`, 'text/csv');
        break;
        
      case 'json':
        const jsonContent = this.generateJSON(filteredExpenses);
        this.downloadFile(jsonContent, `${options.filename}.json`, 'application/json');
        break;
        
      case 'pdf':
        this.generatePDF(filteredExpenses, options.filename);
        break;
        
      default:
        throw new Error(`Unsupported export format: ${options.format}`);
    }
  }

  private downloadFile(content: string, filename: string, mimeType: string): void {
    const blob = new Blob([content], { type: mimeType });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.URL.revokeObjectURL(url);
  }
}

export const exportService = new AdvancedExportService();