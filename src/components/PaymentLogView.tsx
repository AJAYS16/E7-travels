/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import {
  CreditCard,
  Plus,
  Search,
  RotateCcw,
  Clock,
  DollarSign,
  Fuel,
  Wrench,
  X,
  CheckCircle,
  TrendingDown,
  Filter,
  Car,
  Tag,
  Building,
  User,
  Hash,
  FileText,
  AlertCircle,
  ArrowUpDown,
  Smartphone,
  Wallet,
  Receipt,
  Edit2,
  Trash2,
} from 'lucide-react';
import {
  PaymentLogEntry,
  PaymentMethod,
  PAYMENT_METHODS,
  PaymentCategory,
  Vehicle,
  AdvanceRecord,
  Expense,
  EXPENSE_TYPES,
} from '../types';
import ExportDropdown from './ExportDropdown';
import { formatDate } from '../lib/dateUtils';

interface PaymentLogViewProps {
  paymentLogs: PaymentLogEntry[];
  vehicles: Vehicle[];
  onUpdatePaymentLogs: (logs: PaymentLogEntry[]) => void;
  onNavigateToRecovery?: (advId: string) => void;
}

export default function PaymentLogView({
  paymentLogs,
  vehicles,
  onUpdatePaymentLogs,
  onNavigateToRecovery,
}: PaymentLogViewProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [categoryFilter, setCategoryFilter] = useState<string>('All');
  const [methodFilter, setMethodFilter] = useState<string>('All');
  const [vehicleFilter, setVehicleFilter] = useState<string>('All');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingEntry, setEditingEntry] = useState<PaymentLogEntry | null>(null);
  const [formError, setFormError] = useState<string | null>(null);

  // Form State
  const [formData, setFormData] = useState<Partial<PaymentLogEntry>>({
    date: new Date().toISOString().substring(0, 10),
    vehicleNumber: vehicles[0]?.registrationNumber || '',
    category: 'Advance',
    type: 'CNG Advance',
    amount: 0,
    paymentMethod: 'UPI',
    recipient: '',
    referenceNumber: '',
    status: 'Paid',
    remarks: '',
  });

  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0,
    }).format(val || 0);
  };

  // KPI Computations
  const totalAmount = useMemo(() => {
    return paymentLogs.reduce((sum, p) => sum + (Number(p.amount) || 0), 0);
  }, [paymentLogs]);

  const totalAdvances = useMemo(() => {
    return paymentLogs
      .filter((p) => p.category === 'Advance')
      .reduce((sum, p) => sum + (Number(p.amount) || 0), 0);
  }, [paymentLogs]);

  const totalExpenses = useMemo(() => {
    return paymentLogs
      .filter((p) => p.category === 'Expense')
      .reduce((sum, p) => sum + (Number(p.amount) || 0), 0);
  }, [paymentLogs]);

  // Method Breakdown
  const methodTotals = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const p of paymentLogs) {
      const m = p.paymentMethod || 'Cash';
      counts[m] = (counts[m] || 0) + (Number(p.amount) || 0);
    }
    return counts;
  }, [paymentLogs]);

  // Filtered List
  const filteredLogs = useMemo(() => {
    return paymentLogs.filter((p) => {
      const q = searchQuery.toLowerCase().trim();
      const matchSearch =
        !q ||
        p.vehicleNumber.toLowerCase().includes(q) ||
        (p.type && p.type.toLowerCase().includes(q)) ||
        (p.paymentMethod && p.paymentMethod.toLowerCase().includes(q)) ||
        (p.recipient && p.recipient.toLowerCase().includes(q)) ||
        (p.referenceNumber && p.referenceNumber.toLowerCase().includes(q)) ||
        (p.remarks && p.remarks.toLowerCase().includes(q));

      const matchCategory =
        categoryFilter === 'All' || p.category === categoryFilter;

      const matchMethod =
        methodFilter === 'All' || p.paymentMethod === methodFilter;

      const matchVehicle =
        vehicleFilter === 'All' ||
        p.vehicleNumber.toUpperCase() === vehicleFilter.toUpperCase();

      return matchSearch && matchCategory && matchMethod && matchVehicle;
    });
  }, [paymentLogs, searchQuery, categoryFilter, methodFilter, vehicleFilter]);

  // Open Modal for Add
  const handleOpenAdd = () => {
    setEditingEntry(null);
    setFormError(null);
    setFormData({
      date: new Date().toISOString().substring(0, 10),
      vehicleNumber: vehicleFilter !== 'All' ? vehicleFilter : (vehicles[0]?.registrationNumber || ''),
      category: 'Advance',
      type: 'CNG Advance',
      amount: 0,
      paymentMethod: 'UPI',
      recipient: '',
      referenceNumber: '',
      status: 'Paid',
      remarks: '',
    });
    setIsModalOpen(true);
  };

  // Open Modal for Edit
  const handleOpenEdit = (entry: PaymentLogEntry) => {
    setEditingEntry(entry);
    setFormError(null);
    setFormData({ ...entry });
    setIsModalOpen(true);
  };

  const [entryToDelete, setEntryToDelete] = useState<PaymentLogEntry | null>(null);

  // Delete Entry
  const handleConfirmDeleteEntry = () => {
    if (!entryToDelete) return;
    onUpdatePaymentLogs(paymentLogs.filter((p) => p.id !== entryToDelete.id));
    setEntryToDelete(null);
  };

  // Save (Create or Update)
  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.vehicleNumber?.trim() || !formData.amount || Number(formData.amount) <= 0) {
      setFormError('Please select a valid Vehicle Number and specify a valid positive Amount.');
      return;
    }
    setFormError(null);

    const amt = Number(formData.amount);
    const category: PaymentCategory = (formData.category as PaymentCategory) || 'Advance';
    const method: PaymentMethod = (formData.paymentMethod as PaymentMethod) || 'Cash';
    const cleanVeh = formData.vehicleNumber.toUpperCase().trim();

    if (editingEntry) {
      // Update existing
      const updated: PaymentLogEntry = {
        ...editingEntry,
        date: formData.date || new Date().toISOString().substring(0, 10),
        vehicleNumber: cleanVeh,
        category,
        type: formData.type || (category === 'Advance' ? 'CNG Advance' : 'Fuel'),
        amount: amt,
        paymentMethod: method,
        recipient: formData.recipient?.trim() || '',
        referenceNumber: formData.referenceNumber?.trim() || '',
        status: formData.status || 'Paid',
        remarks: formData.remarks?.trim() || '',
        recoverable: category === 'Advance' ? (formData.recoverable ?? amt) : undefined,
        recovered: category === 'Advance' ? (formData.recovered ?? 0) : undefined,
        balance: category === 'Advance' ? Math.max(0, (formData.recoverable ?? amt) - (formData.recovered ?? 0)) : undefined,
      };
      onUpdatePaymentLogs(
        paymentLogs.map((p) => (p.id === editingEntry.id ? updated : p))
      );
    } else {
      // Create new
      const prefix = category === 'Advance' ? 'ADV' : 'EXP';
      const newEntry: PaymentLogEntry = {
        id: `${prefix}-${Date.now().toString().slice(-6)}`,
        date: formData.date || new Date().toISOString().substring(0, 10),
        vehicleNumber: cleanVeh,
        category,
        type: formData.type || (category === 'Advance' ? 'CNG Advance' : 'Fuel'),
        amount: amt,
        paymentMethod: method,
        recipient: formData.recipient?.trim() || '',
        referenceNumber: formData.referenceNumber?.trim() || '',
        status: formData.status || (category === 'Advance' ? 'Pending' : 'Paid'),
        remarks: formData.remarks?.trim() || '',
        recoverable: category === 'Advance' ? amt : undefined,
        recovered: 0,
        balance: category === 'Advance' ? amt : undefined,
        createdAt: new Date().toISOString(),
      };
      onUpdatePaymentLogs([newEntry, ...paymentLogs]);
    }

    setIsModalOpen(false);
  };

  // Export headers and data
  const exportHeaders = [
    'Payment ID',
    'Date',
    'Vehicle Number',
    'Category',
    'Type',
    'Payment Method',
    'Amount (₹)',
    'Recipient',
    'Reference / Trx No',
    'Status',
    'Remarks',
  ];

  const exportRows = filteredLogs.map((p) => [
    p.id,
    p.date,
    p.vehicleNumber,
    p.category,
    p.type,
    p.paymentMethod,
    p.amount,
    p.recipient || '-',
    p.referenceNumber || '-',
    p.status || 'Paid',
    p.remarks || '-',
  ]);

  // Method Icon / Badge helper
  const renderMethodBadge = (m?: PaymentMethod) => {
    const method = m || 'Cash';
    switch (method) {
      case 'UPI':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-2xs font-extrabold bg-emerald-50 text-emerald-800 border border-emerald-200">
            <Smartphone className="h-3 w-3 text-emerald-600" />
            UPI
          </span>
        );
      case 'Bank Transfer':
      case 'Net Banking':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-2xs font-extrabold bg-blue-50 text-blue-800 border border-blue-200">
            <Building className="h-3 w-3 text-blue-600" />
            {method}
          </span>
        );
      case 'Cash':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-2xs font-extrabold bg-amber-50 text-amber-800 border border-amber-200">
            <Wallet className="h-3 w-3 text-amber-600" />
            Cash
          </span>
        );
      case 'Fuel Card':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-2xs font-extrabold bg-orange-50 text-orange-800 border border-orange-200">
            <Fuel className="h-3 w-3 text-orange-600" />
            Fuel Card
          </span>
        );
      case 'FASTag':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-2xs font-extrabold bg-purple-50 text-purple-800 border border-purple-200">
            <CreditCard className="h-3 w-3 text-purple-600" />
            FASTag
          </span>
        );
      case 'Cheque':
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-2xs font-extrabold bg-slate-100 text-slate-800 border border-slate-300">
            <Receipt className="h-3 w-3 text-slate-600" />
            Cheque
          </span>
        );
      default:
        return (
          <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-2xs font-extrabold bg-slate-100 text-slate-700 border border-slate-200">
            <CreditCard className="h-3 w-3 text-slate-500" />
            {method}
          </span>
        );
    }
  };

  return (
    <div className="space-y-6">
      {/* Top Header Card */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-[#E2E8F0] shadow-xs">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#006B57] to-[#004D40] text-white flex items-center justify-center shadow-xs">
              <CreditCard className="h-5 w-5 text-[#D4A72C]" />
            </div>
            <div>
              <h2 className="text-xl font-black text-[#172033] tracking-tight">
                Payment Log
              </h2>
              <p className="text-xs text-[#64748B] mt-0.5">
                Centralized management for vehicle advances, expenses, and payment methods
              </p>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2.5 w-full sm:w-auto">
          <ExportDropdown
            buttonLabel="Export Payments"
            headers={exportHeaders}
            rows={exportRows}
            filename="payment-log-fleet"
          />
          <button
            id="btn-log-new-payment"
            onClick={handleOpenAdd}
            className="flex-1 sm:flex-none flex items-center justify-center gap-2 px-4 py-2.5 bg-[#006B57] hover:bg-[#005242] text-white text-xs font-bold rounded-xl transition-all shadow-xs cursor-pointer"
          >
            <Plus className="h-4 w-4" /> Log Payment
          </button>
        </div>
      </div>

      {/* KPI Stats Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Total Payments */}
        <div className="bg-white p-5 rounded-2xl border border-[#E2E8F0] shadow-xs">
          <div className="flex items-center justify-between mb-2">
            <span className="p-2 rounded-xl bg-emerald-50 text-[#006B57]">
              <DollarSign className="h-5 w-5" />
            </span>
            <span className="text-2xs font-extrabold uppercase px-2 py-0.5 rounded-full bg-slate-100 text-slate-700">
              {paymentLogs.length} Entries
            </span>
          </div>
          <p className="text-2xl font-black text-[#172033]">
            {formatCurrency(totalAmount)}
          </p>
          <p className="text-xs font-semibold text-[#64748B] mt-0.5">
            Total Payments Logged
          </p>
        </div>

        {/* Total Advances */}
        <div className="bg-white p-5 rounded-2xl border border-[#E2E8F0] shadow-xs">
          <div className="flex items-center justify-between mb-2">
            <span className="p-2 rounded-xl bg-amber-50 text-amber-700">
              <Clock className="h-5 w-5" />
            </span>
            <span className="text-2xs font-extrabold uppercase px-2 py-0.5 rounded-full bg-amber-100 text-amber-800">
              Advances
            </span>
          </div>
          <p className="text-2xl font-black text-amber-700">
            {formatCurrency(totalAdvances)}
          </p>
          <p className="text-xs font-semibold text-[#64748B] mt-0.5">
            Advances Given (Recoverable)
          </p>
        </div>

        {/* Total Operating Expenses */}
        <div className="bg-white p-5 rounded-2xl border border-[#E2E8F0] shadow-xs">
          <div className="flex items-center justify-between mb-2">
            <span className="p-2 rounded-xl bg-rose-50 text-rose-600">
              <TrendingDown className="h-5 w-5" />
            </span>
            <span className="text-2xs font-extrabold uppercase px-2 py-0.5 rounded-full bg-rose-100 text-rose-800">
              Expenses
            </span>
          </div>
          <p className="text-2xl font-black text-rose-600">
            {formatCurrency(totalExpenses)}
          </p>
          <p className="text-xs font-semibold text-[#64748B] mt-0.5">
            Fleet Operating Expenses
          </p>
        </div>

        {/* Payment Methods Breakdown */}
        <div className="bg-white p-5 rounded-2xl border border-[#E2E8F0] shadow-xs">
          <div className="flex items-center justify-between mb-2">
            <span className="p-2 rounded-xl bg-blue-50 text-blue-600">
              <Smartphone className="h-5 w-5" />
            </span>
            <span className="text-2xs font-extrabold uppercase px-2 py-0.5 rounded-full bg-blue-100 text-blue-800">
              Methods
            </span>
          </div>
          <div className="space-y-1 mt-1 text-xs">
            <div className="flex justify-between items-center text-slate-700">
              <span className="font-medium text-2xs">UPI:</span>
              <span className="font-bold">{formatCurrency(methodTotals['UPI'] || 0)}</span>
            </div>
            <div className="flex justify-between items-center text-slate-700">
              <span className="font-medium text-2xs">Cash:</span>
              <span className="font-bold">{formatCurrency(methodTotals['Cash'] || 0)}</span>
            </div>
            <div className="flex justify-between items-center text-slate-700">
              <span className="font-medium text-2xs">Bank:</span>
              <span className="font-bold">{formatCurrency((methodTotals['Bank Transfer'] || 0) + (methodTotals['Net Banking'] || 0))}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="bg-white p-4 rounded-2xl border border-[#E2E8F0] shadow-xs space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {/* Search */}
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#64748B]" />
            <input
              type="text"
              placeholder="Search vehicle, ref no, recipient, notes..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-9 pr-3 py-2 text-xs border border-[#E2E8F0] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#006B57]/30 text-[#172033]"
            />
          </div>

          {/* Category Filter */}
          <div>
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="w-full py-2 px-3 text-xs border border-[#E2E8F0] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#006B57]/30 text-[#172033] bg-white cursor-pointer"
            >
              <option value="All">All Categories (Advances & Expenses)</option>
              <option value="Advance">Advances Only</option>
              <option value="Expense">Expenses Only</option>
            </select>
          </div>

          {/* Payment Method Filter */}
          <div>
            <select
              value={methodFilter}
              onChange={(e) => setMethodFilter(e.target.value)}
              className="w-full py-2 px-3 text-xs border border-[#E2E8F0] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#006B57]/30 text-[#172033] bg-white cursor-pointer"
            >
              <option value="All">All Payment Methods</option>
              {PAYMENT_METHODS.map((m) => (
                <option key={m} value={m}>
                  {m}
                </option>
              ))}
            </select>
          </div>

          {/* Vehicle Filter */}
          <div>
            <select
              value={vehicleFilter}
              onChange={(e) => setVehicleFilter(e.target.value)}
              className="w-full py-2 px-3 text-xs border border-[#E2E8F0] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#006B57]/30 text-[#172033] bg-white cursor-pointer font-mono"
            >
              <option value="All">All Vehicles ({vehicles.length})</option>
              {vehicles.map((v) => (
                <option key={v.id} value={v.registrationNumber}>
                  {v.registrationNumber} ({v.model || v.vehicleType})
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Quick Method Filter Chips */}
        <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-slate-100 text-xs">
          <span className="text-2xs font-bold text-slate-500 uppercase tracking-wider mr-1">
            Quick Method:
          </span>
          <button
            onClick={() => setMethodFilter('All')}
            className={`px-2.5 py-1 rounded-lg text-2xs font-bold transition-all cursor-pointer ${
              methodFilter === 'All'
                ? 'bg-[#006B57] text-white shadow-3xs'
                : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
            }`}
          >
            All
          </button>
          {PAYMENT_METHODS.map((m) => (
            <button
              key={m}
              onClick={() => setMethodFilter(m)}
              className={`px-2.5 py-1 rounded-lg text-2xs font-bold transition-all cursor-pointer ${
                methodFilter === m
                  ? 'bg-[#006B57] text-white shadow-3xs'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {m}
            </button>
          ))}
        </div>
      </div>

      {/* Main Payment Log Table */}
      <div className="bg-white rounded-2xl border border-[#E2E8F0] shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-slate-50/80 border-b border-[#E2E8F0] text-[11px] font-bold text-[#64748B]">
                <th className="py-3 px-3.5 w-12 text-center">S.No</th>
                <th className="py-3 px-3.5">Date</th>
                <th className="py-3 px-3.5 font-bold">Vehicle No.</th>
                <th className="py-3 px-3.5">Category</th>
                <th className="py-3 px-3.5">Payment Type</th>
                <th className="py-3 px-3.5">Payment Method</th>
                <th className="py-3 px-3.5">Reference / Recipient</th>
                <th className="py-3 px-3.5 text-right font-black">Amount</th>
                <th className="py-3 px-3.5 text-center">Status</th>
                <th className="py-3 px-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0]">
              {filteredLogs.length === 0 ? (
                <tr>
                  <td colSpan={10} className="py-12 text-center text-xs text-[#64748B]">
                    <CreditCard className="h-8 w-8 text-slate-300 mx-auto mb-2" />
                    No payments found matching the selected filters.
                  </td>
                </tr>
              ) : (
                filteredLogs.map((p, index) => {
                  const isAdv = p.category === 'Advance';
                  return (
                    <tr key={p.id} className="hover:bg-slate-50/80 transition-colors">
                      <td className="py-3 px-3.5 text-center text-[#64748B] font-mono text-[11px]">
                        {index + 1}
                      </td>
                      <td className="py-3 px-3.5 text-slate-700 whitespace-nowrap">
                        {formatDate(p.date)}
                      </td>
                      <td className="py-3 px-3.5 font-bold font-mono text-[#006B57]">
                        <span className="px-2 py-0.5 rounded bg-emerald-50 border border-emerald-200">
                          {p.vehicleNumber}
                        </span>
                      </td>
                      <td className="py-3 px-3.5">
                        <span
                          className={`px-2.5 py-0.5 rounded-full text-2xs font-black uppercase tracking-wider ${
                            isAdv
                              ? 'bg-amber-100 text-amber-900 border border-amber-200'
                              : 'bg-rose-100 text-rose-900 border border-rose-200'
                          }`}
                        >
                          {p.category}
                        </span>
                      </td>
                      <td className="py-3 px-3.5 font-semibold text-[#172033]">
                        {p.type}
                      </td>
                      <td className="py-3 px-3.5">
                        {renderMethodBadge(p.paymentMethod)}
                      </td>
                      <td className="py-3 px-3.5 text-[#64748B]">
                        <div className="flex flex-col">
                          {p.referenceNumber && (
                            <span className="font-mono text-2xs font-bold text-slate-800">
                              Ref: {p.referenceNumber}
                            </span>
                          )}
                          {p.recipient && (
                            <span className="text-2xs text-slate-500">
                              To: {p.recipient}
                            </span>
                          )}
                          {!p.referenceNumber && !p.recipient && (
                            <span className="text-2xs text-slate-400 italic">-</span>
                          )}
                        </div>
                      </td>
                      <td className="py-3 px-3.5 text-right font-black text-sm text-[#172033]">
                        <span className={isAdv ? 'text-amber-800' : 'text-rose-700'}>
                          {formatCurrency(p.amount)}
                        </span>
                      </td>
                      <td className="py-3 px-3.5 text-center">
                        <span
                          className={`px-2 py-0.5 rounded-full text-2xs font-bold ${
                            p.status === 'Fully Recovered' || p.status === 'Paid'
                              ? 'bg-emerald-100 text-emerald-800'
                              : p.status === 'Partially Recovered'
                              ? 'bg-blue-100 text-blue-800'
                              : 'bg-amber-100 text-amber-800'
                          }`}
                        >
                          {p.status || 'Paid'}
                        </span>
                      </td>
                      <td className="py-3 px-3.5 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            type="button"
                            onClick={() => handleOpenEdit(p)}
                            className="p-1.5 rounded-lg text-slate-500 hover:text-[#006B57] hover:bg-slate-100 transition-colors cursor-pointer"
                            title="Edit Payment"
                          >
                            <Edit2 className="h-3.5 w-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setEntryToDelete(p)}
                            className="px-2 py-1 rounded-lg text-xs font-bold text-rose-700 bg-rose-50 hover:bg-rose-100 border border-rose-200 transition-colors cursor-pointer flex items-center gap-1 shadow-2xs"
                            title={`Delete Payment ${p.id}`}
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                            <span>Delete</span>
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Table Footer Pagination */}
        <div className="p-3 border-t border-[#E2E8F0] flex items-center justify-between text-xs text-[#64748B]">
          <span>
            Showing <strong className="text-[#172033]">{filteredLogs.length}</strong> of{' '}
            <strong className="text-[#172033]">{paymentLogs.length}</strong> payments
          </span>
          <span className="text-2xs text-slate-400">
            Filtered Subtotal: <strong className="text-slate-700">{formatCurrency(filteredLogs.reduce((s, p) => s + (Number(p.amount) || 0), 0))}</strong>
          </span>
        </div>
      </div>

      {/* ADD / EDIT PAYMENT MODAL */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4">
          <div className="bg-white rounded-2xl shadow-2xl border border-[#E2E8F0] max-w-xl w-full p-5 sm:p-6 max-h-[92vh] overflow-y-auto flex flex-col">
            {/* Header */}
            <div className="flex items-start justify-between pb-3 border-b border-[#E2E8F0] mb-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#006B57] to-[#004D40] text-white flex items-center justify-center shadow-xs">
                  <CreditCard className="h-5 w-5 text-[#D4A72C]" />
                </div>
                <div>
                  <h3 className="text-base font-black text-[#172033]">
                    {editingEntry ? 'Edit Payment Log Entry' : 'Log New Payment'}
                  </h3>
                  <p className="text-xs text-[#64748B] mt-0.5">
                    Select the vehicle, payment method, category, and amount
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  setIsModalOpen(false);
                  setFormError(null);
                }}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Form */}
            <form onSubmit={handleSave} className="space-y-4 text-xs">
              {formError && (
                <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs flex items-center gap-2">
                  <AlertCircle className="h-4 w-4 shrink-0 text-rose-600" />
                  <span>{formError}</span>
                </div>
              )}

              {/* Category Toggle */}
              <div>
                <label className="block text-2xs font-bold text-[#64748B] uppercase mb-1.5">
                  Payment Category *
                </label>
                <div className="grid grid-cols-2 gap-2 p-1 bg-slate-100 rounded-xl">
                  <button
                    type="button"
                    onClick={() => {
                      setFormData({
                        ...formData,
                        category: 'Advance',
                        type: 'CNG Advance',
                      });
                    }}
                    className={`py-2 px-3 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                      formData.category === 'Advance'
                        ? 'bg-amber-500 text-white shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    <Clock className="h-3.5 w-3.5" /> Advance (Recoverable)
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setFormData({
                        ...formData,
                        category: 'Expense',
                        type: 'Fuel',
                      });
                    }}
                    className={`py-2 px-3 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                      formData.category === 'Expense'
                        ? 'bg-rose-600 text-white shadow-xs'
                        : 'text-slate-600 hover:text-slate-900'
                    }`}
                  >
                    <TrendingDown className="h-3.5 w-3.5" /> Operating Expense
                  </button>
                </div>
              </div>

              {/* Vehicle Selection */}
              <div>
                <label className="block text-2xs font-bold text-[#64748B] uppercase mb-1">
                  Respective Vehicle Registration No. *
                </label>
                <div className="relative">
                  <select
                    value={formData.vehicleNumber}
                    onChange={(e) => setFormData({ ...formData, vehicleNumber: e.target.value })}
                    required
                    className="w-full p-2.5 bg-white border border-[#E2E8F0] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#006B57]/30 text-xs font-bold font-mono text-[#006B57]"
                  >
                    <option value="">-- Select Registered Vehicle --</option>
                    {vehicles.map((v) => (
                      <option key={v.id} value={v.registrationNumber}>
                        {v.registrationNumber} — {v.manufacturer} {v.model} ({v.ownerName || 'No Owner'})
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Payment Method & Amount */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-2xs font-bold text-[#64748B] uppercase mb-1">
                    Payment Method *
                  </label>
                  <select
                    value={formData.paymentMethod}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        paymentMethod: e.target.value as PaymentMethod,
                      })
                    }
                    className="w-full p-2.5 bg-white border border-[#E2E8F0] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#006B57]/30 text-xs font-bold text-[#172033]"
                  >
                    {PAYMENT_METHODS.map((m) => (
                      <option key={m} value={m}>
                        {m}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-2xs font-bold text-[#64748B] uppercase mb-1">
                    Amount (₹) *
                  </label>
                  <input
                    type="number"
                    min="1"
                    step="1"
                    required
                    value={formData.amount || ''}
                    onChange={(e) =>
                      setFormData({ ...formData, amount: Number(e.target.value) })
                    }
                    className="w-full p-2.5 border border-[#E2E8F0] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#006B57]/30 text-xs font-black text-slate-900"
                    placeholder="Enter amount"
                  />
                </div>
              </div>

              {/* Type / Purpose & Date */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-2xs font-bold text-[#64748B] uppercase mb-1">
                    Payment Purpose / Type *
                  </label>
                  {formData.category === 'Advance' ? (
                    <select
                      value={formData.type}
                      onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                      className="w-full p-2.5 bg-white border border-[#E2E8F0] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#006B57]/30 text-xs text-[#172033]"
                    >
                      <option value="CNG Advance">CNG Advance</option>
                      <option value="Driver Advance">Driver Advance</option>
                      <option value="EMI Advance">EMI Advance</option>
                      <option value="Maintenance Advance">Maintenance Advance</option>
                      <option value="Other Advance">Other Advance</option>
                    </select>
                  ) : (
                    <select
                      value={formData.type}
                      onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                      className="w-full p-2.5 bg-white border border-[#E2E8F0] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#006B57]/30 text-xs text-[#172033]"
                    >
                      {EXPENSE_TYPES.map((t) => (
                        <option key={t} value={t}>
                          {t}
                        </option>
                      ))}
                    </select>
                  )}
                </div>

                <div>
                  <label className="block text-2xs font-bold text-[#64748B] uppercase mb-1">
                    Transaction Date *
                  </label>
                  <input
                    type="date"
                    required
                    value={formData.date}
                    onChange={(e) => setFormData({ ...formData, date: e.target.value })}
                    className="w-full p-2.5 border border-[#E2E8F0] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#006B57]/30 text-xs text-[#172033]"
                  />
                </div>
              </div>

              {/* Reference No & Paid To */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-2xs font-bold text-[#64748B] uppercase mb-1">
                    Reference / UPI Ref / Trx ID / Cheque No
                  </label>
                  <input
                    type="text"
                    value={formData.referenceNumber || ''}
                    onChange={(e) =>
                      setFormData({ ...formData, referenceNumber: e.target.value })
                    }
                    placeholder="e.g. UPI-12345678, UTR, Cheque #004"
                    className="w-full p-2.5 border border-[#E2E8F0] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#006B57]/30 text-xs text-[#172033]"
                  />
                </div>

                <div>
                  <label className="block text-2xs font-bold text-[#64748B] uppercase mb-1">
                    Paid To / Beneficiary
                  </label>
                  <input
                    type="text"
                    value={formData.recipient || ''}
                    onChange={(e) =>
                      setFormData({ ...formData, recipient: e.target.value })
                    }
                    placeholder="e.g. Driver Name, HPCL Bunk, Service Station"
                    className="w-full p-2.5 border border-[#E2E8F0] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#006B57]/30 text-xs text-[#172033]"
                  />
                </div>
              </div>

              {/* Status */}
              <div>
                <label className="block text-2xs font-bold text-[#64748B] uppercase mb-1">
                  Status
                </label>
                <select
                  value={formData.status || 'Paid'}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      status: e.target.value as any,
                    })
                  }
                  className="w-full p-2.5 bg-white border border-[#E2E8F0] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#006B57]/30 text-xs text-[#172033]"
                >
                  <option value="Paid">Paid / Completed</option>
                  <option value="Pending">Pending Recovery</option>
                  <option value="Partially Recovered">Partially Recovered</option>
                  <option value="Fully Recovered">Fully Recovered</option>
                </select>
              </div>

              {/* Remarks */}
              <div>
                <label className="block text-2xs font-bold text-[#64748B] uppercase mb-1">
                  Remarks / Notes
                </label>
                <textarea
                  rows={2}
                  value={formData.remarks || ''}
                  onChange={(e) => setFormData({ ...formData, remarks: e.target.value })}
                  placeholder="Additional notes about this payment..."
                  className="w-full p-2.5 border border-[#E2E8F0] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#006B57]/30 text-xs text-[#172033]"
                />
              </div>

              {/* Modal Actions */}
              <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-[#E2E8F0]">
                <button
                  type="button"
                  onClick={() => {
                    setIsModalOpen(false);
                    setFormError(null);
                  }}
                  className="px-4 py-2 border border-[#E2E8F0] rounded-xl text-xs font-bold text-[#64748B] hover:bg-slate-50 transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-[#006B57] hover:bg-[#005242] text-white text-xs font-bold rounded-xl transition-all shadow-xs cursor-pointer flex items-center gap-1.5"
                >
                  <CheckCircle className="h-4 w-4" />
                  {editingEntry ? 'Update Payment Entry' : 'Save Payment Entry'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {entryToDelete && (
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
                    {entryToDelete.id}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setEntryToDelete(null)}
                className="p-1 text-slate-400 hover:text-slate-600 rounded-lg cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="p-5 space-y-3 text-xs">
              <p className="text-slate-700 font-medium">
                Are you sure you want to delete this payment entry?
              </p>
              <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200 space-y-1.5 font-medium">
                <div className="flex justify-between">
                  <span className="text-slate-500">Vehicle:</span>
                  <span className="font-bold text-slate-900 font-mono">{entryToDelete.vehicleNumber}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Category:</span>
                  <span className="font-bold text-slate-900">{entryToDelete.category} ({entryToDelete.type})</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Amount:</span>
                  <span className="font-black text-rose-600">₹{entryToDelete.amount.toLocaleString('en-IN')}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Date:</span>
                  <span className="text-slate-800 font-mono">{formatDate(entryToDelete.date)}</span>
                </div>
              </div>
            </div>

            <div className="p-4 bg-slate-50 border-t border-slate-200 flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setEntryToDelete(null)}
                className="px-4 py-2 border border-slate-300 rounded-xl text-xs font-bold text-slate-700 hover:bg-slate-100 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmDeleteEntry}
                className="px-4 py-2 bg-rose-600 hover:bg-rose-700 active:bg-rose-800 text-white rounded-xl text-xs font-black shadow-xs cursor-pointer flex items-center gap-1.5"
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>Delete Entry</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
