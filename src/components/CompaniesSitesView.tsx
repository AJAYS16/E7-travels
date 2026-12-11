/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import {
  Building2,
  Building,
  Plus,
  Search,
  CheckCircle,
  Edit,
  X,
  Trash2,
  ChevronRight,
  Filter,
  Car,
  Tag,
  Check,
  AlertCircle,
} from 'lucide-react';
import {
  Company,
  Site,
  Vehicle,
  Vendor,
} from '../types';
import ExportDropdown from './ExportDropdown';

interface CompaniesSitesViewProps {
  companies: Company[];
  sites: Site[];
  vehicles: Vehicle[];
  vendors: Vendor[];
  onUpdateCompanies: (companies: Company[]) => void;
  onUpdateSites: (sites: Site[]) => void;
  onUpdateVendors: (vendors: Vendor[]) => void;
}

// Vibrant avatar color palette for new vendors
const COLOR_OPTIONS = [
  { label: 'Blue', hex: '#2563EB', bg: 'bg-blue-100', text: 'text-blue-600' },
  { label: 'Amber', hex: '#D97706', bg: 'bg-amber-100', text: 'text-amber-600' },
  { label: 'Purple', hex: '#7C3AED', bg: 'bg-purple-100', text: 'text-purple-600' },
  { label: 'Pink', hex: '#EC4899', bg: 'bg-pink-100', text: 'text-pink-600' },
  { label: 'Emerald', hex: '#059669', bg: 'bg-emerald-100', text: 'text-emerald-700' },
  { label: 'Indigo', hex: '#4F46E5', bg: 'bg-indigo-100', text: 'text-indigo-600' },
  { label: 'Teal', hex: '#0D9488', bg: 'bg-teal-100', text: 'text-teal-600' },
  { label: 'Rose', hex: '#E11D48', bg: 'bg-rose-100', text: 'text-rose-600' },
];

function getVendorColorStyles(colorHex?: string) {
  const match = COLOR_OPTIONS.find((c) => c.hex.toLowerCase() === colorHex?.toLowerCase());
  if (match) return match;
  return { label: 'Custom', hex: colorHex || '#2563EB', bg: 'bg-blue-100', text: 'text-blue-600' };
}

// Helper to generate the next unique vendor code sequentially (e.g. VND01, VND02, VND05, ...)
function generateNextVendorCode(existingVendors: Vendor[]): string {
  let maxNum = 0;
  existingVendors.forEach((v) => {
    const rawId = (v.id || '').toUpperCase().trim();
    if (rawId.startsWith('VND')) {
      const numPart = parseInt(rawId.replace(/^VND/, ''), 10);
      if (!isNaN(numPart) && numPart > maxNum) {
        maxNum = numPart;
      }
    }
  });

  const nextNum = maxNum > 0 ? maxNum + 1 : existingVendors.length + 1;
  return `VND${String(nextNum).padStart(2, '0')}`;
}

export default function CompaniesSitesView({
  companies,
  sites,
  vehicles,
  vendors,
  onUpdateCompanies,
  onUpdateSites,
  onUpdateVendors,
}: CompaniesSitesViewProps) {
  // Filters
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedVendorFilter, setSelectedVendorFilter] = useState('All');

  // Modals State
  const [isAddVendorModalOpen, setIsAddVendorModalOpen] = useState(false);
  const [isEditVendorModalOpen, setIsEditVendorModalOpen] = useState(false);
  const [editingVendor, setEditingVendor] = useState<Vendor | null>(null);

  const [isAddCompanySiteModalOpen, setIsAddCompanySiteModalOpen] = useState(false);
  const [targetVendorForSite, setTargetVendorForSite] = useState<Vendor | null>(null);

  const [isEditCompanySiteModalOpen, setIsEditCompanySiteModalOpen] = useState(false);
  const [editingSite, setEditingSite] = useState<Site | null>(null);

  const [isViewDetailsModalOpen, setIsViewDetailsModalOpen] = useState(false);
  const [viewingVendor, setViewingVendor] = useState<Vendor | null>(null);

  const [feedbackMessage, setFeedbackMessage] = useState<{ type: 'success' | 'info'; text: string } | null>(null);

  // Form State for Adding/Editing Vendor
  const [vendorForm, setVendorForm] = useState<{
    id: string;
    name: string;
    status: 'Active' | 'Inactive';
    color: string;
    initialCompany: string;
    initialSite: string;
    initialLocation: string;
  }>({
    id: '',
    name: '',
    status: 'Active',
    color: '#2563EB',
    initialCompany: '',
    initialSite: '',
    initialLocation: '',
  });

  // Form State for Adding/Editing Company & Site
  const [companySiteForm, setCompanySiteForm] = useState<{
    id?: string;
    vendorName: string;
    companyName: string;
    siteName: string;
    location: string;
    status: 'Active' | 'Inactive';
  }>({
    vendorName: '',
    companyName: '',
    siteName: '',
    location: 'Chennai',
    status: 'Active',
  });

  const showToast = (text: string, type: 'success' | 'info' = 'success') => {
    setFeedbackMessage({ type, text });
    setTimeout(() => setFeedbackMessage(null), 4000);
  };

  // Map sites to vendors
  const vendorSitesMap = useMemo(() => {
    const map = new Map<string, Site[]>();
    vendors.forEach((v) => {
      map.set(v.name.toUpperCase().trim(), []);
      map.set(v.id.toUpperCase().trim(), []);
    });

    sites.forEach((site) => {
      const vName = (site.vendorName || '').toUpperCase().trim();
      if (map.has(vName)) {
        map.get(vName)!.push(site);
      } else {
        // Fallback: match by vendor ID
        const matchedVendor = vendors.find(
          (vnd) => vnd.name.toUpperCase().trim() === vName || vnd.id.toUpperCase().trim() === vName
        );
        if (matchedVendor) {
          const list = map.get(matchedVendor.name.toUpperCase().trim()) || [];
          list.push(site);
          map.set(matchedVendor.name.toUpperCase().trim(), list);
        }
      }
    });

    return map;
  }, [vendors, sites]);

  // Filtered vendors list
  const filteredVendors = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();

    return vendors.filter((vendor) => {
      // Vendor filter
      if (selectedVendorFilter !== 'All') {
        const matchesVendor =
          vendor.id.toUpperCase() === selectedVendorFilter.toUpperCase() ||
          vendor.name.toUpperCase() === selectedVendorFilter.toUpperCase();
        if (!matchesVendor) return false;
      }

      // Search query
      if (!q) return true;

      const vNameMatch = vendor.name.toLowerCase().includes(q) || (vendor.displayName || '').toLowerCase().includes(q);
      const vCodeMatch = vendor.id.toLowerCase().includes(q);

      const assignedSites = vendorSitesMap.get(vendor.name.toUpperCase().trim()) || [];
      const sitesMatch = assignedSites.some(
        (s) =>
          s.name.toLowerCase().includes(q) ||
          s.companyName.toLowerCase().includes(q) ||
          (s.location || '').toLowerCase().includes(q)
      );

      return vNameMatch || vCodeMatch || sitesMatch;
    });
  }, [vendors, selectedVendorFilter, searchQuery, vendorSitesMap]);

  // Handlers for Add Vendor
  const handleOpenAddVendorModal = () => {
    const nextCode = generateNextVendorCode(vendors);
    setVendorForm({
      id: nextCode,
      name: '',
      status: 'Active',
      color: COLOR_OPTIONS[vendors.length % COLOR_OPTIONS.length].hex,
      initialCompany: '',
      initialSite: '',
      initialLocation: 'Chennai',
    });
    setIsAddVendorModalOpen(true);
  };

  const handleSaveAddVendorSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const vendorName = vendorForm.name.trim().toUpperCase();
    if (!vendorName) return;

    // Check duplicate name
    if (vendors.some((v) => v.name.toUpperCase().trim() === vendorName)) {
      alert(`A vendor named "${vendorName}" already exists!`);
      return;
    }

    const newVendor: Vendor = {
      id: vendorForm.id.trim().toUpperCase(),
      name: vendorName,
      displayName: vendorName,
      color: vendorForm.color,
      status: vendorForm.status,
    };

    const nextVendors = [...vendors, newVendor];
    onUpdateVendors(nextVendors);

    // If initial company running this vendor was provided, create site and company
    if (vendorForm.initialCompany.trim()) {
      const compName = vendorForm.initialCompany.trim().toUpperCase();
      const siteName = vendorForm.initialSite.trim() || `${compName} Main Site`;
      const locName = vendorForm.initialLocation.trim() || 'Chennai';

      const newSite: Site = {
        id: `site-${Date.now()}`,
        name: siteName,
        companyName: compName,
        vendorName: vendorName,
        location: locName,
        status: 'Active',
        contactPerson: `${vendorName} Desk`,
        phone: '',
        remarks: `Company running under ${vendorName}`,
      };
      onUpdateSites([...sites, newSite]);

      // Add to companies list if not present
      if (!companies.some((c) => c.name.toUpperCase().trim() === compName)) {
        const newComp: Company = {
          name: compName,
          billingCycle: 'Monthly',
          paymentTerms: 'Net 30',
          contactPerson: `${compName} Operations`,
          phone: '',
          email: '',
          address: locName,
          vendorName: vendorName,
        };
        onUpdateCompanies([...companies, newComp]);
      }
    }

    setIsAddVendorModalOpen(false);
    showToast(`Vendor ${vendorName} (${newVendor.id}) created successfully!`);
  };

  // Handlers for Edit Vendor
  const handleOpenEditVendorModal = (vendor: Vendor) => {
    setEditingVendor(vendor);
    setVendorForm({
      id: vendor.id,
      name: vendor.name,
      status: vendor.status || 'Active',
      color: vendor.color || '#2563EB',
      initialCompany: '',
      initialSite: '',
      initialLocation: '',
    });
    setIsEditVendorModalOpen(true);
  };

  const handleSaveEditVendorSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingVendor) return;
    const updatedName = vendorForm.name.trim().toUpperCase();
    if (!updatedName) return;

    const oldName = editingVendor.name.toUpperCase().trim();

    const nextVendors = vendors.map((v) =>
      v.id === editingVendor.id
        ? {
            ...v,
            name: updatedName,
            displayName: updatedName,
            color: vendorForm.color,
            status: vendorForm.status,
          }
        : v
    );
    onUpdateVendors(nextVendors);

    // If vendor name changed, sync in sites and companies
    if (oldName !== updatedName) {
      const nextSites = sites.map((s) =>
        (s.vendorName || '').toUpperCase().trim() === oldName ? { ...s, vendorName: updatedName } : s
      );
      onUpdateSites(nextSites);

      const nextCompanies = companies.map((c) =>
        (c.vendorName || '').toUpperCase().trim() === oldName ? { ...c, vendorName: updatedName } : c
      );
      onUpdateCompanies(nextCompanies);
    }

    setIsEditVendorModalOpen(false);
    setEditingVendor(null);
    showToast(`Vendor ${updatedName} updated successfully!`);
  };

  const handleDeleteVendor = (vendorId: string) => {
    const target = vendors.find((v) => v.id === vendorId);
    if (!target) return;

    const assignedSites = vendorSitesMap.get(target.name.toUpperCase().trim()) || [];
    if (assignedSites.length > 0) {
      const confirmDelete = window.confirm(
        `Vendor "${target.name}" has ${assignedSites.length} assigned company/site(s). Are you sure you want to delete this vendor and unassign its sites?`
      );
      if (!confirmDelete) return;

      // Remove or unassign sites
      const nextSites = sites.filter((s) => (s.vendorName || '').toUpperCase().trim() !== target.name.toUpperCase().trim());
      onUpdateSites(nextSites);
    } else {
      if (!window.confirm(`Delete vendor "${target.name}" (${target.id})?`)) return;
    }

    const nextVendors = vendors.filter((v) => v.id !== vendorId);
    onUpdateVendors(nextVendors);
    setIsEditVendorModalOpen(false);
    setEditingVendor(null);
    setIsViewDetailsModalOpen(false);
    setViewingVendor(null);
    showToast(`Vendor ${target.name} removed.`, 'info');
  };

  // Handlers for Adding Company/Site to a Vendor
  const handleOpenAddCompanySiteModal = (vendor: Vendor) => {
    setTargetVendorForSite(vendor);
    setCompanySiteForm({
      vendorName: vendor.name,
      companyName: '',
      siteName: '',
      location: 'Chennai',
      status: 'Active',
    });
    setIsAddCompanySiteModalOpen(true);
  };

  const handleSaveAddCompanySiteSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!targetVendorForSite) return;

    const compName = companySiteForm.companyName.trim().toUpperCase();
    const siteName = companySiteForm.siteName.trim();
    const location = companySiteForm.location.trim() || 'Chennai';

    if (!compName || !siteName) return;

    const newSite: Site = {
      id: `site-${Date.now()}`,
      name: siteName,
      companyName: compName,
      vendorName: targetVendorForSite.name,
      location,
      status: companySiteForm.status,
      contactPerson: `${compName} Admin`,
      phone: '',
      remarks: `Operating under ${targetVendorForSite.name}`,
    };

    onUpdateSites([...sites, newSite]);

    // If company not in companies master, add it
    if (!companies.some((c) => c.name.toUpperCase().trim() === compName)) {
      const newComp: Company = {
        name: compName,
        billingCycle: 'Monthly',
        paymentTerms: 'Net 30',
        contactPerson: `${compName} Operations`,
        phone: '',
        email: '',
        address: location,
        vendorName: targetVendorForSite.name,
      };
      onUpdateCompanies([...companies, newComp]);
    }

    setIsAddCompanySiteModalOpen(false);
    showToast(`Added "${siteName}" (${compName}) under ${targetVendorForSite.name}`);
  };

  // Handlers for Editing a Company / Site
  const handleOpenEditCompanySiteModal = (site: Site) => {
    setEditingSite(site);
    setCompanySiteForm({
      id: site.id,
      vendorName: site.vendorName || '',
      companyName: site.companyName,
      siteName: site.name,
      location: site.location || 'Chennai',
      status: (site.status as any) || 'Active',
    });
    setIsEditCompanySiteModalOpen(true);
  };

  const handleSaveEditCompanySiteSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingSite) return;

    const compName = companySiteForm.companyName.trim().toUpperCase();
    const siteName = companySiteForm.siteName.trim();
    const location = companySiteForm.location.trim() || 'Chennai';

    if (!compName || !siteName) return;

    const nextSites = sites.map((s) =>
      s.id === editingSite.id
        ? {
            ...s,
            companyName: compName,
            name: siteName,
            location,
            status: companySiteForm.status,
          }
        : s
    );

    onUpdateSites(nextSites);
    setIsEditCompanySiteModalOpen(false);
    setEditingSite(null);
    showToast(`Updated "${siteName}" (${compName})`);
  };

  const handleDeleteCompanySite = (siteId: string) => {
    const targetSite = sites.find((s) => s.id === siteId);
    if (!targetSite) return;

    if (!window.confirm(`Delete company/site "${targetSite.companyName} - ${targetSite.name}"?`)) return;

    const nextSites = sites.filter((s) => s.id !== siteId);
    onUpdateSites(nextSites);
    setIsEditCompanySiteModalOpen(false);
    setEditingSite(null);
    showToast(`Removed "${targetSite.name}"`, 'info');
  };

  // Handlers for Viewing Vendor Details Modal
  const handleOpenViewDetailsModal = (vendor: Vendor) => {
    setViewingVendor(vendor);
    setIsViewDetailsModalOpen(true);
  };

  // Export Data Preparation
  const exportHeaders = ['Vendor Code', 'Vendor Name', 'Status', 'Company Running Vendor', 'Site Name', 'Location', 'Assigned Vehicles'];
  const exportRows = useMemo(() => {
    const rows: (string | number)[][] = [];

    vendors.forEach((vendor) => {
      const assignedSites = vendorSitesMap.get(vendor.name.toUpperCase().trim()) || [];
      const assignedVehiclesCount = vehicles.filter(
        (v) =>
          (v.vendor && v.vendor.toUpperCase().trim() === vendor.name.toUpperCase().trim()) ||
          (v.company && v.company.toUpperCase().trim() === vendor.name.toUpperCase().trim())
      ).length;

      if (assignedSites.length === 0) {
        rows.push([vendor.id, vendor.name, vendor.status || 'Active', '-', '-', '-', assignedVehiclesCount]);
      } else {
        assignedSites.forEach((s) => {
          rows.push([
            vendor.id,
            vendor.name,
            vendor.status || 'Active',
            s.companyName,
            s.name,
            s.location || 'Chennai',
            assignedVehiclesCount,
          ]);
        });
      }
    });

    return rows;
  }, [vendors, vendorSitesMap, vehicles]);

  return (
    <div className="space-y-6 animate-in fade-in duration-200">
      {/* Toast Notification */}
      {feedbackMessage && (
        <div className="p-3.5 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl text-xs font-bold flex items-center justify-between shadow-xs">
          <div className="flex items-center gap-2">
            <CheckCircle className="h-4 w-4 text-emerald-600 shrink-0" />
            <span>{feedbackMessage.text}</span>
          </div>
          <button onClick={() => setFeedbackMessage(null)} className="text-slate-400 hover:text-slate-600 cursor-pointer">
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* 1. TOP HEADER (matching reference image) */}
      <div className="bg-white p-6 rounded-2xl border border-slate-200 shadow-xs flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="w-11 h-11 rounded-xl bg-emerald-50 text-[#006B57] flex items-center justify-center shrink-0 border border-emerald-100 shadow-3xs">
            <Building2 className="h-6 w-6" />
          </div>
          <div>
            <h1 className="text-xl sm:text-2xl font-black text-slate-900 tracking-tight">
              Vendor &amp; Client Site Directory
            </h1>
            <p className="text-xs sm:text-sm text-slate-500 font-medium mt-0.5">
              Manage vendors and view the companies and sites assigned to each vendor.
            </p>
          </div>
        </div>

        {/* Action Buttons: Export & + Add Vendor */}
        <div className="flex items-center gap-2.5 w-full md:w-auto justify-end">
          <ExportDropdown
            filename="Vendor_and_Client_Site_Directory"
            pdfTitle="E7 Travels - Vendor & Client Site Directory"
            sheetName="Vendors Directory"
            headers={exportHeaders}
            rows={exportRows}
            buttonLabel="Export"
            className="border-slate-200"
          />

          <button
            type="button"
            id="btn-add-vendor-top"
            onClick={handleOpenAddVendorModal}
            className="px-4 py-2 bg-[#006B57] hover:bg-[#005444] text-white font-bold text-xs rounded-xl flex items-center gap-1.5 cursor-pointer shadow-xs transition-all shrink-0"
          >
            <Plus className="h-4 w-4" />
            <span>Add Vendor</span>
          </button>
        </div>
      </div>

      {/* 2. SEARCH & VENDOR FILTER BAR (matching reference image) */}
      <div className="flex flex-col sm:flex-row items-center gap-3">
        {/* Search Input */}
        <div className="relative flex-1 w-full">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
          <input
            type="text"
            id="search-vendor-directory"
            placeholder="Search vendor, company or site..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full bg-white border border-slate-200 rounded-xl pl-9 pr-8 py-2.5 text-xs font-semibold text-slate-900 placeholder:text-slate-400 focus:outline-hidden focus:ring-2 focus:ring-[#006B57]/20 focus:border-[#006B57] shadow-2xs transition-all"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 cursor-pointer"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>

        {/* Filter Dropdown */}
        <div className="relative w-full sm:w-64 shrink-0">
          <div className="absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none text-slate-500">
            <Filter className="h-3.5 w-3.5" />
          </div>
          <select
            id="filter-vendor-select"
            value={selectedVendorFilter}
            onChange={(e) => setSelectedVendorFilter(e.target.value)}
            className="w-full bg-white border border-slate-200 rounded-xl pl-9 pr-8 py-2.5 text-xs font-bold text-slate-700 focus:outline-hidden focus:ring-2 focus:ring-[#006B57]/20 focus:border-[#006B57] shadow-2xs cursor-pointer"
          >
            <option value="All">All Vendors ({vendors.length})</option>
            {vendors.map((v) => (
              <option key={v.id} value={v.id}>
                {v.name} ({v.id})
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* 3. VENDOR CARDS DIRECTORY GRID (2 columns, matching reference screenshot) */}
      {filteredVendors.length === 0 ? (
        <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center shadow-xs">
          <Building2 className="h-10 w-10 text-slate-300 mx-auto mb-3" />
          <h3 className="text-base font-bold text-slate-800">No vendors found</h3>
          <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
            {searchQuery ? `No results matching "${searchQuery}".` : 'No vendors registered in directory.'}
          </p>
          <button
            type="button"
            onClick={handleOpenAddVendorModal}
            className="mt-4 px-4 py-2 bg-[#006B57] hover:bg-[#005444] text-white text-xs font-bold rounded-xl inline-flex items-center gap-1.5 cursor-pointer shadow-xs"
          >
            <Plus className="h-4 w-4" /> Add Vendor
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5 items-start">
          {filteredVendors.map((vendor) => {
            const assignedSites = vendorSitesMap.get(vendor.name.toUpperCase().trim()) || [];
            const colorStyle = getVendorColorStyles(vendor.color);
            const siteCountText =
              assignedSites.length === 1
                ? '1 Company / Site'
                : `${assignedSites.length} Companies / Sites`;

            return (
              <div
                key={vendor.id}
                className="bg-white rounded-2xl border border-slate-200 shadow-xs p-5 flex flex-col justify-between hover:border-slate-300 hover:shadow-sm transition-all"
              >
                <div>
                  {/* Top Card Header */}
                  <div className="flex items-center justify-between gap-3 pb-3.5 border-b border-slate-100">
                    <div className="flex items-center gap-3 min-w-0">
                      {/* Avatar / Icon circle */}
                      <div
                        className={`w-11 h-11 rounded-full flex items-center justify-center shrink-0 ${colorStyle.bg} ${colorStyle.text}`}
                      >
                        <Building2 className="h-5 w-5" />
                      </div>

                      <div className="min-w-0">
                        {/* Vendor Name & Active Status Pill */}
                        <div className="flex items-center gap-2 flex-wrap">
                          <h2 className="text-sm sm:text-base font-black text-slate-900 tracking-wide uppercase truncate">
                            {vendor.name}
                          </h2>
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                            <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                            {vendor.status || 'Active'}
                          </span>
                        </div>

                        {/* Subtitle: Building icon + Companies/Sites count + Auto Vendor Code */}
                        <div className="flex items-center gap-1.5 text-xs text-slate-500 font-medium mt-1">
                          <Building className="h-3.5 w-3.5 text-slate-400 shrink-0" />
                          <span>{siteCountText}</span>
                          <span className="text-slate-300">•</span>
                          <span className="font-mono text-2xs font-bold text-slate-500 uppercase bg-slate-100 px-1.5 py-0.5 rounded">
                            {vendor.id}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Right Header Buttons: View Details -> and Edit pencil */}
                    <div className="flex items-center gap-2 shrink-0">
                      <button
                        type="button"
                        onClick={() => handleOpenViewDetailsModal(vendor)}
                        className="px-3 py-1.5 text-xs font-bold text-blue-600 bg-blue-50/70 hover:bg-blue-100 border border-blue-200 rounded-xl flex items-center gap-1 transition-colors cursor-pointer shadow-3xs"
                        title={`View details for ${vendor.name}`}
                      >
                        <span>View Details</span>
                        <span className="text-sm font-semibold">→</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => handleOpenEditVendorModal(vendor)}
                        className="p-2 text-slate-500 hover:text-slate-900 hover:bg-slate-100 border border-slate-200 rounded-xl transition-colors cursor-pointer shadow-3xs"
                        title={`Edit ${vendor.name}`}
                      >
                        <Edit className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>

                  {/* Inner List: Companies and Sites Running Under this Vendor */}
                  <div className="my-4 space-y-2.5">
                    {assignedSites.length === 0 ? (
                      <div className="py-5 px-4 rounded-xl border border-dashed border-slate-200 text-center">
                        <p className="text-xs text-slate-400 font-medium">No company or site assigned yet</p>
                      </div>
                    ) : (
                      assignedSites.map((site) => (
                        <div
                          key={site.id}
                          onClick={() => handleOpenEditCompanySiteModal(site)}
                          className="p-3 rounded-xl border border-slate-100 bg-slate-50/70 hover:bg-slate-100 hover:border-slate-200 transition-all flex items-center justify-between group cursor-pointer"
                          title="Click to edit company/site"
                        >
                          <div className="flex items-center gap-3 min-w-0">
                            {/* Building Icon */}
                            <div className="w-8 h-8 rounded-lg bg-white border border-slate-200 text-slate-600 flex items-center justify-center shrink-0 shadow-3xs">
                              <Building2 className="h-4 w-4" />
                            </div>

                            {/* Company & Site Info */}
                            <div className="min-w-0">
                              <p className="font-black text-xs text-slate-900 uppercase tracking-wide truncate">
                                {site.companyName}
                              </p>
                              <p className="text-[11px] text-slate-500 font-medium mt-0.5 truncate">
                                {site.name} {site.location ? `• ${site.location}` : ''}
                              </p>
                            </div>
                          </div>

                          {/* Chevron Arrow */}
                          <ChevronRight className="h-4 w-4 text-slate-400 group-hover:text-slate-700 group-hover:translate-x-0.5 transition-all shrink-0 ml-2" />
                        </div>
                      ))
                    )}
                  </div>
                </div>

                {/* Bottom Button: + Add Company / Site */}
                <button
                  type="button"
                  onClick={() => handleOpenAddCompanySiteModal(vendor)}
                  className="w-full py-2.5 rounded-xl border border-emerald-200 bg-emerald-50/40 hover:bg-emerald-50 text-[#006B57] font-bold text-xs flex items-center justify-center gap-1.5 transition-colors cursor-pointer shadow-3xs"
                >
                  <Plus className="h-4 w-4" />
                  <span>Add Company / Site</span>
                </button>
              </div>
            );
          })}
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL 1: ADD VENDOR (Auto-generates Vendor Code, Vendor Name, Company)     */}
      {/* ========================================================================= */}
      {isAddVendorModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 animate-in fade-in">
          <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 max-w-md w-full p-5 sm:p-6 max-h-[92vh] overflow-y-auto flex flex-col">
            <div className="flex items-start justify-between pb-3 border-b border-slate-200 mb-4">
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-xl bg-emerald-50 text-[#006B57] flex items-center justify-center font-bold">
                  <Building2 className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="text-base font-black text-slate-900">Add New Vendor</h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Register a new vendor and assign running companies
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsAddVendorModalOpen(false)}
                className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSaveAddVendorSubmit} className="space-y-4">
              {/* Auto-generated Vendor Code */}
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                  Vendor Code <span className="text-emerald-700 text-2xs normal-case font-semibold">(Automatically Generated)</span>
                </label>
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    readOnly
                    value={vendorForm.id}
                    className="w-full px-3.5 py-2.5 bg-slate-100 border border-slate-300 rounded-xl text-xs font-mono font-black text-slate-800 cursor-not-allowed shadow-inner"
                  />
                  <span className="px-2.5 py-2 bg-emerald-100 text-emerald-800 text-[10px] font-extrabold rounded-xl shrink-0 uppercase tracking-wider">
                    AUTO
                  </span>
                </div>
              </div>

              {/* Vendor Name */}
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                  Vendor Name *
                </label>
                <input
                  type="text"
                  required
                  placeholder="Enter vendor name"
                  value={vendorForm.name}
                  onChange={(e) => setVendorForm({ ...vendorForm, name: e.target.value })}
                  className="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl text-xs font-black uppercase text-slate-900 focus:ring-2 focus:ring-[#006B57]/20 focus:border-[#006B57] focus:outline-hidden"
                />
              </div>

              {/* Company Running this Vendor */}
              <div className="p-3.5 bg-slate-50 rounded-xl border border-slate-200/80 space-y-3">
                <p className="text-xs font-extrabold text-slate-800 uppercase tracking-wide">
                  Company &amp; Site Running Under This Vendor
                </p>

                <div>
                  <label className="block text-[11px] font-bold text-slate-600 uppercase mb-1">
                    Company Name
                  </label>
                  <input
                    type="text"
                    placeholder="Enter company or client name"
                    value={vendorForm.initialCompany}
                    onChange={(e) => setVendorForm({ ...vendorForm, initialCompany: e.target.value })}
                    className="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl text-xs font-bold uppercase text-slate-900 focus:ring-2 focus:ring-[#006B57]/20 focus:border-[#006B57] focus:outline-hidden"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-slate-600 uppercase mb-1">
                    Site / Location Name
                  </label>
                  <input
                    type="text"
                    placeholder="Enter site name and location"
                    value={vendorForm.initialSite}
                    onChange={(e) => setVendorForm({ ...vendorForm, initialSite: e.target.value })}
                    className="w-full px-3 py-2 bg-white border border-slate-300 rounded-xl text-xs font-medium text-slate-800 focus:ring-2 focus:ring-[#006B57]/20 focus:border-[#006B57] focus:outline-hidden"
                  />
                </div>
              </div>

              {/* Status and Card Color Theme */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                    Status
                  </label>
                  <select
                    value={vendorForm.status}
                    onChange={(e) => setVendorForm({ ...vendorForm, status: e.target.value as any })}
                    className="w-full px-3 py-2.5 border border-slate-300 rounded-xl text-xs font-bold bg-white text-slate-800 focus:outline-hidden"
                  >
                    <option value="Active">Active</option>
                    <option value="Inactive">Inactive</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                    Theme Color
                  </label>
                  <div className="flex items-center gap-1.5 pt-1">
                    {COLOR_OPTIONS.slice(0, 5).map((c) => (
                      <button
                        key={c.hex}
                        type="button"
                        onClick={() => setVendorForm({ ...vendorForm, color: c.hex })}
                        className={`w-6 h-6 rounded-full cursor-pointer flex items-center justify-center transition-transform ${
                          vendorForm.color === c.hex ? 'ring-2 ring-slate-900 scale-110' : 'opacity-80 hover:opacity-100'
                        }`}
                        style={{ backgroundColor: c.hex }}
                        title={c.label}
                      >
                        {vendorForm.color === c.hex && <Check className="h-3 w-3 text-white" />}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="pt-3 border-t border-slate-200 flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setIsAddVendorModalOpen(false)}
                  className="px-4 py-2 border border-slate-200 text-slate-600 hover:bg-slate-100 rounded-xl text-xs font-bold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-[#006B57] hover:bg-[#005444] text-white rounded-xl text-xs font-bold cursor-pointer shadow-xs"
                >
                  Save Vendor
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL 2: EDIT VENDOR                                                      */}
      {/* ========================================================================= */}
      {isEditVendorModalOpen && editingVendor && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 animate-in fade-in">
          <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 max-w-md w-full p-5 sm:p-6 max-h-[92vh] overflow-y-auto flex flex-col">
            <div className="flex items-start justify-between pb-3 border-b border-slate-200 mb-4">
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center font-bold">
                  <Edit className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="text-base font-black text-slate-900">Edit Vendor</h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Update vendor code, name, and operational status
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  setIsEditVendorModalOpen(false);
                  setEditingVendor(null);
                }}
                className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSaveEditVendorSubmit} className="space-y-4">
              {/* Vendor Code */}
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                  Vendor Code
                </label>
                <input
                  type="text"
                  readOnly
                  value={vendorForm.id}
                  className="w-full px-3.5 py-2.5 bg-slate-100 border border-slate-300 rounded-xl text-xs font-mono font-black text-slate-700 cursor-not-allowed shadow-inner"
                />
              </div>

              {/* Vendor Name */}
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                  Vendor Name *
                </label>
                <input
                  type="text"
                  required
                  value={vendorForm.name}
                  onChange={(e) => setVendorForm({ ...vendorForm, name: e.target.value })}
                  className="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl text-xs font-black uppercase text-slate-900 focus:ring-2 focus:ring-[#006B57]/20 focus:border-[#006B57] focus:outline-hidden"
                />
              </div>

              {/* Status and Card Color Theme */}
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                    Status
                  </label>
                  <select
                    value={vendorForm.status}
                    onChange={(e) => setVendorForm({ ...vendorForm, status: e.target.value as any })}
                    className="w-full px-3 py-2.5 border border-slate-300 rounded-xl text-xs font-bold bg-white text-slate-800 focus:outline-hidden"
                  >
                    <option value="Active">Active</option>
                    <option value="Inactive">Inactive</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                    Theme Color
                  </label>
                  <div className="flex items-center gap-1.5 pt-1">
                    {COLOR_OPTIONS.slice(0, 5).map((c) => (
                      <button
                        key={c.hex}
                        type="button"
                        onClick={() => setVendorForm({ ...vendorForm, color: c.hex })}
                        className={`w-6 h-6 rounded-full cursor-pointer flex items-center justify-center transition-transform ${
                          vendorForm.color === c.hex ? 'ring-2 ring-slate-900 scale-110' : 'opacity-80 hover:opacity-100'
                        }`}
                        style={{ backgroundColor: c.hex }}
                        title={c.label}
                      >
                        {vendorForm.color === c.hex && <Check className="h-3 w-3 text-white" />}
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <div className="pt-4 border-t border-slate-200 flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => handleDeleteVendor(editingVendor.id)}
                  className="px-3 py-2 text-rose-600 hover:bg-rose-50 rounded-xl text-xs font-bold cursor-pointer flex items-center gap-1.5"
                >
                  <Trash2 className="h-3.5 w-3.5" /> Delete Vendor
                </button>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setIsEditVendorModalOpen(false);
                      setEditingVendor(null);
                    }}
                    className="px-4 py-2 border border-slate-200 text-slate-600 hover:bg-slate-100 rounded-xl text-xs font-bold cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 bg-[#006B57] hover:bg-[#005444] text-white rounded-xl text-xs font-bold cursor-pointer shadow-xs"
                  >
                    Save Changes
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL 3: ADD COMPANY / SITE TO VENDOR                                     */}
      {/* ========================================================================= */}
      {isAddCompanySiteModalOpen && targetVendorForSite && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 animate-in fade-in">
          <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 max-w-md w-full p-5 sm:p-6 max-h-[92vh] overflow-y-auto flex flex-col">
            <div className="flex items-start justify-between pb-3 border-b border-slate-200 mb-4">
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-xl bg-emerald-50 text-[#006B57] flex items-center justify-center font-bold">
                  <Plus className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="text-base font-black text-slate-900">Add Company / Site</h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Assign a new company &amp; site under <strong className="text-slate-800">{targetVendorForSite.name}</strong>
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  setIsAddCompanySiteModalOpen(false);
                  setTargetVendorForSite(null);
                }}
                className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSaveAddCompanySiteSubmit} className="space-y-4">
              {/* Assigned Vendor (Read-Only) */}
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                  Assigned Vendor
                </label>
                <input
                  type="text"
                  readOnly
                  value={`${targetVendorForSite.name} (${targetVendorForSite.id})`}
                  className="w-full px-3.5 py-2.5 bg-slate-100 border border-slate-300 rounded-xl text-xs font-bold text-slate-800 cursor-not-allowed"
                />
              </div>

              {/* Company Name */}
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                  Company / Client Name *
                </label>
                <input
                  type="text"
                  required
                  placeholder="Enter company or client name"
                  list="companies-autocomplete"
                  value={companySiteForm.companyName}
                  onChange={(e) => setCompanySiteForm({ ...companySiteForm, companyName: e.target.value })}
                  className="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl text-xs font-black uppercase text-slate-900 focus:ring-2 focus:ring-[#006B57]/20 focus:border-[#006B57] focus:outline-hidden"
                />
                <datalist id="companies-autocomplete">
                  {companies.map((c) => (
                    <option key={c.name} value={c.name} />
                  ))}
                </datalist>
              </div>

              {/* Site Name */}
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                  Site / Unit Name *
                </label>
                <input
                  type="text"
                  required
                  placeholder="Enter site or location"
                  value={companySiteForm.siteName}
                  onChange={(e) => setCompanySiteForm({ ...companySiteForm, siteName: e.target.value })}
                  className="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl text-xs font-bold text-slate-900 focus:ring-2 focus:ring-[#006B57]/20 focus:border-[#006B57] focus:outline-hidden"
                />
              </div>

              {/* Location */}
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                  Location / Area
                </label>
                <input
                  type="text"
                  placeholder="e.g. Chennai, OMR • Chennai, Guindy • Chennai"
                  value={companySiteForm.location}
                  onChange={(e) => setCompanySiteForm({ ...companySiteForm, location: e.target.value })}
                  className="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl text-xs font-medium text-slate-800 focus:ring-2 focus:ring-[#006B57]/20 focus:border-[#006B57] focus:outline-hidden"
                />
              </div>

              <div className="pt-3 border-t border-slate-200 flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => {
                    setIsAddCompanySiteModalOpen(false);
                    setTargetVendorForSite(null);
                  }}
                  className="px-4 py-2 border border-slate-200 text-slate-600 hover:bg-slate-100 rounded-xl text-xs font-bold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-[#006B57] hover:bg-[#005444] text-white rounded-xl text-xs font-bold cursor-pointer shadow-xs"
                >
                  Add to Vendor
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL 4: EDIT COMPANY / SITE                                              */}
      {/* ========================================================================= */}
      {isEditCompanySiteModalOpen && editingSite && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 animate-in fade-in">
          <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 max-w-md w-full p-5 sm:p-6 max-h-[92vh] overflow-y-auto flex flex-col">
            <div className="flex items-start justify-between pb-3 border-b border-slate-200 mb-4">
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center font-bold">
                  <Building2 className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="text-base font-black text-slate-900">Edit Company / Site</h3>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Update company and site running under <strong className="text-slate-800">{editingSite.vendorName}</strong>
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  setIsEditCompanySiteModalOpen(false);
                  setEditingSite(null);
                }}
                className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <form onSubmit={handleSaveEditCompanySiteSubmit} className="space-y-4">
              {/* Company Name */}
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                  Company / Client Name *
                </label>
                <input
                  type="text"
                  required
                  value={companySiteForm.companyName}
                  onChange={(e) => setCompanySiteForm({ ...companySiteForm, companyName: e.target.value })}
                  className="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl text-xs font-black uppercase text-slate-900 focus:ring-2 focus:ring-[#006B57]/20 focus:border-[#006B57] focus:outline-hidden"
                />
              </div>

              {/* Site Name */}
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                  Site / Unit Name *
                </label>
                <input
                  type="text"
                  required
                  value={companySiteForm.siteName}
                  onChange={(e) => setCompanySiteForm({ ...companySiteForm, siteName: e.target.value })}
                  className="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl text-xs font-bold text-slate-900 focus:ring-2 focus:ring-[#006B57]/20 focus:border-[#006B57] focus:outline-hidden"
                />
              </div>

              {/* Location */}
              <div>
                <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                  Location / Area
                </label>
                <input
                  type="text"
                  value={companySiteForm.location}
                  onChange={(e) => setCompanySiteForm({ ...companySiteForm, location: e.target.value })}
                  className="w-full px-3.5 py-2.5 border border-slate-300 rounded-xl text-xs font-medium text-slate-800 focus:ring-2 focus:ring-[#006B57]/20 focus:border-[#006B57] focus:outline-hidden"
                />
              </div>

              <div className="pt-4 border-t border-slate-200 flex items-center justify-between">
                <button
                  type="button"
                  onClick={() => handleDeleteCompanySite(editingSite.id)}
                  className="px-3 py-2 text-rose-600 hover:bg-rose-50 rounded-xl text-xs font-bold cursor-pointer flex items-center gap-1.5"
                >
                  <Trash2 className="h-3.5 w-3.5" /> Remove
                </button>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setIsEditCompanySiteModalOpen(false);
                      setEditingSite(null);
                    }}
                    className="px-4 py-2 border border-slate-200 text-slate-600 hover:bg-slate-100 rounded-xl text-xs font-bold cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 bg-[#006B57] hover:bg-[#005444] text-white rounded-xl text-xs font-bold cursor-pointer shadow-xs"
                  >
                    Save Changes
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* MODAL 5: VIEW VENDOR DETAILS (Full Overview & Fleet Vehicle Attachments)    */}
      {/* ========================================================================= */}
      {isViewDetailsModalOpen && viewingVendor && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 animate-in fade-in">
          <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 max-w-2xl w-full p-5 sm:p-6 max-h-[92vh] overflow-y-auto flex flex-col">
            {/* Header */}
            <div className="flex items-start justify-between pb-4 border-b border-slate-200 mb-5">
              <div className="flex items-center gap-3">
                <div
                  className="w-12 h-12 rounded-full flex items-center justify-center shrink-0 text-white font-bold text-lg"
                  style={{ backgroundColor: viewingVendor.color || '#2563EB' }}
                >
                  <Building2 className="h-6 w-6" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-lg font-black text-slate-900 uppercase">
                      {viewingVendor.name}
                    </h3>
                    <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200">
                      {viewingVendor.status || 'Active'}
                    </span>
                  </div>
                  <p className="text-xs text-slate-500 font-mono mt-0.5">
                    Vendor Code: <strong className="text-slate-800">{viewingVendor.id}</strong>
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  setIsViewDetailsModalOpen(false);
                  setViewingVendor(null);
                }}
                className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Companies & Sites section */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h4 className="text-xs font-black text-slate-800 uppercase tracking-wide flex items-center gap-1.5">
                  <Building2 className="h-4 w-4 text-slate-500" />
                  Assigned Companies &amp; Sites ({vendorSitesMap.get(viewingVendor.name.toUpperCase().trim())?.length || 0})
                </h4>
                <button
                  type="button"
                  onClick={() => {
                    handleOpenAddCompanySiteModal(viewingVendor);
                  }}
                  className="text-xs font-bold text-[#006B57] hover:underline flex items-center gap-1 cursor-pointer"
                >
                  <Plus className="h-3.5 w-3.5" /> Add Company / Site
                </button>
              </div>

              <div className="space-y-2">
                {(vendorSitesMap.get(viewingVendor.name.toUpperCase().trim()) || []).length === 0 ? (
                  <p className="text-xs text-slate-400 py-4 text-center italic bg-slate-50 rounded-xl">
                    No companies or sites assigned to this vendor yet.
                  </p>
                ) : (
                  (vendorSitesMap.get(viewingVendor.name.toUpperCase().trim()) || []).map((site) => (
                    <div
                      key={site.id}
                      className="p-3 bg-slate-50 border border-slate-200 rounded-xl flex items-center justify-between"
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-8 h-8 rounded-lg bg-white border border-slate-200 text-slate-600 flex items-center justify-center shrink-0">
                          <Building className="h-4 w-4" />
                        </div>
                        <div>
                          <p className="font-bold text-xs text-slate-900 uppercase">{site.companyName}</p>
                          <p className="text-[11px] text-slate-500">{site.name} • {site.location || 'Chennai'}</p>
                        </div>
                      </div>
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => {
                            handleOpenEditCompanySiteModal(site);
                          }}
                          className="p-1.5 text-slate-400 hover:text-slate-700 rounded-lg hover:bg-slate-200 cursor-pointer"
                          title="Edit"
                        >
                          <Edit className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

            {/* Attached Vehicles section */}
            <div className="mt-6 pt-5 border-t border-slate-200 space-y-3">
              <h4 className="text-xs font-black text-slate-800 uppercase tracking-wide flex items-center gap-1.5">
                <Car className="h-4 w-4 text-slate-500" />
                Vehicles Running Under This Vendor
              </h4>

              {(() => {
                const assignedVehicles = vehicles.filter(
                  (v) =>
                    (v.vendor && v.vendor.toUpperCase().trim() === viewingVendor.name.toUpperCase().trim()) ||
                    (v.company && v.company.toUpperCase().trim() === viewingVendor.name.toUpperCase().trim()) ||
                    (v.runningSites &&
                      v.runningSites.some(
                        (rs) => (rs.vendor || '').toUpperCase().trim() === viewingVendor.name.toUpperCase().trim()
                      ))
                );

                if (assignedVehicles.length === 0) {
                  return (
                    <p className="text-xs text-slate-400 py-3 text-center italic bg-slate-50 rounded-xl">
                      No vehicles currently attached to this vendor.
                    </p>
                  );
                }

                return (
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-h-48 overflow-y-auto pr-1">
                    {assignedVehicles.map((v) => (
                      <div
                        key={v.id}
                        className="p-2.5 bg-slate-50 border border-slate-200 rounded-xl flex items-center justify-between text-xs"
                      >
                        <div>
                          <span className="font-mono font-bold text-slate-900 block">{v.registrationNumber}</span>
                          <span className="text-[11px] text-slate-500">{v.model || v.vehicleType} • {v.driverName || 'Driver'}</span>
                        </div>
                        <span className="px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-100 text-emerald-800">
                          {v.status || 'Active'}
                        </span>
                      </div>
                    ))}
                  </div>
                );
              })()}
            </div>

            {/* Modal Actions */}
            <div className="mt-6 pt-4 border-t border-slate-200 flex items-center justify-end">
              <button
                type="button"
                onClick={() => {
                  setIsViewDetailsModalOpen(false);
                  setViewingVendor(null);
                }}
                className="px-5 py-2 bg-slate-800 hover:bg-slate-900 text-white rounded-xl text-xs font-bold cursor-pointer"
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
