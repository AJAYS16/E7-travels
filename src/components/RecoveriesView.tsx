/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import {
  RotateCcw,
  Plus,
  Search,
  CheckCircle,
  CreditCard,
  Clock,
  DollarSign,
  X,
  FileCheck,
  Trash2,
  AlertTriangle,
} from 'lucide-react';
import { RecoveryRecord, AdvanceRecord, Vehicle } from '../types';
import ExportDropdown from './ExportDropdown';
import { formatDate, formatMonth, getCurrentMonthString } from '../lib/dateUtils';

interface RecoveriesViewProps {
  recoveries: RecoveryRecord[];
  advances: AdvanceRecord[];
  vehicles: Vehicle[];
  onUpdateRecoveries: (recoveries: RecoveryRecord[]) => void;
  onUpdateAdvances: (advances: AdvanceRecord[]) => void;
}

export default function RecoveriesView({
  recoveries,
  advances,
  vehicles,
  onUpdateRecoveries,
  onUpdateAdvances,
}: RecoveriesViewProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [recoveryToDelete, setRecoveryToDelete] = useState<RecoveryRecord | null>(null);
  const [receiptToView, setReceiptToView] = useState<RecoveryRecord | null>(null);
  const [feedbackMessage, setFeedbackMessage] = useState<string | null>(null);

  // Available advances with pending balance
  const pendingAdvances = useMemo(() => {
    return advances.filter((a) => a.balance > 0);
  }, [advances]);
  const monthOptions = Array.from(new Set([
    getCurrentMonthString(),
    ...recoveries.map((item) => item.recoveryMonth),
    ...advances.map((item) => item.date?.slice(0, 7)),
  ].filter((month): month is string => Boolean(month)))).sort().reverse();

  const [formData, setFormData] = useState<{
    date: string;
    advanceId: string;
    vehicleNumber: string;
    amount: number;
    recoveryMonth: string;
    remarks: string;
  }>({
    date: new Date().toISOString().substring(0, 10),
    advanceId: pendingAdvances[0]?.id || '',
    vehicleNumber: pendingAdvances[0]?.vehicleNumber || vehicles[0]?.registrationNumber || '',
    amount: pendingAdvances[0]?.balance || 0,
    recoveryMonth: getCurrentMonthString(),
    remarks: '',
  });

  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0,
    }).format(val || 0);
  };

  const totalRecoverable = advances.reduce((s, a) => s + a.recoverable, 0);
  const totalRecovered = advances.reduce((s, a) => s + a.recovered, 0);
  const outstanding = Math.max(0, totalRecoverable - totalRecovered);

  const filteredRecoveries = useMemo(() => {
    return recoveries.filter((r) => {
      const q = searchQuery.toLowerCase().trim();
      return (
        !q ||
        r.id.toLowerCase().includes(q) ||
        r.vehicleNumber.toLowerCase().includes(q) ||
        r.advanceId.toLowerCase().includes(q) ||
        r.recoveryMonth.includes(q)
      );
    });
  }, [recoveries, searchQuery]);

  const recoveryExportHeaders = [
    'Recovery ID',
    'Date',
    'Vehicle No.',
    'Advance Ref',
    'Amount Deducted (₹)',
    'Month',
    'Remaining Balance (₹)',
    'Status',
    'Remarks',
  ];

  const recoveryExportRows = useMemo(() => {
    return filteredRecoveries.map((r) => [
      r.id,
      formatDate(r.date),
      r.vehicleNumber,
      r.advanceId,
      r.amount,
      r.recoveryMonth,
      r.balance,
      r.status,
      r.remarks || '-',
    ]);
  }, [filteredRecoveries]);

  const handleOpenAdd = () => {
    const firstPending = pendingAdvances[0];
    setFormData({
      date: new Date().toISOString().substring(0, 10),
      advanceId: firstPending?.id || '',
      vehicleNumber: firstPending?.vehicleNumber || vehicles[0]?.registrationNumber || '',
      amount: firstPending?.balance || 0,
      recoveryMonth: getCurrentMonthString(),
      remarks: '',
    });
    setIsModalOpen(true);
  };

  const handleAdvanceSelect = (advId: string) => {
    const adv = advances.find((a) => a.id === advId);
    if (adv) {
      setFormData({
        ...formData,
        advanceId: advId,
        vehicleNumber: adv.vehicleNumber,
        amount: adv.balance,
      });
    }
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.advanceId || !formData.amount || formData.amount <= 0) return;

    const targetAdv = advances.find((a) => a.id === formData.advanceId);
    if (!targetAdv) return;

    const recoveryAmount = Math.min(formData.amount, targetAdv.balance);
    const newAdvBalance = Math.max(0, targetAdv.balance - recoveryAmount);
    const newAdvRecovered = targetAdv.recovered + recoveryAmount;

    // Update Advance record in parent state
    const updatedAdvances = advances.map((a) => {
      if (a.id === targetAdv.id) {
        return {
          ...a,
          recovered: newAdvRecovered,
          balance: newAdvBalance,
          status: (newAdvBalance === 0 ? 'Fully Recovered' : 'Partially Recovered') as any,
        };
      }
      return a;
    });

    // Create unique Recovery Record
    const newRec: RecoveryRecord = {
      id: `REC-${new Date().getTime().toString().slice(-4)}`,
      date: formData.date || new Date().toISOString().substring(0, 10),
      vehicleNumber: targetAdv.vehicleNumber,
      advanceId: targetAdv.id,
      amount: recoveryAmount,
      recoveryMonth: formData.recoveryMonth || getCurrentMonthString(),
      balance: newAdvBalance,
      status: 'Applied',
      remarks: formData.remarks || '',
    };

    onUpdateAdvances(updatedAdvances);
    onUpdateRecoveries([newRec, ...recoveries]);
    setIsModalOpen(false);
  };

  const handleConfirmDelete = () => {
    if (!recoveryToDelete) return;
    const r = recoveryToDelete;

    // Remove from recoveries
    const nextRecoveries = recoveries.filter((rec) => rec.id !== r.id);
    onUpdateRecoveries(nextRecoveries);

    // If linked to an advance, restore that advance's balance
    const targetAdv = advances.find((a) => a.id === r.advanceId);
    if (targetAdv) {
      const restoredRecovered = Math.max(0, targetAdv.recovered - r.amount);
      const restoredBalance = Math.min(targetAdv.recoverable, targetAdv.recoverable - restoredRecovered);
      const updatedAdvances = advances.map((a) =>
        a.id === targetAdv.id
          ? {
              ...a,
              recovered: restoredRecovered,
              balance: restoredBalance,
              status: (restoredBalance <= 0 ? 'Fully Recovered' : restoredRecovered > 0 ? 'Partially Recovered' : 'Pending') as 'Pending' | 'Partially Recovered' | 'Fully Recovered',
            }
          : a
      );
      onUpdateAdvances(updatedAdvances);
    }

    setRecoveryToDelete(null);
    setFeedbackMessage(`Recovery entry ${r.id} deleted successfully.`);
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
          <h2 className="text-xl font-bold text-[#172033] tracking-tight">Recoveries</h2>
          <p className="text-xs text-[#64748B] mt-0.5">
            Deduction adjustments against company payments and owner settlement ledgers
          </p>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          <ExportDropdown
            filename="E7_Travels_Recoveries"
            pdfTitle="E7 Travels - Recoveries Register"
            sheetName="Recoveries"
            headers={recoveryExportHeaders}
            rows={recoveryExportRows}
          />
          <button
            id="add-recovery-btn"
            onClick={handleOpenAdd}
            className="px-4 py-2 text-xs font-bold text-[#172033] bg-[#D4A72C] hover:bg-[#C09420] rounded-xl shadow-xs transition-all flex items-center gap-1.5 cursor-pointer shrink-0"
          >
            <Plus className="h-4 w-4" />
            <span>Add Recovery</span>
          </button>
        </div>
      </div>

      {/* Top Summary Cards (Page 11 requirement) */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="bg-white p-5 rounded-xl border border-[#E2E8F0] shadow-xs">
          <div className="flex items-center justify-between mb-2">
            <span className="p-2 rounded-lg bg-blue-50 text-[#2563EB]">
              <DollarSign className="h-4 w-4" />
            </span>
            <span className="text-[10px] font-bold text-blue-700">Contract Total</span>
          </div>
          <p className="text-2xl font-black text-[#172033]">{formatCurrency(totalRecoverable)}</p>
          <p className="text-xs font-semibold text-[#64748B] mt-0.5">Total Recoverable</p>
        </div>

        <div className="bg-white p-5 rounded-xl border border-[#E2E8F0] shadow-xs">
          <div className="flex items-center justify-between mb-2">
            <span className="p-2 rounded-lg bg-emerald-50 text-[#16A34A]">
              <RotateCcw className="h-4 w-4" />
            </span>
            <span className="text-[10px] font-bold text-[#16A34A]">Successfully Adjusted</span>
          </div>
          <p className="text-2xl font-black text-[#16A34A]">{formatCurrency(totalRecovered)}</p>
          <p className="text-xs font-semibold text-[#64748B] mt-0.5">Total Recovered</p>
        </div>

        <div className="bg-white p-5 rounded-xl border-2 border-amber-200 bg-amber-50/20 shadow-xs">
          <div className="flex items-center justify-between mb-2">
            <span className="p-2 rounded-lg bg-amber-100 text-amber-800">
              <Clock className="h-4 w-4" />
            </span>
            <span className="text-[10px] font-bold text-amber-800">Due</span>
          </div>
          <p className="text-2xl font-black text-amber-900">{formatCurrency(outstanding)}</p>
          <p className="text-xs font-bold text-amber-800 mt-0.5">Outstanding</p>
        </div>
      </div>

      {/* Search */}
      <div className="bg-white p-4 rounded-2xl border border-[#E2E8F0] shadow-xs max-w-md">
        <div className="relative">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
            <Search className="h-4 w-4" />
          </div>
          <input
            type="text"
            placeholder="Search recovery ID, vehicle, advance ID..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-3 py-2 text-xs border border-[#E2E8F0] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#006B57]/30 text-[#172033]"
          />
        </div>
      </div>

      {/* Table (Page 11 layout) */}
      <div className="bg-white rounded-2xl border border-[#E2E8F0] shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-slate-50/80 border-b border-[#E2E8F0] text-[11px] font-bold text-[#64748B]">
                <th className="py-3 px-3.5">Date</th>
                <th className="py-3 px-3.5 font-bold">Recovery ID</th>
                <th className="py-3 px-3.5">Vehicle</th>
                <th className="py-3 px-3.5">Advance ID</th>
                <th className="py-3 px-3.5 text-right">Amount</th>
                <th className="py-3 px-3.5">Recovery Month</th>
                <th className="py-3 px-3.5 text-right">Advance Balance</th>
                <th className="py-3 px-3.5">Status</th>
                <th className="py-3 px-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0]">
              {filteredRecoveries.length === 0 ? (
                <tr>
                  <td colSpan={9} className="py-8 text-center text-xs text-[#64748B]">
                    No recovery records found.
                  </td>
                </tr>
              ) : (
                filteredRecoveries.map((r) => (
                  <tr key={r.id} className="hover:bg-slate-50/80 transition-colors">
                    <td className="py-3 px-3.5 font-mono text-[#64748B]">{formatDate(r.date)}</td>
                    <td className="py-3 px-3.5 font-mono font-bold text-[#006B57]">{r.id}</td>
                    <td className="py-3 px-3.5 font-bold text-[#172033]">{r.vehicleNumber}</td>
                    <td className="py-3 px-3.5 font-mono font-medium text-slate-700">{r.advanceId}</td>
                    <td className="py-3 px-3.5 text-right font-black text-emerald-700">{formatCurrency(r.amount)}</td>
                    <td className="py-3 px-3.5 font-bold text-[#006B57]">{r.recoveryMonth}</td>
                    <td className="py-3 px-3.5 text-right font-mono text-amber-800 font-bold">{formatCurrency(r.balance)}</td>
                    <td className="py-3 px-3.5">
                      <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800">
                        {r.status}
                      </span>
                    </td>
                    <td className="py-3 px-3.5 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => setReceiptToView(r)}
                          className="px-2.5 py-1 text-xs font-bold text-[#006B57] bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 rounded-lg cursor-pointer transition-colors"
                        >
                          Receipt
                        </button>
                        <button
                          type="button"
                          id={`btn-delete-recovery-${r.id}`}
                          onClick={() => setRecoveryToDelete(r)}
                          className="px-2.5 py-1 rounded-lg text-xs font-bold text-rose-700 bg-rose-50 hover:bg-rose-100 border border-rose-200 transition-colors cursor-pointer flex items-center gap-1 shadow-2xs"
                          title={`Delete recovery ${r.id}`}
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
              <h3 className="text-base font-bold text-[#172033]">Record Advance Recovery</h3>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-4">
              <div>
                <label className="block text-[11px] font-bold text-[#64748B] uppercase mb-1">
                  Select Pending Advance to Recover *
                </label>
                {pendingAdvances.length === 0 ? (
                  <p className="p-3 bg-amber-50 text-amber-800 rounded-xl text-xs font-semibold">
                    No pending advances with an outstanding balance.
                  </p>
                ) : (
                  <select
                    value={formData.advanceId}
                    onChange={(e) => handleAdvanceSelect(e.target.value)}
                    className="w-full px-3 py-2 text-xs border border-[#E2E8F0] rounded-xl font-bold"
                  >
                    {pendingAdvances.map((a) => (
                      <option key={a.id} value={a.id}>
                        {a.id} • {a.vehicleNumber} • {a.type} (Pending: ₹{a.balance})
                      </option>
                    ))}
                  </select>
                )}
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-bold text-[#64748B] uppercase mb-1">
                    Recovery Date *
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
                    Recovery Month *
                  </label>
                  <select
                    value={formData.recoveryMonth}
                    onChange={(e) => setFormData({ ...formData, recoveryMonth: e.target.value })}
                    className="w-full px-3 py-2 text-xs border border-[#E2E8F0] rounded-xl font-bold"
                  >
                    {monthOptions.map((month) => (
                      <option key={month} value={month}>{formatMonth(month)}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-[#64748B] uppercase mb-1">
                  Recovery Amount (₹) *
                </label>
                <input
                  type="number"
                  required
                  value={formData.amount}
                  onChange={(e) => setFormData({ ...formData, amount: Number(e.target.value) })}
                  className="w-full px-3 py-2 text-xs border border-[#E2E8F0] rounded-xl font-black text-[#006B57]"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-[#64748B] uppercase mb-1">
                  Adjustment Remarks
                </label>
                <input
                  type="text"
                  value={formData.remarks}
                  onChange={(e) => setFormData({ ...formData, remarks: e.target.value })}
                  placeholder="e.g. Deducted from client week 1 payment"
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
                  disabled={pendingAdvances.length === 0}
                  className="px-5 py-2 text-xs font-bold text-[#172033] bg-[#D4A72C] hover:bg-[#C09420] rounded-xl shadow-xs disabled:opacity-50 cursor-pointer"
                >
                  Apply Recovery
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {recoveryToDelete && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in">
          <div className="bg-white rounded-2xl max-w-md w-full shadow-2xl border border-rose-100 overflow-hidden">
            <div className="p-5 border-b border-rose-100 bg-rose-50/70 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-rose-100 text-rose-600 flex items-center justify-center shrink-0">
                  <Trash2 className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="font-black text-slate-900 text-sm">Delete Recovery Entry</h3>
                  <p className="text-[11px] text-rose-700 font-mono font-bold mt-0.5">
                    {recoveryToDelete.id}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setRecoveryToDelete(null)}
                className="p-1 text-slate-400 hover:text-slate-600 rounded-lg cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="p-5 space-y-3 text-xs">
              <p className="text-slate-700 font-medium">
                Are you sure you want to delete this recovery deduction?
              </p>
              <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200 space-y-1.5 font-medium">
                <div className="flex justify-between">
                  <span className="text-slate-500">Vehicle:</span>
                  <span className="font-bold text-slate-900 font-mono">{recoveryToDelete.vehicleNumber}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Advance Ref:</span>
                  <span className="font-mono text-slate-900">{recoveryToDelete.advanceId}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Amount:</span>
                  <span className="font-black text-emerald-700">₹{recoveryToDelete.amount.toLocaleString('en-IN')}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Month:</span>
                  <span className="text-slate-800">{recoveryToDelete.recoveryMonth}</span>
                </div>
              </div>
              <p className="text-[11px] text-amber-700 bg-amber-50 p-2.5 rounded-lg border border-amber-200">
                Notice: Deleting this entry will restore ₹{recoveryToDelete.amount.toLocaleString('en-IN')} back to the original advance balance.
              </p>
            </div>

            <div className="p-4 bg-slate-50 border-t border-slate-200 flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setRecoveryToDelete(null)}
                className="px-4 py-2 border border-slate-300 rounded-xl text-xs font-bold text-slate-700 hover:bg-slate-100 cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                id="btn-confirm-delete-recovery"
                onClick={handleConfirmDelete}
                className="px-4 py-2 bg-rose-600 hover:bg-rose-700 active:bg-rose-800 text-white rounded-xl text-xs font-black shadow-xs cursor-pointer flex items-center gap-1.5"
              >
                <Trash2 className="h-3.5 w-3.5" />
                <span>Delete Recovery</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Recovery Receipt Modal */}
      {receiptToView && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in">
          <div className="bg-white rounded-2xl max-w-md w-full shadow-2xl border border-slate-200 overflow-hidden">
            <div className="p-5 border-b border-slate-200 bg-emerald-50/70 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
                  <FileCheck className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="font-black text-slate-900 text-sm">Advance Recovery Receipt</h3>
                  <p className="text-[11px] text-emerald-800 font-mono font-bold mt-0.5">
                    {receiptToView.id}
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
                  <span className="text-slate-500 font-medium">Receipt ID:</span>
                  <span className="font-mono font-bold text-slate-900">{receiptToView.id}</span>
                </div>
                <div className="flex justify-between py-1 border-b border-slate-100">
                  <span className="text-slate-500 font-medium">Date:</span>
                  <span className="font-mono text-slate-800">{formatDate(receiptToView.date)}</span>
                </div>
                <div className="flex justify-between py-1 border-b border-slate-100">
                  <span className="text-slate-500 font-medium">Vehicle Number:</span>
                  <span className="font-bold font-mono text-emerald-800">{receiptToView.vehicleNumber}</span>
                </div>
                <div className="flex justify-between py-1 border-b border-slate-100">
                  <span className="text-slate-500 font-medium">Advance Reference:</span>
                  <span className="font-mono text-slate-800">{receiptToView.advanceId}</span>
                </div>
                <div className="flex justify-between py-1 border-b border-slate-100">
                  <span className="text-slate-500 font-medium">Amount Deducted:</span>
                  <span className="font-black text-emerald-700 text-sm">₹{receiptToView.amount.toLocaleString('en-IN')}</span>
                </div>
                <div className="flex justify-between py-1 border-b border-slate-100">
                  <span className="text-slate-500 font-medium">Recovery Month:</span>
                  <span className="font-bold text-slate-800">{receiptToView.recoveryMonth}</span>
                </div>
                <div className="flex justify-between py-1">
                  <span className="text-slate-500 font-medium">Remaining Advance Balance:</span>
                  <span className="font-mono font-bold text-amber-800">₹{receiptToView.balance.toLocaleString('en-IN')}</span>
                </div>
              </div>
              {receiptToView.remarks && (
                <p className="text-[11px] text-slate-600 bg-slate-50 p-2.5 rounded-lg border border-slate-200">
                  <span className="font-bold">Remarks: </span>{receiptToView.remarks}
                </p>
              )}
            </div>

            <div className="p-4 bg-slate-50 border-t border-slate-200 flex items-center justify-between">
              <button
                type="button"
                onClick={() => {
                  setReceiptToView(null);
                  setRecoveryToDelete(receiptToView);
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
