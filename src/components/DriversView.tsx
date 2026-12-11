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
  ShieldCheck,
  AlertTriangle,
  Clock,
  Edit,
  Car,
  X,
  MapPin,
  CreditCard,
  FileText,
  UserCheck,
  Trash2,
  CheckCircle2,
  Filter,
  Download,
  AlertCircle,
  Eye,
} from 'lucide-react';
import { Driver, Vehicle } from '../types';
import ExportDropdown from './ExportDropdown';
import { formatDate } from '../lib/dateUtils';
import { generateUniqueDriverId } from '../lib/idUtils';

interface DriversViewProps {
  drivers: Driver[];
  vehicles: Vehicle[];
  onUpdateDrivers: (drivers: Driver[]) => void;
  onUpdateVehicles?: (vehicles: Vehicle[]) => void;
  onClearAllDrivers?: () => void;
  onNavigateToVehicles?: () => void;
  onNavigateToVehicleEdit?: (vehicleIdOrRegNo: string, tab?: 'vehicle' | 'owner' | 'driver') => void;
}

/**
 * Formats or automatically generates a standardized DRV ID (e.g. DRV001, DRV021)
 */
export const getFormattedDriverId = (d: Driver, index: number): string => {
  if (d.id && typeof d.id === 'string') {
    const clean = d.id.trim();
    // Match DRV1, DRV01, DRV-001, DRI001, etc. (up to 4 digits only, never timestamps)
    const m = clean.match(/^(?:DRV|DRI)-?(\d{1,4})$/i);
    if (m) {
      return `DRV${m[1].padStart(3, '0')}`;
    }
    // Match clean short driver identifiers
    if ((clean.toUpperCase().startsWith('DRV') || clean.toUpperCase().startsWith('DRI')) && clean.length <= 7 && !/\d{5,}/.test(clean)) {
      return clean.toUpperCase();
    }
  }
  return `DRV${(index + 1).toString().padStart(3, '0')}`;
};

export default function DriversView({
  drivers,
  vehicles,
  onUpdateDrivers,
  onUpdateVehicles,
  onClearAllDrivers,
  onNavigateToVehicles,
  onNavigateToVehicleEdit,
}: DriversViewProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isDeleteAllModalOpen, setIsDeleteAllModalOpen] = useState(false);
  const [editingDriver, setEditingDriver] = useState<Driver | null>(null);
  const [viewingDriver, setViewingDriver] = useState<Driver | null>(null);
  const [driverToDelete, setDriverToDelete] = useState<Driver | null>(null);

  // Form State containing all 12 requested fields
  const [formData, setFormData] = useState<{
    name: string;
    phone: string;
    vehicle: string;
    site: string;
    licenceExpiry: string;
    badgeExpiry: string;
    status: 'Active' | 'Inactive';
    aadhaar: string;
    pan: string;
    address: string;
    emergencyContactName: string;
    emergencyContactNumber: string;
    licenceNumber?: string;
    badgeNumber?: string;
    salary?: number;
  }>({
    name: '',
    phone: '',
    vehicle: '',
    site: '',
    licenceExpiry: '',
    badgeExpiry: '',
    status: 'Active',
    aadhaar: '',
    pan: '',
    address: '',
    emergencyContactName: '',
    emergencyContactNumber: '',
    licenceNumber: '',
    badgeNumber: '',
    salary: 0,
  });

  // Calculate compliance status based on License & Badge Expiry
  const getComplianceStatus = (d: Driver) => {
    const today = new Date();
    const expiryDateStr = d.licenceExpiry || d.licenseExpiry;
    if (!expiryDateStr) return { label: 'Valid', color: 'bg-emerald-100 text-emerald-800 border-emerald-200' };

    const lExp = new Date(expiryDateStr);
    const diffDays = Math.ceil((lExp.getTime() - today.getTime()) / (1000 * 3600 * 24));

    if (diffDays < 0) return { label: 'Expired', color: 'bg-rose-100 text-rose-800 border-rose-200 font-bold' };
    if (diffDays <= 45) return { label: 'Expiring Soon', color: 'bg-amber-100 text-amber-800 border-amber-200 font-bold' };
    return { label: 'Valid', color: 'bg-emerald-100 text-emerald-800 border-emerald-200 font-semibold' };
  };

  // Helper to resolve assigned vehicle for a driver
  const getDriverVehicle = (d: Driver): Vehicle | undefined => {
    if (d.vehicle || d.vehicleNumber) {
      const reg = (d.vehicle || d.vehicleNumber || '').trim().toLowerCase();
      const match = vehicles.find((v) => v.registrationNumber.toLowerCase().replace(/\s+/g, '') === reg.replace(/\s+/g, ''));
      if (match) return match;
    }
    return vehicles.find(
      (v) => v.driverId === d.id || (v.driverName && v.driverName.trim().toLowerCase() === d.name.trim().toLowerCase())
    );
  };

  // Helper to resolve assigned site for a driver
  const getDriverSite = (d: Driver): string => {
    if (d.site && d.site.trim()) return d.site.trim();
    const v = getDriverVehicle(d);
    return v?.site || v?.company || 'Chennai Hub';
  };

  // KPI Metrics
  const metrics = useMemo(() => {
    const total = drivers.length;
    const active = drivers.filter((d) => d.status === 'Active').length;
    const assigned = drivers.filter((d) => Boolean(getDriverVehicle(d))).length;
    const expiring = drivers.filter((d) => {
      const comp = getComplianceStatus(d);
      return comp.label === 'Expiring Soon' || comp.label === 'Expired';
    }).length;
    return { total, active, assigned, expiring };
  }, [drivers, vehicles]);

  // Unique list of sites from vehicles & drivers for dropdown selection
  const siteOptions = useMemo(() => {
    const set = new Set<string>();
    vehicles.forEach((v) => {
      if (v.site) set.add(v.site);
      if (v.company) set.add(v.company);
    });
    drivers.forEach((d) => {
      if (d.site) set.add(d.site);
    });
    return Array.from(set).filter(Boolean);
  }, [vehicles, drivers]);

  // Filtered drivers based on search and status
  const filteredDrivers = useMemo(() => {
    return drivers.filter((d) => {
      const q = searchQuery.toLowerCase().trim();
      const assignedVeh = getDriverVehicle(d);
      const assignedSite = getDriverSite(d);

      const matchSearch =
        !q ||
        (d.name && d.name.toLowerCase().includes(q)) ||
        (d.phone && d.phone.includes(q)) ||
        (d.aadhaar && d.aadhaar.includes(q)) ||
        (d.pan && d.pan.toLowerCase().includes(q)) ||
        (d.address && d.address.toLowerCase().includes(q)) ||
        (assignedVeh && assignedVeh.registrationNumber.toLowerCase().includes(q)) ||
        (assignedSite && assignedSite.toLowerCase().includes(q)) ||
        (d.licenceNumber && d.licenceNumber.toLowerCase().includes(q));

      const comp = getComplianceStatus(d);
      let matchStatus = true;
      if (statusFilter === 'Active') {
        matchStatus = d.status === 'Active';
      } else if (statusFilter === 'Inactive') {
        matchStatus = d.status === 'Inactive';
      } else if (statusFilter === 'Assigned') {
        matchStatus = Boolean(assignedVeh);
      } else if (statusFilter === 'Unassigned') {
        matchStatus = !assignedVeh;
      } else if (statusFilter === 'Expiring') {
        matchStatus = comp.label === 'Expiring Soon';
      } else if (statusFilter === 'Expired') {
        matchStatus = comp.label === 'Expired';
      }

      return matchSearch && matchStatus;
    });
  }, [drivers, searchQuery, statusFilter, vehicles]);

  // Modal open handlers
  const handleOpenAdd = () => {
    setEditingDriver(null);
    setFormData({
      name: '',
      phone: '',
      vehicle: '',
      site: '',
      licenceExpiry: '',
      badgeExpiry: '',
      status: 'Active',
      aadhaar: '',
      pan: '',
      address: '',
      emergencyContactName: '',
      emergencyContactNumber: '',
      licenceNumber: '',
      badgeNumber: '',
      salary: 0,
    });
    setIsModalOpen(true);
  };

  const handleOpenEdit = (d: Driver) => {
    setEditingDriver(d);
    const assignedVeh = getDriverVehicle(d);
    setFormData({
      name: d.name || '',
      phone: d.phone || '',
      vehicle: d.vehicle || d.vehicleNumber || assignedVeh?.registrationNumber || '',
      site: d.site || assignedVeh?.site || assignedVeh?.company || '',
      licenceExpiry: d.licenceExpiry || d.licenseExpiry || '',
      badgeExpiry: d.badgeExpiry || '',
      status: d.status || 'Active',
      aadhaar: d.aadhaar || '',
      pan: d.pan || '',
      address: d.address || '',
      emergencyContactName: d.emergencyContactName || '',
      emergencyContactNumber: d.emergencyContactNumber || d.emergencyContact || '',
      licenceNumber: d.licenceNumber || '',
      badgeNumber: d.badgeNumber || '',
      salary: d.salary || 0,
    });
    setIsModalOpen(true);
  };

  // Form submit: saves all 12 driver fields & syncs vehicle assignment
  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.name.trim()) return;

    const trimmedVehicle = formData.vehicle.trim();
    const trimmedSite = formData.site.trim();
    const formattedAadhaar = formData.aadhaar.trim();
    const formattedPan = formData.pan.trim().toUpperCase();

    let updatedDriverList: Driver[];
    let targetDriverId: string;

    if (editingDriver) {
      targetDriverId = editingDriver.id;
      const updatedDriver: Driver = {
        ...editingDriver,
        name: formData.name.trim(),
        phone: formData.phone.trim(),
        vehicle: trimmedVehicle,
        vehicleNumber: trimmedVehicle,
        site: trimmedSite,
        licenceExpiry: formData.licenceExpiry,
        licenseExpiry: formData.licenceExpiry,
        badgeExpiry: formData.badgeExpiry,
        status: formData.status,
        aadhaar: formattedAadhaar,
        pan: formattedPan,
        address: formData.address.trim(),
        emergencyContactName: formData.emergencyContactName.trim(),
        emergencyContactNumber: formData.emergencyContactNumber.trim(),
        emergencyContact: formData.emergencyContactNumber.trim() || formData.emergencyContactName.trim(),
        licenceNumber: formData.licenceNumber?.trim() || editingDriver.licenceNumber || '',
        badgeNumber: formData.badgeNumber?.trim() || editingDriver.badgeNumber || '',
        salary: Number(formData.salary) || editingDriver.salary || 0,
      };

      updatedDriverList = drivers.map((d) => (d.id === editingDriver.id ? updatedDriver : d));
    } else {
      targetDriverId = generateUniqueDriverId(drivers);
      const newDriver: Driver = {
        id: targetDriverId,
        name: formData.name.trim(),
        phone: formData.phone.trim(),
        vehicle: trimmedVehicle,
        vehicleNumber: trimmedVehicle,
        site: trimmedSite,
        licenceExpiry: formData.licenceExpiry,
        licenseExpiry: formData.licenceExpiry,
        badgeExpiry: formData.badgeExpiry,
        status: formData.status,
        aadhaar: formattedAadhaar,
        pan: formattedPan,
        address: formData.address.trim(),
        emergencyContactName: formData.emergencyContactName.trim(),
        emergencyContactNumber: formData.emergencyContactNumber.trim(),
        emergencyContact: formData.emergencyContactNumber.trim() || formData.emergencyContactName.trim(),
        licenceNumber: formData.licenceNumber?.trim() || `DL-${Math.floor(100000 + Math.random() * 900000)}`,
        badgeNumber: formData.badgeNumber?.trim() || `BDG-${Math.floor(10000 + Math.random() * 90000)}`,
        salary: Number(formData.salary) || 0,
        joiningDate: new Date().toISOString().substring(0, 10),
      };

      updatedDriverList = [newDriver, ...drivers];
    }

    onUpdateDrivers(updatedDriverList);

    // Synchronize vehicle assignment if onUpdateVehicles provided
    if (onUpdateVehicles && trimmedVehicle) {
      const updatedVehicles = vehicles.map((v) => {
        if (v.registrationNumber.toLowerCase().replace(/\s+/g, '') === trimmedVehicle.toLowerCase().replace(/\s+/g, '')) {
          return {
            ...v,
            driverId: targetDriverId,
            driverName: formData.name.trim(),
            site: trimmedSite || v.site,
          };
        }
        return v;
      });
      onUpdateVehicles(updatedVehicles);
    }

    setIsModalOpen(false);
  };

  const handleDeleteDriver = (d: Driver) => {
    const updated = drivers.filter((item) => item.id !== d.id);
    onUpdateDrivers(updated);
    setDriverToDelete(null);
  };

  // Export Driver List
  const driverExportHeaders = [
    'Driver ID',
    'Driver Name',
    'Phone',
    'Assigned Vehicle',
    'Site',
    'License Expiry',
    'Badge Expiry',
    'Status',
    'Aadhaar Card',
    'PAN Card',
    'Address',
    'Emergency Contact Name',
    'Emergency Contact Number',
  ];

  const driverExportRows = useMemo(() => {
    return filteredDrivers.map((d, idx) => {
      const veh = getDriverVehicle(d)?.registrationNumber || d.vehicle || 'Unassigned';
      const site = getDriverSite(d);
      return [
        getFormattedDriverId(d, idx),
        d.name,
        d.phone || '-',
        veh,
        site || '-',
        formatDate(d.licenceExpiry || d.licenseExpiry),
        formatDate(d.badgeExpiry),
        d.status || 'Active',
        d.aadhaar || '-',
        d.pan || '-',
        d.address || '-',
        d.emergencyContactName || '-',
        d.emergencyContactNumber || d.emergencyContact || '-',
      ];
    });
  }, [filteredDrivers, vehicles]);

  return (
    <div className="space-y-6">
      {/* 1. Header & Quick Actions */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-[#E2E8F0] shadow-xs">
        <div>
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-[#006B57]/10 text-[#006B57] flex items-center justify-center font-bold">
              <Users className="h-4 w-4" />
            </div>
            <h2 className="text-xl font-bold text-[#172033] tracking-tight">Driver Master</h2>
          </div>
          <p className="text-xs text-[#64748B] mt-1">
            Complete management of fleet chauffeurs, vehicles, operating sites, KYC cards, licence &amp; badge compliance ({filteredDrivers.length} records)
          </p>
        </div>

        <div className="flex items-center gap-2.5 shrink-0">
          {drivers.length > 0 && (
            <button
              type="button"
              id="btn-delete-all-drivers"
              onClick={() => setIsDeleteAllModalOpen(true)}
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-bold text-rose-700 bg-rose-50 hover:bg-rose-100 border border-rose-200 active:bg-rose-200 rounded-xl shadow-2xs transition-all cursor-pointer"
            >
              <Trash2 className="h-4 w-4 text-rose-600" />
              <span>Delete All Drivers</span>
            </button>
          )}
          <span className="hidden sm:inline-flex text-[11px] text-slate-500 bg-slate-100 px-3 py-1.5 rounded-xl border border-slate-200 font-medium">
            Drivers are registered via <strong>Vehicles &gt; Add Vehicle</strong>
          </span>
          <ExportDropdown
            filename="E7_Travels_Drivers"
            pdfTitle="E7 Travels - Driver Master Roster (12 Fields)"
            sheetName="Drivers"
            headers={driverExportHeaders}
            rows={driverExportRows}
          />
        </div>
      </div>

      {/* 2. KPI Metrics Bar */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white p-4 rounded-2xl border border-[#E2E8F0] shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-[#64748B] uppercase tracking-wider">Total Drivers</span>
            <Users className="h-4 w-4 text-[#006B57]" />
          </div>
          <p className="text-2xl font-black text-[#172033] mt-2">{metrics.total}</p>
          <p className="text-2xs text-[#64748B] mt-0.5">Registered fleet drivers</p>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-[#E2E8F0] shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-[#64748B] uppercase tracking-wider">Active Drivers</span>
            <CheckCircle2 className="h-4 w-4 text-emerald-600" />
          </div>
          <p className="text-2xl font-black text-emerald-700 mt-2">{metrics.active}</p>
          <p className="text-2xs text-emerald-600 font-semibold mt-0.5">Available for deployment</p>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-[#E2E8F0] shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-[#64748B] uppercase tracking-wider">Vehicles Assigned</span>
            <Car className="h-4 w-4 text-[#2563EB]" />
          </div>
          <p className="text-2xl font-black text-[#2563EB] mt-2">{metrics.assigned}</p>
          <p className="text-2xs text-slate-500 mt-0.5">Assigned to active cabs</p>
        </div>

        <div className="bg-white p-4 rounded-2xl border border-[#E2E8F0] shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold text-[#64748B] uppercase tracking-wider">Expiry Attention</span>
            <AlertTriangle className="h-4 w-4 text-amber-500" />
          </div>
          <p className="text-2xl font-black text-amber-600 mt-2">{metrics.expiring}</p>
          <p className="text-2xs text-amber-700 font-semibold mt-0.5">Licence / Badge expiring</p>
        </div>
      </div>

      {/* 3. Search & Filter Bar */}
      <div className="bg-white p-4 rounded-2xl border border-[#E2E8F0] shadow-xs flex flex-col sm:flex-row items-center gap-3">
        <div className="relative flex-1 w-full">
          <div className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
            <Search className="h-4 w-4" />
          </div>
          <input
            type="text"
            placeholder="Search by Driver Name, Mobile, Vehicle, Site, Aadhaar, PAN, Address..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-3 py-2 text-xs border border-[#E2E8F0] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#006B57]/30 text-[#172033]"
          />
        </div>

        <div className="flex items-center gap-2 w-full sm:w-auto">
          <Filter className="h-4 w-4 text-slate-400 shrink-0" />
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="py-2 px-3 text-xs border border-[#E2E8F0] rounded-xl bg-white text-[#172033] cursor-pointer w-full sm:w-auto font-medium"
          >
            <option value="All">All Drivers ({drivers.length})</option>
            <option value="Active">Active Only</option>
            <option value="Inactive">Inactive</option>
            <option value="Assigned">Assigned to Vehicle</option>
            <option value="Unassigned">Unassigned</option>
            <option value="Expiring">Licence Expiring Soon (≤45 Days)</option>
            <option value="Expired">Licence Expired</option>
          </select>
        </div>
      </div>

      {/* 4. Complete Drivers Table with all 12 Required Fields */}
      <div className="bg-white rounded-2xl border border-[#E2E8F0] shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-[#E2E8F0] text-[11px] font-bold text-[#64748B]">
                <th className="py-3 px-3.5 text-center font-bold">DRIVER ID</th>
                <th className="py-3 px-3.5 font-bold">NAME</th>
                <th className="py-3 px-3.5">PHONE</th>
                <th className="py-3 px-3.5">VEHICLE</th>
                <th className="py-3 px-3.5">SITE</th>
                <th className="py-3 px-3.5">LICENSE EXPIRY</th>
                <th className="py-3 px-3.5">BADGE EXPIRY</th>
                <th className="py-3 px-3.5">STATUS</th>
                <th className="py-3 px-3.5 text-right">ACTIONS</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0]">
              {filteredDrivers.length === 0 ? (
                <tr>
                  <td colSpan={9} className="py-12 text-center text-xs text-[#64748B]">
                    <div className="flex flex-col items-center justify-center gap-2">
                      <Users className="h-8 w-8 text-slate-300" />
                      <p className="font-semibold text-slate-700">No driver records found</p>
                      <p className="text-2xs text-slate-400">Try adjusting your search criteria or add a new driver.</p>
                    </div>
                  </td>
                </tr>
              ) : (
                filteredDrivers.map((d, index) => {
                  const assignedVehicle = getDriverVehicle(d);
                  const assignedSite = getDriverSite(d);
                  const compliance = getComplianceStatus(d);
                  const licenseExp = (d.licenceExpiry || d.licenseExpiry) ? formatDate(d.licenceExpiry || d.licenseExpiry) : 'N/A';
                  const badgeExp = d.badgeExpiry ? formatDate(d.badgeExpiry) : 'N/A';

                  return (
                    <tr key={d.id} className="hover:bg-slate-50/80 transition-colors">
                      {/* 1. DRIVER ID */}
                      <td className="py-3 px-3.5 text-center font-mono font-bold text-xs whitespace-nowrap">
                        <span className="inline-flex items-center px-2.5 py-1 rounded-md bg-emerald-50 text-[#006B57] border border-emerald-200/80 shadow-2xs font-mono font-bold text-[11px] tracking-wide">
                          {getFormattedDriverId(d, index)}
                        </span>
                      </td>

                      {/* 2. DRIVER NAME */}
                      <td className="py-3 px-3.5">
                        <span
                          className="font-bold text-[#172033] uppercase hover:text-[#006B57] cursor-pointer"
                          onClick={() => setViewingDriver(d)}
                        >
                          {d.name}
                        </span>
                      </td>

                      {/* 3. PHONE */}
                      <td className="py-3 px-3.5 font-medium">
                        {d.phone ? (
                          <a
                            href={`tel:${d.phone}`}
                            className="inline-flex items-center gap-1 text-[#172033] hover:text-[#006B57] font-mono text-xs"
                          >
                            <Phone className="h-3 w-3 text-[#006B57]" />
                            <span>{d.phone}</span>
                          </a>
                        ) : (
                          <span className="text-slate-400">-</span>
                        )}
                      </td>

                      {/* 4. VEHICLE */}
                      <td className="py-3 px-3.5">
                        {assignedVehicle ? (
                          <div className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-lg bg-emerald-50 text-[#006B57] border border-emerald-200/80 font-bold font-mono text-[11px]">
                            <Car className="h-3 w-3 text-[#006B57]" />
                            <span>{assignedVehicle.registrationNumber}</span>
                          </div>
                        ) : d.vehicle ? (
                          <div className="inline-flex items-center gap-1.5 px-2 py-0.5 rounded-lg bg-emerald-50 text-[#006B57] border border-emerald-200/80 font-bold font-mono text-[11px]">
                            <Car className="h-3 w-3 text-[#006B57]" />
                            <span>{d.vehicle}</span>
                          </div>
                        ) : (
                          <span className="px-2 py-0.5 rounded text-2xs bg-slate-100 text-slate-500 font-semibold">
                            Unassigned
                          </span>
                        )}
                      </td>

                      {/* 5. SITE */}
                      <td className="py-3 px-3.5">
                        <div className="flex items-center gap-1 text-slate-700">
                          <MapPin className="h-3 w-3 text-amber-600 shrink-0" />
                          <span className="truncate max-w-[120px] font-medium" title={assignedSite}>
                            {assignedSite}
                          </span>
                        </div>
                      </td>

                      {/* 6. LICENSE EXPIRY */}
                      <td className="py-3 px-3.5">
                        <div>
                          <p className="font-mono text-[#172033] font-semibold text-[11px]">{licenseExp}</p>
                          <span className={`inline-block mt-0.5 px-1.5 py-0.2 rounded text-[9px] border ${compliance.color}`}>
                            {compliance.label}
                          </span>
                        </div>
                      </td>

                      {/* 7. BADGE EXPIRY */}
                      <td className="py-3 px-3.5 font-mono text-slate-600 text-[11px]">
                        {badgeExp}
                      </td>

                      {/* 8. STATUS */}
                      <td className="py-3 px-3.5">
                        <span
                          className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-bold ${
                            d.status === 'Active'
                              ? 'bg-emerald-100 text-emerald-800'
                              : 'bg-slate-100 text-slate-700'
                          }`}
                        >
                          <span
                            className={`w-1.5 h-1.5 rounded-full ${
                              d.status === 'Active' ? 'bg-emerald-600' : 'bg-slate-400'
                            }`}
                          />
                          {d.status || 'Active'}
                        </span>
                      </td>

                      {/* 9. ACTIONS */}
                      <td className="py-3 px-3.5 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            onClick={() => setViewingDriver(d)}
                            className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg bg-emerald-50 text-[#006B57] hover:bg-[#006B57] hover:text-white transition-colors cursor-pointer font-bold text-xs shadow-2xs"
                            title="View Driver Profile"
                          >
                            <Eye className="h-3.5 w-3.5" />
                            <span>View</span>
                          </button>
                          <button
                            onClick={() => handleOpenEdit(d)}
                            className="p-1.5 rounded-lg bg-slate-50 text-slate-600 hover:bg-slate-200 hover:text-slate-900 transition-colors cursor-pointer"
                            title="Edit Driver"
                          >
                            <Edit className="h-3.5 w-3.5" />
                          </button>
                          <button
                            onClick={() => setDriverToDelete(d)}
                            className="p-1.5 rounded-lg bg-rose-50 text-rose-600 hover:bg-rose-600 hover:text-white transition-colors cursor-pointer"
                            title="Delete Driver"
                          >
                            <Trash2 className="h-3.5 w-3.5" />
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

      {/* 5. ADD / EDIT DRIVER MODAL (Includes all 12 requested fields) */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
          <div className="bg-white rounded-2xl shadow-2xl border border-[#E2E8F0] max-w-2xl w-full p-6 sm:p-8 my-8 max-h-[90vh] overflow-y-auto">
            {/* Modal Header */}
            <div className="flex items-center justify-between pb-4 border-b border-[#E2E8F0] mb-5">
              <div>
                <h3 className="text-lg font-bold text-[#172033]">
                  {editingDriver ? `Edit Driver: ${editingDriver.name}` : 'Add New Fleet Driver'}
                </h3>
                <p className="text-2xs text-[#64748B] mt-0.5">
                  Update chauffeur information, vehicle allocation, site, compliance dates, and identity cards.
                </p>
              </div>
              <button
                onClick={() => setIsModalOpen(false)}
                className="text-slate-400 hover:text-slate-600 p-1 rounded-lg cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-5">
              {/* SECTION A: Primary Driver & Contact Info */}
              <div className="p-4 bg-slate-50/70 rounded-xl border border-slate-200/80 space-y-3.5">
                <span className="text-[11px] font-black uppercase tracking-wider text-[#006B57] flex items-center gap-1.5">
                  <UserCheck className="h-3.5 w-3.5" /> 1. Driver Name, Phone &amp; Status
                </span>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                  {/* FIELD 1: DRIVER NAME */}
                  <div className="sm:col-span-2">
                    <label className="block text-[11px] font-bold text-[#64748B] uppercase mb-1">
                      Driver Name *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. S. IYAPPAN"
                      value={formData.name}
                      onChange={(e) => setFormData({ ...formData, name: e.target.value.toUpperCase() })}
                      className="w-full px-3 py-2 text-xs border border-[#E2E8F0] rounded-xl bg-white font-bold text-[#172033] focus:ring-2 focus:ring-[#006B57]/30 uppercase"
                    />
                  </div>

                  {/* FIELD 7: STATUS */}
                  <div>
                    <label className="block text-[11px] font-bold text-[#64748B] uppercase mb-1">
                      Status *
                    </label>
                    <select
                      value={formData.status}
                      onChange={(e) => setFormData({ ...formData, status: e.target.value as 'Active' | 'Inactive' })}
                      className="w-full px-3 py-2 text-xs border border-[#E2E8F0] rounded-xl bg-white font-bold text-[#172033] focus:ring-2 focus:ring-[#006B57]/30 cursor-pointer"
                    >
                      <option value="Active">Active</option>
                      <option value="Inactive">Inactive</option>
                    </select>
                  </div>

                  {/* FIELD 2: PHONE */}
                  <div className="sm:col-span-3">
                    <label className="block text-[11px] font-bold text-[#64748B] uppercase mb-1">
                      Phone Number *
                    </label>
                    <div className="relative">
                      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                        <Phone className="h-3.5 w-3.5" />
                      </div>
                      <input
                        type="tel"
                        required
                        placeholder="10-digit primary mobile number"
                        value={formData.phone}
                        onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                        className="w-full pl-9 pr-3 py-2 text-xs border border-[#E2E8F0] rounded-xl bg-white text-[#172033] font-mono focus:ring-2 focus:ring-[#006B57]/30"
                      />
                    </div>
                  </div>
                </div>
              </div>

              {/* SECTION B: Operational Allocation (Vehicle & Site) */}
              <div className="p-4 bg-slate-50/70 rounded-xl border border-slate-200/80 space-y-3.5">
                <span className="text-[11px] font-black uppercase tracking-wider text-[#006B57] flex items-center gap-1.5">
                  <Car className="h-3.5 w-3.5" /> 2. Vehicle &amp; Site Allocation
                </span>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  {/* FIELD 3: VECHILE */}
                  <div>
                    <label className="block text-[11px] font-bold text-[#64748B] uppercase mb-1">
                      Vehicle Assigned
                    </label>
                    <select
                      value={formData.vehicle}
                      onChange={(e) => {
                        const selVehNum = e.target.value;
                        const matchedVeh = vehicles.find((v) => v.registrationNumber === selVehNum);
                        setFormData({
                          ...formData,
                          vehicle: selVehNum,
                          site: matchedVeh?.site || matchedVeh?.company || formData.site,
                        });
                      }}
                      className="w-full px-3 py-2 text-xs border border-[#E2E8F0] rounded-xl bg-white text-[#172033] font-semibold cursor-pointer focus:ring-2 focus:ring-[#006B57]/30"
                    >
                      <option value="">-- None (Unassigned) --</option>
                      {vehicles.map((v) => (
                        <option key={v.id} value={v.registrationNumber}>
                          {v.registrationNumber} ({v.manufacturer} {v.model})
                        </option>
                      ))}
                    </select>
                    <p className="text-[10px] text-slate-400 mt-1">Select from fleet cabs or leave unassigned.</p>
                  </div>

                  {/* FIELD 4: SITE */}
                  <div>
                    <label className="block text-[11px] font-bold text-[#64748B] uppercase mb-1">
                      Operating Site / Hub
                    </label>
                    <input
                      type="text"
                      list="site-options-list"
                      placeholder="Enter site or company name"
                      value={formData.site}
                      onChange={(e) => setFormData({ ...formData, site: e.target.value })}
                      className="w-full px-3 py-2 text-xs border border-[#E2E8F0] rounded-xl bg-white text-[#172033] font-medium focus:ring-2 focus:ring-[#006B57]/30"
                    />
                    <datalist id="site-options-list">
                      {siteOptions.map((s) => (
                        <option key={s} value={s} />
                      ))}
                    </datalist>
                    <p className="text-[10px] text-slate-400 mt-1">Client facility or operational base.</p>
                  </div>
                </div>
              </div>

              {/* SECTION C: RTO Compliance (License Expiry & Badge Expiry) */}
              <div className="p-4 bg-slate-50/70 rounded-xl border border-slate-200/80 space-y-3.5">
                <span className="text-[11px] font-black uppercase tracking-wider text-[#006B57] flex items-center gap-1.5">
                  <ShieldCheck className="h-3.5 w-3.5" /> 3. License Expiry &amp; Badge Expiry
                </span>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  {/* FIELD 5: LICENSE EXPIRY */}
                  <div>
                    <label className="block text-[11px] font-bold text-[#64748B] uppercase mb-1">
                      License Expiry *
                    </label>
                    <input
                      type="date"
                      required
                      value={formData.licenceExpiry}
                      onChange={(e) => setFormData({ ...formData, licenceExpiry: e.target.value })}
                      className="w-full px-3 py-2 text-xs border border-[#E2E8F0] rounded-xl bg-white text-[#172033] font-mono focus:ring-2 focus:ring-[#006B57]/30"
                    />
                  </div>

                  {/* FIELD 6: BADGE EXPIRY */}
                  <div>
                    <label className="block text-[11px] font-bold text-[#64748B] uppercase mb-1">
                      Badge Expiry
                    </label>
                    <input
                      type="date"
                      value={formData.badgeExpiry}
                      onChange={(e) => setFormData({ ...formData, badgeExpiry: e.target.value })}
                      className="w-full px-3 py-2 text-xs border border-[#E2E8F0] rounded-xl bg-white text-[#172033] font-mono focus:ring-2 focus:ring-[#006B57]/30"
                    />
                  </div>

                  {/* Optional Licence & Badge Numbers */}
                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">
                      Driving Licence Number
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. TN01 20180004567"
                      value={formData.licenceNumber || ''}
                      onChange={(e) => setFormData({ ...formData, licenceNumber: e.target.value.toUpperCase() })}
                      className="w-full px-3 py-1.5 text-xs border border-slate-200 rounded-lg bg-white uppercase font-mono"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-bold text-slate-500 uppercase mb-1">
                      Transport Badge Number
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. BDG-20191"
                      value={formData.badgeNumber || ''}
                      onChange={(e) => setFormData({ ...formData, badgeNumber: e.target.value.toUpperCase() })}
                      className="w-full px-3 py-1.5 text-xs border border-slate-200 rounded-lg bg-white uppercase font-mono"
                    />
                  </div>
                </div>
              </div>

              {/* SECTION D: Identity Cards (Aadhaar & PAN) */}
              <div className="p-4 bg-slate-50/70 rounded-xl border border-slate-200/80 space-y-3.5">
                <span className="text-[11px] font-black uppercase tracking-wider text-[#006B57] flex items-center gap-1.5">
                  <CreditCard className="h-3.5 w-3.5" /> 4. Aadhaar Card &amp; PAN Card
                </span>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  {/* FIELD 8: AADHAAR CARD */}
                  <div>
                    <label className="block text-[11px] font-bold text-[#64748B] uppercase mb-1">
                      Aadhaar Card
                    </label>
                    <input
                      type="text"
                      placeholder="12-digit number (e.g. 1234-5678-9012)"
                      value={formData.aadhaar}
                      onChange={(e) => setFormData({ ...formData, aadhaar: e.target.value })}
                      className="w-full px-3 py-2 text-xs border border-[#E2E8F0] rounded-xl bg-white text-[#172033] font-mono focus:ring-2 focus:ring-[#006B57]/30"
                    />
                  </div>

                  {/* FIELD 9: PANCARD */}
                  <div>
                    <label className="block text-[11px] font-bold text-[#64748B] uppercase mb-1">
                      PAN Card
                    </label>
                    <input
                      type="text"
                      maxLength={10}
                      placeholder="10-digit PAN (e.g. ABCDE1234F)"
                      value={formData.pan}
                      onChange={(e) => setFormData({ ...formData, pan: e.target.value.toUpperCase() })}
                      className="w-full px-3 py-2 text-xs border border-[#E2E8F0] rounded-xl bg-white text-[#172033] font-mono uppercase focus:ring-2 focus:ring-[#006B57]/30"
                    />
                  </div>
                </div>
              </div>

              {/* SECTION E: Address & Emergency Contacts */}
              <div className="p-4 bg-slate-50/70 rounded-xl border border-slate-200/80 space-y-3.5">
                <span className="text-[11px] font-black uppercase tracking-wider text-[#006B57] flex items-center gap-1.5">
                  <AlertCircle className="h-3.5 w-3.5" /> 5. Address &amp; Emergency Contact
                </span>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  {/* FIELD 10: ADDRESS */}
                  <div className="sm:col-span-2">
                    <label className="block text-[11px] font-bold text-[#64748B] uppercase mb-1">
                      Address
                    </label>
                    <textarea
                      rows={2}
                      placeholder="Residential address in Chennai / Tamil Nadu"
                      value={formData.address}
                      onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                      className="w-full px-3 py-2 text-xs border border-[#E2E8F0] rounded-xl bg-white text-[#172033] focus:ring-2 focus:ring-[#006B57]/30 resize-none"
                    />
                  </div>

                  {/* FIELD 11: EMERGENCY CONTACT NAME */}
                  <div>
                    <label className="block text-[11px] font-bold text-[#64748B] uppercase mb-1">
                      Emergency Contact Name
                    </label>
                    <input
                      type="text"
                      placeholder="e.g. Saraswathi (Wife) or Father"
                      value={formData.emergencyContactName}
                      onChange={(e) => setFormData({ ...formData, emergencyContactName: e.target.value })}
                      className="w-full px-3 py-2 text-xs border border-[#E2E8F0] rounded-xl bg-white text-[#172033] focus:ring-2 focus:ring-[#006B57]/30 font-medium"
                    />
                  </div>

                  {/* FIELD 12: EMERGENCY CONTACT NUMBER */}
                  <div>
                    <label className="block text-[11px] font-bold text-[#64748B] uppercase mb-1">
                      Emergency Contact Number
                    </label>
                    <input
                      type="tel"
                      placeholder="Enter mobile number"
                      value={formData.emergencyContactNumber}
                      onChange={(e) => setFormData({ ...formData, emergencyContactNumber: e.target.value })}
                      className="w-full px-3 py-2 text-xs border border-[#E2E8F0] rounded-xl bg-white text-[#172033] font-mono focus:ring-2 focus:ring-[#006B57]/30"
                    />
                  </div>
                </div>
              </div>

              {/* Form Buttons */}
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
                  className="px-5 py-2 text-xs font-bold text-[#172033] bg-[#D4A72C] hover:bg-[#C09420] rounded-xl shadow-xs transition-all cursor-pointer"
                >
                  {editingDriver ? 'Save Changes' : 'Create Driver'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* 6. DRIVER DETAILS PREVIEW MODAL */}
      {viewingDriver && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl border border-[#E2E8F0] max-w-lg w-full p-6 sm:p-7">
            <div className="flex items-center justify-between pb-3 border-b border-[#E2E8F0]">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-[#006B57] text-white flex items-center justify-center font-bold text-sm">
                  {viewingDriver.name.charAt(0).toUpperCase()}
                </div>
                <div>
                  <h3 className="font-bold text-base text-[#172033]">{viewingDriver.name}</h3>
                  <p className="text-2xs text-[#64748B] font-mono">{viewingDriver.id}</p>
                </div>
              </div>
              <button
                onClick={() => setViewingDriver(null)}
                className="text-slate-400 hover:text-slate-600 p-1 rounded-lg cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="mt-4 space-y-3.5 text-xs">
              <div className="grid grid-cols-2 gap-3 p-3 bg-slate-50 rounded-xl">
                <div>
                  <span className="text-[10px] font-bold text-slate-400 uppercase block">PHONE</span>
                  <span className="font-mono font-bold text-[#172033]">{viewingDriver.phone || '-'}</span>
                </div>
                <div>
                  <span className="text-[10px] font-bold text-slate-400 uppercase block">STATUS</span>
                  <span className="font-bold text-emerald-700">{viewingDriver.status || 'Active'}</span>
                </div>
                <div>
                  <span className="text-[10px] font-bold text-slate-400 uppercase block">VEHICLE</span>
                  <span className="font-mono font-bold text-[#006B57]">
                    {getDriverVehicle(viewingDriver)?.registrationNumber || viewingDriver.vehicle || 'Unassigned'}
                  </span>
                </div>
                <div>
                  <span className="text-[10px] font-bold text-slate-400 uppercase block">SITE</span>
                  <span className="font-bold text-slate-700">{getDriverSite(viewingDriver)}</span>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3 p-3 bg-slate-50 rounded-xl">
                <div>
                  <span className="text-[10px] font-bold text-slate-400 uppercase block">LICENSE EXPIRY</span>
                  <span className="font-mono font-bold text-slate-800">{formatDate(viewingDriver.licenceExpiry || viewingDriver.licenseExpiry)}</span>
                </div>
                <div>
                  <span className="text-[10px] font-bold text-slate-400 uppercase block">BADGE EXPIRY</span>
                  <span className="font-mono font-bold text-slate-800">{formatDate(viewingDriver.badgeExpiry)}</span>
                </div>
                <div>
                  <span className="text-[10px] font-bold text-slate-400 uppercase block">AADHAAR CARD</span>
                  <span className="font-mono font-bold text-slate-800">{viewingDriver.aadhaar || 'Not provided'}</span>
                </div>
                <div>
                  <span className="text-[10px] font-bold text-slate-400 uppercase block">PAN CARD</span>
                  <span className="font-mono font-bold text-slate-800">{viewingDriver.pan || 'Not provided'}</span>
                </div>
              </div>

              <div className="p-3 bg-slate-50 rounded-xl space-y-2">
                <div>
                  <span className="text-[10px] font-bold text-slate-400 uppercase block">ADDRESS</span>
                  <p className="text-slate-700">{viewingDriver.address || 'Chennai'}</p>
                </div>
                <div className="pt-2 border-t border-slate-200">
                  <span className="text-[10px] font-bold text-slate-400 uppercase block">EMERGENCY CONTACT</span>
                  <p className="font-bold text-slate-800">
                    {viewingDriver.emergencyContactName || 'N/A'}{' '}
                    <span className="font-mono text-emerald-700 font-normal">
                      {viewingDriver.emergencyContactNumber ? `(${viewingDriver.emergencyContactNumber})` : viewingDriver.emergencyContact ? `(${viewingDriver.emergencyContact})` : ''}
                    </span>
                  </p>
                </div>
              </div>
            </div>

            <div className="mt-5 flex items-center justify-end gap-2 pt-3 border-t border-[#E2E8F0]">
              <button
                onClick={() => setViewingDriver(null)}
                className="px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded-xl transition-colors cursor-pointer"
              >
                Close
              </button>
              <button
                onClick={() => {
                  const toEdit = viewingDriver;
                  setViewingDriver(null);
                  handleOpenEdit(toEdit);
                }}
                className="px-4 py-2 text-xs font-bold text-white bg-[#006B57] hover:bg-[#004D40] rounded-xl shadow-xs transition-colors cursor-pointer"
              >
                Edit Driver Record
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 7. DELETE CONFIRMATION DIALOG */}
      {driverToDelete && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl border border-rose-200 max-w-sm w-full p-6 text-center">
            <div className="w-12 h-12 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center mx-auto mb-3">
              <Trash2 className="h-6 w-6" />
            </div>
            <h4 className="text-sm font-bold text-slate-900">Delete Driver Record?</h4>
            <p className="text-xs text-slate-500 mt-1">
              Are you sure you want to remove <span className="font-bold text-slate-800">{driverToDelete.name}</span> ({driverToDelete.id}) from the fleet roster?
            </p>
            <div className="mt-5 flex items-center justify-center gap-2">
              <button
                onClick={() => setDriverToDelete(null)}
                className="px-4 py-2 text-xs font-bold text-slate-600 hover:bg-slate-100 rounded-xl transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                onClick={() => handleDeleteDriver(driverToDelete)}
                className="px-4 py-2 text-xs font-bold text-white bg-rose-600 hover:bg-rose-700 rounded-xl transition-colors cursor-pointer shadow-xs"
              >
                Yes, Delete
              </button>
            </div>
          </div>
        </div>
      )}

      {/* 8. DELETE ALL DRIVERS CONFIRMATION DIALOG */}
      {isDeleteAllModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in">
          <div className="bg-white rounded-2xl max-w-md w-full shadow-2xl border border-rose-200 overflow-hidden">
            <div className="p-6">
              <div className="w-12 h-12 rounded-2xl bg-rose-100 text-rose-600 flex items-center justify-center mx-auto mb-4">
                <AlertTriangle className="h-6 w-6" />
              </div>
              <h3 className="text-center font-bold text-base text-[#172033]">
                Delete All Driver Records?
              </h3>
              <p className="text-center text-xs text-slate-500 mt-2 leading-relaxed">
                Are you sure you want to completely delete all <strong className="text-rose-600">{drivers.length}</strong> driver records from the fleet roster?
              </p>
              <div className="mt-4 p-3 bg-rose-50 border border-rose-200 rounded-xl text-[11px] text-rose-800 space-y-1">
                <div className="font-bold flex items-center gap-1.5">
                  <Trash2 className="h-3.5 w-3.5 text-rose-600" />
                  <span>Permanent Reset</span>
                </div>
                <p className="text-rose-700">
                  This will clear all driver data from both local storage and cloud database.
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
                id="btn-confirm-delete-all-drivers"
                onClick={() => {
                  if (onClearAllDrivers) {
                    onClearAllDrivers();
                  } else {
                    onUpdateDrivers([]);
                  }
                  setIsDeleteAllModalOpen(false);
                }}
                className="px-4 py-2 bg-rose-600 hover:bg-rose-700 active:bg-rose-800 text-white rounded-xl text-xs font-black transition-all shadow-sm flex items-center gap-1.5 cursor-pointer"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Yes, Delete All Drivers
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
