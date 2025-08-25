'use client';

import React, { useState, useEffect } from 'react';
import { 
  X, 
  Cloud, 
  Mail, 
  Calendar, 
  History, 
  Share2, 
  Settings, 
  Zap,
  Loader2,
  CheckCircle,
  AlertCircle,
  Clock,
  ExternalLink,
  QrCode,
  Copy,
  Download
} from 'lucide-react';
import { format, formatDistanceToNow } from 'date-fns';
import QRCode from 'react-qr-code';
import { 
  Expense, 
  ExportTemplate, 
  CloudService, 
  ExportHistory, 
  ScheduledExport,
  ShareableLink,
  CloudExportOptions 
} from '@/types';
import { cloudExportService } from '@/lib/cloudExportService';

interface CloudExportDashboardProps {
  isOpen: boolean;
  onClose: () => void;
  expenses: Expense[];
}

type DashboardTab = 'export' | 'integrations' | 'history' | 'scheduled' | 'sharing';

export function CloudExportDashboard({ isOpen, onClose, expenses }: CloudExportDashboardProps) {
  const [activeTab, setActiveTab] = useState<DashboardTab>('export');
  const [templates, setTemplates] = useState<ExportTemplate[]>([]);
  const [cloudServices, setCloudServices] = useState<CloudService[]>([]);
  const [exportHistory, setExportHistory] = useState<ExportHistory[]>([]);
  const [scheduledExports, setScheduledExports] = useState<ScheduledExport[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [selectedTemplate, setSelectedTemplate] = useState<ExportTemplate | null>(null);
  const [shareableLink, setShareableLink] = useState<ShareableLink | null>(null);
  const [showQRCode, setShowQRCode] = useState(false);

  // Form states for different export methods
  const [emailRecipients, setEmailRecipients] = useState<string>('');
  const [selectedService, setSelectedService] = useState<string>('');
  const [scheduleFrequency, setScheduleFrequency] = useState<'daily' | 'weekly' | 'monthly' | 'quarterly'>('monthly');

  useEffect(() => {
    if (isOpen) {
      setTemplates(cloudExportService.getExportTemplates());
      setCloudServices(cloudExportService.getCloudServices());
      setExportHistory(cloudExportService.getExportHistory());
      setScheduledExports(cloudExportService.getScheduledExports());
    }
  }, [isOpen]);

  const handleExportToEmail = async () => {
    if (!selectedTemplate || !emailRecipients.trim()) return;
    
    setIsProcessing(true);
    try {
      const recipients = emailRecipients.split(',').map(email => email.trim());
      await cloudExportService.exportToEmail(expenses, recipients, selectedTemplate);
      
      // Add to history
      const newHistoryItem = await cloudExportService.processExport(expenses, {
        template: selectedTemplate.type,
        method: 'email',
        emailRecipients: recipients,
        destination: recipients.join(', ')
      });
      setExportHistory(prev => [newHistoryItem, ...prev]);
      
      alert('Export sent successfully!');
    } catch (error) {
      alert('Export failed. Please try again.');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleExportToGoogleSheets = async () => {
    if (!selectedTemplate) return;
    
    setIsProcessing(true);
    try {
      const sheetName = `${selectedTemplate.name} - ${format(new Date(), 'yyyy-MM-dd')}`;
      const sheetUrl = await cloudExportService.exportToGoogleSheets(expenses, sheetName, selectedTemplate);
      
      const newHistoryItem = await cloudExportService.processExport(expenses, {
        template: selectedTemplate.type,
        method: 'google-sheets',
        destination: sheetName
      });
      setExportHistory(prev => [newHistoryItem, ...prev]);
      
      alert('Export created in Google Sheets!');
    } catch (error) {
      alert('Export failed. Please try again.');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleGenerateShareableLink = async () => {
    setIsProcessing(true);
    try {
      const link = await cloudExportService.generateShareableLink(expenses, {
        isPublic: true,
        expiresIn: 24 // 24 hours
      });
      setShareableLink(link);
      setShowQRCode(true);
    } catch (error) {
      alert('Failed to generate shareable link.');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleCopyLink = async () => {
    if (shareableLink) {
      await navigator.clipboard.writeText(shareableLink.url);
      alert('Link copied to clipboard!');
    }
  };

  const getServiceIcon = (serviceId: string) => {
    switch (serviceId) {
      case 'google-sheets': return '📊';
      case 'dropbox': return '📦';
      case 'onedrive': return '☁️';
      case 'email': return '📧';
      default: return '🔗';
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'completed': return <CheckCircle className="h-4 w-4 text-green-500" />;
      case 'processing': return <Loader2 className="h-4 w-4 text-blue-500 animate-spin" />;
      case 'failed': return <AlertCircle className="h-4 w-4 text-red-500" />;
      case 'pending': return <Clock className="h-4 w-4 text-yellow-500" />;
      default: return <Clock className="h-4 w-4 text-gray-400" />;
    }
  };

  const getSyncStatusColor = (status: string) => {
    switch (status) {
      case 'synced': return 'text-green-500';
      case 'syncing': return 'text-blue-500';
      case 'error': return 'text-red-500';
      case 'disconnected': return 'text-gray-400';
      default: return 'text-gray-400';
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-6xl max-h-[90vh] overflow-hidden">
        {/* Header */}
        <div className="bg-gradient-to-r from-blue-600 via-purple-600 to-indigo-600 text-white p-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-white/20 rounded-lg">
                <Cloud className="h-6 w-6" />
              </div>
              <div>
                <h2 className="text-2xl font-bold">Cloud Export Hub</h2>
                <p className="text-blue-100">Connect, export, and share your data seamlessly</p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-2 hover:bg-white/20 rounded-lg transition-colors"
            >
              <X className="h-6 w-6" />
            </button>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="border-b border-gray-200">
          <nav className="flex space-x-8 px-6">
            {[
              { id: 'export', label: 'Quick Export', icon: Download },
              { id: 'integrations', label: 'Integrations', icon: Zap },
              { id: 'history', label: 'History', icon: History },
              { id: 'scheduled', label: 'Scheduled', icon: Calendar },
              { id: 'sharing', label: 'Sharing', icon: Share2 }
            ].map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                onClick={() => setActiveTab(id as DashboardTab)}
                className={`py-4 px-1 border-b-2 font-medium text-sm transition-colors flex items-center gap-2 ${
                  activeTab === id
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700'
                }`}
              >
                <Icon className="h-4 w-4" />
                {label}
              </button>
            ))}
          </nav>
        </div>

        {/* Content */}
        <div className="p-6 max-h-[60vh] overflow-y-auto">
          {/* Quick Export Tab */}
          {activeTab === 'export' && (
            <div className="space-y-6">
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Choose Export Template</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                  {templates.map(template => (
                    <div
                      key={template.id}
                      onClick={() => setSelectedTemplate(template)}
                      className={`p-4 border-2 rounded-xl cursor-pointer transition-all hover:shadow-lg ${
                        selectedTemplate?.id === template.id
                          ? 'border-blue-500 bg-blue-50'
                          : 'border-gray-200 hover:border-gray-300'
                      }`}
                    >
                      <h4 className="font-semibold text-gray-900 mb-2">{template.name}</h4>
                      <p className="text-sm text-gray-600 mb-3">{template.description}</p>
                      <div className="flex items-center justify-between text-xs">
                        <span className="px-2 py-1 bg-gray-100 rounded uppercase font-mono">
                          {template.format}
                        </span>
                        <span className="text-gray-500">
                          {template.customizable ? 'Customizable' : 'Fixed'}
                        </span>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {selectedTemplate && (
                <div className="bg-gray-50 rounded-xl p-6">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">Export Methods</h3>
                  
                  <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                    {/* Email Export */}
                    <div className="bg-white rounded-lg p-4 border border-gray-200">
                      <div className="flex items-center gap-2 mb-3">
                        <Mail className="h-5 w-5 text-blue-500" />
                        <h4 className="font-semibold">Email Export</h4>
                      </div>
                      <input
                        type="email"
                        placeholder="recipient@example.com, another@example.com"
                        value={emailRecipients}
                        onChange={(e) => setEmailRecipients(e.target.value)}
                        className="w-full p-3 border border-gray-300 rounded-lg mb-3 text-sm"
                      />
                      <button
                        onClick={handleExportToEmail}
                        disabled={isProcessing || !emailRecipients.trim()}
                        className="w-full bg-blue-600 text-white py-2 rounded-lg hover:bg-blue-700 disabled:bg-gray-300 transition-colors flex items-center justify-center gap-2"
                      >
                        {isProcessing ? <Loader2 className="h-4 w-4 animate-spin" /> : <Mail className="h-4 w-4" />}
                        Send via Email
                      </button>
                    </div>

                    {/* Google Sheets */}
                    <div className="bg-white rounded-lg p-4 border border-gray-200">
                      <div className="flex items-center gap-2 mb-3">
                        <span className="text-lg">📊</span>
                        <h4 className="font-semibold">Google Sheets</h4>
                      </div>
                      <p className="text-sm text-gray-600 mb-3">
                        Creates a new spreadsheet with live data and formulas
                      </p>
                      <button
                        onClick={handleExportToGoogleSheets}
                        disabled={isProcessing}
                        className="w-full bg-green-600 text-white py-2 rounded-lg hover:bg-green-700 disabled:bg-gray-300 transition-colors flex items-center justify-center gap-2"
                      >
                        {isProcessing ? <Loader2 className="h-4 w-4 animate-spin" /> : <span>📊</span>}
                        Export to Sheets
                      </button>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Integrations Tab */}
          {activeTab === 'integrations' && (
            <div className="space-y-6">
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Connected Services</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {cloudServices.map(service => (
                    <div key={service.id} className="bg-white border border-gray-200 rounded-xl p-6">
                      <div className="flex items-center justify-between mb-4">
                        <div className="flex items-center gap-3">
                          <span className="text-2xl">{getServiceIcon(service.id)}</span>
                          <div>
                            <h4 className="font-semibold text-gray-900">{service.name}</h4>
                            <p className={`text-sm font-medium ${getSyncStatusColor(service.syncStatus)}`}>
                              {service.syncStatus === 'synced' && service.lastSync && 
                                `Synced ${formatDistanceToNow(new Date(service.lastSync))} ago`}
                              {service.syncStatus === 'syncing' && 'Syncing...'}
                              {service.syncStatus === 'disconnected' && 'Not connected'}
                              {service.syncStatus === 'error' && 'Connection error'}
                            </p>
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          {service.syncStatus === 'syncing' && <Loader2 className="h-4 w-4 animate-spin text-blue-500" />}
                          <div className={`w-3 h-3 rounded-full ${
                            service.connected ? 'bg-green-400' : 'bg-gray-300'
                          }`} />
                        </div>
                      </div>
                      <div className="space-y-2 mb-4">
                        {service.features.map(feature => (
                          <div key={feature} className="flex items-center gap-2 text-sm text-gray-600">
                            <CheckCircle className="h-3 w-3 text-green-500" />
                            {feature}
                          </div>
                        ))}
                      </div>
                      <button className={`w-full py-2 rounded-lg font-medium transition-colors ${
                        service.connected
                          ? 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                          : 'bg-blue-600 text-white hover:bg-blue-700'
                      }`}>
                        {service.connected ? 'Manage Connection' : 'Connect Now'}
                      </button>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* History Tab */}
          {activeTab === 'history' && (
            <div className="space-y-6">
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Export History</h3>
                <div className="space-y-3">
                  {exportHistory.map(item => (
                    <div key={item.id} className="bg-white border border-gray-200 rounded-lg p-4">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          {getStatusIcon(item.status)}
                          <div>
                            <h4 className="font-semibold text-gray-900 capitalize">
                              {item.template.replace('-', ' ')} → {item.method.replace('-', ' ')}
                            </h4>
                            <p className="text-sm text-gray-600">{item.destination}</p>
                          </div>
                        </div>
                        <div className="text-right text-sm text-gray-500">
                          <div>{format(new Date(item.createdAt), 'MMM dd, yyyy HH:mm')}</div>
                          <div>{item.recordCount} records • {item.fileSize}</div>
                        </div>
                      </div>
                      {item.shareLink && (
                        <div className="mt-3 flex items-center gap-2">
                          <ExternalLink className="h-4 w-4 text-blue-500" />
                          <a 
                            href={item.shareLink} 
                            target="_blank" 
                            rel="noopener noreferrer"
                            className="text-blue-600 hover:underline text-sm"
                          >
                            Open in {item.method === 'google-sheets' ? 'Google Sheets' : 'Browser'}
                          </a>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Scheduled Tab */}
          {activeTab === 'scheduled' && (
            <div className="space-y-6">
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Scheduled Exports</h3>
                <div className="space-y-4">
                  {scheduledExports.map(schedule => (
                    <div key={schedule.id} className="bg-white border border-gray-200 rounded-lg p-4">
                      <div className="flex items-center justify-between">
                        <div>
                          <h4 className="font-semibold text-gray-900 capitalize">
                            {schedule.template.replace('-', ' ')} → {schedule.method.replace('-', ' ')}
                          </h4>
                          <p className="text-sm text-gray-600">{schedule.destination}</p>
                          <div className="flex items-center gap-4 mt-2 text-xs text-gray-500">
                            <span>Every {schedule.frequency}</span>
                            <span>Next: {format(new Date(schedule.nextRun), 'MMM dd, yyyy')}</span>
                            {schedule.lastRun && (
                              <span>Last: {formatDistanceToNow(new Date(schedule.lastRun))} ago</span>
                            )}
                          </div>
                        </div>
                        <div className="flex items-center gap-2">
                          <div className={`w-3 h-3 rounded-full ${
                            schedule.enabled ? 'bg-green-400' : 'bg-gray-300'
                          }`} />
                          <button className="text-blue-600 hover:text-blue-800 p-2">
                            <Settings className="h-4 w-4" />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* Sharing Tab */}
          {activeTab === 'sharing' && (
            <div className="space-y-6">
              <div>
                <h3 className="text-lg font-semibold text-gray-900 mb-4">Share Your Data</h3>
                
                {!shareableLink ? (
                  <div className="bg-white border border-gray-200 rounded-xl p-6">
                    <div className="text-center">
                      <Share2 className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                      <h4 className="text-lg font-semibold text-gray-900 mb-2">Generate Shareable Link</h4>
                      <p className="text-gray-600 mb-6">
                        Create a secure link to share your expense data with others. 
                        Links expire in 24 hours for security.
                      </p>
                      <button
                        onClick={handleGenerateShareableLink}
                        disabled={isProcessing}
                        className="bg-blue-600 text-white px-6 py-3 rounded-lg hover:bg-blue-700 disabled:bg-gray-300 transition-colors flex items-center gap-2 mx-auto"
                      >
                        {isProcessing ? (
                          <Loader2 className="h-4 w-4 animate-spin" />
                        ) : (
                          <Share2 className="h-4 w-4" />
                        )}
                        Generate Link
                      </button>
                    </div>
                  </div>
                ) : (
                  <div className="bg-white border border-gray-200 rounded-xl p-6">
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                      <div>
                        <h4 className="font-semibold text-gray-900 mb-4">Shareable Link</h4>
                        <div className="bg-gray-50 p-3 rounded-lg mb-4">
                          <code className="text-sm text-gray-700 break-all">{shareableLink.url}</code>
                        </div>
                        <div className="flex gap-2 mb-4">
                          <button
                            onClick={handleCopyLink}
                            className="flex items-center gap-2 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
                          >
                            <Copy className="h-4 w-4" />
                            Copy Link
                          </button>
                          <button
                            onClick={() => setShowQRCode(!showQRCode)}
                            className="flex items-center gap-2 bg-gray-600 text-white px-4 py-2 rounded-lg hover:bg-gray-700 transition-colors"
                          >
                            <QrCode className="h-4 w-4" />
                            QR Code
                          </button>
                        </div>
                        <div className="text-sm text-gray-600">
                          <p>Expires: {format(new Date(shareableLink.expiresAt), 'PPP p')}</p>
                          <p>Access count: {shareableLink.accessCount}</p>
                        </div>
                      </div>
                      
                      {showQRCode && (
                        <div className="flex flex-col items-center justify-center">
                          <div className="bg-white p-4 rounded-lg border border-gray-200">
                            <QRCode value={shareableLink.url} size={200} />
                          </div>
                          <p className="text-sm text-gray-600 mt-2 text-center">
                            Scan to access the shared data
                          </p>
                        </div>
                      )}
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="bg-gray-50 px-6 py-4 flex items-center justify-between border-t border-gray-200">
          <div className="text-sm text-gray-600">
            {expenses.length} records ready for export
          </div>
          <div className="flex items-center gap-3">
            <button
              onClick={onClose}
              className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}