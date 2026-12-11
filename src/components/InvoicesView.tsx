/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import {
  FileText,
  Plus,
  Search,
  Eye,
  Edit,
  Download,
  Printer,
  X,
  CheckCircle,
  Building2,
  DollarSign,
  Trash2,
} from 'lucide-react';
import { InvoiceRecord, Vehicle, Company } from '../types';
import ExportDropdown from './ExportDropdown';
import { formatDate, getCurrentMonthString } from '../lib/dateUtils';

const createInvoiceNumber = (count: number) => {
  const date = new Date();
  const fiscalYearStart = date.getMonth() >= 3 ? date.getFullYear() : date.getFullYear() - 1;
  const fiscalYear = `${fiscalYearStart}-${String(fiscalYearStart + 1).slice(-2)}`;
  return `E7/${fiscalYear}/${101 + count}`;
};

const currentBillingPeriod = () => new Date(`${getCurrentMonthString()}-01`)
  .toLocaleDateString('en-IN', { month: 'long', year: 'numeric' });

interface InvoicesViewProps {
  invoices: InvoiceRecord[];
  vehicles: Vehicle[];
  companies: Company[];
  onUpdateInvoices: (invoices: InvoiceRecord[]) => void;
}

export default function InvoicesView({
  invoices,
  vehicles,
  companies,
  onUpdateInvoices,
}: InvoicesViewProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [selectedInvoiceForPrint, setSelectedInvoiceForPrint] = useState<InvoiceRecord | null>(null);
  const [invoiceToDelete, setInvoiceToDelete] = useState<InvoiceRecord | null>(null);
  const [feedbackMessage, setFeedbackMessage] = useState<string | null>(null);

  const [formData, setFormData] = useState<Partial<InvoiceRecord>>({
    invoiceNumber: createInvoiceNumber(invoices.length),
    date: new Date().toISOString().substring(0, 10),
    company: '',
    vehicleNumber: vehicles[0]?.registrationNumber || '',
    billingPeriod: currentBillingPeriod(),
    amount: 0,
    deductions: 0,
    netAmount: 0,
    status: 'Draft',
    paymentTerms: 'Net 30 Days',
  });

  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0,
    }).format(val || 0);
  };

  const filteredInvoices = useMemo(() => {
    return invoices.filter((i) => {
      const q = searchQuery.toLowerCase().trim();
      const matchSearch =
        !q ||
        i.invoiceNumber.toLowerCase().includes(q) ||
        i.company.toLowerCase().includes(q) ||
        i.vehicleNumber.toLowerCase().includes(q) ||
        i.billingPeriod.toLowerCase().includes(q);

      const matchStatus = statusFilter === 'All' || i.status === statusFilter;
      return matchSearch && matchStatus;
    });
  }, [invoices, searchQuery, statusFilter]);

  const invoiceExportHeaders = [
    'Invoice No',
    'Date',
    'Client Company',
    'Vehicle No.',
    'Billing Period',
    'Gross Amount (₹)',
    'Deductions (₹)',
    'Net Amount (₹)',
    'Status',
    'Payment Terms',
  ];

  const invoiceExportRows = useMemo(() => {
    return filteredInvoices.map((i) => [
      i.invoiceNumber,
      formatDate(i.date),
      i.company,
      i.vehicleNumber,
      i.billingPeriod,
      i.amount,
      i.deductions,
      i.netAmount,
      i.status,
      i.paymentTerms || '-',
    ]);
  }, [filteredInvoices]);

  const handleOpenAdd = () => {
    setFormData({
      invoiceNumber: createInvoiceNumber(invoices.length),
      date: new Date().toISOString().substring(0, 10),
      company: '',
      vehicleNumber: vehicles[0]?.registrationNumber || '',
      billingPeriod: currentBillingPeriod(),
      amount: 0,
      deductions: 0,
      netAmount: 0,
      status: 'Draft',
      paymentTerms: 'Net 30 Days',
    });
    setIsModalOpen(true);
  };

  const handleAmountChange = (amt: number, ded: number) => {
    setFormData({
      ...formData,
      amount: amt,
      deductions: ded,
      netAmount: Math.max(0, amt - ded),
    });
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.invoiceNumber) return;

    const newInv: InvoiceRecord = {
      id: `INV-${new Date().getTime()}`,
      invoiceNumber: formData.invoiceNumber,
      date: formData.date || new Date().toISOString().substring(0, 10),
      company: formData.company || '',
      vehicleNumber: formData.vehicleNumber || '',
      billingPeriod: formData.billingPeriod || currentBillingPeriod(),
      amount: Number(formData.amount) || 0,
      deductions: Number(formData.deductions) || 0,
      netAmount: Number(formData.netAmount) || 0,
      status: (formData.status as any) || 'Draft',
      paymentTerms: formData.paymentTerms || 'Net 30 Days',
    };

    onUpdateInvoices([newInv, ...invoices]);
    setIsModalOpen(false);
  };

  const handleConfirmDeleteInvoice = () => {
    if (!invoiceToDelete) return;
    const invNo = invoiceToDelete.invoiceNumber;
    onUpdateInvoices(invoices.filter((i) => i.id !== invoiceToDelete.id));
    setInvoiceToDelete(null);
    setFeedbackMessage(`Invoice ${invNo} deleted successfully.`);
    setTimeout(() => setFeedbackMessage(null), 4000);
  };

  return (
    <div className="space-y-6">
      {feedbackMessage && (
        <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl text-xs font-bold flex items-center justify-between animate-in fade-in">
          <div className="flex items-center gap-2">
            <CheckCircle className="h-4 w-4 text-emerald-600" />
            <span>{feedbackMessage}</span>
          </div>
          <button onClick={() => setFeedbackMessage(null)} className="text-slate-400 hover:text-slate-600 cursor-pointer">
            <X className="h-3.5 w-3.5" />
          </button>
        </div>
      )}

      {/* Header */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-[#E2E8F0] shadow-xs">
        <div>
          <h2 className="text-xl font-bold text-[#172033] tracking-tight">Invoices</h2>
          <p className="text-xs text-[#64748B] mt-0.5">
            GST compliant client tax invoices, monthly duty billings, and payment receivables
          </p>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <ExportDropdown
            filename="E7_Travels_Invoices"
            pdfTitle="E7 Travels - Tax Invoices Register"
            sheetName="Invoices"
            headers={invoiceExportHeaders}
            rows={invoiceExportRows}
          />
          <button
            id="create-invoice-btn"
            onClick={handleOpenAdd}
            className="px-4 py-2 text-xs font-bold text-[#172033] bg-[#D4A72C] hover:bg-[#C09420] rounded-xl shadow-xs transition-all flex items-center gap-1.5 cursor-pointer shrink-0"
          >
            <Plus className="h-4 w-4" />
            <span>Create Invoice</span>
          </button>
        </div>
      </div>

      {/* Controls */}
      <div className="bg-white p-4 rounded-2xl border border-[#E2E8F0] shadow-xs flex flex-col sm:flex-row items-center gap-3">
        <div className="relative flex-1 w-full">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
            <Search className="h-4 w-4" />
          </div>
          <input
            type="text"
            placeholder="Search invoice number, client, vehicle, period..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-3 py-2 text-xs border border-[#E2E8F0] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#006B57]/30 text-[#172033]"
          />
        </div>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="py-2 px-3 text-xs border border-[#E2E8F0] rounded-xl bg-white text-[#172033] font-medium cursor-pointer"
        >
          <option value="All">All Invoices</option>
          <option value="Paid">Paid</option>
          <option value="Sent">Sent / Pending</option>
          <option value="Draft">Draft</option>
        </select>
      </div>

      {/* Table (Page 13 layout) */}
      <div className="bg-white rounded-2xl border border-[#E2E8F0] shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-slate-50/80 border-b border-[#E2E8F0] text-[11px] font-bold text-[#64748B]">
                <th className="py-3 px-3.5 font-bold">Invoice No.</th>
                <th className="py-3 px-3.5">Date</th>
                <th className="py-3 px-3.5">Company</th>
                <th className="py-3 px-3.5">Vehicle</th>
                <th className="py-3 px-3.5">Billing Period</th>
                <th className="py-3 px-3.5 text-right">Amount</th>
                <th className="py-3 px-3.5 text-right">Deductions</th>
                <th className="py-3 px-3.5 text-right">Net Amount</th>
                <th className="py-3 px-3.5">Status</th>
                <th className="py-3 px-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0]">
              {filteredInvoices.length === 0 ? (
                <tr>
                  <td colSpan={10} className="py-8 text-center text-xs text-[#64748B]">
                    No client tax invoices found.
                  </td>
                </tr>
              ) : (
                filteredInvoices.map((inv) => (
                  <tr key={inv.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-3 px-3.5 font-mono font-bold text-[#006B57]">{inv.invoiceNumber}</td>
                    <td className="py-3 px-3.5 font-mono text-[#64748B]">{formatDate(inv.date)}</td>
                    <td className="py-3 px-3.5 font-bold text-[#172033]">{inv.company}</td>
                    <td className="py-3 px-3.5 font-bold text-[#006B57]">{inv.vehicleNumber}</td>
                    <td className="py-3 px-3.5 text-[#172033]">{inv.billingPeriod}</td>
                    <td className="py-3 px-3.5 text-right font-medium text-[#172033]">{formatCurrency(inv.amount)}</td>
                    <td className="py-3 px-3.5 text-right text-rose-600 font-semibold">{formatCurrency(inv.deductions)}</td>
                    <td className="py-3 px-3.5 text-right font-black text-[#006B57]">{formatCurrency(inv.netAmount)}</td>
                    <td className="py-3 px-3.5">
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                          inv.status === 'Paid'
                            ? 'bg-emerald-100 text-emerald-800'
                            : inv.status === 'Sent'
                            ? 'bg-amber-100 text-amber-800'
                            : 'bg-slate-100 text-slate-700'
                        }`}
                      >
                        {inv.status}
                      </span>
                    </td>
                    <td className="py-3 px-3.5 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => setSelectedInvoiceForPrint(inv)}
                          className="px-2 py-1 text-xs font-bold text-[#006B57] bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 rounded-lg cursor-pointer transition-colors flex items-center gap-1"
                          title="View / Print Tax Invoice"
                        >
                          <Printer className="h-3.5 w-3.5" />
                          <span>View</span>
                        </button>
                        <button
                          type="button"
                          id={`btn-delete-invoice-${inv.id}`}
                          onClick={() => setInvoiceToDelete(inv)}
                          className="px-2.5 py-1 rounded-lg text-xs font-bold text-rose-700 bg-rose-50 hover:bg-rose-100 border border-rose-200 transition-colors cursor-pointer flex items-center gap-1 shadow-2xs"
                          title={`Delete invoice ${inv.invoiceNumber}`}
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                          <span>Delete</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Modal: Create Invoice */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl border border-[#E2E8F0] max-w-lg w-full p-6">
            <div className="flex items-center justify-between pb-4 border-b border-[#E2E8F0] mb-4">
              <h3 className="text-base font-bold text-[#172033]">Create Corporate Client Invoice</h3>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-[#64748B] uppercase mb-1">
                    Invoice Number *
                  </label>
                  <input
                    type="text"
                    required
                    value={formData.invoiceNumber}
                    onChange={(e) => setFormData({ ...formData, invoiceNumber: e.target.value })}
                    className="w-full px-3 py-2 text-xs border border-[#E2E8F0] rounded-xl font-mono font-bold"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-[#64748B] uppercase mb-1">
                    Invoice Date *
                  </label>
                  <input
                    type="date"
                    required
                    value={formData.date}
                    onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                    className="w-full px-3 py-2 text-xs border border-[#E2E8F0] rounded-xl font-mono"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-[#64748B] uppercase mb-1">
                    Client Company *
                  </label>
                  <select
                    value={formData.company}
                    onChange={(e) => setFormData({ ...formData, company: e.target.value })}
                    className="w-full px-3 py-2 text-xs border border-[#E2E8F0] rounded-xl font-bold"
                  >
                    {companies.map((c) => (
                      <option key={c.name} value={c.name}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-[#64748B] uppercase mb-1">
                    Vehicle Number
                  </label>
                  <select
                    value={formData.vehicleNumber}
                    onChange={(e) => setFormData({ ...formData, vehicleNumber: e.target.value })}
                    className="w-full px-3 py-2 text-xs border border-[#E2E8F0] rounded-xl font-bold"
                  >
                    {vehicles.map((v) => (
                      <option key={v.id} value={v.registrationNumber}>
                        {v.registrationNumber}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-[#64748B] uppercase mb-1">
                    Gross Amount (₹)
                  </label>
                  <input
                    type="number"
                    value={formData.amount}
                    onChange={(e) => handleAmountChange(Number(e.target.value), Number(formData.deductions || 0))}
                    className="w-full px-3 py-2 text-xs border border-[#E2E8F0] rounded-xl font-bold"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-[#64748B] uppercase mb-1">
                    TDS / Deductions
                  </label>
                  <input
                    type="number"
                    value={formData.deductions}
                    onChange={(e) => handleAmountChange(Number(formData.amount || 0), Number(e.target.value))}
                    className="w-full px-3 py-2 text-xs border border-[#E2E8F0] rounded-xl font-bold text-rose-600"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-[#64748B] uppercase mb-1">
                    Net Payable (₹)
                  </label>
                  <input
                    type="number"
                    readOnly
                    value={formData.netAmount}
                    className="w-full px-3 py-2 text-xs border border-[#E2E8F0] rounded-xl font-black text-[#006B57] bg-slate-50"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-[#E2E8F0]">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 text-xs font-bold text-[#64748B] hover:bg-slate-100 rounded-xl"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 text-xs font-bold text-[#172033] bg-[#D4A72C] hover:bg-[#C09420] rounded-xl shadow-xs"
                >
                  Generate Invoice
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Invoice Print Preview Modal */}
      {selectedInvoiceForPrint && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl border border-[#E2E8F0] max-w-2xl w-full p-8 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between pb-4 border-b border-[#E2E8F0] mb-6">
              <h3 className="text-sm font-black text-[#006B57] uppercase tracking-wider">
                Tax Invoice Preview: {selectedInvoiceForPrint.invoiceNumber}
              </h3>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => window.print()}
                  className="px-3.5 py-1.5 bg-[#D4A72C] text-[#172033] font-bold rounded-lg text-xs flex items-center gap-1 cursor-pointer"
                >
                  <Printer className="h-3.5 w-3.5" /> Print A4
                </button>
                <button
                  onClick={() => setSelectedInvoiceForPrint(null)}
                  className="p-1 rounded-lg text-slate-400 hover:text-slate-600"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="border border-slate-300 p-6 rounded-xl space-y-6 text-xs text-[#172033] bg-white">
              <div className="flex justify-between items-start border-b border-slate-200 pb-4">
                <div>
                  <h1 className="text-xl font-black text-[#006B57]">E7 TRAVELS</h1>
                  <p className="text-[10px] text-[#64748B] uppercase tracking-widest font-bold">Fleet & Transport Management</p>
                  <p className="text-[11px] text-slate-600 mt-1">Chennai Corporate Hub, Tamil Nadu</p>
                  <p className="text-[11px] font-mono text-slate-600">GSTIN: 33AAACE7000F1Z2</p>
                </div>
                <div className="text-right">
                  <p className="font-bold text-sm text-[#006B57]">TAX INVOICE</p>
                  <p className="font-mono font-bold mt-1">{selectedInvoiceForPrint.invoiceNumber}</p>
                  <p className="text-[#64748B]">{formatDate(selectedInvoiceForPrint.date)}</p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 border-b border-slate-200 pb-4">
                <div>
                  <span className="text-[10px] font-bold text-slate-500 uppercase">Billed To:</span>
                  <p className="font-bold text-sm mt-0.5">{selectedInvoiceForPrint.company}</p>
                  <p className="text-slate-600">IT Park Campus / Industrial Zone</p>
                </div>
                <div className="text-right">
                  <span className="text-[10px] font-bold text-slate-500 uppercase">Duty Details:</span>
                  <p className="font-bold mt-0.5">Vehicle: {selectedInvoiceForPrint.vehicleNumber}</p>
                  <p className="text-slate-600">Period: {selectedInvoiceForPrint.billingPeriod}</p>
                </div>
              </div>

              <div className="border-b border-slate-200 pb-4">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 text-[10px] font-bold text-slate-600 uppercase">
                    <tr>
                      <th className="p-2">Description of Transport Services</th>
                      <th className="p-2 text-right">Gross Amount</th>
                      <th className="p-2 text-right">TDS / Deductions</th>
                      <th className="p-2 text-right">Net Payable</th>
                    </tr>
                  </thead>
                  <tbody>
                    <tr>
                      <td className="p-2 font-medium">Monthly Employee Commute Cab Duty - {selectedInvoiceForPrint.vehicleNumber}</td>
                      <td className="p-2 text-right">{formatCurrency(selectedInvoiceForPrint.amount)}</td>
                      <td className="p-2 text-right text-rose-600">{formatCurrency(selectedInvoiceForPrint.deductions)}</td>
                      <td className="p-2 text-right font-black text-[#006B57]">{formatCurrency(selectedInvoiceForPrint.netAmount)}</td>
                    </tr>
                  </tbody>
                </table>
              </div>

              <div className="flex justify-between items-center pt-2">
                <div>
                  <p className="text-[10px] text-slate-500">Bank: HDFC Bank • A/C: 50200012345678 • IFSC: HDFC0000123</p>
                </div>
                <div className="text-right font-bold text-sm">
                  <span>Total Amount Due: </span>
                  <span className="text-base font-black text-[#006B57]">{formatCurrency(selectedInvoiceForPrint.netAmount)}</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Invoice Delete Confirmation Modal */}
      {invoiceToDelete && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in">
          <div className="bg-white rounded-2xl max-w-md w-full shadow-2xl border border-rose-100 overflow-hidden">
            <div className="p-5 border-b border-rose-100 bg-rose-50/70 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-rose-100 text-rose-600 flex items-center justify-center shrink-0">
                  <Trash2 className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="font-black text-slate-900 text-sm">Delete Invoice Entry</h3>
                  <p className="text-[11px] text-rose-700 font-mono font-bold mt-0.5">
                    {invoiceToDelete.invoiceNumber}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setInvoiceToDelete(null)}
                className="p-1 text-slate-400 hover:text-slate-600 rounded-lg cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="p-5 space-y-3 text-xs">
              <p className="text-slate-700 font-medium">
                Are you sure you want to delete this invoice?
              </p>
              <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200 space-y-1.5 font-medium">
                <div className="flex justify-between">
                  <span className="text-slate-500">Invoice No:</span>
                  <span className="font-bold text-slate-900 font-mono">{invoiceToDelete.invoiceNumber}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Client Company:</span>
                  <span className="font-bold text-slate-900">{invoiceToDelete.company}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Vehicle:</span>
                  <span className="font-mono text-slate-900">{invoiceToDelete.vehicleNumber}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Net Amount:</span>
                  <span className="font-black text-[#006B57]">₹{invoiceToDelete.netAmount.toLocaleString('en-IN')}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Billing Period:</span>
                  <span className="text-slate-800">{invoiceToDelete.billingPeriod}</span>
                </div>
              </div>
              <p className="text-[11px] text-rose-600">
                This action will permanently remove this invoice record from client receivables.
              </p>
            </div>

            <div className="p-4 bg-slate-50 border-t border-slate-200 flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setInvoiceToDelete(null)}
                className="px-4 py-2 border border-slate-300 rounded-xl text-xs font-bold text-slate-700 hover:bg-slate-100 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                id="btn-confirm-delete-invoice"
                onClick={handleConfirmDeleteInvoice}
                className="px-4 py-2 bg-rose-600 hover:bg-rose-700 active:bg-rose-800 text-white rounded-xl text-xs font-black shadow-xs cursor-pointer flex items-center gap-1.5"
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>Delete Invoice</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
