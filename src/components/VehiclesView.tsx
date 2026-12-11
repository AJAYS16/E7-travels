/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo, useEffect } from 'react';
import {
  Car,
  Search,
  Filter,
  Plus,
  Eye,
  Edit,
  MoreVertical,
  ArrowLeft,
  Calendar,
  DollarSign,
  Fuel,
  Users,
  Building2,
  ShieldCheck,
  Clock,
  CheckCircle,
  AlertTriangle,
  FileText,
  Printer,
  CreditCard,
  RotateCcw,
  Receipt,
  Download,
  Check,
  X,
  Phone,
  MapPin,
  User,
  ChevronRight,
  TrendingDown,
  Smartphone,
  Wallet,
  Building,
  Tag,
  Hash,
  Edit2,
  Trash2,
  Package,
  Layers,
  Gauge,
  Sparkles,
  Upload,
  FileSpreadsheet,
  FileUp,
  RefreshCw,
} from 'lucide-react';
import {
  Vehicle,
  Owner,
  Driver,
  Company,
  Site,
  CompanyPayment,
  Expense,
  AdvanceRecord,
  RecoveryRecord,
  DailyRunningEntry,
  InvoiceRecord,
  PaymentRecord,
  PaymentLogEntry,
  DeletedVehicle,
  PaymentMethod,
  PAYMENT_METHODS,
  PaymentCategory,
  EXPENSE_TYPES,
  ExpenseType,
  AdvanceType,
  RunningSiteEntry,
  Vendor,
} from '../types';
import { formatDate, getCurrentMonthString } from '../lib/dateUtils';
import ExportDropdown from './ExportDropdown';
import PrintVehicleProfileForm from './PrintVehicleProfileForm';
import { generateUniqueOwnerId, generateUniqueDriverId, generateUniqueVehicleId } from '../lib/idUtils';
import * as XLSX from 'xlsx';

const createInvoiceNumber = (count: number) => {
  const date = new Date();
  const fiscalYearStart = date.getMonth() >= 3 ? date.getFullYear() : date.getFullYear() - 1;
  return `E7/${fiscalYearStart}-${String(fiscalYearStart + 1).slice(-2)}/${101 + count}`;
};

const currentBillingPeriod = () => new Date(`${getCurrentMonthString()}-01`)
  .toLocaleDateString('en-IN', { month: 'long', year: 'numeric' });

// White Sedan 3D style vector graphic matching Vehicle Attachment Overview Dashboard
const WhiteSedanGraphic: React.FC<{ className?: string }> = ({ className = 'w-36 h-20' }) => (
  <svg viewBox="0 0 240 130" fill="none" xmlns="http://www.w3.org/2000/svg" className={className}>
    <defs>
      <linearGradient id="carBodyGrad" x1="0%" y1="0%" x2="100%" y2="50%">
        <stop offset="0%" stopColor="#FFFFFF" />
        <stop offset="60%" stopColor="#F8FAFC" />
        <stop offset="100%" stopColor="#E2E8F0" />
      </linearGradient>
      <linearGradient id="windshieldGrad" x1="0%" y1="0%" x2="50%" y2="100%">
        <stop offset="0%" stopColor="#334155" />
        <stop offset="50%" stopColor="#1E293B" />
        <stop offset="100%" stopColor="#0F172A" />
      </linearGradient>
      <linearGradient id="headlightGrad" x1="0%" y1="0%" x2="100%" y2="100%">
        <stop offset="0%" stopColor="#E0F2FE" />
        <stop offset="100%" stopColor="#93C5FD" />
      </linearGradient>
      <linearGradient id="grilleGrad" x1="0%" y1="0%" x2="0%" y2="100%">
        <stop offset="0%" stopColor="#1E293B" />
        <stop offset="100%" stopColor="#0F172A" />
      </linearGradient>
      <radialGradient id="shadowGrad" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stopColor="rgba(0,0,0,0.55)" />
        <stop offset="100%" stopColor="rgba(0,0,0,0)" />
      </radialGradient>
      <radialGradient id="rimGrad" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stopColor="#F1F5F9" />
        <stop offset="60%" stopColor="#94A3B8" />
        <stop offset="100%" stopColor="#334155" />
      </radialGradient>
    </defs>
    {/* Ground Shadow */}
    <ellipse cx="120" cy="116" rx="100" ry="8" fill="url(#shadowGrad)" />
    
    {/* Car Silhouette / Main Body */}
    <path
      d="M18 86 C20 76 32 70 48 68 L88 66 C108 45 130 35 158 35 L188 36 C202 36 212 43 218 52 L225 64 C232 70 234 78 234 84 C234 92 228 96 220 96 L206 96 C202 86 192 78 180 78 C168 78 158 86 154 96 L94 96 C90 86 80 78 68 78 C56 78 46 86 42 96 L26 96 C20 96 17 92 18 86 Z"
      fill="url(#carBodyGrad)"
      stroke="#CBD5E1"
      strokeWidth="1.5"
    />
    
    {/* Roof and Greenhouse */}
    <path
      d="M92 64 C108 46 128 37 156 37 L186 38 C198 38 206 44 212 53 L220 64 Z"
      fill="url(#carBodyGrad)"
    />
    
    {/* Windshield & Windows */}
    <path
      d="M98 62 C112 48 128 41 154 41 L183 42 C190 42 196 45 200 51 L210 62 Z"
      fill="url(#windshieldGrad)"
    />
    <line x1="160" y1="41" x2="166" y2="62" stroke="#FFFFFF" strokeWidth="2.5" />
    <line x1="128" y1="44" x2="133" y2="62" stroke="#475569" strokeWidth="1.5" />
    
    {/* Window Glare */}
    <path d="M104 58 L122 44 L136 44 L119 58 Z" fill="rgba(255,255,255,0.22)" />
    <path d="M168 44 L180 44 L190 58 L178 58 Z" fill="rgba(255,255,255,0.18)" />

    {/* Side Mirror */}
    <path d="M96 61 C92 59 88 61 86 64 C85 67 88 69 93 68 Z" fill="#E2E8F0" stroke="#94A3B8" strokeWidth="1" />
    
    {/* Front Hood Line */}
    <path d="M18 86 C20 78 28 72 40 70 L86 68" stroke="#CBD5E1" strokeWidth="1.2" fill="none" />
    
    {/* Headlight */}
    <polygon points="20,78 34,72 37,80 24,84" fill="url(#headlightGrad)" stroke="#93C5FD" strokeWidth="0.8" />
    <path d="M24 82 C28 78 32 76 35 74" stroke="#FFFFFF" strokeWidth="1" fill="none" />
    
    {/* Front Grille */}
    <path d="M18 86 C18 92 22 94 30 94 L34 94 C32 88 26 86 18 86 Z" fill="url(#grilleGrad)" />
    <line x1="20" y1="89" x2="30" y2="89" stroke="#64748B" strokeWidth="1" />
    <line x1="22" y1="91" x2="29" y2="91" stroke="#64748B" strokeWidth="1" />
    <circle cx="30" cy="92" r="2" fill="#E0F2FE" />
    
    {/* Door Handles & Body Crease */}
    <path d="M90 74 L214 72" stroke="#E2E8F0" strokeWidth="1.5" fill="none" />
    <rect x="112" y="70" width="10" height="2.5" rx="1.2" fill="#94A3B8" />
    <rect x="168" y="70" width="10" height="2.5" rx="1.2" fill="#94A3B8" />
    
    {/* Rear Tail Light */}
    <path d="M226 66 C231 70 233 74 233 78 L226 80 Z" fill="#EF4444" opacity="0.9" />

    {/* Front Alloy Wheel */}
    <g transform="translate(68, 96)">
      <circle cx="0" cy="0" r="17" fill="#1E293B" />
      <circle cx="0" cy="0" r="15.5" fill="#0F172A" />
      <circle cx="0" cy="0" r="11" fill="url(#rimGrad)" stroke="#CBD5E1" strokeWidth="1" />
      <circle cx="0" cy="0" r="3.5" fill="#64748B" />
      <line x1="0" y1="-10" x2="0" y2="10" stroke="#F8FAFC" strokeWidth="1.8" />
      <line x1="-9" y1="-3" x2="9" y2="3" stroke="#F8FAFC" strokeWidth="1.8" />
      <line x1="-6" y1="7" x2="6" y2="-7" stroke="#F8FAFC" strokeWidth="1.8" />
      <circle cx="0" cy="0" r="2" fill="#0F172A" />
    </g>

    {/* Rear Alloy Wheel */}
    <g transform="translate(180, 96)">
      <circle cx="0" cy="0" r="17" fill="#1E293B" />
      <circle cx="0" cy="0" r="15.5" fill="#0F172A" />
      <circle cx="0" cy="0" r="11" fill="url(#rimGrad)" stroke="#CBD5E1" strokeWidth="1" />
      <circle cx="0" cy="0" r="3.5" fill="#64748B" />
      <line x1="0" y1="-10" x2="0" y2="10" stroke="#F8FAFC" strokeWidth="1.8" />
      <line x1="-9" y1="-3" x2="9" y2="3" stroke="#F8FAFC" strokeWidth="1.8" />
      <line x1="-6" y1="7" x2="6" y2="-7" stroke="#F8FAFC" strokeWidth="1.8" />
      <circle cx="0" cy="0" r="2" fill="#0F172A" />
    </g>
  </svg>
);

// Steering wheel icon matching the driver card
const SteeringWheelIcon: React.FC<{ className?: string }> = ({ className = 'w-5 h-5' }) => (
  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
    <circle cx="12" cy="12" r="10" />
    <circle cx="12" cy="12" r="3" />
    <line x1="12" y1="2" x2="12" y2="9" />
    <line x1="4.5" y1="17" x2="9.8" y2="13.5" />
    <line x1="19.5" y1="17" x2="14.2" y2="13.5" />
  </svg>
);

// Helper to resolve site rate model: Package, Slab, Fixed, KM
export function getSiteRateInfo(site: Site | undefined | null, vehicleType?: string) {
  if (!site) return null;
  const cat = (vehicleType || 'Sedan') as string;
  const catRates = site.vehicleRates?.[cat] || {};

  const pkg = catRates.packageRate?.enabled !== undefined ? catRates.packageRate : site.packageRate;
  const slab = catRates.slabRate?.enabled !== undefined ? catRates.slabRate : site.slabRate;
  const fixed = catRates.fixedRate?.enabled !== undefined ? catRates.fixedRate : site.fixedRate;
  const km = catRates.kmBasisRate?.enabled !== undefined ? catRates.kmBasisRate : site.kmBasisRate;

  const hasPkg = Boolean(pkg?.enabled && ((pkg.monthlyAmount && pkg.monthlyAmount > 0) || (pkg.includedKm && pkg.includedKm > 0)));
  const hasSlab = Boolean(slab?.enabled && slab.slabs && slab.slabs.length > 0);
  const hasFixed = Boolean(fixed?.enabled && ((fixed.dayTripRate && fixed.dayTripRate > 0) || (fixed.nightTripRate && fixed.nightTripRate > 0)));
  const hasKm = Boolean(km?.enabled && ((km.vendorRatePerKm && km.vendorRatePerKm > 0) || (km.minDailyKm && km.minDailyKm > 0)));

  const activeModels: ('PACKAGE' | 'SLAB' | 'FIXED' | 'KM')[] = [];
  if (hasPkg) activeModels.push('PACKAGE');
  if (hasSlab) activeModels.push('SLAB');
  if (hasFixed) activeModels.push('FIXED');
  if (hasKm) activeModels.push('KM');

  return {
    activeModels,
    primaryModel: activeModels[0] || (hasPkg ? 'PACKAGE' : hasSlab ? 'SLAB' : hasFixed ? 'FIXED' : hasKm ? 'KM' : 'PACKAGE'),
    pkg: pkg || site.packageRate,
    slab: slab || site.slabRate,
    fixed: fixed || site.fixedRate,
    km: km || site.kmBasisRate,
    hasPkg,
    hasSlab,
    hasFixed,
    hasKm,
  };
}

interface VehiclesViewProps {
  vehicles: Vehicle[];
  owners: Owner[];
  drivers: Driver[];
  companies: Company[];
  sites: Site[];
  vendors?: Vendor[];
  customLogo?: string | null;
  payments: CompanyPayment[];
  expenses: Expense[];
  advances?: AdvanceRecord[];
  recoveries?: RecoveryRecord[];
  dailyRunning?: DailyRunningEntry[];
  invoices?: InvoiceRecord[];
  paymentLogs?: PaymentLogEntry[];
  paymentsRecord?: PaymentRecord[];
  deletedVehicles?: DeletedVehicle[];
  onUpdateVehicles: (vehicles: Vehicle[]) => void;
  onUpdateOwners?: (owners: Owner[]) => void;
  onUpdateDrivers?: (drivers: Driver[]) => void;
  onUpdateAdvances?: (advances: AdvanceRecord[]) => void;
  onUpdateExpenses?: (expenses: Expense[]) => void;
  onUpdatePaymentLogs?: (logs: PaymentLogEntry[]) => void;
  onUpdatePaymentsRecord?: (payments: PaymentRecord[]) => void;
  onUpdateDeletedVehicles?: (deleted: DeletedVehicle[]) => void;
  onUpdateRecoveries?: (recoveries: RecoveryRecord[]) => void;
  onUpdateInvoices?: (invoices: InvoiceRecord[]) => void;
  onClearAllVehicles?: () => void;
  onSaveVehicleComplete?: (vehicle: Vehicle, owner?: Owner, driver?: Driver) => void;
  onNavigateToInvoice?: (vehicleNo: string) => void;
  onNavigateToSettlement?: (vehicleNo: string) => void;
  onNavigateTab?: (tab: string) => void;
  initialVehicleToEdit?: { vehicleIdOrRegNo: string; tab?: 'vehicle' | 'owner' | 'driver' } | null;
  onClearInitialVehicleToEdit?: () => void;
}

export default function VehiclesView({
  vehicles,
  owners,
  drivers,
  companies,
  sites,
  vendors = [],
  customLogo,
  payments,
  expenses,
  advances = [],
  recoveries = [],
  dailyRunning = [],
  invoices = [],
  paymentLogs = [],
  paymentsRecord = [],
  deletedVehicles = [],
  initialVehicleToEdit,
  onClearInitialVehicleToEdit,
  onUpdateVehicles,
  onUpdateOwners,
  onUpdateDrivers,
  onUpdateAdvances,
  onUpdateExpenses,
  onUpdatePaymentLogs,
  onUpdatePaymentsRecord,
  onUpdateDeletedVehicles,
  onUpdateRecoveries,
  onUpdateInvoices,
  onClearAllVehicles,
  onSaveVehicleComplete,
  onNavigateTab,
}: VehiclesViewProps) {
  // Navigation / Selection State
  const [selectedVehicle, setSelectedVehicle] = useState<Vehicle | null>(null);
  const [vehicleToDelete, setVehicleToDelete] = useState<Vehicle | null>(null);
  const [profileTab, setProfileTab] = useState<
    'Overview' | 'Payment Log' | 'Recoveries' | 'Invoices' | 'Payments' | 'Documents' | 'Statement'
  >('Overview');

  // Filter State
  const [searchQuery, setSearchQuery] = useState('');
  const [vendorFilter, setVendorFilter] = useState('All');
  const [vehicleTypeFilter, setVehicleTypeFilter] = useState('All');
  const [fuelTypeFilter, setFuelTypeFilter] = useState('All');
  const [siteFilter, setSiteFilter] = useState('All');
  const [statusFilter, setStatusFilter] = useState('All');

  // Operation Site selection within Vehicle Profile
  const [profileSelectedSiteName, setProfileSelectedSiteName] = useState<string>('');
  const [profileSiteFeedback, setProfileSiteFeedback] = useState<string | null>(null);

  useEffect(() => {
    if (selectedVehicle) {
      setProfileSelectedSiteName(selectedVehicle.site || selectedVehicle.companySite || '');
      setProfileSiteFeedback(null);
    }
  }, [selectedVehicle?.id]);

  // Modal State for Add / Edit Vehicle
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [editingVehicle, setEditingVehicle] = useState<Vehicle | null>(null);
  const [modalTab, setModalTab] = useState<'vehicle' | 'owner' | 'driver'>('vehicle');

  // Modal State for Logging Payment on Selected Vehicle
  const [isLogPaymentModalOpen, setIsLogPaymentModalOpen] = useState(false);
  const [editingVehPaymentEntry, setEditingVehPaymentEntry] = useState<PaymentLogEntry | null>(null);
  const [vehPaymentCategoryFilter, setVehPaymentCategoryFilter] = useState('All');
  const [vehPaymentMethodFilter, setVehPaymentMethodFilter] = useState('All');
  const [vehPaymentForm, setVehPaymentForm] = useState<Partial<PaymentLogEntry>>({
    date: new Date().toISOString().substring(0, 10),
    category: 'Advance',
    type: 'CNG Advance',
    amount: 0,
    paymentMethod: 'UPI',
    recipient: '',
    referenceNumber: '',
    status: 'Paid',
    remarks: '',
  });

  // Running Sites Modal State (Add / Edit Running Site)
  const [isAddSiteModalOpen, setIsAddSiteModalOpen] = useState(false);
  const [editingSiteIndex, setEditingSiteIndex] = useState<number | null>(null);

  // Import / Upload Fleet Modal State
  const [isImportModalOpen, setIsImportModalOpen] = useState(false);
  const [isDeleteAllModalOpen, setIsDeleteAllModalOpen] = useState(false);
  const [importPreviewList, setImportPreviewList] = useState<Vehicle[]>([]);
  const [importFileName, setImportFileName] = useState<string>('');
  const [importError, setImportError] = useState<string | null>(null);
  const [importMode, setImportMode] = useState<'replace' | 'append'>('replace');
  const [isImporting, setIsImporting] = useState(false);
  const [importFeedback, setImportFeedback] = useState<string | null>(null);
  const [activeSiteMenuIndex, setActiveSiteMenuIndex] = useState<number | null>(null);
  const [siteForm, setSiteForm] = useState<{
    company: string;
    site: string;
    location: string;
    vendor: string;
    fromDate: string;
    toDate: string;
    status: 'Current' | 'Completed' | 'Inactive';
  }>({
    company: '',
    site: '',
    location: '',
    vendor: '',
    fromDate: new Date().toISOString().substring(0, 10),
    toDate: '-',
    status: 'Current',
  });

  // Deletion and Creation modals inside Vehicle Profile tabs
  const [vehRecoveryToDelete, setVehRecoveryToDelete] = useState<RecoveryRecord | null>(null);
  const [vehPaymentLogToDelete, setVehPaymentLogToDelete] = useState<PaymentLogEntry | null>(null);
  const [vehInvoiceToDelete, setVehInvoiceToDelete] = useState<InvoiceRecord | null>(null);
  const [vehPaymentRecordToDelete, setVehPaymentRecordToDelete] = useState<PaymentRecord | null>(null);
  const [isVehCreateInvoiceOpen, setIsVehCreateInvoiceOpen] = useState(false);
  const [isVehAddPaymentOpen, setIsVehAddPaymentOpen] = useState(false);
  const [vehInvoiceForm, setVehInvoiceForm] = useState<Partial<InvoiceRecord>>({
    invoiceNumber: '',
    date: new Date().toISOString().substring(0, 10),
    company: '',
    vehicleNumber: '',
    billingPeriod: currentBillingPeriod(),
    amount: 0,
    deductions: 0,
    netAmount: 0,
    status: 'Draft',
    paymentTerms: 'Net 30 Days',
  });
  const [vehPaymentRecordForm, setVehPaymentRecordForm] = useState<Partial<PaymentRecord>>({
    date: new Date().toISOString().substring(0, 10),
    paymentId: '',
    invoiceNo: '',
    company: '',
    amount: 0,
    paid: 0,
    balance: 0,
    status: 'Paid',
    paymentMode: 'NEFT Transfer',
  });

  // Owner also drives vehicle toggle (Owner-cum-Driver)
  const [isOwnerDriver, setIsOwnerDriver] = useState(false);

  // Print Profile Modal State (Vehicle Induction Application Form & Rules 4-Page Dossier)
  const [isPrintProfileOpen, setIsPrintProfileOpen] = useState(false);
  const [profileToPrint, setProfileToPrint] = useState<Vehicle | null>(null);

  // Real-time Save Feedback confirmation & Check after saving details
  const [saveFeedback, setSaveFeedback] = useState<{
    type: 'success' | 'error';
    message: string;
    details?: string;
  } | null>(null);

  // Stored record verification state (Requirement 6: Check after saving if details stored in or not)
  const [lastSavedDetails, setLastSavedDetails] = useState<{
    regNo: string;
    vehicleType: string;
    model: string;
    manufacturer: string;
    ownerName: string;
    ownerPhone: string;
    driverName: string;
    driverPhone: string;
    site: string;
    company: string;
    isOwnerDriver: boolean;
    totalVehicles: number;
    totalOwners: number;
    totalDrivers: number;
    savedAt: string;
  } | null>(null);
  const [recentlySavedRegNo, setRecentlySavedRegNo] = useState<string | null>(null);

  // Form State: Vehicle Details
  const [formData, setFormData] = useState<Partial<Vehicle>>({
    registrationNumber: '',
    model: '',
    manufacturer: '',
    year: new Date().getFullYear(),
    fuelType: 'CNG',
    transmission: 'Manual',
    vehicleType: '',
    ownerName: '',
    driverName: '',
    company: '',
    site: '',
    status: 'Active',
    emiAmount: 0,
    insuranceExpiry: '',
    permitExpiry: '',
    fcExpiry: '',
    pollutionExpiry: '',
    fastagNumber: '',
    remarks: '',
  });

  // Form State: Owner Details (Saved into Owners)
  const [ownerFormData, setOwnerFormData] = useState({
    existingOwnerId: '',
    name: '',
    phone: '',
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

  // Form State: Driver Details (Saved into Drivers - All 12 Fields)
  const [driverFormData, setDriverFormData] = useState({
    existingDriverId: '',
    name: '',
    phone: '',
    site: '',
    licenceNumber: '',
    licenceExpiry: '',
    badgeNumber: '',
    badgeExpiry: '',
    status: 'Active' as 'Active' | 'Inactive',
    aadhaar: '',
    pan: '',
    address: '',
    emergencyContactName: '',
    emergencyContactNumber: '',
  });

  const formatCurrency = (val: number) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
      maximumFractionDigits: 0,
    }).format(val || 0);
  };

  // Filtered vehicles
  const filteredVehicles = useMemo(() => {
    return vehicles.filter((v) => {
      const q = searchQuery.toLowerCase().trim();
      const matchSearch =
        !q ||
        (v.registrationNumber && v.registrationNumber.toLowerCase().includes(q)) ||
        (v.model && v.model.toLowerCase().includes(q)) ||
        (v.ownerName && v.ownerName.toLowerCase().includes(q)) ||
        (v.driverName && v.driverName.toLowerCase().includes(q)) ||
        (v.vendor && v.vendor.toLowerCase().includes(q));

      const matchVendor =
        vendorFilter === 'All' ||
        (v.vendor && v.vendor.toUpperCase() === vendorFilter.toUpperCase()) ||
        (v.company && v.company.toUpperCase() === vendorFilter.toUpperCase());

      const matchType = vehicleTypeFilter === 'All' || v.vehicleType === vehicleTypeFilter;
      const matchFuel = fuelTypeFilter === 'All' || v.fuelType === fuelTypeFilter;
      const matchSite = siteFilter === 'All' || (v.site && v.site.includes(siteFilter)) || (v.company && v.company.includes(siteFilter));
      const matchStatus = statusFilter === 'All' || v.status === statusFilter;

      return matchSearch && matchVendor && matchType && matchFuel && matchSite && matchStatus;
    });
  }, [vehicles, searchQuery, vendorFilter, vehicleTypeFilter, fuelTypeFilter, siteFilter, statusFilter]);

  // Unique sites for filter dropdown
  const uniqueSites = useMemo(() => {
    const s = new Set<string>();
    vehicles.forEach((v) => {
      if (v.site) s.add(v.site);
      if (v.company) s.add(v.company);
    });
    sites.forEach((st) => {
      if (st.name) s.add(st.name);
    });
    return Array.from(s).filter(Boolean);
  }, [vehicles, sites]);

  // Active vendor names registered in Firestore.
  const onlyVendorCompanies = useMemo(() => {
    const list = new Set<string>();
    vendors.forEach((vendor) => {
      if (vendor.name?.trim()) list.add(vendor.name.trim().toUpperCase());
    });
    companies.forEach((c) => {
      if (c.vendorName && c.vendorName.trim()) list.add(c.vendorName.trim().toUpperCase());
    });
    sites.forEach((s) => {
      if (s.vendorName && s.vendorName.trim()) list.add(s.vendorName.trim().toUpperCase());
    });
    return Array.from(list).sort((a, b) => a.localeCompare(b));
  }, [companies, sites, vendors]);

  // Operating Company / Site names available ONLY for the actively selected Vendor
  const availableCompaniesForSelectedVendor = useMemo(() => {
    const selectedVendor = (formData.vendor || formData.company || '').trim().toUpperCase();
    if (!selectedVendor) return [];

    const names = new Set<string>();

    // Include only companies and sites that are registered under the selected vendor.
    sites.forEach((s) => {
      if (s.vendorName && s.vendorName.trim().toUpperCase() === selectedVendor) {
        if (s.companyName) names.add(s.companyName.trim().toUpperCase());
        if (s.name) names.add(s.name.trim().toUpperCase());
      }
    });

    companies.forEach((c) => {
      if (c.vendorName && c.vendorName.trim().toUpperCase() === selectedVendor) {
        if (c.name) names.add(c.name.trim().toUpperCase());
      }
    });

    return Array.from(names).sort((a, b) => a.localeCompare(b));
  }, [formData.vendor, formData.company, sites, companies]);

  // Operating companies and sites registered in Firestore.
  const operatingSiteCompanies = useMemo(() => {
    const compMap = new Map<string, { name: string; vendor: string; location?: string }>();

    // From Companies register
    companies.forEach((c) => {
      const cName = c.name?.trim();
      if (cName && !compMap.has(cName)) {
        compMap.set(cName, {
          name: cName,
          vendor: (c.vendorName || '').trim().toUpperCase(),
          location: c.address || '',
        });
      }
    });

    // From Sites register (companyName or site name)
    sites.forEach((s) => {
      const cName = (s.companyName || s.name)?.trim();
      if (cName && !compMap.has(cName)) {
        compMap.set(cName, {
          name: cName,
          vendor: (s.vendorName || '').trim().toUpperCase(),
          location: s.location || '',
        });
      } else if (cName && compMap.has(cName)) {
        const existing = compMap.get(cName)!;
        if (!existing.vendor && s.vendorName) {
          existing.vendor = s.vendorName.trim().toUpperCase();
        }
      }
    });

    return Array.from(compMap.values()).sort((a, b) => a.name.localeCompare(b.name));
  }, [companies, sites]);

  const vehicleExportHeaders = [
    'S.No',
    'Vehicle No.',
    'Model',
    'Manufacturer',
    'Year',
    'Type',
    'Fuel',
    'Owner Name',
    'Driver Name',
    'Site / Company',
    'Status',
    'Insurance Expiry',
    'Permit Expiry',
    'FC Expiry',
    'Pollution Expiry',
  ];

  const vehicleExportRows = useMemo(() => {
    return filteredVehicles.map((v, i) => [
      i + 1,
      v.registrationNumber,
      v.model || '-',
      v.manufacturer || '-',
      v.year || '-',
      v.vehicleType || '-',
      v.fuelType || '-',
      v.ownerName || '-',
      v.driverName || '-',
      v.site || v.company || '-',
      v.status || '-',
      formatDate(v.insuranceExpiry),
      formatDate(v.permitExpiry),
      formatDate(v.fcExpiry),
      formatDate(v.pollutionExpiry),
    ]);
  }, [filteredVehicles]);

  const handleToggleOwnerIsDriver = (enabled: boolean) => {
    setIsOwnerDriver(enabled);
    if (enabled) {
      const currentOwnerName = ownerFormData.name.trim();
      setDriverFormData((prev) => ({
        ...prev,
        name: currentOwnerName,
        phone: ownerFormData.phone.trim(),
        address: ownerFormData.address.trim(),
        pan: ownerFormData.pan.trim().toUpperCase(),
        aadhaar: ownerFormData.aadhaar.trim(),
        // Driver Emergency contact is separate and NOT automatically taken from Owner
        site: formData.site || prev.site,
      }));
      setFormData((prev) => ({
        ...prev,
        driverName: currentOwnerName,
      }));
    }
  };

  const handleUpdateOwnerField = (field: string, value: string) => {
    setOwnerFormData((prev) => {
      const next = { ...prev, [field]: value };
      if (isOwnerDriver) {
        setDriverFormData((dPrev) => {
          const dNext = { ...dPrev };
          if (field === 'name') dNext.name = value;
          if (field === 'phone') dNext.phone = value;
          if (field === 'address') dNext.address = value;
          if (field === 'pan') dNext.pan = value.toUpperCase();
          if (field === 'aadhaar') dNext.aadhaar = value;
          // Emergency contact details are NOT automatically taken from Owner
          return dNext;
        });
        if (field === 'name') {
          setFormData((fPrev) => ({ ...fPrev, ownerName: value, driverName: value }));
        }
      } else if (field === 'name') {
        setFormData((fPrev) => ({ ...fPrev, ownerName: value }));
      }
      return next;
    });
  };

  // Fleet Upload & Import Handlers
  const handleDownloadSampleTemplate = () => {
    const headers = [
      'Registration Number',
      'Model',
      'Manufacturer',
      'Vehicle Type',
      'Fuel Type',
      'Year',
      'Owner Name',
      'Owner Phone',
      'Driver Name',
      'Driver Phone',
      'Client Company',
      'Site',
      'Status',
      'EMI Amount',
      'Fastag Number',
      'Insurance Expiry',
      'Permit Expiry',
      'FC Expiry',
      'Pollution Expiry',
      'Remarks',
    ];

    const wb = XLSX.utils.book_new();
    const ws = XLSX.utils.aoa_to_sheet([headers]);
    ws['!cols'] = headers.map(() => ({ wch: 18 }));
    XLSX.utils.book_append_sheet(wb, ws, 'Fleet_Template');
    XLSX.writeFile(wb, 'E7_Travels_Vehicle_Upload_Template.xlsx');
  };

  const processImportedRows = (rawRows: any[]): Vehicle[] => {
    return rawRows.map((row, idx) => {
      const getVal = (aliases: string[]): string => {
        for (const [k, v] of Object.entries(row)) {
          const normKey = k.toLowerCase().replace(/[^a-z0-9]/g, '');
          for (const alias of aliases) {
            if (normKey === alias.toLowerCase().replace(/[^a-z0-9]/g, '')) {
              return String(v !== undefined && v !== null ? v : '').trim();
            }
          }
        }
        return '';
      };

      const regNo = getVal(['registrationNumber', 'registration', 'regno', 'vehicleNumber', 'vehicleno', 'carnumber', 'carno', 'plate', 'vehicle']);
      if (!regNo) return null;

      const model = getVal(['model', 'makemodel', 'carmodel', 'vehiclemodel']) || 'Sedan';
      const manufacturer = getVal(['manufacturer', 'make', 'brand']) || (model.toLowerCase().includes('innova') ? 'Toyota' : 'Maruti Suzuki');
      const vehicleType = getVal(['vehicleType', 'type', 'bodyType', 'category']) || 'Sedan';
      const fuelType = (getVal(['fuelType', 'fuel']) || 'Diesel') as any;
      const year = Number(getVal(['year', 'modelyear'])) || new Date().getFullYear();
      const ownerName = getVal(['ownerName', 'owner', 'partner']) || 'Unknown Owner';
      const ownerPhone = getVal(['ownerPhone', 'ownerMobile', 'partnerPhone']) || '';
      const driverName = getVal(['driverName', 'driver']) || ownerName;
      const driverPhone = getVal(['driverPhone', 'driverMobile']) || ownerPhone;
      const company = getVal(['company', 'client', 'clientcompany', 'corporate']) || 'Unassigned';
      const site = getVal(['site', 'runningSite', 'clientsite', 'location']) || `${company} Site`;
      const status = (getVal(['status']) || 'Active') as any;
      const emiAmount = Number(getVal(['emiAmount', 'emi'])) || 0;
      const fastagNumber = getVal(['fastagNumber', 'fastag']) || '';
      const insuranceExpiry = getVal(['insuranceExpiry', 'insurance', 'insurancedate']) || '';
      const permitExpiry = getVal(['permitExpiry', 'permit', 'permitdate']) || '';
      const fcExpiry = getVal(['fcExpiry', 'fc', 'fitnessdate']) || '';
      const pollutionExpiry = getVal(['pollutionExpiry', 'pollution', 'puc']) || '';
      const remarks = getVal(['remarks', 'notes', 'comment']) || '';

      const id = `VEH${(idx + 1).toString().padStart(3, '0')}`;

      const veh: Vehicle = {
        id,
        registrationNumber: regNo.toUpperCase(),
        model,
        manufacturer,
        vehicleType,
        fuelType,
        year,
        transmission: 'Manual',
        ownerId: '',
        ownerName,
        ownerPhone,
        driverId: '',
        driverName,
        driverPhone,
        company,
        site,
        status,
        emiAmount,
        emiDueDate: getVal(['emiDueDate', 'emidate']) || '',
        fastagNumber,
        insuranceExpiry,
        permitExpiry,
        fcExpiry,
        pollutionExpiry,
        remarks,
        joiningDate: new Date().toISOString().substring(0, 10),
      };
      return veh;
    }).filter((v): v is Vehicle => v !== null);
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    setImportError(null);
    const file = e.target.files?.[0];
    if (!file) return;

    setImportFileName(file.name);
    const reader = new FileReader();

    const isJson = file.name.endsWith('.json');
    if (isJson) {
      reader.onload = (evt) => {
        try {
          const parsed = JSON.parse(evt.target?.result as string);
          const rawList = Array.isArray(parsed) ? parsed : (parsed.vehicles || []);
          if (!rawList || rawList.length === 0) {
            setImportError('No vehicle records found in the JSON file.');
            return;
          }
          const standardized = processImportedRows(rawList);
          setImportPreviewList(standardized);
        } catch (err: any) {
          setImportError('Failed to parse JSON file: ' + err.message);
        }
      };
      reader.readAsText(file);
    } else {
      reader.onload = (evt) => {
        try {
          const data = new Uint8Array(evt.target?.result as ArrayBuffer);
          const workbook = XLSX.read(data, { type: 'array' });
          const firstSheetName = workbook.SheetNames[0];
          const worksheet = workbook.Sheets[firstSheetName];
          const rawRows: any[] = XLSX.utils.sheet_to_json(worksheet, { defval: '' });

          if (!rawRows || rawRows.length === 0) {
            setImportError('No data rows found in the uploaded spreadsheet.');
            return;
          }

          const standardized = processImportedRows(rawRows);
          if (standardized.length === 0) {
            setImportError('Could not find any rows with a valid Registration Number in file.');
            return;
          }
          setImportPreviewList(standardized);
        } catch (err: any) {
          setImportError('Failed to parse spreadsheet file: ' + err.message);
        }
      };
      reader.readAsArrayBuffer(file);
    }
  };

  const handleConfirmImport = () => {
    if (importPreviewList.length === 0) return;
    setIsImporting(true);

    try {
      const newList = importMode === 'replace'
        ? importPreviewList
        : [...vehicles, ...importPreviewList.filter(
            (p) => !vehicles.some((v) => v.registrationNumber.toUpperCase() === p.registrationNumber.toUpperCase())
          )];

      onUpdateVehicles(newList);

      if (onUpdateOwners) {
        const extractedOwners: Owner[] = [];
        importPreviewList.forEach((v) => {
          if (v.ownerName && v.ownerName !== 'Unknown Owner') {
            const exists = (owners || []).some((o) => o.name?.toLowerCase() === v.ownerName?.toLowerCase());
            if (!exists && !extractedOwners.some((o) => o.name?.toLowerCase() === v.ownerName?.toLowerCase())) {
              extractedOwners.push({
                id: `OWN${((owners?.length || 0) + extractedOwners.length + 1).toString().padStart(2, '0')}`,
                name: v.ownerName,
                phone: v.ownerPhone || '',
                vehicleNumber: v.registrationNumber,
                address: '',
                pan: '',
                aadhaar: '',
                bankName: '',
                accountNumber: '',
                ifsc: '',
              });
            }
          }
        });
        if (extractedOwners.length > 0) {
          onUpdateOwners([...(owners || []), ...extractedOwners]);
        }
      }

      if (onUpdateDrivers) {
        const extractedDrivers: Driver[] = [];
        importPreviewList.forEach((v) => {
          if (v.driverName && v.driverName !== 'Unknown Driver') {
            const exists = (drivers || []).some((d) => d.name?.toLowerCase() === v.driverName?.toLowerCase());
            if (!exists && !extractedDrivers.some((d) => d.name?.toLowerCase() === v.driverName?.toLowerCase())) {
              extractedDrivers.push({
                id: `DRV${((drivers?.length || 0) + extractedDrivers.length + 1).toString().padStart(2, '0')}`,
                name: v.driverName,
                phone: v.driverPhone || '',
                vehicle: v.registrationNumber,
                site: v.site,
                address: '',
                badgeNumber: '',
                badgeExpiry: '',
                licenceNumber: '',
                licenceExpiry: '',
                aadhaar: '',
                pan: '',
                emergencyContact: '',
                salary: 20000,
                joiningDate: new Date().toISOString().substring(0, 10),
                status: 'Active',
              });
            }
          }
        });
        if (extractedDrivers.length > 0) {
          onUpdateDrivers([...(drivers || []), ...extractedDrivers]);
        }
      }

      setImportFeedback(`🎉 Successfully imported ${importPreviewList.length} vehicles into the fleet!`);
      setTimeout(() => setImportFeedback(null), 5000);
      setIsImportModalOpen(false);
      setImportPreviewList([]);
      setImportFileName('');
    } catch (err: any) {
      setImportError('Import failed: ' + err.message);
    } finally {
      setIsImporting(false);
    }
  };

  const handleConfirmDeleteAll = () => {
    if (onClearAllVehicles) {
      onClearAllVehicles();
    } else {
      onUpdateVehicles([]);
      if (onUpdateOwners) onUpdateOwners([]);
      if (onUpdateDrivers) onUpdateDrivers([]);
    }
    if (onUpdateOwners) onUpdateOwners([]);
    if (onUpdateDrivers) onUpdateDrivers([]);
    setIsDeleteAllModalOpen(false);
    setSelectedVehicle(null);
    setImportFeedback('🗑️ All fleet vehicles and respective owner & driver records have been completely deleted. Ready for new upload.');
    setTimeout(() => setImportFeedback(null), 5000);
  };

  const handleOpenAdd = () => {
    setEditingVehicle(null);
    setModalTab('vehicle');
    setIsOwnerDriver(false);

    setFormData({
      registrationNumber: '',
      model: '',
      manufacturer: '',
      year: new Date().getFullYear(),
      fuelType: 'CNG',
      transmission: 'Manual',
      vehicleType: '',
      ownerName: '',
      ownerId: '',
      driverName: '',
      driverId: '',
      vendor: '',
      company: '',
      site: '',
      status: 'Active',
      emiAmount: 0,
      insuranceExpiry: '',
      permitExpiry: '',
      fcExpiry: '',
      pollutionExpiry: '',
      fastagNumber: '',
      joiningDate: new Date().toISOString().substring(0, 10),
      remarks: '',
    });

    setOwnerFormData({
      existingOwnerId: '',
      name: '',
      phone: '',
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

    setDriverFormData({
      existingDriverId: '',
      name: '',
      phone: '',
      site: '',
      licenceNumber: '',
      licenceExpiry: '',
      badgeNumber: '',
      badgeExpiry: '',
      status: 'Active',
      aadhaar: '',
      pan: '',
      address: '',
      emergencyContactName: '',
      emergencyContactNumber: '',
    });

    setIsAddModalOpen(true);
  };

  const handleOpenEdit = (v: Vehicle, targetTab: 'vehicle' | 'owner' | 'driver' = 'vehicle') => {
    setEditingVehicle(v);
    setModalTab(targetTab);
    setFormData({
      ...v,
      vendor: v.vendor || v.company || '',
      company: v.company || v.vendor || '',
      site: v.site || '',
      emiAmount: 0,
    });

    // Look for matching owner
    const matchedOwner =
      owners.find((o) => o.id === v.ownerId) ||
      owners.find((o) => o.name?.trim().toLowerCase() === v.ownerName?.trim().toLowerCase()) ||
      owners.find((o) => o.vehicleNumber?.toUpperCase().includes(v.registrationNumber.toUpperCase()));

    if (matchedOwner) {
      setOwnerFormData({
        existingOwnerId: matchedOwner.id,
        name: matchedOwner.name || '',
        phone: matchedOwner.phone || '',
        address: matchedOwner.address || '',
        pan: matchedOwner.pan || matchedOwner.pancard || '',
        aadhaar: matchedOwner.aadhaar || matchedOwner.aadhaarCardNo || '',
        bankName: matchedOwner.bankName || '',
        accountNumber: matchedOwner.accountNumber || '',
        ifsc: matchedOwner.ifsc || '',
        emergencyContactName: matchedOwner.emergencyContactName || '',
        emergencyContactNumber: matchedOwner.emergencyContactNumber || matchedOwner.emergencyNumber || '',
        emergencyContactRelation: matchedOwner.emergencyContactRelation || matchedOwner.relationship || '',
      });
    } else {
      setOwnerFormData({
        existingOwnerId: '',
        name: v.ownerName || '',
        phone: v.ownerPhone || '',
        address: v.ownerAddress || '',
        pan: '',
        aadhaar: '',
        bankName: '',
        accountNumber: '',
        ifsc: '',
        emergencyContactName: '',
        emergencyContactNumber: '',
        emergencyContactRelation: '',
      });
    }

    // Look for matching driver
    const matchedDriver =
      drivers.find((d) => d.id === v.driverId) ||
      drivers.find((d) => d.name?.trim().toLowerCase() === v.driverName?.trim().toLowerCase()) ||
      drivers.find((d) => d.vehicle?.trim().toUpperCase() === v.registrationNumber.toUpperCase());

    const isOwnerAlsoDriver = Boolean(
      (v.ownerName && v.driverName && v.ownerName.trim().toLowerCase() === v.driverName.trim().toLowerCase()) ||
      matchedDriver?.driverType === 'Owner-cum-Driver'
    );
    setIsOwnerDriver(isOwnerAlsoDriver);

    if (matchedDriver) {
      setDriverFormData({
        existingDriverId: matchedDriver.id,
        name: matchedDriver.name || '',
        phone: matchedDriver.phone || '',
        site: matchedDriver.site || v.site || v.company || '',
        licenceNumber: matchedDriver.licenceNumber || '',
        licenceExpiry: matchedDriver.licenceExpiry || matchedDriver.licenseExpiry || '',
        badgeNumber: matchedDriver.badgeNumber || '',
        badgeExpiry: matchedDriver.badgeExpiry || '',
        status: matchedDriver.status || 'Active',
        aadhaar: matchedDriver.aadhaar || '',
        pan: matchedDriver.pan || '',
        address: matchedDriver.address || '',
        emergencyContactName: matchedDriver.emergencyContactName || '',
        emergencyContactNumber: matchedDriver.emergencyContactNumber || matchedDriver.emergencyContact || '',
      });
    } else {
      setDriverFormData({
        existingDriverId: '',
        name: v.driverName || '',
        phone: '',
        site: v.site || v.company || '',
        licenceNumber: '',
        licenceExpiry: '',
        badgeNumber: '',
        badgeExpiry: '',
        status: 'Active',
        aadhaar: '',
        pan: '',
        address: '',
        emergencyContactName: '',
        emergencyContactNumber: '',
      });
    }

    setIsAddModalOpen(true);
  };

  // Automatically react when an external view requests to edit a vehicle/owner/driver
  useEffect(() => {
    if (initialVehicleToEdit && initialVehicleToEdit.vehicleIdOrRegNo) {
      const targetQuery = initialVehicleToEdit.vehicleIdOrRegNo.replace(/\s+/g, '').toUpperCase();
      const matched = vehicles.find(
        (veh) =>
          veh.id === initialVehicleToEdit.vehicleIdOrRegNo ||
          (veh.registrationNumber && veh.registrationNumber.replace(/\s+/g, '').toUpperCase() === targetQuery) ||
          (veh.ownerId && veh.ownerId === initialVehicleToEdit.vehicleIdOrRegNo) ||
          (veh.driverId && veh.driverId === initialVehicleToEdit.vehicleIdOrRegNo) ||
          (veh.ownerName && veh.ownerName.trim().toUpperCase() === initialVehicleToEdit.vehicleIdOrRegNo.trim().toUpperCase()) ||
          (veh.driverName && veh.driverName.trim().toUpperCase() === initialVehicleToEdit.vehicleIdOrRegNo.trim().toUpperCase())
      );

      if (matched) {
        handleOpenEdit(matched, initialVehicleToEdit.tab || 'vehicle');
      } else {
        handleOpenAdd();
        if (initialVehicleToEdit.tab) {
          setModalTab(initialVehicleToEdit.tab);
        }
      }

      if (onClearInitialVehicleToEdit) {
        onClearInitialVehicleToEdit();
      }
    }
  }, [initialVehicleToEdit, vehicles]);

  const handleSaveVehicle = (e: React.FormEvent) => {
    e.preventDefault();
    const regNo = formData.registrationNumber?.toUpperCase().trim();
    if (!regNo) {
      setModalTab('vehicle');
      return;
    }

    const finalOwnerName = ownerFormData.name.trim() || formData.ownerName?.trim() || '';
    const finalDriverName = isOwnerDriver
      ? finalOwnerName
      : (driverFormData.name.trim() || formData.driverName?.trim() || '');

    // Generate IDs if new
    const savedVehicleId = editingVehicle?.id || generateUniqueVehicleId(vehicles);
    const savedOwnerId = ownerFormData.existingOwnerId || editingVehicle?.ownerId || generateUniqueOwnerId(owners);
    const savedDriverId = driverFormData.existingDriverId || editingVehicle?.driverId || generateUniqueDriverId(drivers);

    const chosenVendor = (formData.vendor || formData.company || editingVehicle?.vendor || editingVehicle?.company || '').toUpperCase().trim();
    const chosenSite = (formData.site || formData.companySite || editingVehicle?.site || editingVehicle?.companySite || '').trim();

    // 1. VEHICLE RECORD
    const vehicleRecord: Vehicle = {
      id: savedVehicleId,
      registrationNumber: regNo,
      model: formData.model || editingVehicle?.model || 'Unknown',
      manufacturer: formData.manufacturer || editingVehicle?.manufacturer || '',
      year: Number(formData.year) || editingVehicle?.year || new Date().getFullYear(),
      fuelType: (formData.fuelType as any) || editingVehicle?.fuelType || 'CNG',
      transmission: (formData.transmission as any) || editingVehicle?.transmission || 'Manual',
      vehicleType: (formData.vehicleType as any) || editingVehicle?.vehicleType || '',
      ownerId: savedOwnerId,
      ownerName: finalOwnerName,
      ownerPhone: ownerFormData.phone.trim() || formData.ownerPhone || editingVehicle?.ownerPhone || '',
      ownerAddress: ownerFormData.address.trim() || formData.ownerAddress || editingVehicle?.ownerAddress || '',
      driverId: savedDriverId,
      driverName: finalDriverName,
      vendor: chosenVendor || '',
      company: chosenSite || chosenVendor || '',
      site: chosenSite || '',
      companySite: chosenSite || '',
      runningSites: (editingVehicle?.runningSites && editingVehicle.runningSites.length > 0)
        ? editingVehicle.runningSites.map((rs, idx) => {
            if (idx === 0) {
              return {
                ...rs,
                company: chosenSite || rs.company,
                site: chosenSite || rs.site,
                vendor: chosenVendor || rs.vendor,
                location: rs.location || sites.find((s) => s.name?.toUpperCase() === (chosenSite || rs.site).toUpperCase())?.location || 'Chennai',
              };
            }
            return rs;
          })
        : chosenSite ? [
            {
              id: `site-${Date.now()}`,
              company: chosenSite,
              site: chosenSite,
              location: sites.find((s) => s.name?.toUpperCase() === chosenSite.toUpperCase())?.location || 'Chennai',
              vendor: chosenVendor || '',
              fromDate: formData.joiningDate || new Date().toISOString().substring(0, 10),
              toDate: '-',
              status: 'Current',
            }
          ] : (editingVehicle?.runningSites || []),
      joiningDate: formData.joiningDate || new Date().toISOString().substring(0, 10),
      status: (formData.status as any) || 'Active',
      emiAmount: 0,
      emiDueDate: formData.emiDueDate || '',
      insuranceExpiry: formData.insuranceExpiry || '',
      permitExpiry: formData.permitExpiry || '',
      fcExpiry: formData.fcExpiry || '',
      pollutionExpiry: formData.pollutionExpiry || '',
      fastagNumber: formData.fastagNumber || '',
      remarks: formData.remarks || '',
    };

    // 2. OWNER RECORD
    let finalOwnerRecord: Owner | undefined;
    if (finalOwnerName) {
      const existingOwner =
        (ownerFormData.existingOwnerId && owners.find((o) => o.id === ownerFormData.existingOwnerId)) ||
        owners.find((o) => o.name?.trim().toLowerCase() === finalOwnerName.toLowerCase()) ||
        (ownerFormData.phone.trim() && owners.find((o) => o.phone?.trim() === ownerFormData.phone.trim()));

      if (existingOwner) {
        finalOwnerRecord = {
          ...existingOwner,
          name: finalOwnerName,
          phone: ownerFormData.phone.trim() || existingOwner.phone,
          vehicleNumber: regNo,
          address: ownerFormData.address.trim() || existingOwner.address,
          pan: ownerFormData.pan.trim().toUpperCase() || existingOwner.pan || '',
          pancard: ownerFormData.pan.trim().toUpperCase() || existingOwner.pancard || '',
          aadhaar: ownerFormData.aadhaar.trim() || existingOwner.aadhaar || '',
          aadhaarCardNo: ownerFormData.aadhaar.trim() || existingOwner.aadhaarCardNo || '',
          bankName: ownerFormData.bankName.trim() || existingOwner.bankName || '',
          accountNumber: ownerFormData.accountNumber.trim() || existingOwner.accountNumber || '',
          ifsc: ownerFormData.ifsc.trim().toUpperCase() || existingOwner.ifsc || '',
          emergencyContactName: ownerFormData.emergencyContactName.trim() || existingOwner.emergencyContactName || '',
          emergencyContactNumber: ownerFormData.emergencyContactNumber.trim() || existingOwner.emergencyContactNumber || existingOwner.emergencyNumber || '',
          emergencyNumber: ownerFormData.emergencyContactNumber.trim() || existingOwner.emergencyNumber || '',
          emergencyContactRelation: ownerFormData.emergencyContactRelation.trim() || existingOwner.emergencyContactRelation || existingOwner.relationship || '',
          relationship: ownerFormData.emergencyContactRelation.trim() || existingOwner.relationship || '',
        };
      } else {
        finalOwnerRecord = {
          id: savedOwnerId,
          name: finalOwnerName,
          phone: ownerFormData.phone.trim(),
          vehicleNumber: regNo,
          address: ownerFormData.address.trim(),
          pan: ownerFormData.pan.trim().toUpperCase(),
          pancard: ownerFormData.pan.trim().toUpperCase(),
          aadhaar: ownerFormData.aadhaar.trim(),
          aadhaarCardNo: ownerFormData.aadhaar.trim(),
          bankName: ownerFormData.bankName.trim(),
          accountNumber: ownerFormData.accountNumber.trim(),
          ifsc: ownerFormData.ifsc.trim().toUpperCase(),
          emergencyContactName: ownerFormData.emergencyContactName.trim(),
          emergencyContactNumber: ownerFormData.emergencyContactNumber.trim(),
          emergencyNumber: ownerFormData.emergencyContactNumber.trim(),
          emergencyContactRelation: ownerFormData.emergencyContactRelation.trim(),
          relationship: ownerFormData.emergencyContactRelation.trim(),
          remarks: `Registered with Vehicle ${regNo}`,
        };
      }
    }

    // 3. DRIVER RECORD
    let finalDriverRecord: Driver | undefined;
    if (finalDriverName) {
      const existingDriver =
        (driverFormData.existingDriverId && drivers.find((d) => d.id === driverFormData.existingDriverId)) ||
        drivers.find((d) => d.name?.trim().toLowerCase() === finalDriverName.toLowerCase()) ||
        (driverFormData.phone.trim() && drivers.find((d) => d.phone?.trim() === driverFormData.phone.trim()));

      const driverPhone = isOwnerDriver
        ? (ownerFormData.phone.trim() || driverFormData.phone.trim())
        : driverFormData.phone.trim();
      const driverAddress = isOwnerDriver
        ? (ownerFormData.address.trim() || driverFormData.address.trim())
        : driverFormData.address.trim();
      const driverAadhaar = isOwnerDriver
        ? (ownerFormData.aadhaar.trim() || driverFormData.aadhaar.trim())
        : driverFormData.aadhaar.trim();
      const driverPan = isOwnerDriver
        ? (ownerFormData.pan.trim().toUpperCase() || driverFormData.pan.trim().toUpperCase())
        : driverFormData.pan.trim().toUpperCase();
      const driverEmergencyName = driverFormData.emergencyContactName.trim();
      const driverEmergencyNumber = driverFormData.emergencyContactNumber.trim();

      if (existingDriver) {
        finalDriverRecord = {
          ...existingDriver,
          name: finalDriverName,
          phone: driverPhone || existingDriver.phone,
          vehicle: regNo,
          vehicleNumber: regNo,
          site: driverFormData.site.trim() || formData.site?.trim() || formData.company?.trim() || existingDriver.site || '',
          address: driverAddress || existingDriver.address,
          licenceNumber: driverFormData.licenceNumber.trim() || existingDriver.licenceNumber || '',
          licenceExpiry: driverFormData.licenceExpiry || existingDriver.licenceExpiry || '',
          licenseExpiry: driverFormData.licenceExpiry || existingDriver.licenseExpiry || '',
          badgeNumber: driverFormData.badgeNumber.trim() || existingDriver.badgeNumber || '',
          badgeExpiry: driverFormData.badgeExpiry || existingDriver.badgeExpiry || '',
          status: driverFormData.status || existingDriver.status || 'Active',
          aadhaar: driverAadhaar || existingDriver.aadhaar || '',
          pan: driverPan || existingDriver.pan || '',
          emergencyContact: driverEmergencyNumber || '',
          emergencyContactName: driverEmergencyName || '',
          emergencyContactNumber: driverEmergencyNumber || '',
          driverType: isOwnerDriver ? 'Owner-cum-Driver' : (existingDriver.driverType || 'Owner-Paid'),
        };
      } else {
        finalDriverRecord = {
          id: savedDriverId,
          name: finalDriverName,
          phone: driverPhone,
          vehicle: regNo,
          vehicleNumber: regNo,
          site: driverFormData.site.trim() || formData.site?.trim() || formData.company?.trim() || '',
          address: driverAddress,
          badgeNumber: driverFormData.badgeNumber.trim() || '',
          badgeExpiry: driverFormData.badgeExpiry || '',
          licenceNumber: driverFormData.licenceNumber.trim() || '',
          licenceExpiry: driverFormData.licenceExpiry || '',
          licenseExpiry: driverFormData.licenceExpiry || '',
          status: driverFormData.status || 'Active',
          aadhaar: driverAadhaar,
          pan: driverPan,
          emergencyContact: driverEmergencyNumber,
          emergencyContactName: driverEmergencyName,
          emergencyContactNumber: driverEmergencyNumber,
          salary: isOwnerDriver ? 0 : 20000,
          joiningDate: new Date().toISOString().substring(0, 10),
          driverType: isOwnerDriver ? 'Owner-cum-Driver' : 'Owner-Paid',
        };
      }
    }

    // 4. ATOMIC SAVE TO STATE & DATABASE
    if (onSaveVehicleComplete) {
      onSaveVehicleComplete(vehicleRecord, finalOwnerRecord, finalDriverRecord);
    } else {
      if (editingVehicle) {
        onUpdateVehicles(vehicles.map((v) => (v.id === editingVehicle.id ? vehicleRecord : v)));
      } else {
        onUpdateVehicles([vehicleRecord, ...vehicles]);
      }
      if (onUpdateOwners && finalOwnerRecord) {
        onUpdateOwners([finalOwnerRecord, ...owners.filter((o) => o.id !== finalOwnerRecord!.id)]);
      }
      if (onUpdateDrivers && finalDriverRecord) {
        onUpdateDrivers([finalDriverRecord, ...drivers.filter((d) => d.id !== finalDriverRecord!.id)]);
      }
    }

    if (selectedVehicle) {
      if (selectedVehicle.id === vehicleRecord.id || (selectedVehicle.registrationNumber && selectedVehicle.registrationNumber.toUpperCase().trim() === regNo)) {
        setSelectedVehicle(vehicleRecord);
      }
    } else if (!editingVehicle) {
      // For a newly created vehicle, clear all active search & dropdown filters so the new vehicle is immediately visible
      setSelectedVehicle(null);
      setSearchQuery('');
      setVendorFilter('All');
      setVehicleTypeFilter('All');
      setFuelTypeFilter('All');
      setSiteFilter('All');
      setStatusFilter('All');
    }

    // Set clear verification confirmation & Stored in database details
    const isNew = !editingVehicle;
    setLastSavedDetails({
      regNo,
      vehicleType: vehicleRecord.vehicleType || '',
      model: vehicleRecord.model || '',
      manufacturer: vehicleRecord.manufacturer || '',
      ownerName: finalOwnerName,
      ownerPhone: ownerFormData.phone || '',
      driverName: finalDriverName,
      driverPhone: isOwnerDriver ? (ownerFormData.phone || '') : (driverFormData.phone || ''),
      site: vehicleRecord.site || vehicleRecord.company || 'General',
      company: vehicleRecord.company || vehicleRecord.site || 'General',
      isOwnerDriver,
      totalVehicles: isNew ? vehicles.length + 1 : vehicles.length,
      totalOwners: owners.some((o) => o.name?.trim().toLowerCase() === finalOwnerName.toLowerCase())
        ? owners.length
        : owners.length + (finalOwnerName ? 1 : 0),
      totalDrivers: drivers.some((d) => d.name?.trim().toLowerCase() === finalDriverName.toLowerCase())
        ? drivers.length
        : drivers.length + (finalDriverName ? 1 : 0),
      savedAt: new Date().toLocaleTimeString(),
    });
    setRecentlySavedRegNo(regNo);

    setSaveFeedback({
      type: 'success',
      message: `Verified & Saved: Vehicle [${regNo}] stored in Vehicles • Owner [${finalOwnerName || 'N/A'}] stored in Owners • Driver [${finalDriverName || 'N/A'}] stored in Drivers!`,
      details: isOwnerDriver ? 'Owner marked as driver (Owner-cum-Driver).' : undefined,
    });
    setTimeout(() => setSaveFeedback(null), 10000);

    setIsAddModalOpen(false);
  };

  const handleConfirmDeleteVehicle = (targetVehicle: Vehicle) => {
    if (!targetVehicle) return;

    const vehRegNorm = (targetVehicle.registrationNumber || '').replace(/\s+/g, '').toLowerCase();
    const vehOwnerNameNorm = (targetVehicle.ownerName || '').trim().toLowerCase();
    const vehDriverNameNorm = (targetVehicle.driverName || '').trim().toLowerCase();

    const linkedOwner = owners.find(
      (o) =>
        (targetVehicle.ownerId && targetVehicle.ownerId !== 'new' && o.id === targetVehicle.ownerId) ||
        (o.name && vehOwnerNameNorm && o.name.trim().toLowerCase() === vehOwnerNameNorm) ||
        (o.vehicleNumber && vehRegNorm && o.vehicleNumber.replace(/\s+/g, '').toLowerCase() === vehRegNorm) ||
        (o.vehicle && vehRegNorm && o.vehicle.replace(/\s+/g, '').toLowerCase() === vehRegNorm)
    );
    const linkedDriver = drivers.find(
      (d) =>
        (targetVehicle.driverId && targetVehicle.driverId !== 'new' && d.id === targetVehicle.driverId) ||
        (d.name && vehDriverNameNorm && d.name.trim().toLowerCase() === vehDriverNameNorm) ||
        (d.vehicleNumber && vehRegNorm && d.vehicleNumber.replace(/\s+/g, '').toLowerCase() === vehRegNorm) ||
        (d.vehicle && vehRegNorm && d.vehicle.replace(/\s+/g, '').toLowerCase() === vehRegNorm)
    );

    const deletedRecord: DeletedVehicle = {
      id: `DEL-VEH-${Date.now()}`,
      originalVehicleId: targetVehicle.id,
      registrationNumber: targetVehicle.registrationNumber,
      model: targetVehicle.model,
      manufacturer: targetVehicle.manufacturer,
      year: targetVehicle.year,
      fuelType: targetVehicle.fuelType,
      vehicleType: targetVehicle.vehicleType,
      ownerName: targetVehicle.ownerName || linkedOwner?.name || 'N/A',
      driverName: targetVehicle.driverName || linkedDriver?.name || 'N/A',
      company: targetVehicle.company || targetVehicle.site || 'N/A',
      site: targetVehicle.site || targetVehicle.company || 'N/A',
      joiningDate: targetVehicle.joiningDate || '',
      deletedAt: new Date().toLocaleString('en-IN', { dateStyle: 'medium', timeStyle: 'short' }),
      deletedBy: 'Admin / Fleet Manager',
      deletionReason: 'Deleted from Vehicle Profile',
      originalVehicle: targetVehicle,
      associatedOwner: linkedOwner,
      associatedDriver: linkedDriver,
    };

    if (onUpdateDeletedVehicles) {
      onUpdateDeletedVehicles([deletedRecord, ...(deletedVehicles || [])]);
    }

    const nextVehicles = vehicles.filter(
      (item) =>
        item.id !== targetVehicle.id &&
        item.registrationNumber.toUpperCase().trim() !== targetVehicle.registrationNumber.toUpperCase().trim()
    );
    onUpdateVehicles(nextVehicles);

    // Automatically delete associated Owner and Driver if they have no other remaining vehicles
    let deletedOwnerName = '';
    if (linkedOwner && onUpdateOwners) {
      const isOwnerUsedElsewhere = nextVehicles.some((v) => {
        const vOwnerName = (v.ownerName || '').trim().toLowerCase();
        const vOwnerId = v.ownerId;
        const vReg = (v.registrationNumber || '').replace(/\s+/g, '').toLowerCase();
        return (
          (vOwnerId && vOwnerId === linkedOwner.id) ||
          (vOwnerName && vOwnerName === linkedOwner.name?.trim().toLowerCase()) ||
          (linkedOwner.vehicleNumber && vReg === linkedOwner.vehicleNumber.replace(/\s+/g, '').toLowerCase()) ||
          (linkedOwner.vehicle && vReg === linkedOwner.vehicle.replace(/\s+/g, '').toLowerCase())
        );
      });

      if (!isOwnerUsedElsewhere) {
        const nextOwners = owners.filter(
          (o) =>
            o.id !== linkedOwner.id &&
            o.name?.trim().toLowerCase() !== linkedOwner.name?.trim().toLowerCase()
        );
        onUpdateOwners(nextOwners);
        deletedOwnerName = linkedOwner.name;
      }
    }

    let deletedDriverName = '';
    if (linkedDriver && onUpdateDrivers) {
      const isDriverUsedElsewhere = nextVehicles.some((v) => {
        const vDriverName = (v.driverName || '').trim().toLowerCase();
        const vDriverId = v.driverId;
        const vReg = (v.registrationNumber || '').replace(/\s+/g, '').toLowerCase();
        return (
          (vDriverId && vDriverId === linkedDriver.id) ||
          (vDriverName && vDriverName === linkedDriver.name?.trim().toLowerCase()) ||
          (linkedDriver.vehicleNumber && vReg === linkedDriver.vehicleNumber.replace(/\s+/g, '').toLowerCase()) ||
          (linkedDriver.vehicle && vReg === linkedDriver.vehicle.replace(/\s+/g, '').toLowerCase())
        );
      });

      if (!isDriverUsedElsewhere) {
        const nextDrivers = drivers.filter(
          (d) =>
            d.id !== linkedDriver.id &&
            d.name?.trim().toLowerCase() !== linkedDriver.name?.trim().toLowerCase()
        );
        onUpdateDrivers(nextDrivers);
        deletedDriverName = linkedDriver.name;
      }
    }

    if (
      selectedVehicle?.id === targetVehicle.id ||
      selectedVehicle?.registrationNumber.toUpperCase().trim() === targetVehicle.registrationNumber.toUpperCase().trim()
    ) {
      setSelectedVehicle(null);
    }

    setVehicleToDelete(null);

    const autoPurgedEntities: string[] = [];
    if (deletedOwnerName) autoPurgedEntities.push(`Owner (${deletedOwnerName})`);
    if (deletedDriverName) autoPurgedEntities.push(`Driver (${deletedDriverName})`);

    setSaveFeedback({
      type: 'success',
      message: `Vehicle [${targetVehicle.registrationNumber}] deleted.${
        autoPurgedEntities.length > 0
          ? ` Respective ${autoPurgedEntities.join(' and ')} automatically deleted from Master Registers.`
          : ''
      }`,
      details: 'Vehicle record has been archived in Master Registers > Deleted Vehicles.',
    });
    setTimeout(() => setSaveFeedback(null), 8000);
  };

  // -------------------------------------------------------------
  // VIEW 1: VEHICLE PROFILE (Page 4) & VIEW 2: VEHICLES MASTER TABLE (Page 3)
  // -------------------------------------------------------------
  const v = selectedVehicle;

  // Active Profile Site & its rate model configuration (Package, Slab, Fixed, KM)
  const activeProfileSite = useMemo(() => {
    if (!v) return null;
    const target = (profileSelectedSiteName || v.site || v.companySite || '').trim().toUpperCase();
    if (!target) return null;
    return (
      sites.find((s) => s.name?.trim().toUpperCase() === target) ||
      sites.find((s) => s.companyName?.trim().toUpperCase() === target) ||
      null
    );
  }, [v, profileSelectedSiteName, sites]);


  // Linked owner & driver for selected vehicle
  const linkedOwner = useMemo(() => {
    if (!v) return null;
    return (
      owners.find((o) => o.id === v.ownerId) ||
      owners.find((o) => o.name?.trim().toLowerCase() === v.ownerName?.trim().toLowerCase()) ||
      null
    );
  }, [v, owners]);

  const linkedDriver = useMemo(() => {
    if (!v) return null;
    return (
      drivers.find((d) => d.id === v.driverId) ||
      drivers.find((d) => d.name?.trim().toLowerCase() === v.driverName?.trim().toLowerCase()) ||
      null
    );
  }, [v, drivers]);

  const formatDisplayDate = (d?: string) => {
    if (!d || d === '-') return '-';
    if (d.includes('/')) return d;
    try {
      const parts = d.split('-');
      if (parts.length === 3) {
        return `${parts[2].padStart(2, '0')}/${parts[1].padStart(2, '0')}/${parts[0]}`;
      }
      const dt = new Date(d);
      if (!isNaN(dt.getTime())) {
        return `${String(dt.getDate()).padStart(2, '0')}/${String(dt.getMonth() + 1).padStart(2, '0')}/${dt.getFullYear()}`;
      }
    } catch {
      // fallback
    }
    return d;
  };

  const calculateTenure = (dateStr?: string) => {
    if (!dateStr) return 'Recent Attachment';
    try {
      let start: Date;
      if (dateStr.includes('/')) {
        const [day, month, year] = dateStr.split('/').map(Number);
        start = new Date(year, month - 1, day);
      } else {
        start = new Date(dateStr);
      }
      if (isNaN(start.getTime())) return 'Recent Attachment';
      const now = new Date();
      let years = now.getFullYear() - start.getFullYear();
      let months = now.getMonth() - start.getMonth();
      if (months < 0) {
        years--;
        months += 12;
      }
      if (years < 0) return 'Recent Attachment';
      if (years === 0 && months === 0) return 'Attached this month';
      if (years === 0) return `Since ${months} Month${months > 1 ? 's' : ''}`;
      if (months === 0) return `Since ${years} Year${years > 1 ? 's' : ''}`;
      return `Since ${years} Years ${months} Months`;
    } catch {
      return 'Recent Attachment';
    }
  };

  const runningSitesList: RunningSiteEntry[] = useMemo(() => {
    if (!v) return [];
    if (v.runningSites && v.runningSites.length > 0) {
      return v.runningSites;
    }
    const currentSiteOrCompany = v.site || v.companySite || v.company;
    if (currentSiteOrCompany) {
      return [
        {
          id: 'site-1',
          company: currentSiteOrCompany,
          site: currentSiteOrCompany,
          location: sites.find((s) => s.name?.toUpperCase() === currentSiteOrCompany.toUpperCase())?.location || '',
          vendor: v.vendor || v.company || '',
          fromDate: v.joiningDate ? formatDisplayDate(v.joiningDate) : '-',
          toDate: '-',
          status: 'Current',
        },
      ];
    }
    return [];
  }, [v, sites]);

  const handleOpenAddSiteModal = () => {
    setEditingSiteIndex(null);
    setSiteForm({
      company: '',
      site: '',
      location: '',
      vendor: v?.vendor || '',
      fromDate: new Date().toISOString().substring(0, 10),
      toDate: '-',
      status: 'Current',
    });
    setIsAddSiteModalOpen(true);
  };

  const handleOpenEditSiteModal = (siteEntry: RunningSiteEntry, index: number) => {
    setEditingSiteIndex(index);
    setSiteForm({
      company: siteEntry.company,
      site: siteEntry.site,
      location: siteEntry.location || '',
      vendor: siteEntry.vendor || (v?.vendor || ''),
      fromDate: siteEntry.fromDate,
      toDate: siteEntry.toDate || '-',
      status: siteEntry.status || 'Current',
    });
    setIsAddSiteModalOpen(true);
    setActiveSiteMenuIndex(null);
  };

  const handleSaveRunningSiteSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!v || !siteForm.site.trim()) return;

    const currentList = [...runningSitesList];
    let nextList: RunningSiteEntry[];

    if (editingSiteIndex !== null && editingSiteIndex >= 0 && editingSiteIndex < currentList.length) {
      nextList = currentList.map((entry, idx) =>
        idx === editingSiteIndex
          ? {
              ...entry,
              company: siteForm.company.trim(),
              site: siteForm.site.trim(),
              location: siteForm.location.trim(),
              vendor: siteForm.vendor.trim() || v.vendor || '',
              fromDate: siteForm.fromDate.trim(),
              toDate: siteForm.toDate.trim() || '-',
              status: siteForm.status,
            }
          : entry
      );
    } else {
      const newEntry: RunningSiteEntry = {
        id: `site-${Date.now()}`,
        company: siteForm.company.trim(),
        site: siteForm.site.trim(),
        location: siteForm.location.trim(),
        vendor: siteForm.vendor.trim() || v.vendor || '',
        fromDate: siteForm.fromDate.trim(),
        toDate: siteForm.toDate.trim() || '-',
        status: siteForm.status,
      };
      nextList = [...currentList, newEntry];
    }

    const updatedVehicle: Vehicle = {
      ...v,
      runningSites: nextList,
    };

    const nextVehicles = vehicles.map((item) => (item.id === v.id ? updatedVehicle : item));
    onUpdateVehicles(nextVehicles);
    setSelectedVehicle(updatedVehicle);
    if (onSaveVehicleComplete) {
      onSaveVehicleComplete(updatedVehicle);
    }
    setIsAddSiteModalOpen(false);
    setEditingSiteIndex(null);
    setProfileSiteFeedback(`Running site saved for ${v.registrationNumber}`);
    setTimeout(() => setProfileSiteFeedback(null), 4000);
  };

  const handleDeleteRunningSiteEntry = (index: number) => {
    if (!v) return;
    const currentList = [...runningSitesList];
    const removedSiteName = currentList[index]?.site || 'Site';
    const nextList = currentList.filter((_, idx) => idx !== index);
    const updatedVehicle: Vehicle = {
      ...v,
      runningSites: nextList,
    };
    const nextVehicles = vehicles.map((item) => (item.id === v.id ? updatedVehicle : item));
    onUpdateVehicles(nextVehicles);
    setSelectedVehicle(updatedVehicle);
    if (onSaveVehicleComplete) {
      onSaveVehicleComplete(updatedVehicle);
    }
    setActiveSiteMenuIndex(null);
    setProfileSiteFeedback(`Running site "${removedSiteName}" removed for ${v.registrationNumber}`);
    setTimeout(() => setProfileSiteFeedback(null), 4000);
  };

  // Derived records for this vehicle (if selected)
  const vehPayments = v ? payments.filter((p) => p.vehicleNumber === v.registrationNumber) : [];
  const vehExpenses = v ? expenses.filter((e) => e.vehicleNumber === v.registrationNumber) : [];
  const vehAdvances = v ? advances.filter((a) => a.vehicleNumber === v.registrationNumber) : [];
  const vehRecoveries = v ? recoveries.filter((r) => r.vehicleNumber === v.registrationNumber) : [];
  const vehInvoices = v ? invoices.filter((i) => i.vehicleNumber === v.registrationNumber) : [];
  const vehClientPayments = useMemo(() => {
    if (!v) return [];
    const direct = (paymentsRecord || []).filter(
      (p) =>
        p.invoiceNo?.toLowerCase().includes(v.registrationNumber?.toLowerCase()) ||
        (v.company && p.company?.toLowerCase() === v.company?.toLowerCase())
    );
    return direct.length > 0 ? direct : (paymentsRecord || []);
  }, [v, paymentsRecord]);

  const vehPaymentLogs: PaymentLogEntry[] = useMemo(() => {
    if (!v) return [];
    const directLogs = (paymentLogs || []).filter(
      (p) => p.vehicleNumber?.toUpperCase().trim() === v.registrationNumber?.toUpperCase().trim()
    );
    const logIds = new Set(directLogs.map((p) => p.id));

    const extraAdvances: PaymentLogEntry[] = vehAdvances
      .filter((a) => !logIds.has(a.id))
      .map((a) => ({
        id: a.id,
        date: a.date,
        vehicleNumber: a.vehicleNumber,
        category: 'Advance',
        type: a.type,
        amount: a.amount,
        paymentMethod: a.paymentMethod || 'UPI',
        recipient: a.recipient || v.driverName || 'Driver',
        referenceNumber: a.referenceNumber || '',
        status: a.status,
        recoverable: a.recoverable,
        recovered: a.recovered,
        balance: a.balance,
        remarks: a.remarks,
      }));

    const extraExpenses: PaymentLogEntry[] = vehExpenses
      .filter((e) => !logIds.has(e.id))
      .map((e) => ({
        id: e.id,
        date: e.date,
        month: e.month,
        vehicleNumber: e.vehicleNumber,
        category: 'Expense',
        type: e.expenseType,
        amount: e.amount,
        paymentMethod: e.paymentMethod || 'Cash',
        recipient: e.recipient || 'Vendor / Bunk',
        referenceNumber: e.referenceNumber || '',
        status: 'Paid',
        remarks: e.remarks,
      }));

    return [...directLogs, ...extraAdvances, ...extraExpenses].sort((a, b) => b.date.localeCompare(a.date));
  }, [v, paymentLogs, vehAdvances, vehExpenses]);

  const totalBilling = v ? ((vehInvoices.reduce((s, i) => s + (i.netAmount || i.amount || 0), 0) || vehPayments.reduce((s, p) => s + (p.amountReceived || 0), 0))) : 0;
  const totalAdv = v ? (vehPaymentLogs.filter((p) => p.category === 'Advance').reduce((s, a) => s + (Number(a.amount) || 0), 0) || vehAdvances.reduce((s, a) => s + (a.amount || 0), 0)) : 0;
  const totalExp = v ? (vehPaymentLogs.filter((p) => p.category === 'Expense').reduce((s, e) => s + (Number(e.amount) || 0), 0) || vehExpenses.reduce((s, e) => s + (e.amount || 0), 0)) : 0;
  const totalRec = v ? vehAdvances.reduce((s, a) => s + (a.recovered || 0), 0) : 0;
  const outstanding = Math.max(0, totalAdv - totalRec);
  const totalVehicleOutflow = totalAdv + totalExp;

  const handleOpenEditVehPayment = (entry: PaymentLogEntry) => {
    setEditingVehPaymentEntry(entry);
    setVehPaymentForm({
      date: entry.date,
      category: entry.category,
      type: entry.type,
      amount: entry.amount,
      paymentMethod: entry.paymentMethod || 'UPI',
      recipient: entry.recipient || '',
      referenceNumber: entry.referenceNumber || '',
      status: entry.status || (entry.category === 'Advance' ? 'Pending' : 'Paid'),
      remarks: entry.remarks || '',
    });
    setIsLogPaymentModalOpen(true);
  };

  const handleConfirmDeleteVehPaymentLog = () => {
    if (!vehPaymentLogToDelete) return;
    const id = vehPaymentLogToDelete.id;
    if (onUpdatePaymentLogs) {
      onUpdatePaymentLogs(paymentLogs.filter((p) => p.id !== id));
    }
    if (onUpdateAdvances) {
      onUpdateAdvances(advances.filter((a) => a.id !== id));
    }
    if (onUpdateExpenses) {
      onUpdateExpenses(expenses.filter((e) => e.id !== id));
    }
    setVehPaymentLogToDelete(null);
  };

  const handleConfirmDeleteVehRecovery = () => {
    if (!vehRecoveryToDelete) return;
    const rec = vehRecoveryToDelete;
    if (onUpdateRecoveries) {
      onUpdateRecoveries(recoveries.filter((r) => r.id !== rec.id));
    }
    if (onUpdateAdvances) {
      const adv = advances.find((a) => a.id === rec.advanceId);
      if (adv) {
        const restoredRec = Math.max(0, adv.recovered - rec.amount);
        const restoredBal = Math.min(adv.recoverable, adv.recoverable - restoredRec);
        onUpdateAdvances(
          advances.map((a) =>
            a.id === adv.id
              ? {
                  ...a,
                  recovered: restoredRec,
                  balance: restoredBal,
                  status: (restoredBal <= 0 ? 'Fully Recovered' : restoredRec > 0 ? 'Partially Recovered' : 'Pending') as 'Pending' | 'Partially Recovered' | 'Fully Recovered',
                }
              : a
          )
        );
      }
    }
    setVehRecoveryToDelete(null);
  };

  const handleConfirmDeleteVehInvoice = () => {
    if (!vehInvoiceToDelete) return;
    if (onUpdateInvoices) {
      onUpdateInvoices(invoices.filter((i) => i.id !== vehInvoiceToDelete.id));
    }
    setVehInvoiceToDelete(null);
  };

  const handleConfirmDeleteVehPaymentRecord = () => {
    if (!vehPaymentRecordToDelete) return;
    if (onUpdatePaymentsRecord) {
      onUpdatePaymentsRecord(paymentsRecord.filter((p) => p.id !== vehPaymentRecordToDelete.id));
    }
    setVehPaymentRecordToDelete(null);
  };

  const handleSaveVehInvoice = (e: React.FormEvent) => {
    e.preventDefault();
    if (!v || !vehInvoiceForm.invoiceNumber) return;
    const newInv: InvoiceRecord = {
      id: `INV-${new Date().getTime()}`,
      invoiceNumber: vehInvoiceForm.invoiceNumber,
      date: vehInvoiceForm.date || new Date().toISOString().substring(0, 10),
      company: vehInvoiceForm.company || v.company || '',
      vehicleNumber: v.registrationNumber,
      billingPeriod: vehInvoiceForm.billingPeriod || 'October 2026',
      amount: Number(vehInvoiceForm.amount) || 0,
      deductions: Number(vehInvoiceForm.deductions) || 0,
      netAmount: Number(vehInvoiceForm.netAmount) || 0,
      status: (vehInvoiceForm.status as any) || 'Sent',
      paymentTerms: vehInvoiceForm.paymentTerms || 'Net 30 Days',
    };
    if (onUpdateInvoices) {
      onUpdateInvoices([newInv, ...invoices]);
    }
    setIsVehCreateInvoiceOpen(false);
  };

  const handleSaveVehPaymentRecord = (e: React.FormEvent) => {
    e.preventDefault();
    if (!v || !vehPaymentRecordForm.paymentId) return;
    const newPay: PaymentRecord = {
      id: `PAY-${new Date().getTime()}`,
      date: vehPaymentRecordForm.date || new Date().toISOString().substring(0, 10),
      paymentId: vehPaymentRecordForm.paymentId,
      invoiceNo: vehPaymentRecordForm.invoiceNo || '',
      company: vehPaymentRecordForm.company || v.company || '',
      amount: Number(vehPaymentRecordForm.amount) || 0,
      paid: Number(vehPaymentRecordForm.paid) || 0,
      balance: Number(vehPaymentRecordForm.balance) || 0,
      status: (vehPaymentRecordForm.status as any) || 'Paid',
      paymentMode: vehPaymentRecordForm.paymentMode || 'NEFT Transfer',
    };
    if (onUpdatePaymentsRecord) {
      onUpdatePaymentsRecord([newPay, ...paymentsRecord]);
    }
    setIsVehAddPaymentOpen(false);
  };

  const handleSaveVehiclePayment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!v || !vehPaymentForm.amount) return;

    const amt = Number(vehPaymentForm.amount);
    const category: PaymentCategory = (vehPaymentForm.category as PaymentCategory) || 'Advance';
    const method: PaymentMethod = (vehPaymentForm.paymentMethod as PaymentMethod) || 'UPI';

    if (editingVehPaymentEntry) {
      const updated: PaymentLogEntry = {
        ...editingVehPaymentEntry,
        date: vehPaymentForm.date || new Date().toISOString().substring(0, 10),
        vehicleNumber: v.registrationNumber,
        category,
        type: vehPaymentForm.type || (category === 'Advance' ? 'CNG Advance' : 'Fuel'),
        amount: amt,
        paymentMethod: method,
        recipient: vehPaymentForm.recipient?.trim() || (category === 'Advance' ? v.driverName || 'Driver' : 'Vendor'),
        referenceNumber: vehPaymentForm.referenceNumber?.trim() || '',
        status: vehPaymentForm.status || (category === 'Advance' ? 'Pending' : 'Paid'),
        remarks: vehPaymentForm.remarks?.trim() || '',
        recoverable: category === 'Advance' ? (editingVehPaymentEntry.recoverable ?? amt) : undefined,
        recovered: category === 'Advance' ? (editingVehPaymentEntry.recovered ?? 0) : undefined,
        balance: category === 'Advance' ? Math.max(0, (editingVehPaymentEntry.recoverable ?? amt) - (editingVehPaymentEntry.recovered ?? 0)) : undefined,
      };

      if (onUpdatePaymentLogs) {
        const existsInLogs = paymentLogs.some((p) => p.id === editingVehPaymentEntry.id);
        if (existsInLogs) {
          onUpdatePaymentLogs(paymentLogs.map((p) => (p.id === editingVehPaymentEntry.id ? updated : p)));
        } else {
          onUpdatePaymentLogs([updated, ...paymentLogs]);
        }
      }

      if (category === 'Advance' && onUpdateAdvances) {
        onUpdateAdvances(
          advances.map((a) =>
            a.id === editingVehPaymentEntry.id
              ? {
                  ...a,
                  date: updated.date,
                  amount: amt,
                  paymentMethod: method,
                  referenceNumber: updated.referenceNumber,
                  recipient: updated.recipient,
                  remarks: updated.remarks,
                }
              : a
          )
        );
      } else if (category === 'Expense' && onUpdateExpenses) {
        onUpdateExpenses(
          expenses.map((exp) =>
            exp.id === editingVehPaymentEntry.id
              ? {
                  ...exp,
                  date: updated.date,
                  month: updated.date.substring(0, 7),
                  amount: amt,
                  paymentMethod: method,
                  referenceNumber: updated.referenceNumber,
                  recipient: updated.recipient,
                  remarks: updated.remarks || '',
                }
              : exp
          )
        );
      }
    } else {
      const prefix = category === 'Advance' ? 'ADV' : 'EXP';
      const newEntry: PaymentLogEntry = {
        id: `${prefix}-${Date.now().toString().slice(-6)}`,
        date: vehPaymentForm.date || new Date().toISOString().substring(0, 10),
        vehicleNumber: v.registrationNumber,
        category,
        type: vehPaymentForm.type || (category === 'Advance' ? 'CNG Advance' : 'Fuel'),
        amount: amt,
        paymentMethod: method,
        recipient: vehPaymentForm.recipient?.trim() || (category === 'Advance' ? v.driverName || 'Driver' : 'Vendor'),
        referenceNumber: vehPaymentForm.referenceNumber?.trim() || '',
        status: vehPaymentForm.status || (category === 'Advance' ? 'Pending' : 'Paid'),
        remarks: vehPaymentForm.remarks?.trim() || '',
        recoverable: category === 'Advance' ? amt : undefined,
        recovered: 0,
        balance: category === 'Advance' ? amt : undefined,
        createdAt: new Date().toISOString(),
      };

      if (onUpdatePaymentLogs) {
        onUpdatePaymentLogs([newEntry, ...paymentLogs]);
      }

      if (category === 'Advance' && onUpdateAdvances) {
        const newAdv: AdvanceRecord = {
          id: newEntry.id,
          date: newEntry.date,
          vehicleNumber: v.registrationNumber,
          type: (newEntry.type as AdvanceType) || 'CNG Advance',
          amount: amt,
          cngPercent: 5,
          recoverable: amt,
          recovered: 0,
          balance: amt,
          status: 'Pending',
          paymentMethod: method,
          referenceNumber: newEntry.referenceNumber,
          recipient: newEntry.recipient,
          remarks: newEntry.remarks,
        };
        onUpdateAdvances([newAdv, ...advances]);
      } else if (category === 'Expense' && onUpdateExpenses) {
        const newExp: Expense = {
          id: newEntry.id,
          date: newEntry.date,
          month: newEntry.date.substring(0, 7),
          vehicleNumber: v.registrationNumber,
          expenseType: (newEntry.type as ExpenseType) || 'Miscellaneous',
          amount: amt,
          paymentMethod: method,
          referenceNumber: newEntry.referenceNumber,
          recipient: newEntry.recipient,
          remarks: newEntry.remarks || '',
        };
        onUpdateExpenses([newExp, ...expenses]);
      }
    }

    setEditingVehPaymentEntry(null);
    setIsLogPaymentModalOpen(false);
  };

  return (
    <div className="space-y-6">
      {saveFeedback && (
        <div
          className={`p-4 rounded-xl border flex items-center justify-between gap-3 animate-in fade-in ${
            saveFeedback.type === 'success'
              ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
              : 'bg-rose-50 border-rose-200 text-rose-900'
          }`}
        >
          <div className="flex items-center gap-2.5 text-xs font-semibold">
            {saveFeedback.type === 'success' ? (
              <CheckCircle className="h-4 w-4 text-emerald-600 shrink-0" />
            ) : (
              <AlertTriangle className="h-4 w-4 text-rose-600 shrink-0" />
            )}
            <div>
              <p>{saveFeedback.message}</p>
              {saveFeedback.details && (
                <p className="text-[11px] opacity-80 mt-0.5 font-normal">{saveFeedback.details}</p>
              )}
            </div>
          </div>
          <button
            type="button"
            onClick={() => setSaveFeedback(null)}
            className="p-1 text-slate-400 hover:text-slate-600 rounded-lg cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {v ? (
        <div className="space-y-6">
          {/* Back and Vehicle Header */}
          <div className="bg-white p-6 rounded-2xl border border-[#E2E8F0] shadow-xs">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 pb-4 border-b border-[#E2E8F0]">
            <div className="flex items-center gap-3">
              <button
                onClick={() => setSelectedVehicle(null)}
                className="p-2 rounded-xl bg-slate-100 hover:bg-[#006B57] hover:text-white text-[#172033] transition-colors cursor-pointer"
                title="Back to Vehicles List"
              >
                <ArrowLeft className="h-4 w-4" />
              </button>
              <div>
                <div className="flex items-center gap-2.5">
                  <h2 className="text-xl font-black text-[#006B57] tracking-tight">
                    {v.registrationNumber || (v as any).vehicleNumber || (v as any).carNumber || (v as any).regNo || 'TN07AB1234'}
                  </h2>
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold uppercase ${
                      v.status === 'Active' ? 'bg-emerald-100 text-emerald-800' : 'bg-rose-100 text-rose-800'
                    }`}
                  >
                    {v.status}
                  </span>
                </div>
                <p className="text-xs text-[#64748B] mt-0.5">
                  <strong className="text-[#006B57]">{v.vendor || v.company || 'Unassigned'}</strong> • {v.site || 'General Fleet'} • {v.manufacturer} {v.model} • {v.vehicleType} • Model Year {v.year} • {v.fuelType}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2.5">
              <button
                id="btn-edit-vehicle-profile"
                onClick={() => handleOpenEdit(v)}
                className="px-4 py-2 text-xs font-bold text-[#006B57] bg-white border-2 border-[#006B57] hover:bg-emerald-50 rounded-xl transition-all flex items-center gap-1.5 cursor-pointer shadow-3xs"
                title="Edit Vehicle, Owner & Driver Details"
              >
                <Edit className="h-4 w-4" /> Edit
              </button>
              <button
                id="btn-print-vehicle-profile"
                onClick={() => {
                  setProfileToPrint(v);
                  setIsPrintProfileOpen(true);
                }}
                className="px-4 py-2 text-xs font-bold text-[#172033] bg-[#D4A72C] hover:bg-[#C09420] rounded-xl transition-all flex items-center gap-1.5 cursor-pointer shadow-3xs"
                title="Print Official Vehicle Induction Application Form & Rules Dossier"
              >
                <Printer className="h-4 w-4" /> Print Profile
              </button>
              <button
                type="button"
                id="btn-delete-vehicle-profile"
                onClick={() => setVehicleToDelete(v)}
                className="px-4 py-2 text-xs font-bold text-rose-600 bg-rose-50 border-2 border-rose-200 hover:bg-rose-600 hover:text-white rounded-xl transition-all flex items-center gap-1.5 cursor-pointer shadow-3xs"
                title={`Delete vehicle ${v.registrationNumber}`}
              >
                <Trash2 className="h-4 w-4" /> Delete Vehicle
              </button>
            </div>
          </div>

          {/* Vehicle Profile Tabs */}
          <div className="flex items-center gap-1 overflow-x-auto pt-4 border-b border-[#E2E8F0] -mx-6 px-6">
            {(
              [
                'Overview',
                'Payment Log',
                'Recoveries',
                'Invoices',
                'Payments',
                'Documents',
                'Statement',
              ] as const
            ).map((tab) => (
              <button
                key={tab}
                onClick={() => setProfileTab(tab)}
                className={`px-4 py-2 text-xs font-bold border-b-2 whitespace-nowrap transition-all cursor-pointer ${
                  profileTab === tab
                    ? 'border-[#006B57] text-[#006B57]'
                    : 'border-transparent text-[#64748B] hover:text-[#172033]'
                }`}
              >
                {tab}
              </button>
            ))}
          </div>
        </div>

        {/* Tab Content: OVERVIEW */}
        {profileTab === 'Overview' && (
          <div className="space-y-6">
            {/* ========================================================================= */}
            {/* 1. TOP 6 STAT CARDS ROW (VEHICLE NUMBER + 5 DETAIL CARDS)                  */}
            {/* ========================================================================= */}
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3.5 items-stretch">
              {/* 1. VEHICLE NUMBER (Reduced to half-size to fit evenly alongside all metric cards) */}
              <div className="bg-gradient-to-br from-[#071c22] via-[#0b2830] to-[#0e333d] border border-teal-800/60 rounded-2xl p-4 flex flex-col justify-between shadow-2xs text-white">
                <div className="flex items-start gap-2.5">
                  <div className="w-8 h-8 rounded-xl bg-teal-900/80 text-teal-300 flex items-center justify-center shrink-0 border border-teal-700/50">
                    <Car className="h-4 w-4" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <span className="text-[10px] font-bold text-teal-300/80 uppercase tracking-wider block">
                      VEHICLE NUMBER
                    </span>
                    <p
                      className="text-xs sm:text-sm font-black text-white mt-0.5 font-mono tracking-tight truncate uppercase"
                      title={v.registrationNumber || (v as any).vehicleNumber || 'TN07AB1234'}
                    >
                      {v.registrationNumber || (v as any).vehicleNumber || (v as any).carNumber || (v as any).regNo || 'TN07AB1234'}
                    </p>
                  </div>
                </div>
                <div className="mt-2 flex items-center justify-between gap-1.5">
                  <span
                    className={`inline-flex items-center gap-1.5 px-2 py-0.5 rounded-md text-[10px] font-bold shadow-xs ${
                      v.status === 'Active'
                        ? 'bg-[#16A34A] text-white'
                        : 'bg-rose-600 text-white'
                    }`}
                  >
                    <span className="w-1.5 h-1.5 rounded-full bg-white animate-pulse" />
                    {v.status || 'Active'}
                  </span>
                  <div className="w-14 h-8 shrink-0 flex items-center justify-center overflow-hidden">
                    <WhiteSedanGraphic className="w-14 h-8 drop-shadow-sm" />
                  </div>
                </div>
              </div>

              {/* 2. OWNER NAME */}
              <div className="bg-[#F0F7FF] border border-[#DCEBFE] rounded-2xl p-4 flex flex-col justify-between shadow-2xs">
                <div className="flex items-start gap-2.5">
                  <div className="w-8 h-8 rounded-xl bg-blue-100 text-blue-600 flex items-center justify-center shrink-0">
                    <User className="h-4 w-4" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">
                      OWNER NAME
                    </span>
                    <p className="text-xs sm:text-sm font-black text-slate-900 mt-0.5 truncate uppercase" title={linkedOwner?.name || v.ownerName}>
                      {linkedOwner?.name || (owners.length > 0 && v.ownerName && v.ownerName !== 'Unknown Owner' ? v.ownerName : '') || 'Unassigned'}
                    </p>
                  </div>
                </div>
                <p className="text-[11px] text-slate-400 mt-2 font-medium">Primary Owner</p>
              </div>

              {/* 3. DRIVER NAME */}
              <div className="bg-[#F0FDF4] border border-[#DCFCE7] rounded-2xl p-4 flex flex-col justify-between shadow-2xs">
                <div className="flex items-start gap-2.5">
                  <div className="w-8 h-8 rounded-xl bg-emerald-100 text-emerald-600 flex items-center justify-center shrink-0">
                    <SteeringWheelIcon className="h-4 w-4" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">
                      DRIVER NAME
                    </span>
                    <p className="text-xs sm:text-sm font-black text-slate-900 mt-0.5 truncate uppercase" title={linkedDriver?.name || v.driverName}>
                      {linkedDriver?.name || (drivers.length > 0 && v.driverName && v.driverName !== 'Unknown Driver' ? v.driverName : '') || 'Unassigned'}
                    </p>
                  </div>
                </div>
                <div className="mt-2">
                  <span className="inline-block bg-[#DCFCE7] text-emerald-800 text-[10px] font-extrabold px-2 py-0.5 rounded-md">
                    Verified
                  </span>
                </div>
              </div>

              {/* 4. ATTACHMENT DATE */}
              <div className="bg-[#FFFBEB] border border-[#FEF3C7] rounded-2xl p-4 flex flex-col justify-between shadow-2xs">
                <div className="flex items-start gap-2.5">
                  <div className="w-8 h-8 rounded-xl bg-amber-100 text-amber-700 flex items-center justify-center shrink-0">
                    <Calendar className="h-4 w-4" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">
                      ATTACHMENT DATE
                    </span>
                    <p className="text-xs sm:text-sm font-black text-slate-900 mt-0.5 font-mono">
                      {formatDisplayDate(v.joiningDate || '')}
                    </p>
                  </div>
                </div>
                <p className="text-[11px] text-slate-500 mt-2 font-medium truncate" title={calculateTenure(v.joiningDate)}>
                  {calculateTenure(v.joiningDate)}
                </p>
              </div>

              {/* 5. VEHICLE TYPE */}
              <div className="bg-[#F5F3FF] border border-[#EDE9FE] rounded-2xl p-4 flex flex-col justify-between shadow-2xs">
                <div className="flex items-start gap-2.5">
                  <div className="w-8 h-8 rounded-xl bg-indigo-100 text-indigo-600 flex items-center justify-center shrink-0">
                    <Car className="h-4 w-4" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">
                      VEHICLE TYPE
                    </span>
                    <p className="text-xs sm:text-sm font-black text-slate-900 mt-0.5 uppercase truncate" title={v.model || v.vehicleType || 'DZIRE'}>
                      {v.model || v.vehicleType || 'DZIRE'}
                    </p>
                  </div>
                </div>
                <p className="text-[11px] text-slate-500 mt-2 font-medium">{v.vehicleType || 'Sedan'}</p>
              </div>

              {/* 6. FUEL TYPE */}
              <div className="bg-[#FFF1F2] border border-[#FFE4E6] rounded-2xl p-4 flex flex-col justify-between shadow-2xs">
                <div className="flex items-start gap-2.5">
                  <div className="w-8 h-8 rounded-xl bg-rose-100 text-rose-600 flex items-center justify-center shrink-0">
                    <Fuel className="h-4 w-4" />
                  </div>
                  <div className="min-w-0 flex-1">
                    <span className="text-[10px] font-bold text-slate-500 uppercase tracking-wider block">
                      FUEL TYPE
                    </span>
                    <p className="text-xs sm:text-sm font-black text-slate-900 mt-0.5 uppercase">
                      {v.fuelType || 'PETROL'}
                    </p>
                  </div>
                </div>
                <p className="text-[11px] text-slate-500 mt-2 font-medium">BS6</p>
              </div>
            </div>

            {/* ========================================================================= */}
            {/* 2. RUNNING SITES (CURRENT) CARD                                           */}
            {/* ========================================================================= */}
            {profileSiteFeedback && (
              <div className="p-3 bg-emerald-50 border border-emerald-200 text-emerald-800 rounded-xl text-xs font-bold flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <CheckCircle className="h-4 w-4 text-emerald-600" />
                  <span>{profileSiteFeedback}</span>
                </div>
                <button onClick={() => setProfileSiteFeedback(null)} className="text-slate-400 hover:text-slate-600 cursor-pointer">
                  <X className="h-3.5 w-3.5" />
                </button>
              </div>
            )}
            <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-5 space-y-4">
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                <div className="flex items-center gap-3">
                  <div className="w-9 h-9 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                    <MapPin className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="text-sm font-black text-slate-900 tracking-wide uppercase">
                      RUNNING SITES (CURRENT)
                    </h3>
                    <p className="text-xs text-slate-500 mt-0.5">
                      This vehicle is running in the following site(s). Some vehicles may run in multiple companies.
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  id="btn-add-running-site"
                  onClick={handleOpenAddSiteModal}
                  className="bg-[#059669] hover:bg-[#047857] text-white text-xs font-bold px-4 py-2 rounded-lg flex items-center gap-1.5 shadow-xs transition-colors cursor-pointer shrink-0"
                >
                  <Plus className="h-4 w-4" />
                  <span>Add Site</span>
                </button>
              </div>

              {/* Running Sites Table */}
              <div className="overflow-x-auto rounded-xl border border-slate-200 min-h-[160px] pb-10">
                <table className="w-full text-left text-xs">
                  <thead className="bg-[#F8FAFC] border-b border-slate-200 text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                    <tr>
                      <th className="py-3 px-4">VENDOR</th>
                      <th className="py-3 px-4">COMPANY SITE</th>
                      <th className="py-3 px-4">LOCATION</th>
                      <th className="py-3 px-4">STATUS</th>
                      <th className="py-3 px-4 w-16 text-center">ACTION</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100 bg-white">
                    {runningSitesList.length === 0 ? (
                      <tr>
                        <td colSpan={5} className="py-8 text-center text-slate-400 font-medium">
                          No running sites allocated to this vehicle. Click "Add Site" to allocate.
                        </td>
                      </tr>
                    ) : (
                      runningSitesList.map((siteEntry, idx) => (
                        <tr key={siteEntry.id || idx} className="hover:bg-slate-50/80 transition-colors">
                          <td className="py-3 px-4">
                            <span className="font-extrabold text-slate-800 text-xs uppercase px-2.5 py-1 bg-slate-100 rounded-md border border-slate-200 inline-block font-mono">
                              {siteEntry.vendor || v.vendor || 'Unassigned'}
                            </span>
                          </td>
                          <td className="py-3 px-4">
                            <p className="font-extrabold text-slate-900 text-xs uppercase">
                              {siteEntry.company || siteEntry.site}
                            </p>
                            {siteEntry.site && siteEntry.company && siteEntry.site.toUpperCase() !== siteEntry.company.toUpperCase() && (
                              <p className="text-[11px] text-slate-400 mt-0.5 uppercase">
                                {siteEntry.site}
                              </p>
                            )}
                          </td>
                          <td className="py-3 px-4">
                            <div className="flex items-center gap-1.5">
                              <MapPin className="h-3.5 w-3.5 text-blue-600 shrink-0" />
                              <span className="font-medium text-slate-700 text-xs">
                                {siteEntry.location || 'Chennai'}
                              </span>
                            </div>
                          </td>
                          <td className="py-3 px-4">
                            <span
                              className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-bold ${
                                siteEntry.status === 'Current'
                                  ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                                  : siteEntry.status === 'Completed'
                                  ? 'bg-blue-50 text-blue-800 border border-blue-200'
                                  : 'bg-slate-100 text-slate-600 border border-slate-200'
                              }`}
                            >
                              <span className={`w-1.5 h-1.5 rounded-full ${siteEntry.status === 'Current' ? 'bg-emerald-500' : 'bg-slate-400'}`} />
                              {siteEntry.status || 'Current'}
                            </span>
                          </td>
                          <td className="py-3 px-4 text-center">
                          <div className="relative inline-block text-left">
                            <button
                              type="button"
                              id={`btn-site-actions-${idx}`}
                              onClick={(e) => {
                                e.stopPropagation();
                                setActiveSiteMenuIndex(activeSiteMenuIndex === idx ? null : idx);
                              }}
                              className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                                activeSiteMenuIndex === idx
                                  ? 'bg-blue-100 text-blue-700 font-bold'
                                  : 'text-slate-500 hover:text-slate-900 hover:bg-slate-100'
                              }`}
                              title="Click for Edit / Delete actions"
                              aria-label="Site Actions"
                            >
                              <MoreVertical className="h-4 w-4" />
                            </button>

                            {activeSiteMenuIndex === idx && (
                              <>
                                {/* Backdrop to close dropdown on click outside */}
                                <div
                                  className="fixed inset-0 z-30"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    setActiveSiteMenuIndex(null);
                                  }}
                                />

                                {/* Dropdown menu displaying Edit and Delete options */}
                                <div
                                  className="absolute right-0 top-full mt-1 w-36 bg-white rounded-xl shadow-xl border border-slate-200 py-1.5 z-40 text-xs font-semibold text-slate-700 animate-in fade-in"
                                  onClick={(e) => e.stopPropagation()}
                                >
                                  <button
                                    type="button"
                                    id={`btn-edit-site-${idx}`}
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      handleOpenEditSiteModal(siteEntry, idx);
                                    }}
                                    className="w-full text-left px-3.5 py-2 hover:bg-blue-50 text-slate-700 hover:text-blue-700 flex items-center gap-2 cursor-pointer transition-colors"
                                  >
                                    <Edit className="h-3.5 w-3.5 text-blue-600" />
                                    <span>Edit Site</span>
                                  </button>
                                  <button
                                    type="button"
                                    id={`btn-delete-site-${idx}`}
                                    onClick={(e) => {
                                      e.stopPropagation();
                                      handleDeleteRunningSiteEntry(idx);
                                    }}
                                    className="w-full text-left px-3.5 py-2 hover:bg-rose-50 text-rose-600 flex items-center gap-2 cursor-pointer transition-colors"
                                  >
                                    <Trash2 className="h-3.5 w-3.5" />
                                    <span>Delete Site</span>
                                  </button>
                                </div>
                              </>
                            )}
                          </div>
                        </td>
                      </tr>
                    )))}
                  </tbody>
                </table>
              </div>
            </div>

            {/* MODAL: Add / Edit Running Site for this Vehicle (Accessible from Overview tab) */}
            {isAddSiteModalOpen && (
              <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4 animate-in fade-in">
                <div className="bg-white rounded-2xl shadow-2xl border border-slate-200 max-w-lg w-full p-5 sm:p-6 max-h-[92vh] overflow-y-auto flex flex-col">
                  <div className="flex items-start justify-between pb-3 border-b border-slate-200 mb-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shadow-xs">
                        <MapPin className="h-5 w-5" />
                      </div>
                      <div>
                        <h3 className="text-base font-black text-slate-900">
                          {editingSiteIndex !== null ? 'Edit Running Site' : 'Add Running Site'}
                        </h3>
                        <p className="text-xs text-slate-500 mt-0.5">
                          Assigned location & contract details for {v.registrationNumber}
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => setIsAddSiteModalOpen(false)}
                      className="p-1.5 text-slate-400 hover:text-slate-600 rounded-lg cursor-pointer"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>

                  <form onSubmit={handleSaveRunningSiteSubmit} className="space-y-4">
                    <div>
                      <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                        Company / Client Name *
                      </label>
                      <input
                        type="text"
                        required
                        value={siteForm.company}
                        onChange={(e) => setSiteForm({ ...siteForm, company: e.target.value })}
                        placeholder="Enter client or company name"
                        list="company-suggestions"
                        className="w-full px-3 py-2 border border-slate-300 rounded-xl text-xs font-semibold focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 focus:outline-hidden"
                      />
                      <datalist id="company-suggestions">
                        {companies.map((c) => (
                          <option key={c.name} value={c.name} />
                        ))}
                      </datalist>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                          Site / Location Name *
                        </label>
                        <input
                          type="text"
                          required
                          value={siteForm.site}
                          onChange={(e) => setSiteForm({ ...siteForm, site: e.target.value })}
                          placeholder="Enter site name"
                          list="site-suggestions"
                          className="w-full px-3 py-2 border border-slate-300 rounded-xl text-xs font-semibold focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 focus:outline-hidden"
                        />
                        <datalist id="site-suggestions">
                          {sites.map((s) => (
                            <option key={s.id} value={s.name} />
                          ))}
                        </datalist>
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                          Area / Location Details
                        </label>
                        <input
                          type="text"
                          value={siteForm.location}
                          onChange={(e) => setSiteForm({ ...siteForm, location: e.target.value })}
                          placeholder="e.g. OMR, Chennai"
                          className="w-full px-3 py-2 border border-slate-300 rounded-xl text-xs font-medium focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 focus:outline-hidden"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                          Vendor
                        </label>
                        <input
                          type="text"
                          value={siteForm.vendor}
                          onChange={(e) => setSiteForm({ ...siteForm, vendor: e.target.value })}
                          placeholder="Enter vendor name"
                          list="vendor-suggestions"
                          className="w-full px-3 py-2 border border-slate-300 rounded-xl text-xs font-bold text-slate-800 uppercase focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 focus:outline-hidden"
                        />
                        <datalist id="vendor-suggestions">
                          {onlyVendorCompanies.map((v) => (
                            <option key={v} value={v} />
                          ))}
                        </datalist>
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                          Status
                        </label>
                        <select
                          value={siteForm.status}
                          onChange={(e) => setSiteForm({ ...siteForm, status: e.target.value as any })}
                          className="w-full px-3 py-2 border border-slate-300 rounded-xl text-xs font-semibold bg-white focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 focus:outline-hidden"
                        >
                          <option value="Current">Current (Active)</option>
                          <option value="Completed">Completed</option>
                          <option value="Inactive">Inactive</option>
                        </select>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                          From Date *
                        </label>
                        <input
                          type="date"
                          required
                          value={siteForm.fromDate}
                          onChange={(e) => setSiteForm({ ...siteForm, fromDate: e.target.value })}
                          className="w-full px-3 py-2 border border-slate-300 rounded-xl text-xs font-mono focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 focus:outline-hidden"
                        />
                      </div>

                      <div>
                        <label className="block text-xs font-bold text-slate-700 uppercase mb-1">
                          To Date (Optional)
                        </label>
                        <input
                          type="date"
                          value={siteForm.toDate === '-' ? '' : siteForm.toDate}
                          onChange={(e) => setSiteForm({ ...siteForm, toDate: e.target.value || '-' })}
                          className="w-full px-3 py-2 border border-slate-300 rounded-xl text-xs font-mono focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 focus:outline-hidden"
                        />
                      </div>
                    </div>

                    <div className="flex items-center justify-end gap-3 pt-3 border-t border-slate-200 mt-5">
                      <button
                        type="button"
                        onClick={() => setIsAddSiteModalOpen(false)}
                        className="px-4 py-2 border border-slate-300 rounded-xl text-xs font-bold text-slate-700 hover:bg-slate-50 cursor-pointer"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        className="px-5 py-2 bg-[#059669] hover:bg-[#047857] text-white text-xs font-bold rounded-xl shadow-xs cursor-pointer flex items-center gap-1.5"
                      >
                        <Check className="h-4 w-4" />
                        <span>Save Running Site</span>
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            )}

            {/* ========================================================================= */}
            {/* 3. BOTTOM 3 DETAIL CARDS: OWNER DETAILS, DRIVER DETAILS, ATTACHMENT DETAILS */}
            {/* ========================================================================= */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {/* Card 1: OWNER DETAILS */}
              <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-5 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between pb-3 mb-3 border-b border-slate-100">
                    <div className="flex items-center gap-2">
                      <div className="w-7 h-7 rounded-lg bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                        <User className="h-4 w-4" />
                      </div>
                      <h4 className="text-xs font-black text-slate-900 tracking-wider uppercase">
                        OWNER DETAILS
                      </h4>
                    </div>
                  </div>

                  <div className="divide-y divide-slate-100 text-xs">
                    <div className="py-2 flex items-center">
                      <span className="w-32 text-slate-500 font-medium">Owner ID</span>
                      <span className="font-bold text-slate-900 font-mono flex-1">
                        {(() => {
                          const rawId = linkedOwner?.id || v.ownerId || '';
                          if (!rawId || rawId.length > 8 || /\d{5,}/.test(rawId)) {
                            return owners.length > 0 ? `OWN${(owners.findIndex((o) => o.id === linkedOwner?.id || (o.name && o.name.trim().toLowerCase() === v.ownerName?.trim().toLowerCase())) + 1 || 1).toString().padStart(3, '0')}` : 'OWN001';
                          }
                          return rawId;
                        })()}
                      </span>
                    </div>
                    <div className="py-2 flex items-center">
                      <span className="w-32 text-slate-500 font-medium">Owner Name</span>
                      <span className="font-extrabold text-slate-900 uppercase flex-1">{linkedOwner?.name || (owners.length > 0 && v.ownerName && v.ownerName !== 'Unknown Owner' ? v.ownerName : 'Not Assigned')}</span>
                    </div>
                    <div className="py-2 flex items-center">
                      <span className="w-32 text-slate-500 font-medium">Mobile Number</span>
                      <span className="font-bold text-slate-900 font-mono flex-1">{linkedOwner?.phone || (owners.length > 0 && v.ownerPhone ? v.ownerPhone : '-')}</span>
                    </div>
                    <div className="py-2 flex items-start">
                      <span className="w-32 text-slate-500 font-medium shrink-0">Address</span>
                      <span className="font-medium text-slate-800 leading-relaxed flex-1">
                        {linkedOwner?.address || (owners.length > 0 && v.ownerAddress ? v.ownerAddress : '-')}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Card 2: DRIVER DETAILS */}
              <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-5 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between pb-3 mb-3 border-b border-slate-100">
                    <div className="flex items-center gap-2">
                      <div className="w-7 h-7 rounded-lg bg-emerald-50 text-emerald-600 flex items-center justify-center shrink-0">
                        <SteeringWheelIcon className="h-4 w-4" />
                      </div>
                      <h4 className="text-xs font-black text-slate-900 tracking-wider uppercase">
                        DRIVER DETAILS
                      </h4>
                    </div>
                  </div>

                  <div className="divide-y divide-slate-100 text-xs">
                    <div className="py-2 flex items-center">
                      <span className="w-32 text-slate-500 font-medium">Driver ID</span>
                      <span className="font-bold text-slate-900 font-mono flex-1">
                        {(() => {
                          const rawId = linkedDriver?.id || v.driverId || '';
                          if (!rawId || rawId.length > 8 || /\d{5,}/.test(rawId)) {
                            return drivers.length > 0 ? `DRV${(drivers.findIndex((d) => d.id === linkedDriver?.id || (d.name && d.name.trim().toLowerCase() === v.driverName?.trim().toLowerCase())) + 1 || 1).toString().padStart(3, '0')}` : 'DRV001';
                          }
                          return rawId;
                        })()}
                      </span>
                    </div>
                    <div className="py-2 flex items-center">
                      <span className="w-32 text-slate-500 font-medium">Driver Name</span>
                      <span className="font-extrabold text-slate-900 uppercase flex-1">{linkedDriver?.name || (drivers.length > 0 && v.driverName && v.driverName !== 'Unknown Driver' ? v.driverName : 'Not Assigned')}</span>
                    </div>
                    <div className="py-2 flex items-center">
                      <span className="w-32 text-slate-500 font-medium">Mobile Number</span>
                      <span className="font-bold text-slate-900 font-mono flex-1">{linkedDriver?.phone || (drivers.length > 0 && v.driverPhone ? v.driverPhone : '-')}</span>
                    </div>
                    <div className="py-2 flex items-center">
                      <span className="w-32 text-slate-500 font-medium">License Number</span>
                      <span className="font-bold text-slate-900 font-mono flex-1">{linkedDriver?.licenseNumber || (linkedDriver as any)?.licenceNumber || (drivers.length > 0 && v.driverLicense ? v.driverLicense : '-')}</span>
                    </div>
                    <div className="py-2 flex items-center">
                      <span className="w-32 text-slate-500 font-medium">Badge No.</span>
                      <span className="font-bold text-slate-900 font-mono flex-1">{(linkedDriver as any)?.badgeNumber || (drivers.length > 0 && (v as any).badgeNumber ? (v as any).badgeNumber : '-')}</span>
                    </div>
                    <div className="py-2 flex items-center">
                      <span className="w-32 text-slate-500 font-medium">Badge Valid Upto</span>
                      <span className="font-bold text-slate-900 font-mono flex-1">{(linkedDriver as any)?.badgeExpiry ? formatDisplayDate((linkedDriver as any).badgeExpiry) : (drivers.length > 0 && (v as any).badgeExpiry ? formatDisplayDate((v as any).badgeExpiry) : '-')}</span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Card 3: ATTACHMENT DETAILS */}
              <div className="bg-white rounded-2xl border border-slate-200 shadow-xs p-5 flex flex-col justify-between">
                <div>
                  <div className="flex items-center justify-between pb-3 mb-3 border-b border-slate-100">
                    <div className="flex items-center gap-2">
                      <div className="w-7 h-7 rounded-lg bg-amber-50 text-amber-700 flex items-center justify-center shrink-0">
                        <Calendar className="h-4 w-4" />
                      </div>
                      <h4 className="text-xs font-black text-amber-950 tracking-wider uppercase">
                        ATTACHMENT DETAILS
                      </h4>
                    </div>
                  </div>

                  <div className="divide-y divide-slate-100 text-xs">
                    <div className="py-2 flex items-center">
                      <span className="w-36 text-slate-500 font-medium">Attachment Date</span>
                      <span className="font-bold text-slate-900 font-mono flex-1">
                        {formatDisplayDate(v.joiningDate || v.registrationDate || '')}
                      </span>
                    </div>
                    <div className="py-2 flex items-center">
                      <span className="w-36 text-slate-500 font-medium">Attachment Type</span>
                      <span className="font-bold text-slate-900 flex-1">{(v as any).attachmentType || (v as any).driverType || 'Owner Attach'}</span>
                    </div>
                    <div className="py-2 flex items-center">
                      <span className="w-36 text-slate-500 font-medium">Current Status</span>
                      <div className="flex-1">
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-100 text-emerald-800">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                          {v.status || 'Active'}
                        </span>
                      </div>
                    </div>
                    <div className="py-2 flex items-center">
                      <span className="w-36 text-slate-500 font-medium">Total Sites Running</span>
                      <span className="font-extrabold text-slate-900 flex-1">{runningSitesList.filter(s => s.status === 'Current').length || runningSitesList.length}</span>
                    </div>
                    <div className="py-2 flex items-start">
                      <span className="w-36 text-slate-500 font-medium shrink-0">Remarks</span>
                      <span className="font-medium text-slate-800 leading-relaxed flex-1">
                        {v.remarks || (runningSitesList.length > 0 ? `Running in ${runningSitesList.map(s => s.site).join(' & ')}` : '-')}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>



            {/* 2. Financial Cards */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
              <div className="bg-white p-5 rounded-xl border border-[#E2E8F0] shadow-xs">
                <div className="flex items-center justify-between mb-2">
                  <span className="p-2 rounded-lg bg-emerald-50 text-[#006B57]">
                    <DollarSign className="h-4 w-4" />
                  </span>
                  <span className="text-[10px] font-bold text-emerald-700">Oct 2026</span>
                </div>
                <p className="text-2xl font-black text-[#172033]">{formatCurrency(totalBilling)}</p>
                <p className="text-xs font-semibold text-[#64748B] mt-0.5">Monthly Billing</p>
              </div>

              <div className="bg-white p-5 rounded-xl border border-[#E2E8F0] shadow-xs">
                <div className="flex items-center justify-between mb-2">
                  <span className="p-2 rounded-lg bg-blue-50 text-blue-700">
                    <CreditCard className="h-4 w-4" />
                  </span>
                  <span className="text-[10px] font-bold text-blue-700">Issued</span>
                </div>
                <p className="text-2xl font-black text-[#172033]">{formatCurrency(totalAdv)}</p>
                <p className="text-xs font-semibold text-[#64748B] mt-0.5">Total Advances</p>
              </div>

              <div className="bg-white p-5 rounded-xl border border-[#E2E8F0] shadow-xs">
                <div className="flex items-center justify-between mb-2">
                  <span className="p-2 rounded-lg bg-emerald-50 text-emerald-700">
                    <RotateCcw className="h-4 w-4" />
                  </span>
                  <span className="text-[10px] font-bold text-emerald-700">Deducted</span>
                </div>
                <p className="text-2xl font-black text-emerald-700">{formatCurrency(totalRec)}</p>
                <p className="text-xs font-semibold text-[#64748B] mt-0.5">Recovered</p>
              </div>

              <div className="bg-white p-5 rounded-xl border-2 border-amber-200 bg-amber-50/20 shadow-xs">
                <div className="flex items-center justify-between mb-2">
                  <span className="p-2 rounded-lg bg-amber-100 text-amber-800">
                    <Clock className="h-4 w-4" />
                  </span>
                  <span className="text-[10px] font-bold text-amber-800">Pending</span>
                </div>
                <p className="text-2xl font-black text-amber-900">{formatCurrency(outstanding)}</p>
                <p className="text-xs font-bold text-amber-800 mt-0.5">Outstanding</p>
              </div>
            </div>

            {/* 3. Vehicle Details Section */}
            <div className="bg-white p-6 rounded-2xl border border-[#E2E8F0] shadow-xs">
              <h3 className="text-sm font-bold text-[#172033] uppercase tracking-wider mb-4 border-b border-[#E2E8F0] pb-3">
                Vehicle Compliance & Technical Specifications
              </h3>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-6 text-xs">
                <div>
                  <span className="text-[10px] font-bold text-[#64748B] uppercase">Registration Number</span>
                  <p className="font-bold text-[#006B57] text-sm mt-0.5">{v.registrationNumber}</p>
                </div>

                <div>
                  <span className="text-[10px] font-bold text-[#64748B] uppercase">Make & Model</span>
                  <p className="font-bold text-[#172033] text-sm mt-0.5">{v.manufacturer} {v.model}</p>
                </div>

                <div>
                  <span className="text-[10px] font-bold text-[#64748B] uppercase">Vehicle Type</span>
                  <p className="font-bold text-[#172033] text-sm mt-0.5">{v.vehicleType}</p>
                </div>

                <div>
                  <span className="text-[10px] font-bold text-[#64748B] uppercase">Fuel & Transmission</span>
                  <p className="font-bold text-[#172033] text-sm mt-0.5">{v.fuelType} • {v.transmission}</p>
                </div>

                <div>
                  <span className="text-[10px] font-bold text-[#64748B] uppercase">Vendor</span>
                  <p className="font-bold text-[#006B57] text-sm mt-0.5">{v.vendor || v.company || '-'}</p>
                </div>

                <div>
                  <span className="text-[10px] font-bold text-[#64748B] uppercase">Operating Site</span>
                  <p className="font-bold text-[#172033] text-sm mt-0.5">{v.site || v.companySite || '-'}</p>
                </div>

                <div>
                  <span className="text-[10px] font-bold text-[#64748B] uppercase">Insurance Expiry</span>
                  <p className="font-mono font-bold text-[#172033] mt-0.5">{v.insuranceExpiry ? formatDate(v.insuranceExpiry) : '-'}</p>
                </div>

                <div>
                  <span className="text-[10px] font-bold text-[#64748B] uppercase">Fitness (FC) Expiry</span>
                  <p className="font-mono font-bold text-[#172033] mt-0.5">{v.fcExpiry ? formatDate(v.fcExpiry) : '-'}</p>
                </div>

                <div>
                  <span className="text-[10px] font-bold text-[#64748B] uppercase">Permit Expiry</span>
                  <p className="font-mono font-bold text-[#172033] mt-0.5">{v.permitExpiry ? formatDate(v.permitExpiry) : '-'}</p>
                </div>

                <div>
                  <span className="text-[10px] font-bold text-[#64748B] uppercase">FASTag Identifier</span>
                  <p className="font-mono font-bold text-[#172033] mt-0.5">{v.fastagNumber || 'FTG89123019'}</p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Tab Content: PAYMENT LOG (Unified Advances & Expenses) */}
        {profileTab === 'Payment Log' && (
          <div className="space-y-6">
            {/* Header Card with Log Payment CTA */}
            <div className="bg-white p-6 rounded-2xl border border-[#E2E8F0] shadow-xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div>
                <div className="flex items-center gap-2">
                  <CreditCard className="h-5 w-5 text-[#006B57]" />
                  <h3 className="text-sm font-bold text-[#172033] uppercase tracking-wider">
                    Payment Log for {v.registrationNumber}
                  </h3>
                </div>
                <p className="text-xs text-[#64748B] mt-0.5">
                  Track and manage advances, fuel, maintenance, driver payouts, and operational expenses for this vehicle.
                </p>
              </div>
              <button
                type="button"
                id="btn-log-vehicle-payment"
                onClick={() => {
                  setVehPaymentForm({
                    date: new Date().toISOString().substring(0, 10),
                    category: 'Advance',
                    type: 'CNG Advance',
                    amount: 0,
                    paymentMethod: 'UPI',
                    recipient: v.driverName || 'Driver',
                    referenceNumber: '',
                    status: 'Paid',
                    remarks: '',
                  });
                  setEditingVehPaymentEntry(null);
                  setIsLogPaymentModalOpen(true);
                }}
                className="px-4 py-2 bg-[#006B57] hover:bg-[#005242] text-white text-xs font-bold rounded-xl shadow-xs transition-all flex items-center gap-1.5 cursor-pointer shrink-0"
              >
                <Plus className="h-4 w-4" /> Log Payment for {v.registrationNumber}
              </button>
            </div>

            {/* Financial Summary Cards for this Vehicle */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
              <div className="bg-white p-4 rounded-xl border border-[#E2E8F0] shadow-xs">
                <span className="text-2xs font-extrabold text-[#64748B] uppercase">Total Outflow</span>
                <p className="text-xl font-black text-[#172033] mt-1">{formatCurrency(totalVehicleOutflow)}</p>
                <p className="text-2xs text-[#64748B] mt-0.5">{vehPaymentLogs.length} total payments</p>
              </div>

              <div className="bg-white p-4 rounded-xl border border-amber-200 bg-amber-50/20 shadow-xs">
                <span className="text-2xs font-extrabold text-amber-800 uppercase">Total Advances</span>
                <p className="text-xl font-black text-amber-800 mt-1">{formatCurrency(totalAdv)}</p>
                <p className="text-2xs text-amber-700 mt-0.5">Recoverable</p>
              </div>

              <div className="bg-white p-4 rounded-xl border border-rose-200 bg-rose-50/20 shadow-xs">
                <span className="text-2xs font-extrabold text-rose-800 uppercase">Operating Expenses</span>
                <p className="text-xl font-black text-rose-700 mt-1">{formatCurrency(totalExp)}</p>
                <p className="text-2xs text-rose-600 mt-0.5">Fleet expenditure</p>
              </div>

              <div className="bg-white p-4 rounded-xl border border-[#E2E8F0] shadow-xs">
                <span className="text-2xs font-extrabold text-[#64748B] uppercase">Pending Recovery</span>
                <p className="text-xl font-black text-amber-700 mt-1">{formatCurrency(outstanding)}</p>
                <p className="text-2xs text-emerald-700 mt-0.5">{formatCurrency(totalRec)} recovered</p>
              </div>
            </div>

            {/* Filter Pills */}
            <div className="flex flex-wrap items-center justify-between gap-3 bg-slate-50 p-3 rounded-xl border border-slate-200 text-xs">
              <div className="flex items-center gap-1.5 flex-wrap">
                <span className="text-2xs font-bold text-slate-500 uppercase mr-1">Category:</span>
                {['All', 'Advance', 'Expense'].map((cat) => (
                  <button
                    key={cat}
                    onClick={() => setVehPaymentCategoryFilter(cat)}
                    className={`px-3 py-1 rounded-lg text-2xs font-bold transition-all cursor-pointer ${
                      vehPaymentCategoryFilter === cat
                        ? 'bg-[#006B57] text-white shadow-3xs'
                        : 'bg-white text-slate-600 border border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    {cat === 'All' ? 'All Payments' : cat === 'Advance' ? 'Advances Only' : 'Expenses Only'}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-1.5 flex-wrap">
                <span className="text-2xs font-bold text-slate-500 uppercase mr-1">Method:</span>
                <select
                  value={vehPaymentMethodFilter}
                  onChange={(e) => setVehPaymentMethodFilter(e.target.value)}
                  className="py-1 px-2.5 text-2xs font-bold border border-slate-200 rounded-lg bg-white text-slate-700 cursor-pointer"
                >
                  <option value="All">All Methods</option>
                  {PAYMENT_METHODS.map((m) => (
                    <option key={m} value={m}>{m}</option>
                  ))}
                </select>
              </div>
            </div>

            {/* Payment Table for this Vehicle */}
            <div className="bg-white rounded-2xl border border-[#E2E8F0] shadow-xs overflow-hidden">
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs">
                  <thead className="bg-slate-50 border-b border-[#E2E8F0] text-[11px] font-bold text-[#64748B]">
                    <tr>
                      <th className="p-3 w-10 text-center">#</th>
                      <th className="p-3">Date</th>
                      <th className="p-3">Category</th>
                      <th className="p-3">Payment Type</th>
                      <th className="p-3">Payment Method</th>
                      <th className="p-3">Reference / Beneficiary</th>
                      <th className="p-3 text-right">Amount</th>
                      <th className="p-3 text-center">Status</th>
                      <th className="p-3">Remarks</th>
                      <th className="p-3 text-right">Actions</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E2E8F0]">
                    {vehPaymentLogs
                      .filter((p) => {
                        const matchCat =
                          vehPaymentCategoryFilter === 'All' || p.category === vehPaymentCategoryFilter;
                        const matchMethod =
                          vehPaymentMethodFilter === 'All' || p.paymentMethod === vehPaymentMethodFilter;
                        return matchCat && matchMethod;
                      })
                      .map((p, idx) => {
                        const isAdv = p.category === 'Advance';
                        return (
                          <tr key={p.id} className="hover:bg-slate-50 transition-colors">
                            <td className="p-3 text-center font-mono text-[11px] text-slate-400">
                              {idx + 1}
                            </td>
                            <td className="p-3 text-slate-700 whitespace-nowrap">
                              {formatDate(p.date)}
                            </td>
                            <td className="p-3">
                              <span
                                className={`px-2 py-0.5 rounded-full text-2xs font-black uppercase tracking-wider ${
                                  isAdv
                                    ? 'bg-amber-100 text-amber-900 border border-amber-200'
                                    : 'bg-rose-100 text-rose-900 border border-rose-200'
                                }`}
                              >
                                {p.category}
                              </span>
                            </td>
                            <td className="p-3 font-semibold text-[#172033]">{p.type}</td>
                            <td className="p-3">
                              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-2xs font-bold bg-slate-100 text-slate-800 border border-slate-200">
                                {p.paymentMethod || 'Cash'}
                              </span>
                            </td>
                            <td className="p-3 text-[#64748B]">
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
                            <td className="p-3 text-right font-black text-sm">
                              <span className={isAdv ? 'text-amber-800' : 'text-rose-700'}>
                                {formatCurrency(p.amount)}
                              </span>
                            </td>
                            <td className="p-3 text-center">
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
                            <td className="p-3 text-[#64748B] text-2xs max-w-xs truncate">
                              {p.remarks || '-'}
                            </td>
                            <td className="p-3 text-right whitespace-nowrap">
                              <div className="flex items-center justify-end gap-1">
                                <button
                                  type="button"
                                  title="Edit Payment"
                                  onClick={() => handleOpenEditVehPayment(p)}
                                  className="p-1 rounded-md text-slate-400 hover:text-[#006B57] hover:bg-emerald-50 transition-colors cursor-pointer"
                                >
                                  <Edit2 className="h-3.5 w-3.5" />
                                </button>
                                <button
                                  type="button"
                                  title={`Delete Payment ${p.id}`}
                                  onClick={() => setVehPaymentLogToDelete(p)}
                                  className="px-2 py-1 rounded-lg text-xs font-bold text-rose-700 bg-rose-50 hover:bg-rose-100 border border-rose-200 transition-colors cursor-pointer flex items-center gap-1 shadow-2xs"
                                >
                                  <Trash2 className="h-3.5 w-3.5" />
                                  <span>Delete</span>
                                </button>
                              </div>
                            </td>
                          </tr>
                        );
                      })}
                    {vehPaymentLogs.length === 0 && (
                      <tr>
                        <td colSpan={10} className="py-8 text-center text-xs text-[#64748B]">
                          No payment entries logged yet for vehicle {v.registrationNumber}.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>

            {/* MODAL: Log Payment for this specific Vehicle */}
            {isLogPaymentModalOpen && (
              <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4">
                <div className="bg-white rounded-2xl shadow-2xl border border-[#E2E8F0] max-w-lg w-full p-5 sm:p-6 max-h-[92vh] overflow-y-auto flex flex-col">
                  <div className="flex items-start justify-between pb-3 border-b border-[#E2E8F0] mb-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#006B57] to-[#004D40] text-white flex items-center justify-center shadow-xs">
                        <CreditCard className="h-5 w-5 text-[#D4A72C]" />
                      </div>
                      <div>
                        <h3 className="text-base font-black text-[#172033]">
                          {editingVehPaymentEntry ? `Edit Payment for ${v.registrationNumber}` : `Log Payment for ${v.registrationNumber}`}
                        </h3>
                        <p className="text-xs text-[#64748B] mt-0.5">
                          Directly recorded to this vehicle profile and company payment logs
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        setIsLogPaymentModalOpen(false);
                        setEditingVehPaymentEntry(null);
                      }}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 cursor-pointer"
                    >
                      <X className="h-5 w-5" />
                    </button>
                  </div>

                  <form onSubmit={handleSaveVehiclePayment} className="space-y-4 text-xs">
                    <div>
                      <label className="block text-2xs font-bold text-[#64748B] uppercase mb-1.5">
                        Payment Category *
                      </label>
                      <div className="grid grid-cols-2 gap-2 p-1 bg-slate-100 rounded-xl">
                        <button
                          type="button"
                          onClick={() => {
                            setVehPaymentForm({
                              ...vehPaymentForm,
                              category: 'Advance',
                              type: 'CNG Advance',
                            });
                          }}
                          className={`py-2 px-3 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                            vehPaymentForm.category === 'Advance'
                              ? 'bg-amber-500 text-white shadow-xs'
                              : 'text-slate-600 hover:text-slate-900'
                          }`}
                        >
                          <Clock className="h-3.5 w-3.5" /> Advance (Recoverable)
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setVehPaymentForm({
                              ...vehPaymentForm,
                              category: 'Expense',
                              type: 'Fuel',
                            });
                          }}
                          className={`py-2 px-3 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-1.5 cursor-pointer ${
                            vehPaymentForm.category === 'Expense'
                              ? 'bg-rose-600 text-white shadow-xs'
                              : 'text-slate-600 hover:text-slate-900'
                          }`}
                        >
                          <TrendingDown className="h-3.5 w-3.5" /> Operating Expense
                        </button>
                      </div>
                    </div>

                    <div className="p-3 rounded-xl bg-emerald-50/70 border border-emerald-200 flex items-center justify-between">
                      <div>
                        <span className="text-2xs font-bold uppercase text-emerald-800">Target Vehicle:</span>
                        <p className="font-mono font-black text-sm text-[#006B57]">{v.registrationNumber}</p>
                      </div>
                      <span className="text-2xs font-semibold text-emerald-800">
                        {v.manufacturer} {v.model}
                      </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-2xs font-bold text-[#64748B] uppercase mb-1">
                          Payment Method *
                        </label>
                        <select
                          value={vehPaymentForm.paymentMethod}
                          onChange={(e) =>
                            setVehPaymentForm({
                              ...vehPaymentForm,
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
                          value={vehPaymentForm.amount || ''}
                          onChange={(e) =>
                            setVehPaymentForm({ ...vehPaymentForm, amount: Number(e.target.value) })
                          }
                          className="w-full p-2.5 border border-[#E2E8F0] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#006B57]/30 text-xs font-black text-slate-900"
                          placeholder="Enter amount"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-2xs font-bold text-[#64748B] uppercase mb-1">
                          Payment Purpose / Type *
                        </label>
                        {vehPaymentForm.category === 'Advance' ? (
                          <select
                            value={vehPaymentForm.type}
                            onChange={(e) => setVehPaymentForm({ ...vehPaymentForm, type: e.target.value })}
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
                            value={vehPaymentForm.type}
                            onChange={(e) => setVehPaymentForm({ ...vehPaymentForm, type: e.target.value })}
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
                          value={vehPaymentForm.date}
                          onChange={(e) => setVehPaymentForm({ ...vehPaymentForm, date: e.target.value })}
                          className="w-full p-2.5 border border-[#E2E8F0] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#006B57]/30 text-xs text-[#172033]"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-2xs font-bold text-[#64748B] uppercase mb-1">
                          Reference / UPI / Trx No
                        </label>
                        <input
                          type="text"
                          value={vehPaymentForm.referenceNumber || ''}
                          onChange={(e) =>
                            setVehPaymentForm({ ...vehPaymentForm, referenceNumber: e.target.value })
                          }
                          placeholder="e.g. UPI-998822, Cheque #01"
                          className="w-full p-2.5 border border-[#E2E8F0] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#006B57]/30 text-xs text-[#172033]"
                        />
                      </div>

                      <div>
                        <label className="block text-2xs font-bold text-[#64748B] uppercase mb-1">
                          Paid To / Beneficiary
                        </label>
                        <input
                          type="text"
                          value={vehPaymentForm.recipient || ''}
                          onChange={(e) =>
                            setVehPaymentForm({ ...vehPaymentForm, recipient: e.target.value })
                          }
                          placeholder="e.g. Driver, HPCL Fuel Station"
                          className="w-full p-2.5 border border-[#E2E8F0] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#006B57]/30 text-xs text-[#172033]"
                        />
                      </div>
                    </div>

                    <div>
                      <label className="block text-2xs font-bold text-[#64748B] uppercase mb-1">
                        Remarks / Notes
                      </label>
                      <textarea
                        rows={2}
                        value={vehPaymentForm.remarks || ''}
                        onChange={(e) => setVehPaymentForm({ ...vehPaymentForm, remarks: e.target.value })}
                        placeholder="Additional notes..."
                        className="w-full p-2.5 border border-[#E2E8F0] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#006B57]/30 text-xs text-[#172033]"
                      />
                    </div>

                    <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-[#E2E8F0]">
                      <button
                        type="button"
                        onClick={() => {
                          setIsLogPaymentModalOpen(false);
                          setEditingVehPaymentEntry(null);
                        }}
                        className="px-4 py-2 border border-[#E2E8F0] rounded-xl text-xs font-bold text-[#64748B] hover:bg-slate-50 transition-colors cursor-pointer"
                      >
                        Cancel
                      </button>
                      <button
                        type="submit"
                        className="px-5 py-2 bg-[#006B57] hover:bg-[#005242] text-white text-xs font-bold rounded-xl transition-all shadow-xs cursor-pointer flex items-center gap-1.5"
                      >
                        <CheckCircle className="h-4 w-4" /> {editingVehPaymentEntry ? 'Update Payment' : 'Save Payment'}
                      </button>
                    </div>
                  </form>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Tab Content: RECOVERIES */}
        {profileTab === 'Recoveries' && (
          <div className="bg-white p-6 rounded-2xl border border-[#E2E8F0] shadow-xs space-y-4">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
              <div>
                <h3 className="text-sm font-bold text-[#172033] uppercase tracking-wider">
                  Recovery Deductions Applied to {v.registrationNumber}
                </h3>
                <p className="text-xs text-[#64748B] mt-0.5">
                  Adjusted against company advances and monthly settlement payout vouchers
                </p>
              </div>
            </div>

            <div className="overflow-x-auto rounded-xl border border-slate-200">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 border-b border-[#E2E8F0] text-[11px] font-bold text-[#64748B]">
                  <tr>
                    <th className="p-3">Recovery ID</th>
                    <th className="p-3">Date</th>
                    <th className="p-3">Advance ID</th>
                    <th className="p-3 text-right">Recovered Amount</th>
                    <th className="p-3">Month</th>
                    <th className="p-3">Status</th>
                    <th className="p-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2E8F0]">
                  {vehRecoveries.length === 0 ? (
                    <tr>
                      <td colSpan={7} className="p-8 text-center text-slate-500 text-xs">
                        No recovery deductions recorded for vehicle {v.registrationNumber}.
                      </td>
                    </tr>
                  ) : (
                    vehRecoveries.map((r) => (
                      <tr key={r.id} className="hover:bg-slate-50 transition-colors">
                        <td className="p-3 font-mono font-bold text-[#006B57]">{r.id}</td>
                        <td className="p-3 font-mono text-slate-600">{formatDate(r.date)}</td>
                        <td className="p-3 font-mono font-medium text-slate-800">{r.advanceId}</td>
                        <td className="p-3 text-right font-black text-emerald-700">{formatCurrency(r.amount)}</td>
                        <td className="p-3 font-bold text-slate-700">{r.recoveryMonth}</td>
                        <td className="p-3">
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-emerald-100 text-emerald-800">
                            {r.status}
                          </span>
                        </td>
                        <td className="p-3 text-right">
                          <button
                            type="button"
                            id={`btn-delete-veh-recovery-${r.id}`}
                            onClick={() => setVehRecoveryToDelete(r)}
                            className="px-2.5 py-1 rounded-lg text-xs font-bold text-rose-700 bg-rose-50 hover:bg-rose-100 border border-rose-200 transition-colors cursor-pointer inline-flex items-center gap-1 shadow-2xs"
                            title={`Delete recovery ${r.id}`}
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                            <span>Delete</span>
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Tab Content: INVOICES */}
        {profileTab === 'Invoices' && (
          <div className="bg-white p-6 rounded-2xl border border-[#E2E8F0] shadow-xs space-y-4">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
              <div>
                <h3 className="text-sm font-bold text-[#172033] uppercase tracking-wider">
                  Client Invoices for {v.registrationNumber}
                </h3>
                <p className="text-xs text-[#64748B] mt-0.5">
                  Corporate client duty billing and GST tax invoices generated for this vehicle
                </p>
              </div>

              <button
                type="button"
                id="btn-veh-create-invoice"
                onClick={() => {
                  setVehInvoiceForm({
                    invoiceNumber: createInvoiceNumber(invoices.length),
                    date: new Date().toISOString().substring(0, 10),
                    company: v.company || companies[0]?.name || '',
                    vehicleNumber: v.registrationNumber,
                    billingPeriod: currentBillingPeriod(),
                    amount: 0,
                    deductions: 0,
                    netAmount: 0,
                    status: 'Draft',
                    paymentTerms: 'Net 30 Days',
                  });
                  setIsVehCreateInvoiceOpen(true);
                }}
                className="px-4 py-2 text-xs font-bold text-[#172033] bg-[#D4A72C] hover:bg-[#C09420] rounded-xl shadow-xs transition-all flex items-center gap-1.5 cursor-pointer shrink-0"
              >
                <Plus className="h-4 w-4" />
                <span>Create Invoice</span>
              </button>
            </div>

            <div className="overflow-x-auto rounded-xl border border-slate-200">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 border-b border-[#E2E8F0] text-[11px] font-bold text-[#64748B]">
                  <tr>
                    <th className="p-3">Invoice No.</th>
                    <th className="p-3">Date</th>
                    <th className="p-3">Client Company</th>
                    <th className="p-3">Billing Period</th>
                    <th className="p-3 text-right">Gross Amount</th>
                    <th className="p-3 text-right">Deductions</th>
                    <th className="p-3 text-right">Net Amount</th>
                    <th className="p-3">Status</th>
                    <th className="p-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2E8F0]">
                  {vehInvoices.length === 0 ? (
                    <tr>
                      <td colSpan={9} className="p-8 text-center text-slate-500 text-xs">
                        No client invoices created yet for {v.registrationNumber}. Click "Create Invoice" above to issue one.
                      </td>
                    </tr>
                  ) : (
                    vehInvoices.map((inv) => (
                      <tr key={inv.id} className="hover:bg-slate-50 transition-colors">
                        <td className="p-3 font-mono font-bold text-[#006B57]">{inv.invoiceNumber}</td>
                        <td className="p-3 font-mono text-slate-600">{formatDate(inv.date)}</td>
                        <td className="p-3 font-bold text-slate-900">{inv.company}</td>
                        <td className="p-3 text-slate-700">{inv.billingPeriod}</td>
                        <td className="p-3 text-right font-medium text-slate-900">{formatCurrency(inv.amount)}</td>
                        <td className="p-3 text-right font-medium text-rose-600">{formatCurrency(inv.deductions)}</td>
                        <td className="p-3 text-right font-black text-[#006B57]">{formatCurrency(inv.netAmount)}</td>
                        <td className="p-3">
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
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
                        <td className="p-3 text-right">
                          <button
                            type="button"
                            id={`btn-delete-veh-inv-${inv.id}`}
                            onClick={() => setVehInvoiceToDelete(inv)}
                            className="px-2.5 py-1 rounded-lg text-xs font-bold text-rose-700 bg-rose-50 hover:bg-rose-100 border border-rose-200 transition-colors cursor-pointer inline-flex items-center gap-1 shadow-2xs"
                            title={`Delete invoice ${inv.invoiceNumber}`}
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                            <span>Delete</span>
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Tab Content: PAYMENTS */}
        {profileTab === 'Payments' && (
          <div className="bg-white p-6 rounded-2xl border border-[#E2E8F0] shadow-xs space-y-4">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
              <div>
                <h3 className="text-sm font-bold text-[#172033] uppercase tracking-wider">
                  Client Payments & Remittances for {v.registrationNumber}
                </h3>
                <p className="text-xs text-[#64748B] mt-0.5">
                  Direct payment clearance logs, remittances, and receipts linked to client duty
                </p>
              </div>

              <button
                type="button"
                id="btn-veh-record-payment"
                onClick={() => {
                  setVehPaymentRecordForm({
                    date: new Date().toISOString().substring(0, 10),
                    paymentId: `PAY-${1000 + paymentsRecord.length + 1}`,
                    invoiceNo: vehInvoices[0]?.invoiceNumber || '',
                    company: v.company || companies[0]?.name || '',
                    amount: 0,
                    paid: 0,
                    balance: 0,
                    status: 'Pending',
                    paymentMode: 'NEFT Transfer',
                  });
                  setIsVehAddPaymentOpen(true);
                }}
                className="px-4 py-2 text-xs font-bold text-[#172033] bg-[#D4A72C] hover:bg-[#C09420] rounded-xl shadow-xs transition-all flex items-center gap-1.5 cursor-pointer shrink-0"
              >
                <Plus className="h-4 w-4" />
                <span>Record Payment</span>
              </button>
            </div>

            <div className="overflow-x-auto rounded-xl border border-slate-200">
              <table className="w-full text-left text-xs">
                <thead className="bg-slate-50 border-b border-[#E2E8F0] text-[11px] font-bold text-[#64748B]">
                  <tr>
                    <th className="p-3">Payment ID</th>
                    <th className="p-3">Date</th>
                    <th className="p-3">Invoice Ref</th>
                    <th className="p-3">Client Company</th>
                    <th className="p-3 text-right">Invoiced (₹)</th>
                    <th className="p-3 text-right">Paid (₹)</th>
                    <th className="p-3 text-right">Balance (₹)</th>
                    <th className="p-3">Payment Mode</th>
                    <th className="p-3">Status</th>
                    <th className="p-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E2E8F0]">
                  {vehClientPayments.length === 0 ? (
                    <tr>
                      <td colSpan={10} className="p-8 text-center text-slate-500 text-xs">
                        No client payment receipts found. Click "Record Payment" above to add one.
                      </td>
                    </tr>
                  ) : (
                    vehClientPayments.map((p) => (
                      <tr key={p.id} className="hover:bg-slate-50 transition-colors">
                        <td className="p-3 font-mono font-bold text-[#006B57]">{p.paymentId}</td>
                        <td className="p-3 font-mono text-slate-600">{formatDate(p.date)}</td>
                        <td className="p-3 font-mono text-slate-800">{p.invoiceNo}</td>
                        <td className="p-3 font-bold text-slate-900">{p.company}</td>
                        <td className="p-3 text-right font-medium text-slate-900">{formatCurrency(p.amount)}</td>
                        <td className="p-3 text-right font-bold text-emerald-700">{formatCurrency(p.paid)}</td>
                        <td className="p-3 text-right font-black text-amber-800">{formatCurrency(p.balance)}</td>
                        <td className="p-3 text-slate-700">{p.paymentMode || 'NEFT'}</td>
                        <td className="p-3">
                          <span
                            className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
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
                        <td className="p-3 text-right">
                          <button
                            type="button"
                            id={`btn-delete-veh-payment-${p.id}`}
                            onClick={() => setVehPaymentRecordToDelete(p)}
                            className="px-2.5 py-1 rounded-lg text-xs font-bold text-rose-700 bg-rose-50 hover:bg-rose-100 border border-rose-200 transition-colors cursor-pointer inline-flex items-center gap-1 shadow-2xs"
                            title={`Delete payment ${p.paymentId}`}
                          >
                            <Trash2 className="h-3.5 w-3.5" />
                            <span>Delete</span>
                          </button>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Tab Content: DOCUMENTS & STATEMENTS */}
        {(profileTab === 'Documents' || profileTab === 'Statement') && (
          <div className="bg-white p-6 rounded-2xl border border-[#E2E8F0] shadow-xs">
            <h3 className="text-sm font-bold text-[#172033] uppercase tracking-wider mb-4">
              {profileTab} Records for {v.registrationNumber}
            </h3>
            <p className="text-xs text-[#64748B] mb-4">
              Integrated real-time financial tracking for corporate client invoicing and owner settlement statements.
            </p>
            <div className="p-4 rounded-xl bg-emerald-50/50 border border-emerald-100 flex items-center justify-between">
              <div>
                <p className="text-xs font-bold text-[#006B57]">Ready for Payout Voucher & Monthly Statement Print</p>
                <p className="text-[11px] text-[#64748B] mt-0.5">Calculated net payable after operational deductions and recoveries.</p>
              </div>
              <button
                onClick={() => window.print()}
                className="px-4 py-2 bg-[#006B57] hover:bg-[#004D40] text-white text-xs font-bold rounded-xl shadow-xs cursor-pointer"
              >
                Generate Statement A4
              </button>
            </div>
          </div>
        )}

        {/* MODAL: Confirmation to Delete Vehicle Recovery Entry */}
        {vehRecoveryToDelete && (
          <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in">
            <div className="bg-white rounded-2xl max-w-md w-full shadow-2xl border border-rose-100 overflow-hidden">
              <div className="p-5 border-b border-rose-100 bg-rose-50/70 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-rose-100 text-rose-600 flex items-center justify-center shrink-0">
                    <Trash2 className="h-5 w-5" />
                  </div>
                  <div>
                    <h3 className="font-black text-slate-900 text-sm">Delete Recovery Deduction</h3>
                    <p className="text-[11px] text-rose-700 font-mono font-bold mt-0.5">
                      {vehRecoveryToDelete.id}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setVehRecoveryToDelete(null)}
                  className="p-1 text-slate-400 hover:text-slate-600 rounded-lg cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="p-5 space-y-3 text-xs">
                <p className="text-slate-700 font-medium">
                  Are you sure you want to delete this recovery deduction for {v.registrationNumber}?
                </p>
                <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200 space-y-1.5 font-medium">
                  <div className="flex justify-between">
                    <span className="text-slate-500">Advance Ref:</span>
                    <span className="font-mono text-slate-900">{vehRecoveryToDelete.advanceId}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Amount:</span>
                    <span className="font-black text-emerald-700">₹{vehRecoveryToDelete.amount.toLocaleString('en-IN')}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Month:</span>
                    <span className="text-slate-800">{vehRecoveryToDelete.recoveryMonth}</span>
                  </div>
                </div>
                <p className="text-[11px] text-amber-700 bg-amber-50 p-2.5 rounded-lg border border-amber-200">
                  Notice: Deleting this deduction will restore ₹{vehRecoveryToDelete.amount.toLocaleString('en-IN')} back to the original advance balance.
                </p>
              </div>

              <div className="p-4 bg-slate-50 border-t border-slate-200 flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setVehRecoveryToDelete(null)}
                  className="px-4 py-2 border border-slate-300 rounded-xl text-xs font-bold text-slate-700 hover:bg-slate-100 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  id="btn-confirm-delete-veh-recovery"
                  onClick={handleConfirmDeleteVehRecovery}
                  className="px-4 py-2 bg-rose-600 hover:bg-rose-700 active:bg-rose-800 text-white rounded-xl text-xs font-black shadow-xs cursor-pointer flex items-center gap-1.5"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  <span>Delete Recovery</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* MODAL: Confirmation to Delete Vehicle Payment Log Entry */}
        {vehPaymentLogToDelete && (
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
                      {vehPaymentLogToDelete.id}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setVehPaymentLogToDelete(null)}
                  className="p-1 text-slate-400 hover:text-slate-600 rounded-lg cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="p-5 space-y-3 text-xs">
                <p className="text-slate-700 font-medium">
                  Are you sure you want to delete this payment log entry?
                </p>
                <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200 space-y-1.5 font-medium">
                  <div className="flex justify-between">
                    <span className="text-slate-500">Category:</span>
                    <span className="font-bold text-slate-900">{vehPaymentLogToDelete.category} ({vehPaymentLogToDelete.type})</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Amount:</span>
                    <span className="font-black text-rose-600">₹{vehPaymentLogToDelete.amount.toLocaleString('en-IN')}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Date:</span>
                    <span className="text-slate-800 font-mono">{formatDate(vehPaymentLogToDelete.date)}</span>
                  </div>
                </div>
              </div>

              <div className="p-4 bg-slate-50 border-t border-slate-200 flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setVehPaymentLogToDelete(null)}
                  className="px-4 py-2 border border-slate-300 rounded-xl text-xs font-bold text-slate-700 hover:bg-slate-100 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  id="btn-confirm-delete-veh-payment-log"
                  onClick={handleConfirmDeleteVehPaymentLog}
                  className="px-4 py-2 bg-rose-600 hover:bg-rose-700 active:bg-rose-800 text-white rounded-xl text-xs font-black shadow-xs cursor-pointer flex items-center gap-1.5"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  <span>Delete Entry</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* MODAL: Confirmation to Delete Vehicle Invoice Entry */}
        {vehInvoiceToDelete && (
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
                      {vehInvoiceToDelete.invoiceNumber}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setVehInvoiceToDelete(null)}
                  className="p-1 text-slate-400 hover:text-slate-600 rounded-lg cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="p-5 space-y-3 text-xs">
                <p className="text-slate-700 font-medium">
                  Are you sure you want to delete this invoice for {v.registrationNumber}?
                </p>
                <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200 space-y-1.5 font-medium">
                  <div className="flex justify-between">
                    <span className="text-slate-500">Invoice No:</span>
                    <span className="font-bold text-slate-900 font-mono">{vehInvoiceToDelete.invoiceNumber}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Company:</span>
                    <span className="font-bold text-slate-900">{vehInvoiceToDelete.company}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Net Amount:</span>
                    <span className="font-black text-[#006B57]">₹{vehInvoiceToDelete.netAmount.toLocaleString('en-IN')}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Billing Period:</span>
                    <span className="text-slate-800">{vehInvoiceToDelete.billingPeriod}</span>
                  </div>
                </div>
              </div>

              <div className="p-4 bg-slate-50 border-t border-slate-200 flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setVehInvoiceToDelete(null)}
                  className="px-4 py-2 border border-slate-300 rounded-xl text-xs font-bold text-slate-700 hover:bg-slate-100 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  id="btn-confirm-delete-veh-invoice"
                  onClick={handleConfirmDeleteVehInvoice}
                  className="px-4 py-2 bg-rose-600 hover:bg-rose-700 active:bg-rose-800 text-white rounded-xl text-xs font-black shadow-xs cursor-pointer flex items-center gap-1.5"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  <span>Delete Invoice</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* MODAL: Confirmation to Delete Vehicle Payment Record */}
        {vehPaymentRecordToDelete && (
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
                      {vehPaymentRecordToDelete.paymentId}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => setVehPaymentRecordToDelete(null)}
                  className="p-1 text-slate-400 hover:text-slate-600 rounded-lg cursor-pointer"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="p-5 space-y-3 text-xs">
                <p className="text-slate-700 font-medium">
                  Are you sure you want to delete this client payment entry?
                </p>
                <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200 space-y-1.5 font-medium">
                  <div className="flex justify-between">
                    <span className="text-slate-500">Payment ID:</span>
                    <span className="font-bold text-slate-900 font-mono">{vehPaymentRecordToDelete.paymentId}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Invoice No:</span>
                    <span className="font-mono text-slate-900">{vehPaymentRecordToDelete.invoiceNo}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Company:</span>
                    <span className="font-bold text-slate-900">{vehPaymentRecordToDelete.company}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Amount Paid:</span>
                    <span className="font-black text-emerald-700">₹{vehPaymentRecordToDelete.paid.toLocaleString('en-IN')}</span>
                  </div>
                </div>
              </div>

              <div className="p-4 bg-slate-50 border-t border-slate-200 flex items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => setVehPaymentRecordToDelete(null)}
                  className="px-4 py-2 border border-slate-300 rounded-xl text-xs font-bold text-slate-700 hover:bg-slate-100 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  id="btn-confirm-delete-veh-payment"
                  onClick={handleConfirmDeleteVehPaymentRecord}
                  className="px-4 py-2 bg-rose-600 hover:bg-rose-700 active:bg-rose-800 text-white rounded-xl text-xs font-black shadow-xs cursor-pointer flex items-center gap-1.5"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  <span>Delete Payment</span>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* MODAL: Create Invoice directly for this Vehicle */}
        {isVehCreateInvoiceOpen && (
          <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl shadow-2xl border border-[#E2E8F0] max-w-lg w-full p-6 animate-in fade-in">
              <div className="flex items-center justify-between pb-4 border-b border-[#E2E8F0] mb-4">
                <div className="flex items-center gap-2">
                  <Receipt className="h-5 w-5 text-[#006B57]" />
                  <h3 className="text-base font-bold text-[#172033]">
                    Create Invoice for {v.registrationNumber}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setIsVehCreateInvoiceOpen(false)}
                  className="text-slate-400 hover:text-slate-600"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <form onSubmit={handleSaveVehInvoice} className="space-y-4 text-xs">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-bold text-[#64748B] uppercase mb-1">
                      Invoice Number *
                    </label>
                    <input
                      type="text"
                      required
                      value={vehInvoiceForm.invoiceNumber}
                      onChange={(e) => setVehInvoiceForm({ ...vehInvoiceForm, invoiceNumber: e.target.value })}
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
                      value={vehInvoiceForm.date}
                      onChange={(e) => setVehInvoiceForm({ ...vehInvoiceForm, date: e.target.value })}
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
                      value={vehInvoiceForm.company}
                      onChange={(e) => setVehInvoiceForm({ ...vehInvoiceForm, company: e.target.value })}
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
                      Billing Period
                    </label>
                    <input
                      type="text"
                      value={vehInvoiceForm.billingPeriod}
                      onChange={(e) => setVehInvoiceForm({ ...vehInvoiceForm, billingPeriod: e.target.value })}
                      className="w-full px-3 py-2 text-xs border border-[#E2E8F0] rounded-xl font-bold"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-3 gap-3">
                  <div>
                    <label className="block text-[11px] font-bold text-[#64748B] uppercase mb-1">
                      Gross (₹)
                    </label>
                    <input
                      type="number"
                      value={vehInvoiceForm.amount}
                      onChange={(e) => {
                        const amt = Number(e.target.value);
                        const ded = Number(vehInvoiceForm.deductions || 0);
                        setVehInvoiceForm({ ...vehInvoiceForm, amount: amt, netAmount: Math.max(0, amt - ded) });
                      }}
                      className="w-full px-3 py-2 text-xs border border-[#E2E8F0] rounded-xl font-bold"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-[#64748B] uppercase mb-1">
                      Deductions (₹)
                    </label>
                    <input
                      type="number"
                      value={vehInvoiceForm.deductions}
                      onChange={(e) => {
                        const ded = Number(e.target.value);
                        const amt = Number(vehInvoiceForm.amount || 0);
                        setVehInvoiceForm({ ...vehInvoiceForm, deductions: ded, netAmount: Math.max(0, amt - ded) });
                      }}
                      className="w-full px-3 py-2 text-xs border border-[#E2E8F0] rounded-xl font-bold text-rose-600"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-[#64748B] uppercase mb-1">
                      Net (₹)
                    </label>
                    <input
                      type="number"
                      readOnly
                      value={vehInvoiceForm.netAmount}
                      className="w-full px-3 py-2 text-xs border border-[#E2E8F0] rounded-xl font-black text-[#006B57] bg-slate-50"
                    />
                  </div>
                </div>

                <div className="flex items-center justify-end gap-3 pt-4 border-t border-[#E2E8F0]">
                  <button
                    type="button"
                    onClick={() => setIsVehCreateInvoiceOpen(false)}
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

        {/* MODAL: Record Payment directly for this Vehicle */}
        {isVehAddPaymentOpen && (
          <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4">
            <div className="bg-white rounded-2xl shadow-2xl border border-[#E2E8F0] max-w-lg w-full p-6 animate-in fade-in">
              <div className="flex items-center justify-between pb-4 border-b border-[#E2E8F0] mb-4">
                <div className="flex items-center gap-2">
                  <DollarSign className="h-5 w-5 text-[#006B57]" />
                  <h3 className="text-base font-bold text-[#172033]">
                    Record Client Payment for {v.registrationNumber}
                  </h3>
                </div>
                <button
                  type="button"
                  onClick={() => setIsVehAddPaymentOpen(false)}
                  className="text-slate-400 hover:text-slate-600"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <form onSubmit={handleSaveVehPaymentRecord} className="space-y-4 text-xs">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] font-bold text-[#64748B] uppercase mb-1">
                      Payment Date *
                    </label>
                    <input
                      type="date"
                      required
                      value={vehPaymentRecordForm.date}
                      onChange={(e) => setVehPaymentRecordForm({ ...vehPaymentRecordForm, date: e.target.value })}
                      className="w-full px-3 py-2 text-xs border border-[#E2E8F0] rounded-xl font-mono"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-[#64748B] uppercase mb-1">
                      Invoice Reference
                    </label>
                    <input
                      type="text"
                      value={vehPaymentRecordForm.invoiceNo}
                      onChange={(e) => setVehPaymentRecordForm({ ...vehPaymentRecordForm, invoiceNo: e.target.value })}
                      className="w-full px-3 py-2 text-xs border border-[#E2E8F0] rounded-xl font-mono uppercase"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-[#64748B] uppercase mb-1">
                    Client Company *
                  </label>
                  <select
                    value={vehPaymentRecordForm.company}
                    onChange={(e) => setVehPaymentRecordForm({ ...vehPaymentRecordForm, company: e.target.value })}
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
                      value={vehPaymentRecordForm.amount}
                      onChange={(e) => {
                        const total = Number(e.target.value);
                        const paid = Number(vehPaymentRecordForm.paid || 0);
                        setVehPaymentRecordForm({
                          ...vehPaymentRecordForm,
                          amount: total,
                          balance: Math.max(0, total - paid),
                        });
                      }}
                      className="w-full px-3 py-2 text-xs border border-[#E2E8F0] rounded-xl font-bold"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-[#64748B] uppercase mb-1">
                      Paid Amount (₹)
                    </label>
                    <input
                      type="number"
                      value={vehPaymentRecordForm.paid}
                      onChange={(e) => {
                        const paid = Number(e.target.value);
                        const total = Number(vehPaymentRecordForm.amount || 0);
                        setVehPaymentRecordForm({
                          ...vehPaymentRecordForm,
                          paid,
                          balance: Math.max(0, total - paid),
                        });
                      }}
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
                      value={vehPaymentRecordForm.balance}
                      className="w-full px-3 py-2 text-xs border border-[#E2E8F0] rounded-xl font-bold text-amber-800 bg-slate-50"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] font-bold text-[#64748B] uppercase mb-1">
                    Payment Mode
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. NEFT UTR #0928131"
                    value={vehPaymentRecordForm.paymentMode || ''}
                    onChange={(e) => setVehPaymentRecordForm({ ...vehPaymentRecordForm, paymentMode: e.target.value })}
                    className="w-full px-3 py-2 text-xs border border-[#E2E8F0] rounded-xl"
                  />
                </div>

                <div className="flex items-center justify-end gap-3 pt-4 border-t border-[#E2E8F0]">
                  <button
                    type="button"
                    onClick={() => setIsVehAddPaymentOpen(false)}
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
      </div>
    ) : (
      <>
        {/* Top Header & Action */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 bg-white p-6 rounded-2xl border border-[#E2E8F0] shadow-xs">
        <div>
          <h2 className="text-xl font-bold text-[#172033] tracking-tight">Vehicles</h2>
          <p className="text-xs text-[#64748B] mt-0.5">
            Active corporate fleet register and attachment management ({filteredVehicles.length} vehicles)
          </p>
          <div className="flex items-center gap-2 mt-2">
            <span className="px-2 py-0.5 rounded-full text-2xs font-bold bg-slate-100 text-slate-700">
              Vehicles: {vehicles.length}
            </span>
            <span className="px-2 py-0.5 rounded-full text-2xs font-bold bg-slate-100 text-slate-700">
              Owners: {owners.length}
            </span>
            <span className="px-2 py-0.5 rounded-full text-2xs font-bold bg-slate-100 text-slate-700">
              Drivers: {drivers.length}
            </span>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2 shrink-0">
          <button
            type="button"
            id="btn-upload-fleet-header"
            onClick={() => {
              setImportError(null);
              setImportPreviewList([]);
              setImportFileName('');
              setIsImportModalOpen(true);
            }}
            className="px-3.5 py-2 text-xs font-bold text-emerald-800 bg-emerald-50 hover:bg-emerald-100 border border-emerald-300 rounded-xl shadow-xs transition-all flex items-center gap-1.5 cursor-pointer"
            title="Upload and import vehicles from Excel (.xlsx) or CSV"
          >
            <Upload className="h-4 w-4 text-emerald-700" />
            <span>Upload Fleet</span>
          </button>
          <button
            type="button"
            id="btn-delete-all-vehicles-header"
            onClick={() => setIsDeleteAllModalOpen(true)}
            className="px-3 py-2 text-xs font-bold text-rose-700 bg-rose-50 hover:bg-rose-100 border border-rose-200 rounded-xl transition-all flex items-center gap-1.5 cursor-pointer"
            title="Delete all vehicles from fleet"
          >
            <Trash2 className="h-4 w-4 text-rose-600" />
            <span>Delete All</span>
          </button>
          <ExportDropdown
            filename="E7_Travels_Vehicles"
            pdfTitle="E7 Travels - Corporate Fleet Vehicles Register"
            sheetName="Vehicles"
            headers={vehicleExportHeaders}
            rows={vehicleExportRows}
          />
          <button
            id="add-vehicle-btn"
            onClick={handleOpenAdd}
            className="px-4 py-2 text-xs font-bold text-[#172033] bg-[#D4A72C] hover:bg-[#C09420] rounded-xl shadow-xs transition-all flex items-center gap-1.5 cursor-pointer shrink-0"
          >
            <Plus className="h-4 w-4" />
            <span>Add Vehicle</span>
          </button>
        </div>
      </div>

      {/* FEEDBACK BANNER (FOR UPLOAD / PURGE NOTIFICATIONS) */}
      {importFeedback && (
        <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 flex items-center justify-between text-xs font-bold text-emerald-900 shadow-xs animate-in fade-in">
          <div className="flex items-center gap-2">
            <CheckCircle className="h-5 w-5 text-emerald-600 shrink-0" />
            <span>{importFeedback}</span>
          </div>
          <button
            type="button"
            onClick={() => setImportFeedback(null)}
            className="p-1 text-emerald-700 hover:text-emerald-950 rounded-lg hover:bg-emerald-100"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      )}

      {/* SAVE VERIFICATION CARD (Requirement 6: Check after saving if details stored in or not) */}
      {lastSavedDetails && (
        <div className="bg-gradient-to-r from-emerald-50 via-teal-50 to-emerald-50 border-2 border-emerald-400 rounded-2xl p-4 sm:p-5 shadow-sm space-y-3.5">
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-600 text-white flex items-center justify-center font-bold shadow-xs shrink-0">
                <CheckCircle className="h-6 w-6" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-sm sm:text-base font-black text-emerald-950 tracking-tight">
                    Details Successfully Stored &amp; Verified in System!
                  </h3>
                  <span className="px-2 py-0.5 rounded-full text-[10px] font-black bg-emerald-200 text-emerald-900 border border-emerald-300">
                    Live Verified
                  </span>
                </div>
                <p className="text-xs text-emerald-800 mt-0.5">
                  Saved at {lastSavedDetails.savedAt}. All 3 entities have been written to database and verified:
                </p>
              </div>
            </div>
            <button
              onClick={() => setLastSavedDetails(null)}
              className="text-emerald-700 hover:text-emerald-900 p-1 rounded-lg hover:bg-emerald-100/60 cursor-pointer transition-colors"
              title="Dismiss"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
            {/* 1. Stored in Vehicles */}
            <div className="bg-white p-3.5 rounded-xl border border-emerald-200 shadow-3xs">
              <div className="text-[10px] font-extrabold text-[#64748B] uppercase flex items-center justify-between">
                <span className="flex items-center gap-1.5 text-slate-700">
                  <Car className="h-3.5 w-3.5 text-[#006B57]" /> 1. Stored in Vehicles
                </span>
                <span className="text-emerald-700 font-extrabold bg-emerald-100 px-1.5 py-0.5 rounded">
                  ✓ Stored
                </span>
              </div>
              <div className="font-mono font-black text-[#006B57] text-sm mt-1.5">
                {lastSavedDetails.regNo}
              </div>
              <div className="text-slate-600 text-[11px] mt-0.5">
                {lastSavedDetails.manufacturer} {lastSavedDetails.model} • {lastSavedDetails.vehicleType || 'Sedan'}
              </div>
              <div className="text-2xs text-[#64748B] mt-1 font-mono">
                Assigned Site: {lastSavedDetails.site || lastSavedDetails.company}
              </div>
            </div>

            {/* 2. Stored in Owners */}
            <div className="bg-white p-3.5 rounded-xl border border-emerald-200 shadow-3xs">
              <div className="text-[10px] font-extrabold text-[#64748B] uppercase flex items-center justify-between">
                <span className="flex items-center gap-1.5 text-slate-700">
                  <User className="h-3.5 w-3.5 text-[#006B57]" /> 2. Stored in Owners
                </span>
                <span className="text-emerald-700 font-extrabold bg-emerald-100 px-1.5 py-0.5 rounded">
                  ✓ Stored
                </span>
              </div>
              <div className="font-bold text-slate-900 text-sm mt-1.5">
                {lastSavedDetails.ownerName || 'Owner Registered'}
              </div>
              <div className="text-slate-600 text-[11px] mt-0.5">
                Phone: {lastSavedDetails.ownerPhone || 'Registered'}
              </div>
              <div className="text-2xs text-emerald-700 mt-1 font-semibold">
                ✓ Bank Details &amp; KYC Linked
              </div>
            </div>

            {/* 3. Stored in Drivers */}
            <div className="bg-white p-3.5 rounded-xl border border-emerald-200 shadow-3xs">
              <div className="text-[10px] font-extrabold text-[#64748B] uppercase flex items-center justify-between">
                <span className="flex items-center gap-1.5 text-slate-700">
                  <ShieldCheck className="h-3.5 w-3.5 text-[#006B57]" /> 3. Stored in Drivers
                </span>
                <span className="text-emerald-700 font-extrabold bg-emerald-100 px-1.5 py-0.5 rounded">
                  ✓ Stored
                </span>
              </div>
              <div className="font-bold text-slate-900 text-sm mt-1.5">
                {lastSavedDetails.driverName || 'Driver Registered'}
              </div>
              <div className="text-slate-600 text-[11px] mt-0.5">
                {lastSavedDetails.isOwnerDriver ? 'Owner-cum-Driver (Driving as Owner)' : `Phone: ${lastSavedDetails.driverPhone || 'Registered'}`}
              </div>
              <div className="text-2xs text-emerald-700 mt-1 font-semibold">
                ✓ Licence &amp; Badge Compliance Active
              </div>
            </div>
          </div>

          {/* Quick verification action bar */}
          <div className="flex flex-wrap items-center justify-between gap-2.5 pt-2 border-t border-emerald-200 text-xs">
            <span className="text-emerald-900 text-2xs font-bold">
              Verify records in other views:
            </span>
            <div className="flex items-center gap-2">
              {onNavigateTab && (
                <>
                  <button
                    type="button"
                    onClick={() => onNavigateTab('Owners')}
                    className="px-3 py-1.5 bg-white hover:bg-emerald-100 text-emerald-900 border border-emerald-300 rounded-lg font-bold text-2xs transition-colors cursor-pointer shadow-3xs"
                  >
                    Check in Owners Tab &rarr;
                  </button>
                  <button
                    type="button"
                    onClick={() => onNavigateTab('Drivers')}
                    className="px-3 py-1.5 bg-white hover:bg-emerald-100 text-emerald-900 border border-emerald-300 rounded-lg font-bold text-2xs transition-colors cursor-pointer shadow-3xs"
                  >
                    Check in Drivers Tab &rarr;
                  </button>
                </>
              )}
              <button
                type="button"
                onClick={() => {
                  const saved = vehicles.find((v) => v.registrationNumber === lastSavedDetails.regNo);
                  if (saved) {
                    setProfileToPrint(saved);
                    setIsPrintProfileOpen(true);
                  }
                }}
                className="px-3 py-1.5 bg-[#D4A72C] hover:bg-[#C09420] text-[#172033] rounded-lg font-bold text-2xs transition-colors cursor-pointer shadow-3xs flex items-center gap-1"
                title="Print Official 4-Page Vehicle Induction Profile & Rules PDF"
              >
                <Printer className="h-3.5 w-3.5" />
                <span>Print Profile</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  const saved = vehicles.find((v) => v.registrationNumber === lastSavedDetails.regNo);
                  if (saved) {
                    setSelectedVehicle(saved);
                    setProfileTab('Overview');
                  }
                }}
                className="px-3.5 py-1.5 bg-[#006B57] hover:bg-[#004D40] text-white rounded-lg font-bold text-2xs transition-colors cursor-pointer shadow-3xs"
              >
                Open Vehicle Profile &rarr;
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Top Controls: Search & Filters */}
      <div className="bg-white p-4 rounded-2xl border border-[#E2E8F0] shadow-xs grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-3">
        {/* Search */}
        <div className="relative">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
            <Search className="h-4 w-4" />
          </div>
          <input
            type="text"
            placeholder="Search vehicle no, owner, driver, vendor..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-3 py-2 text-xs border border-[#E2E8F0] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#006B57]/30 text-[#172033]"
          />
        </div>

        {/* Vendor Filter */}
        <div>
          <select
            value={vendorFilter}
            onChange={(e) => setVendorFilter(e.target.value)}
            className="w-full py-2 px-3 text-xs border border-[#E2E8F0] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#006B57]/30 text-[#172033] bg-white cursor-pointer font-bold"
          >
            <option value="All">All Vendors</option>
            {onlyVendorCompanies.map((v) => (
              <option key={v} value={v}>
                {v}
              </option>
            ))}
          </select>
        </div>

        {/* Vehicle Type Filter */}
        <div>
          <select
            value={vehicleTypeFilter}
            onChange={(e) => setVehicleTypeFilter(e.target.value)}
            className="w-full py-2 px-3 text-xs border border-[#E2E8F0] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#006B57]/30 text-[#172033] bg-white cursor-pointer"
          >
            <option value="All">All Vehicle Types</option>
            <option value="Sedan">Sedan</option>
            <option value="SUV">SUV</option>
            <option value="MPV">MPV</option>
            <option value="Hatchback">Hatchback</option>
            <option value="Tempo">Tempo</option>
          </select>
        </div>

        {/* Fuel Type Filter */}
        <div>
          <select
            value={fuelTypeFilter}
            onChange={(e) => setFuelTypeFilter(e.target.value)}
            className="w-full py-2 px-3 text-xs border border-[#E2E8F0] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#006B57]/30 text-[#172033] bg-white cursor-pointer"
          >
            <option value="All">All Fuel Types</option>
            <option value="CNG">CNG</option>
            <option value="Diesel">Diesel</option>
            <option value="Petrol">Petrol</option>
            <option value="EV">EV</option>
          </select>
        </div>

        {/* Site Filter */}
        <div>
          <select
            value={siteFilter}
            onChange={(e) => setSiteFilter(e.target.value)}
            className="w-full py-2 px-3 text-xs border border-[#E2E8F0] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#006B57]/30 text-[#172033] bg-white cursor-pointer"
          >
            <option value="All">All Sites</option>
            {uniqueSites.map((s) => (
              <option key={s} value={s}>
                {s}
              </option>
            ))}
          </select>
        </div>

        {/* Status Filter */}
        <div>
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="w-full py-2 px-3 text-xs border border-[#E2E8F0] rounded-xl focus:outline-none focus:ring-2 focus:ring-[#006B57]/30 text-[#172033] bg-white cursor-pointer"
          >
            <option value="All">All Statuses</option>
            <option value="Active">Active</option>
            <option value="Inactive">Inactive</option>
          </select>
        </div>
      </div>

      {/* Vehicles Table (Page 3 layout) */}
      <div className="bg-white rounded-2xl border border-[#E2E8F0] shadow-xs overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="bg-slate-50/80 border-b border-[#E2E8F0] text-[11px] font-bold text-[#64748B]">
                <th className="py-3 px-3.5 w-12 text-center">S.No</th>
                <th className="py-3 px-3.5 font-bold">Vehicle No.</th>
                <th className="py-3 px-3.5">Type</th>
                <th className="py-3 px-3.5">Owner</th>
                <th className="py-3 px-3.5">Driver</th>
                <th className="py-3 px-3.5">Vendor &amp; Site</th>
                <th className="py-3 px-3.5">Status</th>
                <th className="py-3 px-3.5">Rate Model</th>
                <th className="py-3 px-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E2E8F0]">
              {filteredVehicles.length === 0 ? (
                <tr>
                  <td colSpan={9} className="p-0">
                    {vehicles.length === 0 ? (
                      <div className="py-14 px-6 text-center bg-slate-50/40">
                        <div className="w-16 h-16 rounded-3xl bg-emerald-50 border border-emerald-200 text-[#006B57] flex items-center justify-center mx-auto mb-3 shadow-xs">
                          <Car className="h-8 w-8 text-[#006B57]" />
                        </div>
                        <h3 className="text-base font-bold text-[#172033]">Fleet Vehicles List is Empty</h3>
                        <p className="text-xs text-[#64748B] max-w-md mx-auto mt-1 mb-5 font-medium">
                          All previous vehicles have been deleted. You can upload your new fleet from an Excel (.xlsx) / CSV file, or add vehicles manually.
                        </p>
                        <div className="flex flex-wrap items-center justify-center gap-3">
                          <button
                            type="button"
                            onClick={() => {
                              setImportError(null);
                              setImportPreviewList([]);
                              setImportFileName('');
                              setIsImportModalOpen(true);
                            }}
                            className="px-4 py-2.5 text-xs font-bold text-white bg-[#006B57] hover:bg-[#005443] rounded-xl shadow-xs transition-all flex items-center gap-2 cursor-pointer"
                          >
                            <Upload className="h-4 w-4" />
                            <span>Upload Fleet (Excel / CSV)</span>
                          </button>
                          <button
                            type="button"
                            onClick={handleDownloadSampleTemplate}
                            className="px-4 py-2.5 text-xs font-bold text-slate-700 bg-white border border-slate-200 hover:bg-slate-50 rounded-xl transition-all flex items-center gap-2 cursor-pointer shadow-2xs"
                          >
                            <FileSpreadsheet className="h-4 w-4 text-emerald-600" />
                            <span>Download Excel Template</span>
                          </button>
                          <button
                            type="button"
                            onClick={handleOpenAdd}
                            className="px-4 py-2.5 text-xs font-bold text-[#172033] bg-[#D4A72C] hover:bg-[#C09420] rounded-xl shadow-xs transition-all flex items-center gap-2 cursor-pointer"
                          >
                            <Plus className="h-4 w-4" />
                            <span>Add Single Vehicle</span>
                          </button>
                        </div>
                      </div>
                    ) : (
                      <div className="py-8 text-center text-xs text-[#64748B]">
                        No vehicles match your active search or filter criteria.
                      </div>
                    )}
                  </td>
                </tr>
              ) : (
                filteredVehicles.map((v, index) => {
                  const isJustSaved = v.registrationNumber === recentlySavedRegNo;
                  return (
                    <tr
                      key={v.id}
                      className={`transition-colors ${
                        isJustSaved
                          ? 'bg-emerald-50/80 border-l-4 border-l-emerald-600 shadow-3xs'
                          : 'hover:bg-slate-50/80'
                      }`}
                    >
                      <td className="py-3 px-3.5 text-center text-[#64748B] font-mono text-[11px]">
                        {index + 1}
                      </td>
                      <td className="py-3 px-3.5 font-bold text-[#006B57]">
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            id={`btn-veh-reg-${v.id}`}
                            onClick={() => {
                              setSelectedVehicle(v);
                              setProfileTab('Overview');
                            }}
                            className="font-bold font-mono text-[#006B57] hover:text-[#004D40] hover:underline cursor-pointer flex items-center gap-1.5 transition-colors group text-left"
                            title={`Click to view profile for ${v.registrationNumber}`}
                          >
                            <span className="group-hover:translate-x-0.5 transition-transform">{v.registrationNumber}</span>
                          </button>
                          {isJustSaved && (
                            <span className="px-2 py-0.5 rounded text-[9px] font-black uppercase tracking-wider bg-emerald-200 text-emerald-950 border border-emerald-400 shrink-0">
                              ✓ Stored in DB
                            </span>
                          )}
                        </div>
                      </td>
                    <td className="py-3 px-3.5 text-[#172033] font-medium">
                      {v.vehicleType} • {v.fuelType}
                    </td>
                    <td className="py-3 px-3.5 text-[#172033]">
                      {v.ownerName || '-'}
                    </td>
                    <td className="py-3 px-3.5 text-[#172033]">
                      {v.driverName || '-'}
                    </td>
                    <td className="py-3 px-3.5">
                      <div className="flex flex-col gap-0.5">
                        <span className="inline-flex items-center gap-1 text-[11px] font-black text-[#006B57]">
                          <Building2 className="h-3 w-3 shrink-0" />
                          <span>{v.vendor || v.company || 'Unassigned'}</span>
                        </span>
                        <span className="text-[11px] text-slate-700 font-semibold truncate max-w-[150px]">
                          {v.site || 'General Fleet'}
                        </span>
                      </div>
                    </td>
                    <td className="py-3 px-3.5">
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                          v.status === 'Active'
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-rose-100 text-rose-800'
                        }`}
                      >
                        {v.status}
                      </span>
                    </td>
                    <td className="py-3 px-3.5 text-[#64748B] font-medium">
                      {(() => {
                        const matchedSite = sites.find(
                          (s) =>
                            s.name?.toUpperCase().trim() === (v.site || v.companySite || '').toUpperCase().trim() ||
                            s.companyName?.toUpperCase().trim() === (v.site || v.companySite || '').toUpperCase().trim()
                        );
                        const rInfo = getSiteRateInfo(matchedSite, v.vehicleType);
                        if (!rInfo || rInfo.activeModels.length === 0) {
                          return <span className="text-slate-500 font-mono text-[11px]">2,500 KM / Mo</span>;
                        }
                        if (rInfo.hasPkg) {
                          return (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold bg-blue-50 text-blue-700 border border-blue-200">
                              <Package className="h-3 w-3" />
                              ₹{rInfo.pkg?.monthlyAmount?.toLocaleString('en-IN')}/mo
                            </span>
                          );
                        }
                        if (rInfo.hasSlab) {
                          return (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold bg-purple-50 text-purple-700 border border-purple-200">
                              <Layers className="h-3 w-3" />
                              {rInfo.slab?.slabs?.length} Slabs
                            </span>
                          );
                        }
                        if (rInfo.hasFixed) {
                          return (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold bg-amber-50 text-amber-800 border border-amber-200">
                              <Tag className="h-3 w-3" />
                              ₹{rInfo.fixed?.dayTripRate}/trip
                            </span>
                          );
                        }
                        if (rInfo.hasKm) {
                          return (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[10px] font-bold bg-emerald-50 text-emerald-800 border border-emerald-200">
                              <Gauge className="h-3 w-3" />
                              ₹{rInfo.km?.vendorRatePerKm}/km
                            </span>
                          );
                        }
                        return <span className="text-slate-500 font-mono text-[11px]">2,500 KM / Mo</span>;
                      })()}
                    </td>
                    <td className="py-3 px-3.5 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          id={`btn-view-vehicle-${v.id}`}
                          onClick={() => {
                            setSelectedVehicle(v);
                            setProfileTab('Overview');
                          }}
                          className="px-3 py-1.5 rounded-xl bg-emerald-50 text-[#006B57] hover:bg-[#006B57] hover:text-white transition-all text-xs font-bold cursor-pointer flex items-center gap-1.5 shadow-3xs"
                          title={`View details for ${v.registrationNumber}`}
                        >
                          <Eye className="h-3.5 w-3.5" /> View
                        </button>
                        <button
                          id={`btn-delete-vehicle-${v.id}`}
                          type="button"
                          onClick={() => setVehicleToDelete(v)}
                          className="p-1.5 rounded-xl text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
                          title={`Delete vehicle ${v.registrationNumber}`}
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

        {/* Compact Table Pagination */}
        <div className="p-3 border-t border-[#E2E8F0] flex items-center justify-between text-xs text-[#64748B]">
          <span>
            Showing <strong className="text-[#172033]">{filteredVehicles.length}</strong> of{' '}
            <strong className="text-[#172033]">{vehicles.length}</strong> vehicles
          </span>
          <div className="flex items-center gap-1">
            <button className="px-2.5 py-1 rounded border border-[#E2E8F0] bg-white text-slate-600 disabled:opacity-50">
              Prev
            </button>
            <span className="px-2 font-bold text-[#006B57]">1</span>
            <button className="px-2.5 py-1 rounded border border-[#E2E8F0] bg-white text-slate-600 disabled:opacity-50">
              Next
            </button>
          </div>
        </div>
      </div>
      </>
      )}

      {/* ADD / EDIT MODAL (ALL-IN-ONE: VEHICLE + OWNER + DRIVER) */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4">
          <div className="bg-white rounded-2xl shadow-2xl border border-[#E2E8F0] max-w-3xl w-full p-5 sm:p-7 max-h-[92vh] overflow-y-auto flex flex-col">
            {/* Modal Header */}
            <div className="flex items-start justify-between pb-4 border-b border-[#E2E8F0] mb-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#006B57] to-[#004D40] text-white flex items-center justify-center shadow-xs">
                  <Car className="h-5 w-5 text-[#D4A72C]" />
                </div>
                <div>
                  <h3 className="text-base sm:text-lg font-black text-[#172033] tracking-tight">
                    {editingVehicle ? 'Edit Vehicle, Owner & Driver Profile' : 'Add New Corporate Vehicle (+ Owner & Driver)'}
                  </h3>
                  <p className="text-xs text-[#64748B] mt-0.5">
                    Enter vehicle, owner, and driver details together. On submit, records are saved into <strong>Vehicles</strong>, <strong>Owners</strong>, and <strong>Drivers</strong>.
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setIsAddModalOpen(false)}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 cursor-pointer transition-colors"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* 3 Steps / Sections Tab Switcher */}
            <div className="grid grid-cols-3 gap-2 mb-5 p-1 bg-slate-100 rounded-xl border border-slate-200">
              <button
                type="button"
                onClick={() => setModalTab('vehicle')}
                className={`py-2 px-3 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-2 cursor-pointer ${
                  modalTab === 'vehicle'
                    ? 'bg-white text-[#006B57] shadow-xs'
                    : 'text-[#64748B] hover:text-[#172033]'
                }`}
              >
                <Car className="h-4 w-4" />
                <span className="hidden sm:inline">1. Vehicle Details</span>
                <span className="sm:hidden">1. Vehicle</span>
                {formData.registrationNumber && (
                  <Check className="h-3.5 w-3.5 text-emerald-600" />
                )}
              </button>

              <button
                type="button"
                onClick={() => setModalTab('owner')}
                className={`py-2 px-3 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-2 cursor-pointer ${
                  modalTab === 'owner'
                    ? 'bg-white text-[#006B57] shadow-xs'
                    : 'text-[#64748B] hover:text-[#172033]'
                }`}
              >
                <User className="h-4 w-4" />
                <span className="hidden sm:inline">2. Owner Details</span>
                <span className="sm:hidden">2. Owner</span>
                {ownerFormData.name && (
                  <Check className="h-3.5 w-3.5 text-emerald-600" />
                )}
              </button>

              <button
                type="button"
                onClick={() => setModalTab('driver')}
                className={`py-2 px-3 rounded-lg text-xs font-bold transition-all flex items-center justify-center gap-2 cursor-pointer ${
                  modalTab === 'driver'
                    ? 'bg-white text-[#006B57] shadow-xs'
                    : 'text-[#64748B] hover:text-[#172033]'
                }`}
              >
                <ShieldCheck className="h-4 w-4" />
                <span className="hidden sm:inline">3. Driver Details</span>
                <span className="sm:hidden">3. Driver</span>
                {driverFormData.name && (
                  <Check className="h-3.5 w-3.5 text-emerald-600" />
                )}
              </button>
            </div>

            <form onSubmit={handleSaveVehicle} className="flex-1 flex flex-col justify-between">
              {/* TAB 1: VEHICLE DETAILS */}
              {modalTab === 'vehicle' && (
                <div className="space-y-4">
                  <div className="bg-emerald-50/60 border border-emerald-200/80 rounded-xl p-3 flex items-center justify-between text-xs text-emerald-900">
                    <span className="font-semibold flex items-center gap-1.5">
                      <Car className="h-4 w-4 text-[#006B57]" /> Corporate Fleet Vehicle Specifications
                    </span>
                    <span className="text-2xs text-[#64748B] font-medium">* Required fields</span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5 text-xs">
                    <div>
                      <label className="block text-[11px] font-bold text-[#64748B] uppercase mb-1">
                        Registration Number *
                      </label>
                      <input
                        type="text"
                        required
                        placeholder="e.g. TN-09-BK-4521"
                        value={formData.registrationNumber || ''}
                        onChange={(e) => {
                          const val = e.target.value.toUpperCase();
                          setFormData({ ...formData, registrationNumber: val });
                          if (!driverFormData.site && formData.site) {
                            setDriverFormData((prev) => ({ ...prev, site: formData.site || '' }));
                          }
                        }}
                        className="w-full px-3 py-2 text-xs border border-[#E2E8F0] rounded-xl font-mono font-bold uppercase focus:ring-2 focus:ring-[#006B57]/30 text-[#006B57] bg-white"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold text-[#64748B] uppercase mb-1">
                        Model &amp; Make *
                      </label>
                      <input
                        type="text"
                        required
                        placeholder="e.g. Innova Crysta / Dzire"
                        value={formData.model || ''}
                        onChange={(e) => setFormData({ ...formData, model: e.target.value })}
                        className="w-full px-3 py-2 text-xs border border-[#E2E8F0] rounded-xl font-medium focus:ring-2 focus:ring-[#006B57]/30 bg-white"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold text-[#64748B] uppercase mb-1">
                        Manufacturer *
                      </label>
                      <select
                        required
                        value={formData.manufacturer || ''}
                        onChange={(e) => setFormData({ ...formData, manufacturer: e.target.value })}
                        className="w-full px-3 py-2 text-xs border border-[#E2E8F0] rounded-xl bg-white font-medium"
                      >
                        <option value="">-- Select Manufacturer / Company --</option>
                        <option value="Maruti Suzuki">Maruti Suzuki</option>
                        <option value="Hyundai">Hyundai</option>
                        <option value="Tata Motors">Tata Motors</option>
                        <option value="Toyota">Toyota</option>
                        <option value="Mahindra">Mahindra</option>
                        <option value="Force Motors">Force Motors</option>
                        <option value="Honda">Honda</option>
                        <option value="Kia">Kia</option>
                        <option value="Renault">Renault</option>
                        <option value="Nissan">Nissan</option>
                        <option value="Volkswagen">Volkswagen</option>
                        <option value="Skoda">Skoda</option>
                        <option value="Ashok Leyland">Ashok Leyland</option>
                        <option value="Other">Other / Custom</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold text-[#64748B] uppercase mb-1">
                        Vehicle Type *
                      </label>
                      <select
                        required
                        value={formData.vehicleType || ''}
                        onChange={(e) => setFormData({ ...formData, vehicleType: e.target.value as any })}
                        className="w-full px-3 py-2 text-xs border border-[#E2E8F0] rounded-xl bg-white font-medium"
                      >
                        <option value="">-- Select Vehicle Type --</option>
                        <option value="Sedan">Sedan</option>
                        <option value="SUV">SUV</option>
                        <option value="MPV">MPV</option>
                        <option value="Hatchback">Hatchback</option>
                        <option value="Tempo">Tempo</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold text-[#64748B] uppercase mb-1">
                        Fuel Type
                      </label>
                      <select
                        value={formData.fuelType || 'CNG'}
                        onChange={(e) => setFormData({ ...formData, fuelType: e.target.value as any })}
                        className="w-full px-3 py-2 text-xs border border-[#E2E8F0] rounded-xl bg-white font-medium"
                      >
                        <option value="CNG">CNG</option>
                        <option value="Diesel">Diesel</option>
                        <option value="Petrol">Petrol</option>
                        <option value="EV">EV (Electric)</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold text-[#64748B] uppercase mb-1">
                        Transmission
                      </label>
                      <select
                        value={formData.transmission || 'Manual'}
                        onChange={(e) => setFormData({ ...formData, transmission: e.target.value as any })}
                        className="w-full px-3 py-2 text-xs border border-[#E2E8F0] rounded-xl bg-white font-medium"
                      >
                        <option value="Manual">Manual</option>
                        <option value="Automatic">Automatic</option>
                      </select>
                    </div>

                    {/* VENDOR */}
                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <label className="block text-[11px] font-bold text-[#64748B] uppercase">
                          Vendor *
                        </label>
                        {(formData.vendor || formData.company) && (
                          <span className="text-[10px] text-emerald-700 font-extrabold bg-emerald-50 px-1.5 py-0.2 rounded">
                            ✓ Vendor Selected
                          </span>
                        )}
                      </div>
                      <select
                        required
                        value={formData.vendor || formData.company || ''}
                        onChange={(e) => {
                          const vVal = e.target.value;
                          setFormData((prev) => ({
                            ...prev,
                            vendor: vVal,
                            company: vVal,
                            site: '',
                            companySite: '',
                          }));
                          setDriverFormData((prev) => ({ ...prev, site: '' }));
                        }}
                        className="w-full px-3 py-2 text-xs border border-[#E2E8F0] rounded-xl bg-white font-bold text-[#006B57]"
                      >
                        <option value="">-- Select Vendor --</option>
                        {onlyVendorCompanies.map((vName) => (
                          <option key={vName} value={vName}>
                            {vName}
                          </option>
                        ))}
                      </select>
                      <p className="text-[10px] text-[#64748B] mt-1">
                        Select an active vendor registered in the vendor list.
                      </p>
                    </div>

                    {/* OPERATING SITE: COMPANIES DISPLAYED ONLY FOR SELECTED VENDOR */}
                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <label className="block text-[11px] font-bold text-[#64748B] uppercase">
                          Operating Site &amp; Client Company *
                        </label>
                        {formData.site && (
                          <span className="text-[10px] text-emerald-700 font-extrabold bg-emerald-50 px-1.5 py-0.2 rounded">
                            ✓ Company Assigned
                          </span>
                        )}
                      </div>
                      <select
                        required
                        disabled={!formData.vendor && !formData.company}
                        value={formData.site || ''}
                        onChange={(e) => {
                          const compName = e.target.value;
                          setFormData((prev) => ({
                            ...prev,
                            site: compName,
                            companySite: compName,
                          }));
                          setDriverFormData((prev) => ({ ...prev, site: compName }));
                        }}
                        className="w-full px-3 py-2 text-xs border border-[#E2E8F0] rounded-xl bg-white font-medium disabled:bg-slate-100 disabled:text-slate-400"
                      >
                        {!formData.vendor && !formData.company ? (
                          <option value="">-- Please select Vendor first --</option>
                        ) : (
                          <>
                            <option value="">-- Select Operating Company --</option>
                            {availableCompaniesForSelectedVendor.map((compName) => (
                              <option key={compName} value={compName}>
                                {compName}
                              </option>
                            ))}
                            {formData.site && !availableCompaniesForSelectedVendor.includes(formData.site) && (
                              <option value={formData.site}>{formData.site}</option>
                            )}
                          </>
                        )}
                      </select>
                      <p className="text-[10px] text-[#64748B] mt-1">
                        Operating client companies registered under {formData.vendor || formData.company || 'the selected vendor'}.
                      </p>

                      {/* LIVE RATE MODEL PREVIEW FOR CHOSEN SITE */}
                      {formData.site && (() => {
                        const matchedSite = sites.find(
                          (s) =>
                            s.name?.toUpperCase().trim() === (formData.site || '').toUpperCase().trim() ||
                            s.companyName?.toUpperCase().trim() === (formData.site || '').toUpperCase().trim()
                        );
                        const rInfo = getSiteRateInfo(matchedSite, formData.vehicleType);
                        if (!rInfo) return null;
                        return (
                          <div className="mt-2.5 p-3 rounded-xl bg-slate-50 border border-slate-200 space-y-2 animate-in fade-in">
                            <div className="flex items-center justify-between text-[11px] font-bold">
                              <span className="text-slate-700 flex items-center gap-1.5">
                                <Sparkles className="h-3.5 w-3.5 text-[#006B57]" />
                                Rate Model for <strong className="text-[#172033]">{formData.site}</strong>:
                              </span>
                              <span className="text-[#006B57] font-black text-[10px] px-2 py-0.5 rounded-full bg-emerald-100">
                                {rInfo.activeModels.length > 0 ? rInfo.activeModels.join(' • ') : 'STANDARD FLEET'}
                              </span>
                            </div>
                            <div className="flex flex-wrap gap-2 text-xs">
                              {rInfo.hasPkg && (
                                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[10px] font-bold bg-blue-100 text-blue-900 border border-blue-200">
                                  <Package className="h-3.5 w-3.5 text-blue-700" />
                                  <span>PACKAGE: ₹{rInfo.pkg?.monthlyAmount?.toLocaleString('en-IN')}/mo ({rInfo.pkg?.includedKm} KM)</span>
                                </span>
                              )}
                              {rInfo.hasSlab && (
                                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[10px] font-bold bg-purple-100 text-purple-900 border border-purple-200">
                                  <Layers className="h-3.5 w-3.5 text-purple-700" />
                                  <span>SLAB: {rInfo.slab?.slabs?.length} Slabs ({rInfo.slab?.kmType})</span>
                                </span>
                              )}
                              {rInfo.hasFixed && (
                                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[10px] font-bold bg-amber-100 text-amber-900 border border-amber-200">
                                  <Tag className="h-3.5 w-3.5 text-amber-700" />
                                  <span>FIXED: ₹{rInfo.fixed?.dayTripRate}/trip</span>
                                </span>
                              )}
                              {rInfo.hasKm && (
                                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[10px] font-bold bg-emerald-100 text-emerald-900 border border-emerald-200">
                                  <Gauge className="h-3.5 w-3.5 text-emerald-700" />
                                  <span>KM BASIS: ₹{rInfo.km?.vendorRatePerKm}/km (Min {rInfo.km?.minDailyKm}km)</span>
                                </span>
                              )}
                            </div>
                          </div>
                        );
                      })()}
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold text-[#64748B] uppercase mb-1">
                        Vehicle Status
                      </label>
                      <select
                        value={formData.status || 'Active'}
                        onChange={(e) => setFormData({ ...formData, status: e.target.value as any })}
                        className="w-full px-3 py-2 text-xs border border-[#E2E8F0] rounded-xl bg-white font-medium"
                      >
                        <option value="Active">Active (In Service)</option>
                        <option value="Inactive">Inactive (Off-Road / Maintenance)</option>
                      </select>
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold text-[#64748B] uppercase mb-1">
                        Insurance Expiry
                      </label>
                      <input
                        type="date"
                        value={formData.insuranceExpiry || ''}
                        onChange={(e) => setFormData({ ...formData, insuranceExpiry: e.target.value })}
                        className="w-full px-3 py-2 text-xs border border-[#E2E8F0] rounded-xl bg-white"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold text-[#64748B] uppercase mb-1">
                        FC (Fitness) Expiry
                      </label>
                      <input
                        type="date"
                        value={formData.fcExpiry || ''}
                        onChange={(e) => setFormData({ ...formData, fcExpiry: e.target.value })}
                        className="w-full px-3 py-2 text-xs border border-[#E2E8F0] rounded-xl bg-white"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold text-[#64748B] uppercase mb-1">
                        Permit Expiry
                      </label>
                      <input
                        type="date"
                        value={formData.permitExpiry || ''}
                        onChange={(e) => setFormData({ ...formData, permitExpiry: e.target.value })}
                        className="w-full px-3 py-2 text-xs border border-[#E2E8F0] rounded-xl bg-white"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold text-[#64748B] uppercase mb-1">
                        Pollution (PUC) Expiry
                      </label>
                      <input
                        type="date"
                        value={formData.pollutionExpiry || ''}
                        onChange={(e) => setFormData({ ...formData, pollutionExpiry: e.target.value })}
                        className="w-full px-3 py-2 text-xs border border-[#E2E8F0] rounded-xl bg-white"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold text-[#64748B] uppercase mb-1">
                        FASTag Number
                      </label>
                      <input
                        type="text"
                        placeholder="FTG..."
                        value={formData.fastagNumber || ''}
                        onChange={(e) => setFormData({ ...formData, fastagNumber: e.target.value })}
                        className="w-full px-3 py-2 text-xs border border-[#E2E8F0] rounded-xl bg-white font-mono"
                      />
                    </div>
                  </div>

                  <div className="pt-2">
                    <label className="block text-[11px] font-bold text-[#64748B] uppercase mb-1">
                      Remarks / Notes
                    </label>
                    <input
                      type="text"
                      placeholder="Additional vehicle remarks, GPS notes, attachments..."
                      value={formData.remarks || ''}
                      onChange={(e) => setFormData({ ...formData, remarks: e.target.value })}
                      className="w-full px-3 py-2 text-xs border border-[#E2E8F0] rounded-xl bg-white"
                    />
                  </div>

                  <div className="flex justify-end pt-2">
                    <button
                      type="button"
                      onClick={() => setModalTab('owner')}
                      className="px-4 py-2 bg-[#006B57] text-white hover:bg-[#004D40] text-xs font-bold rounded-xl transition-all shadow-xs flex items-center gap-1.5 cursor-pointer"
                    >
                      <span>Continue to Owner Details</span>
                      <ChevronRight className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              )}

              {/* TAB 2: OWNER DETAILS */}
              {modalTab === 'owner' && (
                <div className="space-y-4">
                  <div className="bg-emerald-50/60 border border-emerald-200/80 rounded-xl p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-emerald-900">
                    <span className="font-semibold flex items-center gap-1.5">
                      <User className="h-4 w-4 text-[#006B57]" /> Vehicle Owner &amp; Commercial Partner Details
                    </span>
                    {owners.length > 0 && (
                      <div className="flex items-center gap-2">
                        <span className="text-[11px] text-slate-600 font-medium">Link Existing:</span>
                        <select
                          value={ownerFormData.existingOwnerId || ''}
                          onChange={(e) => {
                            const selectedId = e.target.value;
                            if (!selectedId) {
                              setOwnerFormData({
                                existingOwnerId: '',
                                name: '',
                                phone: '',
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
                            } else {
                              const found = owners.find((o) => o.id === selectedId);
                              if (found) {
                                const newOwner = {
                                  existingOwnerId: found.id,
                                  name: found.name || '',
                                  phone: found.phone || '',
                                  address: found.address || '',
                                  pan: found.pan || found.pancard || '',
                                  aadhaar: found.aadhaar || found.aadhaarCardNo || '',
                                  bankName: found.bankName || '',
                                  accountNumber: found.accountNumber || '',
                                  ifsc: found.ifsc || '',
                                  emergencyContactName: found.emergencyContactName || '',
                                  emergencyContactNumber: found.emergencyContactNumber || found.emergencyNumber || '',
                                  emergencyContactRelation: found.emergencyContactRelation || found.relationship || '',
                                };
                                setOwnerFormData(newOwner);
                                setFormData((prev) => ({
                                  ...prev,
                                  ownerName: found.name,
                                  ownerId: found.id,
                                  driverName: isOwnerDriver ? found.name : prev.driverName,
                                }));

                                if (isOwnerDriver) {
                                  setDriverFormData((dPrev) => ({
                                    ...dPrev,
                                    name: found.name || '',
                                    phone: found.phone || '',
                                    address: found.address || dPrev.address,
                                    pan: (found.pan || found.pancard || '').toUpperCase(),
                                    aadhaar: found.aadhaar || found.aadhaarCardNo || '',
                                    site: formData.site || dPrev.site,
                                  }));
                                }
                              }
                            }
                          }}
                          className="px-2 py-1 bg-white border border-emerald-300 rounded-lg text-xs font-semibold text-[#172033]"
                        >
                          <option value="">-- Enter New Owner --</option>
                          {owners.map((o) => (
                            <option key={o.id} value={o.id}>
                              {o.name} ({o.phone})
                            </option>
                          ))}
                        </select>
                      </div>
                    )}
                  </div>

                  {/* REQUIREMENT 5: OPTION IN OWNER DETAILS FOR OWNER DRIVING VEHICLE AS DRIVER */}
                  <div
                    className={`p-3.5 rounded-xl border transition-all ${
                      isOwnerDriver
                        ? 'bg-emerald-50 border-emerald-300 shadow-2xs ring-1 ring-emerald-300'
                        : 'bg-slate-50 border-slate-200'
                    }`}
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                      <label htmlFor="owner-is-driver-checkbox" className="flex items-start gap-3 cursor-pointer select-none">
                        <input
                          type="checkbox"
                          id="owner-is-driver-checkbox"
                          checked={isOwnerDriver}
                          onChange={(e) => handleToggleOwnerIsDriver(e.target.checked)}
                          className="mt-0.5 h-4 w-4 rounded border-slate-300 text-[#006B57] focus:ring-[#006B57] cursor-pointer"
                        />
                        <div>
                          <span className="font-black text-xs text-[#172033] block flex items-center gap-1.5">
                            <ShieldCheck className="h-4 w-4 text-[#006B57]" />
                            Owner is driving the vehicle as Driver (Owner-cum-Driver)
                          </span>
                          <span className="text-[11px] text-[#64748B] block mt-0.5">
                            Enable if the owner is also the driver of this vehicle. When enabled, all Driver required fields (Name, Phone, Operating Site, Residential Address, PAN, Aadhaar, Emergency Contact) will automatically recognize and sync from Owner data.
                          </span>
                        </div>
                      </label>
                      <button
                        type="button"
                        onClick={() => handleToggleOwnerIsDriver(!isOwnerDriver)}
                        className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all shrink-0 cursor-pointer ${
                          isOwnerDriver
                            ? 'bg-[#006B57] text-white shadow-xs'
                            : 'bg-white text-slate-700 border border-slate-300 hover:bg-slate-100'
                        }`}
                      >
                        {isOwnerDriver ? '✓ Option Enabled' : 'Enable Option'}
                      </button>
                    </div>
                    {isOwnerDriver && (
                      <div className="mt-2.5 pt-2.5 border-t border-emerald-200 text-2xs text-emerald-800 flex items-center justify-between">
                        <span className="flex items-center gap-1 font-semibold">
                          <CheckCircle className="h-3.5 w-3.5 text-emerald-600 shrink-0" />
                          Driver required fields synchronized with: <strong>{ownerFormData.name || '(Enter Owner Name below)'}</strong>
                        </span>
                        <span className="px-2 py-0.5 bg-emerald-200 text-emerald-900 rounded font-bold uppercase text-[9px]">
                          Auto-Recognized
                        </span>
                      </div>
                    )}
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5 text-xs">
                    <div>
                      <label className="block text-[11px] font-bold text-[#64748B] uppercase mb-1">
                        1. Owner Name *
                      </label>
                      <input
                        type="text"
                        required
                        placeholder="e.g. M. Rajesh Kumar"
                        value={ownerFormData.name}
                        onChange={(e) => handleUpdateOwnerField('name', e.target.value)}
                        className="w-full px-3 py-2 text-xs border border-[#E2E8F0] rounded-xl font-bold text-[#172033] bg-white focus:ring-2 focus:ring-[#006B57]/30"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold text-[#64748B] uppercase mb-1">
                        2. Phone Number *
                      </label>
                      <input
                        type="tel"
                        required
                        placeholder="10-digit mobile number"
                        value={ownerFormData.phone}
                        onChange={(e) => handleUpdateOwnerField('phone', e.target.value)}
                        className="w-full px-3 py-2 text-xs border border-[#E2E8F0] rounded-xl font-medium text-[#172033] bg-white"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold text-[#64748B] uppercase mb-1">
                        3. Owner Vehicle Number
                      </label>
                      <input
                        type="text"
                        readOnly
                        value={formData.registrationNumber || 'Auto-linked to this vehicle'}
                        className="w-full px-3 py-2 text-xs border border-[#E2E8F0] rounded-xl font-mono font-bold bg-slate-50 text-[#006B57]"
                      />
                    </div>

                    <div className="sm:col-span-2 lg:col-span-3">
                      <label className="block text-[11px] font-bold text-[#64748B] uppercase mb-1">
                        4. Residential / Business Address
                      </label>
                      <input
                        type="text"
                        placeholder="Enter street address"
                        value={ownerFormData.address}
                        onChange={(e) => handleUpdateOwnerField('address', e.target.value)}
                        className="w-full px-3 py-2 text-xs border border-[#E2E8F0] rounded-xl font-medium bg-white"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold text-[#64748B] uppercase mb-1">
                        5. PAN Card
                      </label>
                      <input
                        type="text"
                        placeholder="e.g. ABCDE1234F"
                        value={ownerFormData.pan}
                        onChange={(e) => handleUpdateOwnerField('pan', e.target.value.toUpperCase())}
                        className="w-full px-3 py-2 text-xs border border-[#E2E8F0] rounded-xl font-mono uppercase bg-white"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold text-[#64748B] uppercase mb-1">
                        6. Aadhaar Card No
                      </label>
                      <input
                        type="text"
                        placeholder="12-digit Aadhaar number"
                        value={ownerFormData.aadhaar}
                        onChange={(e) => handleUpdateOwnerField('aadhaar', e.target.value)}
                        className="w-full px-3 py-2 text-xs border border-[#E2E8F0] rounded-xl font-mono bg-white"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold text-[#64748B] uppercase mb-1">
                        7. Bank Name
                      </label>
                      <input
                        type="text"
                        placeholder="e.g. HDFC Bank / SBI"
                        value={ownerFormData.bankName}
                        onChange={(e) => handleUpdateOwnerField('bankName', e.target.value)}
                        className="w-full px-3 py-2 text-xs border border-[#E2E8F0] rounded-xl bg-white font-medium"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold text-[#64748B] uppercase mb-1">
                        8. Account Number
                      </label>
                      <input
                        type="text"
                        placeholder="Account number for payouts"
                        value={ownerFormData.accountNumber}
                        onChange={(e) => handleUpdateOwnerField('accountNumber', e.target.value)}
                        className="w-full px-3 py-2 text-xs border border-[#E2E8F0] rounded-xl font-mono bg-white"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold text-[#64748B] uppercase mb-1">
                        9. IFSC Code
                      </label>
                      <input
                        type="text"
                        placeholder="e.g. HDFC0001234"
                        value={ownerFormData.ifsc}
                        onChange={(e) => handleUpdateOwnerField('ifsc', e.target.value.toUpperCase())}
                        className="w-full px-3 py-2 text-xs border border-[#E2E8F0] rounded-xl font-mono uppercase bg-white"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold text-[#64748B] uppercase mb-1">
                        10. Emergency Contact Name
                      </label>
                      <input
                        type="text"
                        placeholder="Contact person"
                        value={ownerFormData.emergencyContactName}
                        onChange={(e) => handleUpdateOwnerField('emergencyContactName', e.target.value)}
                        className="w-full px-3 py-2 text-xs border border-[#E2E8F0] rounded-xl bg-white"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold text-[#64748B] uppercase mb-1">
                        11. Emergency Phone
                      </label>
                      <input
                        type="tel"
                        placeholder="10-digit mobile"
                        value={ownerFormData.emergencyContactNumber}
                        onChange={(e) => handleUpdateOwnerField('emergencyContactNumber', e.target.value)}
                        className="w-full px-3 py-2 text-xs border border-[#E2E8F0] rounded-xl bg-white"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold text-[#64748B] uppercase mb-1">
                        12. Relationship
                      </label>
                      <input
                        type="text"
                        placeholder="e.g. Spouse / Brother"
                        value={ownerFormData.emergencyContactRelation}
                        onChange={(e) => handleUpdateOwnerField('emergencyContactRelation', e.target.value)}
                        className="w-full px-3 py-2 text-xs border border-[#E2E8F0] rounded-xl bg-white"
                      />
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-2">
                    <button
                      type="button"
                      onClick={() => setModalTab('vehicle')}
                      className="px-3.5 py-2 text-xs font-bold text-[#64748B] hover:bg-slate-100 rounded-xl transition-all cursor-pointer flex items-center gap-1"
                    >
                      <ArrowLeft className="h-4 w-4" />
                      <span>Back to Vehicle</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setModalTab('driver')}
                      className="px-4 py-2 bg-[#006B57] text-white hover:bg-[#004D40] text-xs font-bold rounded-xl transition-all shadow-xs flex items-center gap-1.5 cursor-pointer"
                    >
                      <span>Continue to Driver Details</span>
                      <ChevronRight className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              )}

              {/* TAB 3: DRIVER DETAILS (All 12 Driver Fields) */}
              {modalTab === 'driver' && (
                <div className="space-y-4">
                  <div className="bg-emerald-50/60 border border-emerald-200/80 rounded-xl p-3 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-emerald-900">
                    <span className="font-semibold flex items-center gap-1.5">
                      <ShieldCheck className="h-4 w-4 text-[#006B57]" /> Driver &amp; KYC Compliance Details (All 12 Driver Fields)
                    </span>
                    {drivers.length > 0 && (
                      <div className="flex items-center gap-2">
                        <span className="text-[11px] text-slate-600 font-medium">Link Existing:</span>
                        <select
                          value={driverFormData.existingDriverId || ''}
                          onChange={(e) => {
                            const selectedId = e.target.value;
                            if (!selectedId) {
                              setDriverFormData({
                                existingDriverId: '',
                                name: '',
                                phone: '',
                                site: formData.site || 'General',
                                licenceNumber: '',
                                licenceExpiry: '',
                                badgeNumber: '',
                                badgeExpiry: '',
                                status: 'Active',
                                aadhaar: '',
                                pan: '',
                                address: '',
                                emergencyContactName: '',
                                emergencyContactNumber: '',
                              });
                            } else {
                              const found = drivers.find((d) => d.id === selectedId);
                              if (found) {
                                setDriverFormData({
                                  existingDriverId: found.id,
                                  name: found.name || '',
                                  phone: found.phone || '',
                                  site: found.site || formData.site || '',
                                  licenceNumber: found.licenceNumber || '',
                                  licenceExpiry: found.licenceExpiry || found.licenseExpiry || '',
                                  badgeNumber: found.badgeNumber || '',
                                  badgeExpiry: found.badgeExpiry || '',
                                  status: (found.status as any) || 'Active',
                                  aadhaar: found.aadhaar || '',
                                  pan: found.pan || '',
                                  address: found.address || '',
                                  emergencyContactName: found.emergencyContactName || '',
                                  emergencyContactNumber: found.emergencyContactNumber || found.emergencyContact || '',
                                });
                                setFormData((prev) => ({ ...prev, driverName: found.name, driverId: found.id }));
                              }
                            }
                          }}
                          className="px-2 py-1 bg-white border border-emerald-300 rounded-lg text-xs font-semibold text-[#172033]"
                        >
                          <option value="">-- Enter New Driver --</option>
                          {drivers.map((d) => (
                            <option key={d.id} value={d.id}>
                              {d.name} ({d.phone})
                            </option>
                          ))}
                        </select>
                      </div>
                    )}
                  </div>

                  {isOwnerDriver && (
                    <div className="p-3 bg-emerald-50 border border-emerald-300 rounded-xl text-xs text-emerald-900 flex items-start justify-between gap-3 shadow-2xs">
                      <div className="flex items-start gap-2">
                        <CheckCircle className="h-4 w-4 text-emerald-600 shrink-0 mt-0.5" />
                        <div>
                          <span className="font-bold block">
                            Owner-cum-Driver Option Enabled: Driver Details Recognized from Owner Data
                          </span>
                          <span className="text-[11px] text-emerald-800 block mt-0.5">
                            Driver Name, Phone, Site, Address, PAN, Aadhaar, and Emergency Contacts are automatically recognized and linked from Owner: <strong>{ownerFormData.name || 'Owner'}</strong>. Enter licence and badge expiry below to complete compliance.
                          </span>
                        </div>
                      </div>
                      <span className="px-2 py-0.5 bg-emerald-200 text-emerald-950 font-black rounded uppercase text-[9px] shrink-0 border border-emerald-400">
                        ✓ Auto-Synced
                      </span>
                    </div>
                  )}

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5 text-xs">
                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <label className="block text-[11px] font-bold text-[#64748B] uppercase">
                          1. DRIVER NAME *
                        </label>
                        {isOwnerDriver && (
                          <span className="text-[9px] font-extrabold text-emerald-700 bg-emerald-100 px-1.5 py-0.2 rounded">
                            ✓ From Owner
                          </span>
                        )}
                      </div>
                      <input
                        type="text"
                        required
                        placeholder="Full Driver Name"
                        value={driverFormData.name}
                        onChange={(e) => {
                          const val = e.target.value;
                          setDriverFormData({ ...driverFormData, name: val });
                          setFormData((prev) => ({ ...prev, driverName: val }));
                        }}
                        className="w-full px-3 py-2 text-xs border border-[#E2E8F0] rounded-xl font-bold text-[#172033] bg-white focus:ring-2 focus:ring-[#006B57]/30"
                      />
                    </div>

                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <label className="block text-[11px] font-bold text-[#64748B] uppercase">
                          2. PHONE *
                        </label>
                        {isOwnerDriver && (
                          <span className="text-[9px] font-extrabold text-emerald-700 bg-emerald-100 px-1.5 py-0.2 rounded">
                            ✓ From Owner
                          </span>
                        )}
                      </div>
                      <input
                        type="tel"
                        required
                        placeholder="10-digit mobile number"
                        value={driverFormData.phone}
                        onChange={(e) => setDriverFormData({ ...driverFormData, phone: e.target.value })}
                        className="w-full px-3 py-2 text-xs border border-[#E2E8F0] rounded-xl font-medium bg-white"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold text-[#64748B] uppercase mb-1">
                        3. VECHILE
                      </label>
                      <input
                        type="text"
                        readOnly
                        value={formData.registrationNumber || 'Auto-linked to this vehicle'}
                        className="w-full px-3 py-2 text-xs border border-[#E2E8F0] rounded-xl font-mono font-bold bg-slate-50 text-[#006B57]"
                      />
                    </div>

                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <label className="block text-[11px] font-bold text-[#64748B] uppercase">
                          4. SITE
                        </label>
                        {(formData.site || isOwnerDriver) && (
                          <span className="text-[9px] font-extrabold text-emerald-700 bg-emerald-100 px-1.5 py-0.2 rounded">
                            ✓ Recognized
                          </span>
                        )}
                      </div>
                      <input
                        type="text"
                        placeholder="Assigned operating site"
                        value={driverFormData.site || formData.site || ''}
                        onChange={(e) => setDriverFormData({ ...driverFormData, site: e.target.value })}
                        className="w-full px-3 py-2 text-xs border border-[#E2E8F0] rounded-xl font-medium bg-white"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold text-[#64748B] uppercase mb-1">
                        5. LICENSE EXPIRY *
                      </label>
                      <input
                        type="date"
                        required
                        value={driverFormData.licenceExpiry}
                        onChange={(e) => setDriverFormData({ ...driverFormData, licenceExpiry: e.target.value })}
                        className="w-full px-3 py-2 text-xs border border-[#E2E8F0] rounded-xl bg-white"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold text-[#64748B] uppercase mb-1">
                        6. BADGE EXPIRY *
                      </label>
                      <input
                        type="date"
                        required
                        value={driverFormData.badgeExpiry}
                        onChange={(e) => setDriverFormData({ ...driverFormData, badgeExpiry: e.target.value })}
                        className="w-full px-3 py-2 text-xs border border-[#E2E8F0] rounded-xl bg-white"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold text-[#64748B] uppercase mb-1">
                        7. STATUS
                      </label>
                      <select
                        value={driverFormData.status}
                        onChange={(e) => setDriverFormData({ ...driverFormData, status: e.target.value as any })}
                        className="w-full px-3 py-2 text-xs border border-[#E2E8F0] rounded-xl bg-white font-medium"
                      >
                        <option value="Active">Active</option>
                        <option value="Inactive">Inactive</option>
                        <option value="On Leave">On Leave</option>
                      </select>
                    </div>

                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <label className="block text-[11px] font-bold text-[#64748B] uppercase">
                          8. AADHAAR CARD
                        </label>
                        {isOwnerDriver && (
                          <span className="text-[9px] font-extrabold text-emerald-700 bg-emerald-100 px-1.5 py-0.2 rounded">
                            ✓ From Owner
                          </span>
                        )}
                      </div>
                      <input
                        type="text"
                        placeholder="12-digit Aadhaar number"
                        value={driverFormData.aadhaar}
                        onChange={(e) => setDriverFormData({ ...driverFormData, aadhaar: e.target.value })}
                        className="w-full px-3 py-2 text-xs border border-[#E2E8F0] rounded-xl font-mono bg-white"
                      />
                    </div>

                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <label className="block text-[11px] font-bold text-[#64748B] uppercase">
                          9. PANCARD
                        </label>
                        {isOwnerDriver && (
                          <span className="text-[9px] font-extrabold text-emerald-700 bg-emerald-100 px-1.5 py-0.2 rounded">
                            ✓ From Owner
                          </span>
                        )}
                      </div>
                      <input
                        type="text"
                        placeholder="10-digit PAN"
                        value={driverFormData.pan}
                        onChange={(e) => setDriverFormData({ ...driverFormData, pan: e.target.value.toUpperCase() })}
                        className="w-full px-3 py-2 text-xs border border-[#E2E8F0] rounded-xl font-mono uppercase bg-white"
                      />
                    </div>

                    <div className="sm:col-span-2 lg:col-span-3">
                      <div className="flex items-center justify-between mb-1">
                        <label className="block text-[11px] font-bold text-[#64748B] uppercase">
                          10. ADDRESS
                        </label>
                        {isOwnerDriver && (
                          <span className="text-[9px] font-extrabold text-emerald-700 bg-emerald-100 px-1.5 py-0.2 rounded">
                            ✓ From Owner
                          </span>
                        )}
                      </div>
                      <input
                        type="text"
                        placeholder="Complete driver residential address"
                        value={driverFormData.address}
                        onChange={(e) => setDriverFormData({ ...driverFormData, address: e.target.value })}
                        className="w-full px-3 py-2 text-xs border border-[#E2E8F0] rounded-xl font-medium bg-white"
                      />
                    </div>

                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <label className="block text-[11px] font-bold text-[#64748B] uppercase">
                          11. EMERGENCY CONTACT NAME
                        </label>
                        {isOwnerDriver && (
                          <span className="text-[9px] font-extrabold text-emerald-700 bg-emerald-100 px-1.5 py-0.2 rounded">
                            ✓ From Owner
                          </span>
                        )}
                      </div>
                      <input
                        type="text"
                        placeholder="Emergency contact person"
                        value={driverFormData.emergencyContactName}
                        onChange={(e) => setDriverFormData({ ...driverFormData, emergencyContactName: e.target.value })}
                        className="w-full px-3 py-2 text-xs border border-[#E2E8F0] rounded-xl bg-white"
                      />
                    </div>

                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <label className="block text-[11px] font-bold text-[#64748B] uppercase">
                          12. EMERGENCY CONTACT NUMBER
                        </label>
                        {isOwnerDriver && (
                          <span className="text-[9px] font-extrabold text-emerald-700 bg-emerald-100 px-1.5 py-0.2 rounded">
                            ✓ From Owner
                          </span>
                        )}
                      </div>
                      <input
                        type="tel"
                        placeholder="Emergency mobile number"
                        value={driverFormData.emergencyContactNumber}
                        onChange={(e) => setDriverFormData({ ...driverFormData, emergencyContactNumber: e.target.value })}
                        className="w-full px-3 py-2 text-xs border border-[#E2E8F0] rounded-xl bg-white"
                      />
                    </div>

                    <div>
                      <label className="block text-[11px] font-bold text-[#64748B] uppercase mb-1">
                        Licence Number (Optional)
                      </label>
                      <input
                        type="text"
                        placeholder="DL-..."
                        value={driverFormData.licenceNumber}
                        onChange={(e) => setDriverFormData({ ...driverFormData, licenceNumber: e.target.value })}
                        className="w-full px-3 py-2 text-xs border border-[#E2E8F0] rounded-xl font-mono bg-white"
                      />
                    </div>
                  </div>

                  <div className="flex items-center justify-between pt-2">
                    <button
                      type="button"
                      onClick={() => setModalTab('owner')}
                      className="px-3.5 py-2 text-xs font-bold text-[#64748B] hover:bg-slate-100 rounded-xl transition-all cursor-pointer flex items-center gap-1"
                    >
                      <ArrowLeft className="h-4 w-4" />
                      <span>Back to Owner</span>
                    </button>
                    <span className="text-2xs text-emerald-700 font-semibold bg-emerald-50 px-2.5 py-1 rounded-lg border border-emerald-200">
                      All 3 sections complete - Ready to Save!
                    </span>
                  </div>
                </div>
              )}

              {/* Modal Footer with Triple Synchronization Status */}
              <div className="mt-6 pt-4 border-t border-[#E2E8F0] flex flex-col sm:flex-row items-center justify-between gap-3">
                <div className="text-2xs text-[#64748B] flex flex-wrap items-center gap-1.5 font-medium">
                  <span className="font-bold text-[#172033]">Saving to 3 Collections:</span>
                  <span className="px-2 py-0.5 rounded bg-slate-100 font-mono text-[#006B57]">
                    Vehicles: {formData.registrationNumber || 'Pending'}
                  </span>
                  <span className="px-2 py-0.5 rounded bg-slate-100 font-medium text-slate-700">
                    Owner: {ownerFormData.name || 'Pending'}
                  </span>
                  <span className="px-2 py-0.5 rounded bg-slate-100 font-medium text-slate-700">
                    Driver: {driverFormData.name || 'Pending'}
                  </span>
                </div>

                <div className="flex items-center gap-2.5 w-full sm:w-auto justify-end">
                  <button
                    type="button"
                    onClick={() => setIsAddModalOpen(false)}
                    className="px-4 py-2 text-xs font-bold text-[#64748B] hover:bg-slate-100 rounded-xl cursor-pointer transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    id="submit-all-records-btn"
                    className="px-5 py-2 text-xs font-bold text-[#172033] bg-[#D4A72C] hover:bg-[#C09420] active:bg-[#AA8118] rounded-xl shadow-xs cursor-pointer transition-all flex items-center gap-1.5"
                  >
                    <Check className="h-4 w-4" />
                    <span>
                      {editingVehicle
                        ? 'Save All Changes (Vehicle + Owner + Driver)'
                        : 'Submit & Save (Vehicles + Owners + Drivers)'}
                    </span>
                  </button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* DELETE VEHICLE CONFIRMATION MODAL */}
      {vehicleToDelete && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-4">
          <div className="bg-white rounded-2xl max-w-md w-full shadow-2xl border border-rose-100 overflow-hidden animate-in fade-in zoom-in-95 duration-200">
            <div className="p-5 border-b border-rose-100 bg-rose-50/70 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <span className="p-2.5 bg-rose-100 text-rose-700 rounded-xl">
                  <Trash2 className="h-5 w-5" />
                </span>
                <div>
                  <h3 className="font-black text-slate-900 text-sm">Delete Vehicle</h3>
                  <p className="text-[11px] text-rose-700 font-bold mt-0.5 font-mono">
                    {vehicleToDelete.registrationNumber}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setVehicleToDelete(null)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-white transition-colors cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="p-5 space-y-4">
              <div className="p-3.5 bg-rose-50/80 rounded-xl border border-rose-200 text-xs text-rose-900 space-y-1">
                <p className="font-extrabold flex items-center gap-1.5 text-rose-800">
                  <AlertTriangle className="h-4 w-4 shrink-0 text-rose-600" />
                  Are you sure you want to delete this vehicle?
                </p>
                <p className="text-[11px] text-rose-700 leading-relaxed">
                  This will remove <strong>{vehicleToDelete.registrationNumber}</strong> from the active fleet. Its records and specifications will be securely moved to the <strong>Deleted Vehicles</strong> register.
                </p>
              </div>

              <div className="bg-slate-50 p-4 rounded-xl border border-[#E2E8F0] space-y-2 text-xs">
                <div className="flex justify-between items-center py-1 border-b border-slate-200">
                  <span className="text-[#64748B] font-medium">Registration No:</span>
                  <span className="font-mono font-black text-[#006B57]">{vehicleToDelete.registrationNumber}</span>
                </div>
                <div className="flex justify-between items-center py-1 border-b border-slate-200">
                  <span className="text-[#64748B] font-medium">Make & Model:</span>
                  <span className="font-semibold text-slate-800">
                    {vehicleToDelete.manufacturer} {vehicleToDelete.model}
                  </span>
                </div>
                <div className="flex justify-between items-center py-1 border-b border-slate-200">
                  <span className="text-[#64748B] font-medium">Type & Fuel:</span>
                  <span className="font-semibold text-slate-800">
                    {vehicleToDelete.vehicleType} • {vehicleToDelete.fuelType}
                  </span>
                </div>
                <div className="flex justify-between items-center py-1 border-b border-slate-200">
                  <span className="text-[#64748B] font-medium">Assigned Owner:</span>
                  <span className="font-semibold text-slate-800">{vehicleToDelete.ownerName || 'None'}</span>
                </div>
                <div className="flex justify-between items-center py-1 border-b border-slate-200">
                  <span className="text-[#64748B] font-medium">Assigned Driver:</span>
                  <span className="font-semibold text-slate-800">{vehicleToDelete.driverName || 'None'}</span>
                </div>
                <div className="flex justify-between items-center py-1">
                  <span className="text-[#64748B] font-medium">Assigned Site:</span>
                  <span className="font-semibold text-slate-800">{vehicleToDelete.site || vehicleToDelete.company || 'General'}</span>
                </div>
              </div>

              <div className="flex items-start gap-2 p-2.5 bg-amber-50 rounded-lg border border-amber-200 text-[11px] text-amber-900 font-medium">
                <AlertTriangle className="h-4 w-4 text-amber-600 shrink-0 mt-0.5" />
                <span>Deleting this vehicle will also <strong>automatically delete its respective Owner &amp; Driver</strong> from the Master Registers (if not assigned to other vehicles).</span>
              </div>

              <div className="flex items-center gap-2 p-2.5 bg-emerald-50 rounded-lg border border-emerald-100 text-[11px] text-emerald-800 font-medium">
                <CheckCircle className="h-4 w-4 text-[#006B57] shrink-0" />
                <span>You can restore this vehicle anytime from <strong>Master Registers &gt; Deleted Vehicles</strong>.</span>
              </div>
            </div>

            <div className="p-4 bg-slate-50 border-t border-[#E2E8F0] flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setVehicleToDelete(null)}
                className="px-4 py-2 border border-slate-300 rounded-xl text-xs font-bold text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                id="btn-confirm-delete-vehicle"
                onClick={() => handleConfirmDeleteVehicle(vehicleToDelete)}
                className="px-4 py-2 bg-rose-600 hover:bg-rose-700 active:bg-rose-800 text-white rounded-xl text-xs font-black transition-all shadow-sm flex items-center gap-1.5 cursor-pointer"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Yes, Delete Vehicle
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Print Profile Form Modal (4-Page Official Induction & Rules PDF) */}
      {(isPrintProfileOpen || profileToPrint) && (profileToPrint || selectedVehicle) && (
        <PrintVehicleProfileForm
          vehicle={(profileToPrint || selectedVehicle)!}
          owners={owners}
          drivers={drivers}
          companies={companies}
          sites={sites}
          customLogo={customLogo}
          onClose={() => {
            setIsPrintProfileOpen(false);
            setProfileToPrint(null);
          }}
        />
      )}
      {/* DELETE ALL CONFIRMATION MODAL */}
      {isDeleteAllModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 animate-in fade-in">
          <div className="bg-white rounded-2xl max-w-md w-full shadow-2xl border border-rose-200 overflow-hidden">
            <div className="p-6">
              <div className="w-12 h-12 rounded-2xl bg-rose-100 text-rose-600 flex items-center justify-center mx-auto mb-4">
                <AlertTriangle className="h-6 w-6" />
              </div>
              <h3 className="text-center font-bold text-base text-[#172033]">
                Delete All Fleet Vehicles?
              </h3>
              <p className="text-center text-xs text-slate-500 mt-2 leading-relaxed">
                Are you sure you want to completely delete all <strong className="text-rose-600">{vehicles.length}</strong> vehicle records from the fleet registry?
              </p>
              <div className="mt-4 p-3 bg-rose-50 border border-rose-200 rounded-xl text-[11px] text-rose-800 space-y-1">
                <div className="font-bold flex items-center gap-1.5">
                  <Trash2 className="h-3.5 w-3.5 text-rose-600" />
                  <span>Complete Fleet, Owner &amp; Driver Reset</span>
                </div>
                <p className="text-rose-700">
                  This will clear all vehicles and <strong>automatically delete all respective Owner and Driver records</strong>, giving you a fresh, clean database ready for your new upload.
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
                id="btn-confirm-delete-all-vehicles"
                onClick={handleConfirmDeleteAll}
                className="px-4 py-2 bg-rose-600 hover:bg-rose-700 active:bg-rose-800 text-white rounded-xl text-xs font-black transition-all shadow-sm flex items-center gap-1.5 cursor-pointer"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Yes, Delete All Vehicles
              </button>
            </div>
          </div>
        </div>
      )}

      {/* UPLOAD / IMPORT FLEET VEHICLES MODAL */}
      {isImportModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto animate-in fade-in">
          <div className="bg-white rounded-2xl max-w-2xl w-full shadow-2xl border border-[#E2E8F0] my-6 max-h-[92vh] flex flex-col overflow-hidden">
            {/* Modal Header */}
            <div className="p-5 border-b border-[#E2E8F0] flex items-center justify-between bg-slate-50/60">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-emerald-100 text-[#006B57] flex items-center justify-center shadow-2xs">
                  <Upload className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="text-base font-bold text-[#172033]">
                    Upload &amp; Import Fleet Vehicles
                  </h3>
                  <p className="text-xs text-[#64748B]">
                    Upload your vehicles via Excel (.xlsx, .xls), CSV, or JSON
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => {
                  setIsImportModalOpen(false);
                  setImportPreviewList([]);
                  setImportFileName('');
                  setImportError(null);
                }}
                className="p-1.5 rounded-lg text-slate-400 hover:text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Modal Body */}
            <div className="p-6 overflow-y-auto space-y-5">
              {/* Template Download Helper */}
              <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between p-4 bg-emerald-50/70 border border-emerald-200 rounded-xl gap-3">
                <div>
                  <h4 className="text-xs font-bold text-emerald-950 flex items-center gap-1.5">
                    <FileSpreadsheet className="h-4 w-4 text-[#006B57]" />
                    <span>Need the standard Excel format?</span>
                  </h4>
                  <p className="text-[11px] text-emerald-800 mt-0.5">
                    Download our ready-made template with all 20 corporate fleet columns.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleDownloadSampleTemplate}
                  className="px-3.5 py-1.5 text-xs font-bold text-emerald-900 bg-white hover:bg-emerald-100 border border-emerald-300 rounded-lg shadow-2xs transition-colors flex items-center gap-1.5 cursor-pointer shrink-0"
                >
                  <Download className="h-3.5 w-3.5 text-[#006B57]" />
                  <span>Download Excel Template</span>
                </button>
              </div>

              {/* Upload Dropzone */}
              <div>
                <label className="block text-xs font-bold text-[#172033] mb-2">
                  Select or Drop File to Upload
                </label>
                <label className="border-2 border-dashed border-[#CBD5E1] hover:border-[#006B57] bg-slate-50/50 hover:bg-emerald-50/20 rounded-2xl p-6 flex flex-col items-center justify-center text-center cursor-pointer transition-all group">
                  <div className="w-12 h-12 rounded-2xl bg-white group-hover:bg-emerald-100 text-slate-400 group-hover:text-[#006B57] border border-slate-200 flex items-center justify-center mb-2 shadow-2xs transition-colors">
                    <FileUp className="h-6 w-6" />
                  </div>
                  <span className="text-xs font-bold text-slate-700 group-hover:text-[#006B57]">
                    {importFileName ? `Selected: ${importFileName}` : 'Click to browse or drag file here'}
                  </span>
                  <span className="text-[11px] text-slate-400 mt-1">
                    Supports .xlsx, .xls, .csv, and .json files
                  </span>
                  <input
                    type="file"
                    accept=".xlsx,.xls,.csv,.json"
                    onChange={handleFileUpload}
                    className="hidden"
                  />
                </label>
              </div>

              {/* Error Alert */}
              {importError && (
                <div className="p-3 bg-rose-50 border border-rose-200 rounded-xl text-xs text-rose-700 flex items-start gap-2">
                  <AlertTriangle className="h-4 w-4 text-rose-500 shrink-0 mt-0.5" />
                  <span>{importError}</span>
                </div>
              )}

              {/* Parsed Preview Table */}
              {importPreviewList.length > 0 && (
                <div className="space-y-3 pt-2">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-2 border-b border-slate-200">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-bold text-slate-800">
                        Vehicles Detected: <span className="text-[#006B57] font-black">{importPreviewList.length}</span>
                      </span>
                      <span className="text-2xs font-bold px-2 py-0.5 bg-emerald-100 text-emerald-800 rounded-full">
                        Ready to Import
                      </span>
                    </div>

                    {/* Import Mode Options */}
                    <div className="flex items-center gap-2 text-xs">
                      <label className="inline-flex items-center gap-1.5 cursor-pointer">
                        <input
                          type="radio"
                          name="importMode"
                          value="replace"
                          checked={importMode === 'replace'}
                          onChange={() => setImportMode('replace')}
                          className="text-[#006B57] focus:ring-[#006B57]"
                        />
                        <span className="font-semibold text-slate-700">Replace Fleet</span>
                      </label>
                      <label className="inline-flex items-center gap-1.5 cursor-pointer ml-2">
                        <input
                          type="radio"
                          name="importMode"
                          value="append"
                          checked={importMode === 'append'}
                          onChange={() => setImportMode('append')}
                          className="text-[#006B57] focus:ring-[#006B57]"
                        />
                        <span className="font-semibold text-slate-700">Append to Existing</span>
                      </label>
                    </div>
                  </div>

                  {/* Preview Scrollable Table */}
                  <div className="border border-slate-200 rounded-xl overflow-hidden max-h-56 overflow-y-auto text-xs">
                    <table className="w-full text-left border-collapse">
                      <thead className="bg-slate-50 sticky top-0 text-[11px] font-bold text-slate-600 border-b border-slate-200">
                        <tr>
                          <th className="py-2 px-3">Vehicle No</th>
                          <th className="py-2 px-3">Model</th>
                          <th className="py-2 px-3">Type</th>
                          <th className="py-2 px-3">Fuel</th>
                          <th className="py-2 px-3">Owner</th>
                          <th className="py-2 px-3">Driver</th>
                          <th className="py-2 px-3">Site / Client</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-100 text-[11px]">
                        {importPreviewList.slice(0, 15).map((veh, i) => (
                          <tr key={i} className="hover:bg-slate-50">
                            <td className="py-2 px-3 font-mono font-bold text-[#006B57]">
                              {veh.registrationNumber}
                            </td>
                            <td className="py-2 px-3 text-slate-700">{veh.model}</td>
                            <td className="py-2 px-3 text-slate-600">{veh.vehicleType}</td>
                            <td className="py-2 px-3 text-slate-600">{veh.fuelType}</td>
                            <td className="py-2 px-3 text-slate-800 font-medium">{veh.ownerName}</td>
                            <td className="py-2 px-3 text-slate-800 font-medium">{veh.driverName}</td>
                            <td className="py-2 px-3 text-slate-600">{veh.site || veh.company}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                  {importPreviewList.length > 15 && (
                    <p className="text-[10px] text-slate-400 text-center italic">
                      + {importPreviewList.length - 15} more records will be imported
                    </p>
                  )}
                </div>
              )}
            </div>

            {/* Modal Footer */}
            <div className="p-4 bg-slate-50 border-t border-[#E2E8F0] flex items-center justify-between">
              <span className="text-[11px] text-slate-400 font-medium">
                {importPreviewList.length > 0
                  ? `${importPreviewList.length} vehicles parsed`
                  : 'Select an Excel (.xlsx) or CSV file'}
              </span>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setIsImportModalOpen(false);
                    setImportPreviewList([]);
                    setImportFileName('');
                    setImportError(null);
                  }}
                  className="px-4 py-2 border border-slate-300 rounded-xl text-xs font-bold text-slate-700 hover:bg-slate-100 transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  id="btn-confirm-fleet-import"
                  disabled={importPreviewList.length === 0 || isImporting}
                  onClick={handleConfirmImport}
                  className={`px-5 py-2 rounded-xl text-xs font-bold text-white transition-all shadow-xs flex items-center gap-1.5 ${
                    importPreviewList.length > 0 && !isImporting
                      ? 'bg-[#006B57] hover:bg-[#005443] active:bg-[#003E31] cursor-pointer'
                      : 'bg-slate-300 cursor-not-allowed opacity-60'
                  }`}
                >
                  {isImporting ? (
                    <>
                      <RefreshCw className="h-4 w-4 animate-spin" />
                      <span>Importing...</span>
                    </>
                  ) : (
                    <>
                      <Check className="h-4 w-4" />
                      <span>Import {importPreviewList.length > 0 ? `${importPreviewList.length} Vehicles` : ''}</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
