/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import {
  Users,
  Search,
  Plus,
  Phone,
  Building2,
  CreditCard,
  CheckCircle,
  X,
  Car,
  MapPin,
  FileText,
  Eye,
  HeartHandshake,
  Download,
  Printer,
  Copy,
  Check,
  ShieldCheck,
  ExternalLink,
  Edit,
  Trash2,
  AlertTriangle,
} from 'lucide-react';
import { Owner, Vehicle, AdvanceRecord } from '../types';
import ExportDropdown from './ExportDropdown';
import { generateUniqueOwnerId } from '../lib/idUtils';

interface OwnersViewProps {
  owners: Owner[];
  vehicles: Vehicle[];
  advances?: AdvanceRecord[];
  onUpdateOwners: (owners: Owner[]) => void;
  onClearAllOwners?: () => void;
  onNavigateToVehicles?: () => void;
  onNavigateToVehicleEdit?: (vehicleIdOrRegNo: string, tab?: 'vehicle' | 'owner' | 'driver') => void;
}

/**
 * Formats or automatically generates a standardized OWN ID (e.g. OWN001, OWN021)
 */
export const getFormattedOwnerId = (o: Owner, index: number): string => {
  if (o.id && typeof o.id === 'string') {
    const clean = o.id.trim();
    // Match OWN1, OWN01, OWN-001, OWN-1, etc. (up to 4 digits only, never timestamps)
    const m = clean.match(/^OWN-?(\d{1,4})$/i);
    if (m) {
      return `OWN${m[1].padStart(3, '0')}`;
    }
    // Match clean short OWN identifiers (max 7 chars, e.g. OWN001)
    if (clean.toUpperCase().startsWith('OWN') && !clean.includes('Date') && clean.length <= 7 && !/\d{5,}/.test(clean)) {
      return clean.toUpperCase();
    }
  }
  // Fallback based on sequential index
  return `OWN${(index + 1).toString().padStart(3, '0')}`;
};

export default function OwnersView({
  owners,
  vehicles,
  advances = [],
  onUpdateOwners,
  onClearAllOwners,
  onNavigateToVehicles,
  onNavigateToVehicleEdit,
}: OwnersViewProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isDeleteAllModalOpen, setIsDeleteAllModalOpen] = useState(false);
  const [isDetailsModalOpen, setIsDetailsModalOpen] = useState(false);
  const [editingOwner, setEditingOwner] = useState<Owner | null>(null);
  const [selectedOwnerForDetails, setSelectedOwnerForDetails] = useState<{
    owner: Owner;
    ownId: string;
  } | null>(null);
  const [copiedField, setCopiedField] = useState<string | null>(null);
  const [ownerToDelete, setOwnerToDelete] = useState<Owner | null>(null);

  const handleConfirmDeleteOwner = () => {
    if (!ownerToDelete) return;
    const targetId = ownerToDelete.id;
    onUpdateOwners(owners.filter((o) => o.id !== targetId));
    setOwnerToDelete(null);
    setIsDetailsModalOpen(false);
    setSelectedOwnerForDetails(null);
  };

  const [formData, setFormData] = useState({
    name: '',
    phone: '',
    vehicleNumber: '',
    address: '',
    pan: '',
    aadhaar: '',
    bankName: '',
    accountNumber: '',
    ifsc: '',
    emergencyContactName: '',
    emergencyContactNumber: '',
    emergencyContactRelation: '',
  });

  const nextGeneratedOwnId = useMemo(() => {
    return generateUniqueOwnerId(owners);
  }, [owners]);

  const handleOpenAdd = () => {
    setEditingOwner(null);
    setFormData({
      name: '',
      phone: '',
      vehicleNumber: '',
      address: '',
      pan: '',
      aadhaar: '',
      bankName: '',
      accountNumber: '',
      ifsc: '',
      emergencyContactName: '',
      emergencyContactNumber: '',
      emergencyContactRelation: '',
    });
    setIsModalOpen(true);
  };

  const handleOpenEditFromDetails = (o: Owner) => {
    setEditingOwner(o);
    setFormData({
      name: o.name || '',
      phone: o.phone || '',
      vehicleNumber: o.vehicleNumber || '',
      address: o.address || '',
      pan: o.pan || (o as any).pancard || '',
      aadhaar: o.aadhaar || (o as any).aadhaarCardNo || '',
      bankName: o.bankName || '',
      accountNumber: o.accountNumber || '',
      ifsc: o.ifsc || '',
      emergencyContactName: o.emergencyContactName || '',
      emergencyContactNumber: o.emergencyContactNumber || (o as any).emergencyNumber || '',
      emergencyContactRelation: o.emergencyContactRelation || (o as any).relationship || '',
    });
    setIsDetailsModalOpen(false);
    setIsModalOpen(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name.trim()) return;

    if (editingOwner) {
      const updated = owners.map((o) =>
        o.id === editingOwner.id
          ? {
              ...o,
              name: formData.name.trim(),
              phone: formData.phone.trim(),
              vehicleNumber: formData.vehicleNumber.trim(),
              address: formData.address.trim(),
              pan: formData.pan.trim().toUpperCase(),
              pancard: formData.pan.trim().toUpperCase(),
              aadhaar: formData.aadhaar.trim(),
              aadhaarCardNo: formData.aadhaar.trim(),
              bankName: formData.bankName.trim(),
              accountNumber: formData.accountNumber.trim(),
              ifsc: formData.ifsc.trim().toUpperCase(),
              emergencyContactName: formData.emergencyContactName.trim(),
              emergencyContactNumber: formData.emergencyContactNumber.trim(),
              emergencyContactRelation: formData.emergencyContactRelation.trim(),
            }
          : o
      );
      onUpdateOwners(updated);
    } else {
      const newOwner: Owner = {
        id: nextGeneratedOwnId,
        name: formData.name.trim(),
        phone: formData.phone.trim(),
        vehicleNumber: formData.vehicleNumber.trim(),
        address: formData.address.trim(),
        pan: formData.pan.trim().toUpperCase(),
        pancard: formData.pan.trim().toUpperCase(),
        aadhaar: formData.aadhaar.trim(),
        aadhaarCardNo: formData.aadhaar.trim(),
        bankName: formData.bankName.trim(),
        accountNumber: formData.accountNumber.trim(),
        ifsc: formData.ifsc.trim().toUpperCase(),
        emergencyContactName: formData.emergencyContactName.trim(),
        emergencyContactNumber: formData.emergencyContactNumber.trim(),
        emergencyContactRelation: formData.emergencyContactRelation.trim(),
      };
      onUpdateOwners([newOwner, ...owners]);
    }
    setIsModalOpen(false);
  };

  // Helper to get vehicle number for an owner (direct field or linked fleet vehicles)
  const getOwnerVehicleNumber = (o: Owner) => {
    if (o.vehicleNumber && o.vehicleNumber.trim()) {
      return o.vehicleNumber;
    }
    const matched = vehicles.filter(
      (v) => v.ownerId === o.id || (v.ownerName && v.ownerName.toLowerCase() === o.name.toLowerCase())
    );
    if (matched.length > 0) {
      return matched.map((v) => v.registrationNumber).join(', ');
    }
    return '-';
  };

  // Filter owners by OWN ID, Name, Phone, Vehicle, Address
  const filteredOwnersWithIds = useMemo(() => {
    const list = owners.map((o, idx) => ({
      owner: o,
      ownId: getFormattedOwnerId(o, idx),
      vehicleNumber: getOwnerVehicleNumber(o),
    }));

    const q = searchQuery.toLowerCase().trim();
    if (!q) return list;

    return list.filter(({ owner: o, ownId, vehicleNumber }) => {
      return (
        ownId.toLowerCase().includes(q) ||
        o.name.toLowerCase().includes(q) ||
        (o.phone && o.phone.includes(q)) ||
        vehicleNumber.toLowerCase().includes(q) ||
        (o.address && o.address.toLowerCase().includes(q)) ||
        (o.pan && o.pan.toLowerCase().includes(q)) ||
        (o.aadhaar && o.aadhaar.includes(q))
      );
    });
  }, [owners, searchQuery, vehicles]);

  const handleViewDetails = (o: Owner, ownId: string) => {
    setSelectedOwnerForDetails({ owner: o, ownId });
    setIsDetailsModalOpen(true);
  };

  const copyToClipboard = (text: string, label: string) => {
    if (!text || text === '-') return;
    navigator.clipboard.writeText(text);
    setCopiedField(label);
    setTimeout(() => setCopiedField(null), 2000);
  };

  // Export headers specifically reflecting Owner Master registry fields
  const ownerExportHeaders = [
    'OWN ID',
    'Owner Name',
    'Phone',
    'Owner Vehicle Number',
    'Address',
    'PAN Card',
    'Aadhaar Card No',
    'Bank Name',
    'Account Number',
    'IFSC Code',
    'Emergency Contact Name',
    'Emergency Number',
    'Relationship',
  ];

  const ownerExportRows = useMemo(() => {
    return filteredOwnersWithIds.map(({ owner: o, ownId, vehicleNumber }) => [
      ownId,
      o.name || '-',
      o.phone || '-',
      vehicleNumber || '-',
      o.address || '-',
      o.pan || (o as any).pancard || '-',
      o.aadhaar || (o as any).aadhaarCardNo || '-',
      o.bankName || '-',
      o.accountNumber || '-',
      o.ifsc || '-',
      o.emergencyContactName || '-',
      o.emergencyNumber || o.emergencyContactNumber || '-',
      o.relationship || o.emergencyContactRelation || '-',
    ]);
  }, [filteredOwnersWithIds]);


  // Compute linked vehicles and advances for the currently selected detail owner
  const currentOwnerDetailsData = useMemo(() => {
    if (!selectedOwnerForDetails) return null;
    const { owner, ownId } = selectedOwnerForDetails;

    // All vehicles linked via ownerId or ownerName
    const matchedVehicles = vehicles.filter(
      (v) =>
        v.ownerId === owner.id ||
        (v.ownerName && v.ownerName.toLowerCase() === owner.name.toLowerCase()) ||
        (owner.vehicleNumber && v.registrationNumber.toUpperCase() === owner.vehicleNumber.toUpperCase())
    );

    // All advances related to this owner's vehicles
    const matchedAdvances = advances.filter((adv) => {
      const advVeh = (adv.vehicleNumber || '').toUpperCase();
      return (
        (owner.vehicleNumber && advVeh === owner.vehicleNumber.toUpperCase()) ||
        matchedVehicles.some((v) => v.registrationNumber.toUpperCase() === advVeh)
      );
    });

    const totalAdvance = matchedAdvances.reduce((sum, a) => sum + (Number(a.amount) || 0), 0);
    const totalRecovered = matchedAdvances.reduce((sum, a) => sum + (Number(a.recovered) || 0), 0);
    const pendingBalance = totalAdvance - totalRecovered;

    return {
      owner,
      ownId,
      matchedVehicles,
      matchedAdvances,
      totalAdvance,
      totalRecovered,
      pendingBalance,
    };
  }, [selectedOwnerForDetails, vehicles, advances]);

  return (
    <div className="space-y-6">
      {/* 1. Header Bar */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-[#E2E8F0] shadow-xs">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="p-2 bg-[#006B57]/10 text-[#006B57] rounded-xl">
              <Users className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-xl font-bold text-[#172033] tracking-tight">
                Owner Master Registry
              </h2>
              <p className="text-xs text-[#64748B] mt-0.5 font-medium">
                Standard registry of vehicle owners with auto-generated OWN IDs ({filteredOwnersWithIds.length} records)
              </p>
            </div>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {owners.length > 0 && (
            <button
              type="button"
              id="btn-delete-all-owners"
              onClick={() => setIsDeleteAllModalOpen(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-bold text-rose-700 bg-rose-50 hover:bg-rose-100 border border-rose-200 active:bg-rose-200 rounded-xl shadow-2xs transition-all cursor-pointer"
            >
              <Trash2 className="h-4 w-4 text-rose-600" />
              <span>Delete All Owners</span>
            </button>
          )}
          <button
            type="button"
            onClick={handleOpenAdd}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-bold text-white bg-[#006B57] hover:bg-[#005443] active:bg-[#003E31] rounded-xl shadow-xs transition-all cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            <span>Add Owner</span>
          </button>
          <ExportDropdown
            filename="E7_Travels_Owner_Master"
            pdfTitle="E7 Travels - Owner Master Registry"
            sheetName="Owner Master"
            headers={ownerExportHeaders}
            rows={ownerExportRows}
          />
        </div>
      </div>

      {/* 2. Search & Filter Bar */}
      <div className="bg-white p-4 rounded-2xl border border-[#E2E8F0] shadow-xs flex flex-col sm:flex-row items-center justify-between gap-3">
        <div className="relative w-full max-w-md">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
            <Search className="h-4 w-4" />
          </div>
          <input
            type="text"
            placeholder="Search by OWN ID, Owner Name, Phone, Vehicle Number, Address..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-3 py-2 text-xs border border-[#E2E8F0] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#006B57]/30 text-[#172033] bg-white font-medium"
          />
        </div>
        <div className="text-[11px] font-semibold text-slate-500 bg-slate-50 px-3 py-1.5 rounded-lg border border-slate-200">
          Showing <span className="font-bold text-[#006B57]">{filteredOwnersWithIds.length}</span> of {owners.length} owners
        </div>
      </div>

      {/* 3. OWNER MASTER REGISTRY TABLE
          Columns strictly:
          1. OWN ID (Auto generated)
          2. OWNER NAME
          3. PHONE (PHONR)
          4. OWNER VEHICLE NUMBER
          5. ADDRESS
          6. ACTION (Only VIEW button)
      */}
      <div className="bg-white rounded-2xl border border-[#E2E8F0] shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-slate-50/90 border-b border-[#E2E8F0] text-[11px] font-bold text-[#64748B] uppercase tracking-wider whitespace-nowrap">
                <th className="py-3.5 px-4 font-mono">OWN ID</th>
                <th className="py-3.5 px-4">OWNER NAME</th>
                <th className="py-3.5 px-4">PHONE</th>
                <th className="py-3.5 px-4">OWNER VEHICLE NUMBER</th>
                <th className="py-3.5 px-4">ADDRESS</th>
                <th className="py-3.5 px-4 text-center">ACTION</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0]">
              {filteredOwnersWithIds.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-12 text-center text-xs text-[#64748B] font-medium">
                    No matching owner records found in registry.
                  </td>
                </tr>
              ) : (
                filteredOwnersWithIds.map(({ owner: o, ownId, vehicleNumber }) => {
                  return (
                    <tr
                      key={o.id}
                      className="hover:bg-emerald-50/20 transition-colors whitespace-nowrap"
                    >
                      {/* 1. OWN ID (Automatic Generation) */}
                      <td className="py-3.5 px-4 font-mono font-bold text-xs">
                        <span className="inline-flex items-center px-2.5 py-1 rounded-md bg-emerald-50 text-[#006B57] border border-emerald-200/80 shadow-2xs font-mono font-bold text-[11px] tracking-wide">
                          {ownId}
                        </span>
                      </td>

                      {/* 2. OWNER NAME */}
                      <td className="py-3.5 px-4">
                        <div className="flex items-center gap-2.5">
                          <div className="w-8 h-8 rounded-full bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-700 font-bold text-xs shrink-0">
                            {o.name ? o.name.charAt(0).toUpperCase() : 'O'}
                          </div>
                          <div>
                            <span className="font-bold text-[#172033] block text-xs">
                              {o.name}
                            </span>
                            <span className="text-[10px] text-slate-400 font-medium">
                              Registered Partner
                            </span>
                          </div>
                        </div>
                      </td>

                      {/* 3. PHONE */}
                      <td className="py-3.5 px-4 font-medium text-slate-700 text-xs">
                        {o.phone ? (
                          <a
                            href={`tel:${o.phone}`}
                            className="inline-flex items-center gap-1.5 text-slate-700 hover:text-[#006B57] transition-colors"
                          >
                            <Phone className="h-3.5 w-3.5 text-slate-400" />
                            <span className="font-semibold">{o.phone}</span>
                          </a>
                        ) : (
                          <span className="text-slate-400">-</span>
                        )}
                      </td>

                      {/* 4. OWNER VEHICLE NUMBER */}
                      <td className="py-3.5 px-4 text-xs">
                        {vehicleNumber && vehicleNumber !== '-' ? (
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-mono font-bold bg-slate-100 text-[#172033] border border-slate-200 shadow-2xs">
                            <Car className="h-3.5 w-3.5 text-[#006B57]" />
                            <span>{vehicleNumber}</span>
                          </span>
                        ) : (
                          <span className="text-slate-400 text-xs italic">Unassigned</span>
                        )}
                      </td>

                      {/* 5. ADDRESS */}
                      <td
                        className="py-3.5 px-4 max-w-xs text-xs text-slate-600 truncate"
                        title={o.address || ''}
                      >
                        <div className="flex items-center gap-1.5">
                          <MapPin className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                          <span className="truncate">{o.address || '-'}</span>
                        </div>
                      </td>

                      {/* 6. ACTION (VIEW & DELETE BUTTONS) */}
                      <td className="py-3.5 px-4 text-center">
                        <div className="flex items-center justify-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => handleViewDetails(o, ownId)}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-[#006B57] hover:bg-[#005443] active:bg-[#003E31] text-white text-xs font-bold shadow-xs hover:shadow transition-all cursor-pointer"
                            title={`View full details of ${o.name}`}
                          >
                            <Eye className="h-3.5 w-3.5" />
                            <span>View</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => setOwnerToDelete(o)}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200 text-xs font-bold shadow-2xs transition-all cursor-pointer"
                            title={`Delete ${o.name} from Owner Master and Database`}
                          >
                            <Trash2 className="h-3.5 w-3.5 text-rose-600" />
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
      </div>

      {/* 4. COMPREHENSIVE DETAILED OWNER PROFILE MODAL ("DISPLAY DETAILLY") */}
      {isDetailsModalOpen && currentOwnerDetailsData && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto animate-in fade-in">
          <div className="bg-white rounded-2xl shadow-2xl border border-[#E2E8F0] max-w-3xl w-full p-6 sm:p-8 my-6 max-h-[92vh] overflow-y-auto">
            {/* Header / Profile Hero Card */}
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between pb-5 border-b border-[#E2E8F0] gap-4">
              <div className="flex items-center gap-3.5">
                <div className="w-14 h-14 rounded-2xl bg-[#006B57] text-white flex items-center justify-center font-black text-xl shadow-md border-2 border-emerald-100">
                  {currentOwnerDetailsData.owner.name.substring(0, 2).toUpperCase()}
                </div>
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className="text-xl font-bold text-[#172033]">
                      {currentOwnerDetailsData.owner.name}
                    </h3>
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-md font-mono font-bold text-xs bg-emerald-50 text-[#006B57] border border-emerald-200">
                      {currentOwnerDetailsData.ownId}
                    </span>
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold bg-blue-50 text-blue-700 border border-blue-200">
                      <ShieldCheck className="w-3 h-3 text-blue-600" />
                      Verified Owner
                    </span>
                  </div>
                  <p className="text-xs text-[#64748B] mt-1 font-medium">
                    Vehicle Partner Profile • Registered with E7 Travels Fleet
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2 self-end sm:self-auto">
                <button
                  type="button"
                  onClick={() => handleOpenEditFromDetails(currentOwnerDetailsData.owner)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-[#006B57] bg-emerald-50 hover:bg-emerald-100 rounded-xl border border-emerald-200 transition-colors cursor-pointer"
                  title="Edit Owner Details"
                >
                  <Edit className="h-3.5 w-3.5" />
                  <span>Edit</span>
                </button>
                <button
                  type="button"
                  onClick={() => setOwnerToDelete(currentOwnerDetailsData.owner)}
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold text-rose-700 bg-rose-50 hover:bg-rose-100 rounded-xl border border-rose-200 transition-colors cursor-pointer"
                  title="Delete Owner from Database"
                >
                  <Trash2 className="h-3.5 w-3.5 text-rose-600" />
                  <span>Delete</span>
                </button>
                <button
                  type="button"
                  onClick={() => setIsDetailsModalOpen(false)}
                  className="p-1.5 rounded-xl text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer"
                  title="Close Details"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
            </div>

            {/* Modal Body - Detailed Categorized Sections */}
            <div className="py-6 space-y-6">
              {/* SECTION 1: PRIMARY CONTACT & ADDRESS */}
              <div>
                <h4 className="text-xs font-bold text-[#006B57] uppercase tracking-wider mb-3 flex items-center gap-2">
                  <Phone className="h-4 w-4" />
                  <span>Primary Contact & Residential Address</span>
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                  <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200">
                    <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block mb-1">
                      Full Owner Name
                    </span>
                    <span className="text-sm font-bold text-[#172033] block">
                      {currentOwnerDetailsData.owner.name}
                    </span>
                    <span className="text-[10px] font-mono text-[#006B57] font-semibold">
                      ID: {currentOwnerDetailsData.ownId}
                    </span>
                  </div>

                  <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200 relative group">
                    <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block mb-1">
                      Primary Phone
                    </span>
                    <div className="flex items-center justify-between">
                      <a
                        href={`tel:${currentOwnerDetailsData.owner.phone}`}
                        className="text-sm font-bold text-[#006B57] hover:underline"
                      >
                        {currentOwnerDetailsData.owner.phone || '-'}
                      </a>
                      {currentOwnerDetailsData.owner.phone && (
                        <button
                          type="button"
                          onClick={() => copyToClipboard(currentOwnerDetailsData.owner.phone, 'phone')}
                          className="p-1 text-slate-400 hover:text-slate-700 rounded transition-colors"
                          title="Copy phone"
                        >
                          {copiedField === 'phone' ? (
                            <Check className="h-3.5 w-3.5 text-emerald-600" />
                          ) : (
                            <Copy className="h-3.5 w-3.5" />
                          )}
                        </button>
                      )}
                    </div>
                    <span className="text-[10px] text-slate-500 block mt-0.5">
                      Direct WhatsApp / Calling
                    </span>
                  </div>

                  <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200 sm:col-span-1">
                    <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block mb-1">
                      Alternate / Email
                    </span>
                    <span className="text-sm font-semibold text-slate-700 block truncate">
                      {currentOwnerDetailsData.owner.email || 'N/A'}
                    </span>
                    <span className="text-[10px] text-slate-500 block mt-0.5">
                      Communication Channel
                    </span>
                  </div>

                  <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200 sm:col-span-3">
                    <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block mb-1">
                      Registered Residential / Office Address
                    </span>
                    <div className="flex items-start gap-2">
                      <MapPin className="h-4 w-4 text-[#006B57] shrink-0 mt-0.5" />
                      <span className="text-xs font-semibold text-[#172033] leading-relaxed">
                        {currentOwnerDetailsData.owner.address || 'Address record not provided'}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* SECTION 2: FLEET VEHICLES OWNED */}
              <div>
                <h4 className="text-xs font-bold text-[#006B57] uppercase tracking-wider mb-3 flex items-center justify-between">
                  <span className="flex items-center gap-2">
                    <Car className="h-4 w-4" />
                    <span>Owner Vehicle & Attached Fleet ({currentOwnerDetailsData.matchedVehicles.length || 1} Vehicle)</span>
                  </span>
                  <span className="text-[11px] font-mono font-bold text-slate-500 lowercase">
                    reg: {getOwnerVehicleNumber(currentOwnerDetailsData.owner)}
                  </span>
                </h4>

                {currentOwnerDetailsData.matchedVehicles.length > 0 ? (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {currentOwnerDetailsData.matchedVehicles.map((veh) => (
                      <div
                        key={veh.id}
                        className="p-3.5 rounded-xl border border-[#E2E8F0] bg-white shadow-2xs hover:border-[#006B57]/40 transition-colors"
                      >
                        <div className="flex items-center justify-between mb-2">
                          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-mono font-black bg-emerald-50 text-[#006B57] border border-emerald-200">
                            <Car className="h-3.5 w-3.5" />
                            <span>{veh.registrationNumber}</span>
                          </span>
                          <span
                            className={`px-2 py-0.5 rounded-md text-[10px] font-bold ${
                              veh.status === 'Active'
                                ? 'bg-emerald-100 text-emerald-800'
                                : 'bg-slate-100 text-slate-700'
                            }`}
                          >
                            {veh.status || 'Active'}
                          </span>
                        </div>
                        <div className="text-xs space-y-1 text-slate-600">
                          <div className="flex justify-between">
                            <span className="text-slate-400">Make & Model:</span>
                            <span className="font-bold text-slate-800">
                              {veh.manufacturer} {veh.model}
                            </span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-slate-400">Vehicle Type:</span>
                            <span className="font-semibold text-slate-700">
                              {veh.vehicleType || 'Sedan'} ({veh.fuelType || 'Diesel'})
                            </span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-slate-400">Assigned Driver:</span>
                            <span className="font-semibold text-slate-700">
                              {veh.driverName || 'Unassigned'}
                            </span>
                          </div>
                          <div className="flex justify-between">
                            <span className="text-slate-400">Running Company / Site:</span>
                            <span className="font-semibold text-[#006B57]">
                              {veh.company || veh.site || 'Open Deployment'}
                            </span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="p-4 rounded-xl border border-slate-200 bg-slate-50 flex items-center justify-between">
                    <div>
                      <span className="text-xs font-bold text-slate-700 block">
                        Registered Vehicle Number:
                      </span>
                      <span className="text-sm font-mono font-black text-[#006B57]">
                        {getOwnerVehicleNumber(currentOwnerDetailsData.owner)}
                      </span>
                    </div>
                    <span className="text-xs text-slate-500">
                      Standard owner record from vehicle induction
                    </span>
                  </div>
                )}
              </div>

              {/* SECTION 3: BANK & FINANCIAL SETTLEMENT DETAILS */}
              <div>
                <h4 className="text-xs font-bold text-[#006B57] uppercase tracking-wider mb-3 flex items-center gap-2">
                  <CreditCard className="h-4 w-4" />
                  <span>Banking & Payout Account Details</span>
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                  <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200">
                    <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block mb-1">
                      Bank Name
                    </span>
                    <span className="text-sm font-bold text-[#172033] block">
                      {currentOwnerDetailsData.owner.bankName || '-'}
                    </span>
                    <span className="text-[10px] text-slate-400 block mt-0.5">
                      Authorized Commercial Bank
                    </span>
                  </div>

                  <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200">
                    <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block mb-1">
                      Account Number
                    </span>
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-mono font-bold text-[#172033]">
                        {currentOwnerDetailsData.owner.accountNumber || '-'}
                      </span>
                      {currentOwnerDetailsData.owner.accountNumber && (
                        <button
                          type="button"
                          onClick={() =>
                            copyToClipboard(currentOwnerDetailsData.owner.accountNumber, 'accountNumber')
                          }
                          className="p-1 text-slate-400 hover:text-slate-700 rounded transition-colors"
                          title="Copy Account Number"
                        >
                          {copiedField === 'accountNumber' ? (
                            <Check className="h-3.5 w-3.5 text-emerald-600" />
                          ) : (
                            <Copy className="h-3.5 w-3.5" />
                          )}
                        </button>
                      )}
                    </div>
                    <span className="text-[10px] text-slate-400 block mt-0.5">
                      Direct Payout / Settlement
                    </span>
                  </div>

                  <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200">
                    <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block mb-1">
                      IFSC Code
                    </span>
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-mono font-black text-[#006B57]">
                        {currentOwnerDetailsData.owner.ifsc || '-'}
                      </span>
                      {currentOwnerDetailsData.owner.ifsc && (
                        <button
                          type="button"
                          onClick={() => copyToClipboard(currentOwnerDetailsData.owner.ifsc, 'ifsc')}
                          className="p-1 text-slate-400 hover:text-slate-700 rounded transition-colors"
                          title="Copy IFSC Code"
                        >
                          {copiedField === 'ifsc' ? (
                            <Check className="h-3.5 w-3.5 text-emerald-600" />
                          ) : (
                            <Copy className="h-3.5 w-3.5" />
                          )}
                        </button>
                      )}
                    </div>
                    <span className="text-[10px] text-slate-400 block mt-0.5">
                      RTGS / NEFT / IMPS Routing
                    </span>
                  </div>
                </div>
              </div>

              {/* SECTION 4: KYC & IDENTITY PROOF */}
              <div>
                <h4 className="text-xs font-bold text-[#006B57] uppercase tracking-wider mb-3 flex items-center gap-2">
                  <FileText className="h-4 w-4" />
                  <span>KYC & Government Identity Documents</span>
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                        PAN Card Number
                      </span>
                      <span className="text-[10px] font-bold text-emerald-700 bg-emerald-100/70 px-2 py-0.5 rounded">
                        Income Tax Verified
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-mono font-black text-[#172033] tracking-wider">
                        {currentOwnerDetailsData.owner.pan ||
                          (currentOwnerDetailsData.owner as any).pancard ||
                          '-'}
                      </span>
                      {(currentOwnerDetailsData.owner.pan || (currentOwnerDetailsData.owner as any).pancard) && (
                        <button
                          type="button"
                          onClick={() =>
                            copyToClipboard(
                              currentOwnerDetailsData.owner.pan || (currentOwnerDetailsData.owner as any).pancard,
                              'pan'
                            )
                          }
                          className="p-1 text-slate-400 hover:text-slate-700 rounded"
                          title="Copy PAN"
                        >
                          {copiedField === 'pan' ? (
                            <Check className="h-3.5 w-3.5 text-emerald-600" />
                          ) : (
                            <Copy className="h-3.5 w-3.5" />
                          )}
                        </button>
                      )}
                    </div>
                  </div>

                  <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200">
                    <div className="flex items-center justify-between mb-1">
                      <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">
                        Aadhaar Card Number
                      </span>
                      <span className="text-[10px] font-bold text-blue-700 bg-blue-100/70 px-2 py-0.5 rounded">
                        UIDAI ID
                      </span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-mono font-black text-[#172033] tracking-wider">
                        {currentOwnerDetailsData.owner.aadhaar ||
                          (currentOwnerDetailsData.owner as any).aadhaarCardNo ||
                          '-'}
                      </span>
                      {(currentOwnerDetailsData.owner.aadhaar ||
                        (currentOwnerDetailsData.owner as any).aadhaarCardNo) && (
                        <button
                          type="button"
                          onClick={() =>
                            copyToClipboard(
                              currentOwnerDetailsData.owner.aadhaar ||
                                (currentOwnerDetailsData.owner as any).aadhaarCardNo,
                              'aadhaar'
                            )
                          }
                          className="p-1 text-slate-400 hover:text-slate-700 rounded"
                          title="Copy Aadhaar"
                        >
                          {copiedField === 'aadhaar' ? (
                            <Check className="h-3.5 w-3.5 text-emerald-600" />
                          ) : (
                            <Copy className="h-3.5 w-3.5" />
                          )}
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {/* SECTION 5: EMERGENCY CONTACT PERSON */}
              <div>
                <h4 className="text-xs font-bold text-amber-900 uppercase tracking-wider mb-3 flex items-center gap-2">
                  <HeartHandshake className="h-4 w-4 text-amber-600" />
                  <span>Emergency Contact Details</span>
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5 bg-amber-50/50 p-4 rounded-xl border border-amber-200">
                  <div>
                    <span className="text-[10px] font-bold text-amber-800 uppercase tracking-wider block mb-1">
                      Contact Person Name
                    </span>
                    <span className="text-xs font-bold text-[#172033] block">
                      {currentOwnerDetailsData.owner.emergencyContactName || '-'}
                    </span>
                  </div>

                  <div>
                    <span className="text-[10px] font-bold text-amber-800 uppercase tracking-wider block mb-1">
                      Relationship
                    </span>
                    <span className="inline-flex px-2 py-0.5 rounded-full text-xs font-bold bg-amber-100 text-amber-900 border border-amber-300">
                      {currentOwnerDetailsData.owner.relationship ||
                        currentOwnerDetailsData.owner.emergencyContactRelation ||
                        'Not Specified'}
                    </span>
                  </div>

                  <div>
                    <span className="text-[10px] font-bold text-amber-800 uppercase tracking-wider block mb-1">
                      Emergency Phone Number
                    </span>
                    {currentOwnerDetailsData.owner.emergencyNumber ||
                    currentOwnerDetailsData.owner.emergencyContactNumber ? (
                      <a
                        href={`tel:${
                          currentOwnerDetailsData.owner.emergencyNumber ||
                          currentOwnerDetailsData.owner.emergencyContactNumber
                        }`}
                        className="text-xs font-bold text-amber-950 hover:underline flex items-center gap-1"
                      >
                        <Phone className="w-3 h-3 text-amber-700" />
                        <span>
                          {currentOwnerDetailsData.owner.emergencyNumber ||
                            currentOwnerDetailsData.owner.emergencyContactNumber}
                        </span>
                      </a>
                    ) : (
                      <span className="text-xs text-slate-400">-</span>
                    )}
                  </div>
                </div>
              </div>

              {/* SECTION 6: FINANCIAL LEDGER & ADVANCES SUMMARY (IF APPLICABLE) */}
              {currentOwnerDetailsData.matchedAdvances.length > 0 && (
                <div>
                  <h4 className="text-xs font-bold text-slate-700 uppercase tracking-wider mb-3 flex items-center justify-between">
                    <span>Advances & Account Balance</span>
                    <span className="text-[11px] font-bold text-[#006B57]">
                      Pending Balance: ₹{currentOwnerDetailsData.pendingBalance.toLocaleString()}
                    </span>
                  </h4>
                  <div className="grid grid-cols-3 gap-3 text-center">
                    <div className="p-3 bg-slate-50 rounded-xl border border-slate-200">
                      <span className="text-[10px] text-slate-500 block uppercase font-bold">Total Advance Taken</span>
                      <span className="text-sm font-bold text-slate-800">
                        ₹{currentOwnerDetailsData.totalAdvance.toLocaleString()}
                      </span>
                    </div>
                    <div className="p-3 bg-emerald-50 rounded-xl border border-emerald-200">
                      <span className="text-[10px] text-emerald-800 block uppercase font-bold">Total Recovered</span>
                      <span className="text-sm font-bold text-emerald-700">
                        ₹{currentOwnerDetailsData.totalRecovered.toLocaleString()}
                      </span>
                    </div>
                    <div className="p-3 bg-amber-50 rounded-xl border border-amber-200">
                      <span className="text-[10px] text-amber-800 block uppercase font-bold">Pending Outstanding</span>
                      <span className="text-sm font-bold text-amber-900">
                        ₹{currentOwnerDetailsData.pendingBalance.toLocaleString()}
                      </span>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Modal Footer */}
            <div className="flex items-center justify-between pt-4 border-t border-[#E2E8F0] mt-2">
              <div className="text-[11px] text-slate-400 font-mono">
                OWN ID: {currentOwnerDetailsData.ownId} • Last Verified: Active
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="px-4 py-2 text-xs font-bold text-slate-700 bg-slate-100 hover:bg-slate-200 rounded-xl transition-colors cursor-pointer flex items-center gap-1.5"
                >
                  <Printer className="h-3.5 w-3.5" />
                  <span>Print Profile</span>
                </button>
                <button
                  type="button"
                  onClick={() => setIsDetailsModalOpen(false)}
                  className="px-5 py-2 text-xs font-bold text-white bg-[#006B57] hover:bg-[#005443] rounded-xl shadow-xs transition-all cursor-pointer"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* 5. ADD / EDIT OWNER MODAL */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl shadow-2xl border border-[#E2E8F0] max-w-2xl w-full p-6 sm:p-8 my-8 max-h-[90vh] overflow-y-auto">
            {/* Header */}
            <div className="flex items-center justify-between pb-4 border-b border-[#E2E8F0] mb-5">
              <div>
                <h3 className="text-base font-bold text-[#172033] flex items-center gap-2">
                  <Users className="h-4 w-4 text-[#006B57]" />
                  <span>{editingOwner ? 'Edit Owner Profile' : 'Add New Vehicle Owner'}</span>
                </h3>
                <p className="text-[11px] text-[#64748B] mt-0.5 flex items-center gap-2">
                  <span>Owner Master Registry</span>
                  <span className="font-mono font-bold text-[#006B57] bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
                    {editingOwner ? `ID: ${editingOwner.id}` : `Auto OWN ID: ${nextGeneratedOwnId}`}
                  </span>
                </p>
              </div>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-5">
              {/* SECTION A: Primary Information */}
              <div>
                <h4 className="text-[11px] font-bold text-[#006B57] uppercase tracking-wider mb-2.5 flex items-center gap-1.5">
                  <Users className="h-3.5 w-3.5" /> Primary Owner Information
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label className="block text-[11px] font-bold text-[#64748B] uppercase tracking-wider mb-1">
                      1. Owner Name *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. KATHIRAVAN M"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      className="w-full px-3 py-2 text-xs border border-[#E2E8F0] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#006B57]/30 text-[#172033] font-medium"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-[#64748B] uppercase tracking-wider mb-1">
                      2. Phone *
                    </label>
                    <input
                      type="tel"
                      required
                      placeholder="e.g. 9840123456"
                      value={formData.phone}
                      onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                      className="w-full px-3 py-2 text-xs border border-[#E2E8F0] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#006B57]/30 text-[#172033] font-medium"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-[#64748B] uppercase tracking-wider mb-1">
                      3. Owner Vehicle Number
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. TN09BK4521"
                      value={formData.vehicleNumber}
                      onChange={(e) => setFormData({ ...formData, vehicleNumber: e.target.value })}
                      className="w-full px-3 py-2 text-xs border border-[#E2E8F0] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#006B57]/30 text-[#172033] font-mono uppercase"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-[#64748B] uppercase tracking-wider mb-1">
                      4. Address
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. No. 12, Gandhi Nagar, Chennai"
                      value={formData.address}
                      onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                      className="w-full px-3 py-2 text-xs border border-[#E2E8F0] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#006B57]/30 text-[#172033]"
                    />
                  </div>
                </div>
              </div>

              {/* SECTION B: Identification Documents */}
              <div className="pt-2 border-t border-[#E2E8F0]">
                <h4 className="text-[11px] font-bold text-[#006B57] uppercase tracking-wider mb-2.5 flex items-center gap-1.5">
                  <FileText className="h-3.5 w-3.5" /> Identity & Verification
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div>
                    <label className="block text-[11px] font-bold text-[#64748B] uppercase tracking-wider mb-1">
                      5. PAN Card
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. ABCDE1234F"
                      value={formData.pan}
                      onChange={(e) => setFormData({ ...formData, pan: e.target.value })}
                      className="w-full px-3 py-2 text-xs border border-[#E2E8F0] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#006B57]/30 text-[#172033] font-mono uppercase"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-[#64748B] uppercase tracking-wider mb-1">
                      6. Aadhaar Card No
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. 1234 5678 9012"
                      value={formData.aadhaar}
                      onChange={(e) => setFormData({ ...formData, aadhaar: e.target.value })}
                      className="w-full px-3 py-2 text-xs border border-[#E2E8F0] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#006B57]/30 text-[#172033] font-mono"
                    />
                  </div>
                </div>
              </div>

              {/* SECTION C: Bank Account Details */}
              <div className="pt-2 border-t border-[#E2E8F0]">
                <h4 className="text-[11px] font-bold text-[#006B57] uppercase tracking-wider mb-2.5 flex items-center gap-1.5">
                  <Building2 className="h-3.5 w-3.5" /> Bank & Account Details
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                  <div>
                    <label className="block text-[11px] font-bold text-[#64748B] uppercase tracking-wider mb-1">
                      7. Bank Name
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. HDFC Bank"
                      value={formData.bankName}
                      onChange={(e) => setFormData({ ...formData, bankName: e.target.value })}
                      className="w-full px-3 py-2 text-xs border border-[#E2E8F0] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#006B57]/30 text-[#172033]"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-[#64748B] uppercase tracking-wider mb-1">
                      8. Account Number
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. 5010023456789"
                      value={formData.accountNumber}
                      onChange={(e) => setFormData({ ...formData, accountNumber: e.target.value })}
                      className="w-full px-3 py-2 text-xs border border-[#E2E8F0] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#006B57]/30 text-[#172033] font-mono"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-[#64748B] uppercase tracking-wider mb-1">
                      9. IFSC Code
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. HDFC0001234"
                      value={formData.ifsc}
                      onChange={(e) => setFormData({ ...formData, ifsc: e.target.value })}
                      className="w-full px-3 py-2 text-xs border border-[#E2E8F0] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#006B57]/30 text-[#172033] font-mono uppercase"
                    />
                  </div>
                </div>
              </div>

              {/* SECTION D: Emergency Contact */}
              <div className="pt-2 border-t border-[#E2E8F0]">
                <h4 className="text-[11px] font-bold text-[#006B57] uppercase tracking-wider mb-2.5 flex items-center gap-1.5">
                  <HeartHandshake className="h-3.5 w-3.5" /> Emergency Contact
                </h4>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                  <div>
                    <label className="block text-[11px] font-bold text-[#64748B] uppercase tracking-wider mb-1">
                      10. Contact Name
                    </label>
                    <input
                      type="text"
                      placeholder="Enter owner's name"
                      value={formData.emergencyContactName}
                      onChange={(e) => setFormData({ ...formData, emergencyContactName: e.target.value })}
                      className="w-full px-3 py-2 text-xs border border-[#E2E8F0] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#006B57]/30 text-[#172033]"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-[#64748B] uppercase tracking-wider mb-1">
                      11. Emergency Number
                    </label>
                    <input
                      type="tel"
                      placeholder="e.g. 9840998877"
                      value={formData.emergencyNumber}
                      onChange={(e) => setFormData({ ...formData, emergencyNumber: e.target.value })}
                      className="w-full px-3 py-2 text-xs border border-[#E2E8F0] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#006B57]/30 text-[#172033] font-medium"
                    />
                  </div>

                  <div>
                    <label className="block text-[11px] font-bold text-[#64748B] uppercase tracking-wider mb-1">
                      12. Relationship
                    </label>
                    <select
                      value={formData.relationship}
                      onChange={(e) => setFormData({ ...formData, relationship: e.target.value })}
                      className="w-full px-3 py-2 text-xs border border-[#E2E8F0] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#006B57]/30 text-[#172033] bg-white font-medium cursor-pointer"
                    >
                      <option value="">Select Relationship</option>
                      <option value="Spouse">Spouse</option>
                      <option value="Father">Father</option>
                      <option value="Mother">Mother</option>
                      <option value="Brother">Brother</option>
                      <option value="Sister">Sister</option>
                      <option value="Son">Son</option>
                      <option value="Daughter">Daughter</option>
                      <option value="Friend">Friend</option>
                      <option value="Relative">Relative</option>
                      <option value="Business Partner">Business Partner</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="flex items-center justify-end gap-3 pt-4 border-t border-[#E2E8F0]">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 text-xs font-bold text-[#64748B] hover:bg-slate-100 rounded-xl transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 text-xs font-bold text-white bg-[#006B57] hover:bg-[#005443] active:bg-[#003E31] rounded-xl shadow-xs transition-all flex items-center gap-1.5 cursor-pointer"
                >
                  <CheckCircle className="h-4 w-4" />
                  <span>{editingOwner ? 'Update Owner' : 'Save Owner'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* DELETE ALL OWNERS CONFIRMATION MODAL */}
      {isDeleteAllModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in">
          <div className="bg-white rounded-2xl max-w-md w-full shadow-2xl border border-rose-200 overflow-hidden">
            <div className="p-6">
              <div className="w-12 h-12 rounded-2xl bg-rose-100 text-rose-600 flex items-center justify-center mx-auto mb-4">
                <AlertTriangle className="h-6 w-6" />
              </div>
              <h3 className="text-center font-bold text-base text-[#172033]">
                Delete All Owner Records?
              </h3>
              <p className="text-center text-xs text-slate-500 mt-2 leading-relaxed">
                Are you sure you want to completely delete all <strong className="text-rose-600">{owners.length}</strong> owner records from the registry?
              </p>
              <div className="mt-4 p-3 bg-rose-50 border border-rose-200 rounded-xl text-[11px] text-rose-800 space-y-1">
                <div className="font-bold flex items-center gap-1.5">
                  <Trash2 className="h-3.5 w-3.5 text-rose-600" />
                  <span>Permanent Reset</span>
                </div>
                <p className="text-rose-700">
                  This will clear all owner data from both local storage and cloud database.
                </p>
              </div>
            </div>
            <div className="p-4 bg-slate-50 border-t border-[#E2E8F0] flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setIsDeleteAllModalOpen(false)}
                className="px-4 py-2 border border-slate-300 rounded-xl text-xs font-bold text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                id="btn-confirm-delete-all-owners"
                onClick={() => {
                  if (onClearAllOwners) {
                    onClearAllOwners();
                  } else {
                    onUpdateOwners([]);
                  }
                  setIsDeleteAllModalOpen(false);
                }}
                className="px-4 py-2 bg-rose-600 hover:bg-rose-700 active:bg-rose-800 text-white rounded-xl text-xs font-black transition-all shadow-sm flex items-center gap-1.5 cursor-pointer"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Yes, Delete All Owners
              </button>
            </div>
          </div>
        </div>
      )}

      {/* DELETE INDIVIDUAL OWNER CONFIRMATION MODAL */}
      {ownerToDelete && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in">
          <div className="bg-white rounded-2xl max-w-md w-full shadow-2xl border border-rose-200 overflow-hidden">
            <div className="p-6">
              <div className="w-12 h-12 rounded-2xl bg-rose-100 text-rose-600 flex items-center justify-center mx-auto mb-4">
                <Trash2 className="h-6 w-6" />
              </div>
              <h3 className="text-center font-bold text-base text-[#172033]">
                Delete Owner from Database?
              </h3>
              <p className="text-center text-xs text-slate-500 mt-2 leading-relaxed">
                Are you sure you want to delete owner <strong className="text-slate-900 font-bold">{ownerToDelete.name}</strong> ({ownerToDelete.id})?
              </p>
              <div className="mt-4 p-3 bg-rose-50 border border-rose-200 rounded-xl text-[11px] text-rose-800 space-y-1">
                <p className="font-semibold">
                  This will remove this owner from the active Master Registry and permanently sync the deletion to the Firestore database.
                </p>
              </div>
            </div>
            <div className="p-4 bg-slate-50 border-t border-[#E2E8F0] flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setOwnerToDelete(null)}
                className="px-4 py-2 border border-slate-300 rounded-xl text-xs font-bold text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                id="btn-confirm-delete-owner"
                onClick={handleConfirmDeleteOwner}
                className="px-4 py-2 bg-rose-600 hover:bg-rose-700 active:bg-rose-800 text-white rounded-xl text-xs font-black transition-all shadow-sm flex items-center gap-1.5 cursor-pointer"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Yes, Delete Owner
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
