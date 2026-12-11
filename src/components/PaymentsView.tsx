/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import {
  DollarSign,
  Plus,
  Search,
  CheckCircle,
  Clock,
  AlertCircle,
  X,
  CreditCard,
  Building2,
  Trash2,
} from 'lucide-react';
import { PaymentRecord, Company, InvoiceRecord } from '../types';
import ExportDropdown from './ExportDropdown';
import { formatDate } from '../lib/dateUtils';

interface PaymentsViewProps {
  payments: PaymentRecord[];
  companies: Company[];
  invoices: InvoiceRecord[];
  onUpdatePayments: (payments: PaymentRecord[]) => void;
}

export default function PaymentsView({
  payments,
  companies,
  invoices,
  onUpdatePayments,
}: PaymentsViewProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [paymentToDelete, setPaymentToDelete] = useState<PaymentRecord | null>(null);
  const [receiptToView, setReceiptToView] = useState<PaymentRecord | null>(null);
  const [feedbackMessage, setFeedbackMessage] = useState<string | null>(null);

  const [formData, setFormData] = useState<Partial<PaymentRecord>>({
    date: new Date().toISOString().substring(0, 10),
    paymentId: `PAY-${1000 + payments.length + 1}`,
    invoiceNo: invoices[0]?.invoiceNumber || '',
    company: '',
    amount: 0,
    paid: 0,
    balance: 0,
    status: 'Pending',
    paymentMode: 'NEFT Transfer',
  });

  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0,
    }).format(val || 0);
  };

  const totalAmount = payments.reduce((s, p) => s + p.amount, 0);
  const totalPaid = payments.reduce((s, p) => s + p.paid, 0);
  const totalBalance = Math.max(0, totalAmount - totalPaid);

  const filteredPayments = useMemo(() => {
    return payments.filter((p) => {
      const q = searchQuery.toLowerCase().trim();
      const matchSearch =
        !q ||
        p.paymentId.toLowerCase().includes(q) ||
        p.invoiceNo.toLowerCase().includes(q) ||
        p.company.toLowerCase().includes(q);

      const matchStatus = statusFilter === 'All' || p.status === statusFilter;
      return matchSearch && matchStatus;
    });
  }, [payments, searchQuery, statusFilter]);

  const paymentExportHeaders = [
    'Payment ID',
    'Date',
    'Invoice No.',
    'Client Company',
    'Total Amount (₹)',
    'Paid (₹)',
    'Balance (₹)',
    'Payment Mode',
    'Status',
  ];

  const paymentExportRows = useMemo(() => {
    return filteredPayments.map((p) => [
      p.paymentId,
      formatDate(p.date),
      p.invoiceNo,
      p.company,
      p.amount,
      p.paid,
      p.balance,
      p.paymentMode || '-',
      p.status,
    ]);
  }, [filteredPayments]);

  const handleOpenAdd = () => {
    setFormData({
      date: new Date().toISOString().substring(0, 10),
      paymentId: `PAY-${1000 + payments.length + 1}`,
      invoiceNo: invoices[0]?.invoiceNumber || '',
      company: '',
      amount: 0,
      paid: 0,
      balance: 0,
      status: 'Pending',
      paymentMode: 'NEFT Transfer',
    });
    setIsModalOpen(true);
  };

  const handleAmountChange = (total: number, paidAmt: number) => {
    const bal = Math.max(0, total - paidAmt);
    let st: 'Paid' | 'Partial' | 'Pending' = 'Paid';
    if (paidAmt === 0) st = 'Pending';
    else if (paidAmt < total) st = 'Partial';

    setFormData({
      ...formData,
      amount: total,
      paid: paidAmt,
      balance: bal,
      status: st,
    });
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.paymentId) return;

    const newPay: PaymentRecord = {
      id: `PAY-${new Date().getTime()}`,
      date: formData.date || new Date().toISOString().substring(0, 10),
      paymentId: formData.paymentId,
      invoiceNo: formData.invoiceNo || '',
      company: formData.company || '',
      amount: Number(formData.amount) || 0,
      paid: Number(formData.paid) || 0,
      balance: Number(formData.balance) || 0,
      status: (formData.status as any) || 'Paid',
      paymentMode: formData.paymentMode || '',
    };

    onUpdatePayments([newPay, ...payments]);
    setIsModalOpen(false);
  };

  const handleConfirmDeletePayment = () => {
    if (!paymentToDelete) return;
    const pId = paymentToDelete.paymentId;
    onUpdatePayments(payments.filter((p) => p.id !== paymentToDelete.id));
    setPaymentToDelete(null);
    setFeedbackMessage(`Payment ${pId} deleted successfully.`);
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
          <h2 className="text-xl font-bold text-[#172033] tracking-tight">Payments</h2>
          <p className="text-xs text-[#64748B] mt-0.5">
            Client billing remittance logs, bank UTR clearances, and outstanding balances
          </p>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <ExportDropdown
            filename="E7_Travels_Payments"
            pdfTitle="E7 Travels - Client Payments Log"
            sheetName="Payments"
            headers={paymentExportHeaders}
            rows={paymentExportRows}
          />
          <button
            id="add-payment-btn"
            onClick={handleOpenAdd}
            className="px-4 py-2 text-xs font-bold text-[#172033] bg-[#D4A72C] hover:bg-[#C09420] rounded-xl shadow-xs transition-all flex items-center gap-1.5 cursor-pointer shrink-0"
          >
            <Plus className="h-4 w-4" />
            <span>Add Payment</span>
          </button>
        </div>
      </div>

      {/* Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white p-5 rounded-xl border border-[#E2E8F0] shadow-xs">
          <div className="flex items-center justify-between mb-2">
            <span className="p-2 rounded-lg bg-blue-50 text-[#2563EB]">
              <DollarSign className="h-4 w-4" />
            </span>
            <span className="text-[10px] font-bold text-blue-700">Invoiced</span>
          </div>
          <p className="text-2xl font-black text-[#172033]">{formatCurrency(totalAmount)}</p>
          <p className="text-xs font-semibold text-[#64748B] mt-0.5">Total Billed</p>
        </div>

        <div className="bg-white p-5 rounded-xl border border-[#E2E8F0] shadow-xs">
          <div className="flex items-center justify-between mb-2">
            <span className="p-2 rounded-lg bg-emerald-50 text-[#16A34A]">
              <CheckCircle className="h-4 w-4" />
            </span>
            <span className="text-[10px] font-bold text-[#16A34A]">Cleared</span>
          </div>
          <p className="text-2xl font-black text-[#16A34A]">{formatCurrency(totalPaid)}</p>
          <p className="text-xs font-semibold text-[#64748B] mt-0.5">Total Paid</p>
        </div>

        <div className="bg-white p-5 rounded-xl border-2 border-amber-200 bg-amber-50/20 shadow-xs">
          <div className="flex items-center justify-between mb-2">
            <span className="p-2 rounded-lg bg-amber-100 text-amber-800">
              <Clock className="h-4 w-4" />
            </span>
            <span className="text-[10px] font-bold text-amber-800">Outstanding</span>
          </div>
          <p className="text-2xl font-black text-amber-900">{formatCurrency(totalBalance)}</p>
          <p className="text-xs font-bold text-amber-800 mt-0.5">Balance Due</p>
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
            placeholder="Search payment ID, invoice number, company..."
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
          <option value="All">All Statuses</option>
          <option value="Paid">Paid</option>
          <option value="Partial">Partial</option>
          <option value="Pending">Pending</option>
        </select>
      </div>

      {/* Table (Page 14 layout) */}
      <div className="bg-white rounded-2xl border border-[#E2E8F0] shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-slate-50/80 border-b border-[#E2E8F0] text-[11px] font-bold text-[#64748B]">
                <th className="py-3 px-3.5">Date</th>
                <th className="py-3 px-3.5 font-bold">Payment ID</th>
                <th className="py-3 px-3.5">Invoice No.</th>
                <th className="py-3 px-3.5 font-bold">Company</th>
                <th className="py-3 px-3.5 text-right">Amount</th>
                <th className="py-3 px-3.5 text-right">Paid</th>
                <th className="py-3 px-3.5 text-right">Balance</th>
                <th className="py-3 px-3.5">Status</th>
                <th className="py-3 px-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0]">
              {filteredPayments.length === 0 ? (
                <tr>
                  <td colSpan={9} className="py-8 text-center text-xs text-[#64748B]">
                    No client payment receipts found.
                  </td>
                </tr>
              ) : (
                filteredPayments.map((p) => (
                  <tr key={p.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-3 px-3.5 font-mono text-[#64748B]">{formatDate(p.date)}</td>
                    <td className="py-3 px-3.5 font-mono font-bold text-[#006B57]">{p.paymentId}</td>
                    <td className="py-3 px-3.5 font-mono text-[#172033]">{p.invoiceNo}</td>
                    <td className="py-3 px-3.5 font-bold text-[#172033]">{p.company}</td>
                    <td className="py-3 px-3.5 text-right font-medium text-[#172033]">{formatCurrency(p.amount)}</td>
                    <td className="py-3 px-3.5 text-right text-emerald-700 font-bold">{formatCurrency(p.paid)}</td>
                    <td className="py-3 px-3.5 text-right font-black text-amber-800">{formatCurrency(p.balance)}</td>
                    <td className="py-3 px-3.5">
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                          p.status === 'Paid'
                            ? 'bg-emerald-100 text-emerald-800'
                            : p.status === 'Partial'
                            ? 'bg-amber-100 text-amber-800'
                            : 'bg-rose-100 text-rose-800'
                        }`}
                      >
                        {p.status}
                      </span>
                    </td>
                    <td className="py-3 px-3.5 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => setReceiptToView(p)}
                          className="px-2.5 py-1 text-xs font-bold text-[#006B57] bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 rounded-lg cursor-pointer transition-colors"
                        >
                          Receipt
                        </button>
                        <button
                          type="button"
                          id={`btn-delete-payment-${p.id}`}
                          onClick={() => setPaymentToDelete(p)}
                          className="px-2.5 py-1 rounded-lg text-xs font-bold text-rose-700 bg-rose-50 hover:bg-rose-100 border border-rose-200 transition-colors cursor-pointer flex items-center gap-1 shadow-2xs"
                          title={`Delete payment ${p.paymentId}`}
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

      {/* Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl border border-[#E2E8F0] max-w-lg w-full p-6">
            <div className="flex items-center justify-between pb-4 border-b border-[#E2E8F0] mb-4">
              <h3 className="text-base font-bold text-[#172033]">Record Client Payment</h3>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-4">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-[#64748B] uppercase mb-1">
                    Payment Date *
                  </label>
                  <input
                    type="date"
                    required
                    value={formData.date}
                    onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                    className="w-full px-3 py-2 text-xs border border-[#E2E8F0] rounded-xl font-mono"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-[#64748B] uppercase mb-1">
                    Invoice Reference
                  </label>
                  <input
                    type="text"
                    value={formData.invoiceNo}
                    onChange={(e) => setFormData({ ...formData, invoiceNo: e.target.value })}
                    className="w-full px-3 py-2 text-xs border border-[#E2E8F0] rounded-xl font-mono uppercase"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-[#64748B] uppercase mb-1">
                  Company / Corporate Client *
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

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-[#64748B] uppercase mb-1">
                    Invoice Amount
                  </label>
                  <input
                    type="number"
                    value={formData.amount}
                    onChange={(e) => handleAmountChange(Number(e.target.value), Number(formData.paid || 0))}
                    className="w-full px-3 py-2 text-xs border border-[#E2E8F0] rounded-xl font-bold"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-[#64748B] uppercase mb-1">
                    Paid Amount (₹)
                  </label>
                  <input
                    type="number"
                    value={formData.paid}
                    onChange={(e) => handleAmountChange(Number(formData.amount || 0), Number(e.target.value))}
                    className="w-full px-3 py-2 text-xs border border-[#E2E8F0] rounded-xl font-black text-[#006B57]"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-bold text-[#64748B] uppercase mb-1">
                    Balance (₹)
                  </label>
                  <input
                    type="number"
                    readOnly
                    value={formData.balance}
                    className="w-full px-3 py-2 text-xs border border-[#E2E8F0] rounded-xl font-bold text-amber-800 bg-slate-50"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-[#64748B] uppercase mb-1">
                  Payment Mode / UTR Reference
                </label>
                <input
                  type="text"
                  placeholder="e.g. NEFT UTR #HDFC0982341920"
                  value={formData.paymentMode || ''}
                  onChange={(e) => setFormData({ ...formData, paymentMode: e.target.value })}
                  className="w-full px-3 py-2 text-xs border border-[#E2E8F0] rounded-xl"
                />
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
                  Record Payment
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Payment Delete Confirmation Modal */}
      {paymentToDelete && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in">
          <div className="bg-white rounded-2xl max-w-md w-full shadow-2xl border border-rose-100 overflow-hidden">
            <div className="p-5 border-b border-rose-100 bg-rose-50/70 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-rose-100 text-rose-600 flex items-center justify-center shrink-0">
                  <Trash2 className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="font-black text-slate-900 text-sm">Delete Payment Entry</h3>
                  <p className="text-[11px] text-rose-700 font-mono font-bold mt-0.5">
                    {paymentToDelete.paymentId}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setPaymentToDelete(null)}
                className="p-1 text-slate-400 hover:text-slate-600 rounded-lg cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="p-5 space-y-3 text-xs">
              <p className="text-slate-700 font-medium">
                Are you sure you want to delete this payment receipt?
              </p>
              <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200 space-y-1.5 font-medium">
                <div className="flex justify-between">
                  <span className="text-slate-500">Payment ID:</span>
                  <span className="font-bold text-slate-900 font-mono">{paymentToDelete.paymentId}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Invoice No:</span>
                  <span className="font-mono text-slate-900">{paymentToDelete.invoiceNo}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Company:</span>
                  <span className="font-bold text-slate-900">{paymentToDelete.company}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Amount Paid:</span>
                  <span className="font-black text-emerald-700">₹{paymentToDelete.paid.toLocaleString('en-IN')}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Mode:</span>
                  <span className="text-slate-800">{paymentToDelete.paymentMode || 'NEFT'}</span>
                </div>
              </div>
              <p className="text-[11px] text-rose-600">
                This action will remove this receipt from company payments records.
              </p>
            </div>

            <div className="p-4 bg-slate-50 border-t border-slate-200 flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setPaymentToDelete(null)}
                className="px-4 py-2 border border-slate-300 rounded-xl text-xs font-bold text-slate-700 hover:bg-slate-100 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                id="btn-confirm-delete-payment"
                onClick={handleConfirmDeletePayment}
                className="px-4 py-2 bg-rose-600 hover:bg-rose-700 active:bg-rose-800 text-white rounded-xl text-xs font-black shadow-xs cursor-pointer flex items-center gap-1.5"
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>Delete Payment</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Payment Receipt Modal */}
      {receiptToView && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in">
          <div className="bg-white rounded-2xl max-w-md w-full shadow-2xl border border-slate-200 overflow-hidden">
            <div className="p-5 border-b border-slate-200 bg-emerald-50/70 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
                  <CreditCard className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="font-black text-slate-900 text-sm">Client Payment Receipt</h3>
                  <p className="text-[11px] text-emerald-800 font-mono font-bold mt-0.5">
                    {receiptToView.paymentId}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setReceiptToView(null)}
                className="p-1 text-slate-400 hover:text-slate-600 rounded-lg cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="p-5 space-y-3 text-xs">
              <div className="bg-slate-50 p-4 rounded-xl border border-slate-200 space-y-2">
                <div className="flex justify-between py-1 border-b border-slate-100">
                  <span className="text-slate-500 font-medium">Payment ID:</span>
                  <span className="font-mono font-bold text-slate-900">{receiptToView.paymentId}</span>
                </div>
                <div className="flex justify-between py-1 border-b border-slate-100">
                  <span className="text-slate-500 font-medium">Date:</span>
                  <span className="font-mono text-slate-800">{formatDate(receiptToView.date)}</span>
                </div>
                <div className="flex justify-between py-1 border-b border-slate-100">
                  <span className="text-slate-500 font-medium">Invoice Number:</span>
                  <span className="font-mono font-bold text-[#006B57]">{receiptToView.invoiceNo}</span>
                </div>
                <div className="flex justify-between py-1 border-b border-slate-100">
                  <span className="text-slate-500 font-medium">Client Company:</span>
                  <span className="font-bold text-slate-900">{receiptToView.company}</span>
                </div>
                <div className="flex justify-between py-1 border-b border-slate-100">
                  <span className="text-slate-500 font-medium">Amount Invoiced:</span>
                  <span className="font-medium text-slate-900">₹{receiptToView.amount.toLocaleString('en-IN')}</span>
                </div>
                <div className="flex justify-between py-1 border-b border-slate-100">
                  <span className="text-slate-500 font-medium">Amount Received:</span>
                  <span className="font-black text-emerald-700 text-sm">₹{receiptToView.paid.toLocaleString('en-IN')}</span>
                </div>
                <div className="flex justify-between py-1 border-b border-slate-100">
                  <span className="text-slate-500 font-medium">Remaining Balance:</span>
                  <span className="font-mono font-bold text-amber-800">₹{receiptToView.balance.toLocaleString('en-IN')}</span>
                </div>
                <div className="flex justify-between py-1">
                  <span className="text-slate-500 font-medium">Payment Mode:</span>
                  <span className="font-medium text-slate-800">{receiptToView.paymentMode || 'NEFT'}</span>
                </div>
              </div>
            </div>

            <div className="p-4 bg-slate-50 border-t border-slate-200 flex items-center justify-between">
              <button
                type="button"
                onClick={() => {
                  setReceiptToView(null);
                  setPaymentToDelete(receiptToView);
                }}
                className="px-3 py-1.5 text-rose-600 hover:bg-rose-50 border border-rose-200 rounded-xl text-xs font-bold flex items-center gap-1 cursor-pointer"
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>Delete Entry</span>
              </button>
              <button
                type="button"
                onClick={() => setReceiptToView(null)}
                className="px-4 py-1.5 bg-[#006B57] hover:bg-[#005545] text-white rounded-xl text-xs font-bold cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
