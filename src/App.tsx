/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { auth, db, storage } from './lib/firebase';
import { onAuthStateChanged, signOut, User } from 'firebase/auth';
import { onSnapshot, doc } from 'firebase/firestore';
import { getDownloadURL, ref, uploadString } from 'firebase/storage';
import {
  saveStateToFirestore,
  loadStateFromFirestore,
  saveAllStateToFirestore,
  mergeArraysById,
  smartMergeRecords,
  isQuotaError,
  setLastSavedHash,
  FleetState,
} from './lib/firestoreService';
import {
  Vehicle,
  Owner,
  Driver,
  Company,
  Site,
  CompanyPayment,
  Expense,
  Enquiry,
  DeletedVehicle,
  SlabRate,
  AdvanceRecord,
  RecoveryRecord,
  DailyRunningEntry,
  InvoiceRecord,
  PaymentRecord,
  AttachmentRecord,
  FinancialSettings,
  PaymentLogEntry,
  PaymentMethod,
  AdvanceType,
  ExpenseType,
  Vendor,
  ManualLedgerStore,
  RuleRecord,
  DocumentRecipient,
} from './types';
import { sanitizeUniqueEntities, deduplicateDeletedVehicles, getKeyFieldsForCollection, generateUniqueOwnerId, generateUniqueDriverId } from './lib/idUtils';

// Icons
import {
  LayoutDashboard,
  Database,
  Calculator,
  FileText,
  Settings as SettingsIcon,
  LogOut,
  LogIn,
  RefreshCw,
  TrendingDown,
  TrendingUp,
  FileSpreadsheet,
  Award,
  AlertCircle,
  AlertTriangle,
  ExternalLink,
  X,
  Cloud,
  CheckCircle2,
  Files,
  Search,
  Bell,
  Menu,
  Car,
  Users,
  Building2,
  Gauge,
  CreditCard,
  RotateCcw,
  Receipt,
  DollarSign,
  FileCheck2,
  ShieldCheck,
} from 'lucide-react';

// Sub Components
import Dashboard from './components/Dashboard';
import MasterViews from './components/MasterViews';
import TransactionViews from './components/TransactionViews';
import LedgerViews from './components/LedgerViews';
import SettlementViews from './components/SettlementViews';
import Reports from './components/Reports';
import VbaExport from './components/VbaExport';
import Settings from './components/Settings';
import AdminLogin from './components/AdminLogin';
import RulesView from './components/RulesView';
import DocumentViews from './components/DocumentViews';

// Dedicated E7 Travels Redesign Views
import VehiclesView from './components/VehiclesView';
import OwnersView from './components/OwnersView';
import DriversView from './components/DriversView';
import CompaniesSitesView from './components/CompaniesSitesView';
import AttachmentsView from './components/AttachmentsView';
import DailyRunningView from './components/DailyRunningView';
import AdvancesView from './components/AdvancesView';
import RecoveriesView from './components/RecoveriesView';
import ExpensesView from './components/ExpensesView';
import PaymentLogView from './components/PaymentLogView';
import InvoicesView from './components/InvoicesView';
import PaymentsView from './components/PaymentsView';
import ReportsMisView from './components/ReportsMisView';
import SettingsView from './components/SettingsView';

export default function App() {
  // Authentication and Firestore state
  const [adminEmail, setAdminEmail] = useState<string | null>(null);
  const [adminRole, setAdminRole] = useState('Administrator');
  const [isAuthChecking, setIsAuthChecking] = useState(true);
  const [user, setUser] = useState<{ email: string | null; displayName: string | null } | null>(null);
  const [isFirestoreLoaded, setIsFirestoreLoaded] = useState(false);
  const [isQuotaExceeded, setIsQuotaExceeded] = useState(false);
  const [cloudStatusMsg, setCloudStatusMsg] = useState<'idle' | 'syncing' | 'success' | 'error' | 'quota_exceeded'>('idle');
  const lastReceivedFromServer = React.useRef<Partial<Record<string, string>>>({});

  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [owners, setOwners] = useState<Owner[]>([]);
  const [drivers, setDrivers] = useState<Driver[]>([]);
  const [companies, setCompanies] = useState<Company[]>([]);
  const [sites, setSites] = useState<Site[]>([]);
  const [payments, setPayments] = useState<CompanyPayment[]>([]);
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [enquiries, setEnquiries] = useState<Enquiry[]>([]);
  const [deletedVehicles, setDeletedVehicles] = useState<DeletedVehicle[]>([]);
  const deletedVehiclesRef = React.useRef(deletedVehicles);
  useEffect(() => { deletedVehiclesRef.current = deletedVehicles; }, [deletedVehicles]);
  const [slabRates, setSlabRates] = useState<SlabRate[]>([]);
  const [advances, setAdvances] = useState<AdvanceRecord[]>([]);
  const [paymentLogs, setPaymentLogs] = useState<PaymentLogEntry[]>([]);
  const [recoveries, setRecoveries] = useState<RecoveryRecord[]>([]);
  const [dailyRunning, setDailyRunning] = useState<DailyRunningEntry[]>([]);
  const [invoices, setInvoices] = useState<InvoiceRecord[]>([]);
  const [attachments, setAttachments] = useState<AttachmentRecord[]>([]);
  const [paymentsRecord, setPaymentsRecord] = useState<PaymentRecord[]>([]);
  const [financialSettings, setFinancialSettings] = useState<FinancialSettings>({
    cngProfitPercent: 0,
    e7TravelsCharge: 0,
    fixedDeductionDefault: 0,
    vehicleFixedDeductions: {},
    serviceCommissionPercent: 0,
    defaultGstPercent: 0,
    defaultTdsPercent: 0,
  });
  const [vendors, setVendors] = useState<Vendor[]>([]);
  const [manualLedger, setManualLedger] = useState<ManualLedgerStore>({});
  const [rules, setRules] = useState<RuleRecord[]>([]);
  const [savedRecipients, setSavedRecipients] = useState<DocumentRecipient[]>([]);
  const [customLogo, setCustomLogo] = useState<string | null>(null);

  const [hasSyncedForSession, setHasSyncedForSession] = useState(false);
  const hasSyncedRef = React.useRef(false);
  // Firebase Auth gates the ERP and starts cloud loading only after sign-in.
  useEffect(() => {
    let active = true;
    const unsubscribe = onAuthStateChanged(auth, async (firebaseUser) => {
      if (!active) return;
      if (!firebaseUser) {
        hasSyncedRef.current = false;
        setUser(null);
        setAdminEmail(null);
        setAdminRole('Administrator');
        setIsFirestoreLoaded(false);
        setHasSyncedForSession(false);
        setCloudStatusMsg('idle');
        setVehicles([]);
        setOwners([]);
        setDrivers([]);
        setCompanies([]);
        setSites([]);
        setPayments([]);
        setExpenses([]);
        setEnquiries([]);
        setDeletedVehicles([]);
        setSlabRates([]);
        setAdvances([]);
        setPaymentLogs([]);
        setRecoveries([]);
        setDailyRunning([]);
        setInvoices([]);
        setAttachments([]);
        setPaymentsRecord([]);
        setVendors([]);
        setManualLedger({});
        setRules([]);
        setIsAuthChecking(false);
        return;
      }

      setUser({ email: firebaseUser.email, displayName: firebaseUser.displayName });
      setAdminEmail(firebaseUser.email);
      try {
        const tokenResult = await firebaseUser.getIdTokenResult();
        if (active) setAdminRole(String(tokenResult.claims.role || 'Administrator'));
      } catch (error) {
        if (active) console.error('Unable to load Firebase user claims:', error);
      }

      if (!hasSyncedRef.current) {
        hasSyncedRef.current = true;
        setCloudStatusMsg('syncing');
        try {
          const cloud = await loadStateFromFirestore();
          if (!active) return;

          const loadedState = {
            vehicles: sanitizeUniqueEntities(cloud.vehicles || [], 'VEH', 3),
            owners: sanitizeUniqueEntities(cloud.owners || [], 'OWN', 3),
            drivers: sanitizeUniqueEntities(cloud.drivers || [], 'DRV', 3),
            companies: cloud.companies || [],
            sites: cloud.sites || [],
            payments: cloud.payments || [],
            expenses: cloud.expenses || [],
            enquiries: cloud.enquiries || [],
            deletedVehicles: deduplicateDeletedVehicles(cloud.deletedVehicles || []),
            slabRates: cloud.slabRates || [],
            advances: cloud.advances || [],
            paymentLogs: cloud.paymentLogs || [],
            recoveries: cloud.recoveries || [],
            dailyRunning: cloud.dailyRunning || [],
            invoices: cloud.invoices || [],
            attachments: cloud.attachments || [],
            paymentRecords: cloud.paymentRecords || [],
            vendors: cloud.vendors || [],
            manualLedger: cloud.manualLedger || {},
            rules: cloud.rules || [],
            savedRecipients: cloud.savedRecipients || [],
            customLogo: cloud.customLogo || null,
          };
          setVehicles(loadedState.vehicles);
          setOwners(loadedState.owners);
          setDrivers(loadedState.drivers);
          setCompanies(loadedState.companies);
          setSites(loadedState.sites);
          setPayments(loadedState.payments);
          setExpenses(loadedState.expenses);
          setEnquiries(loadedState.enquiries);
          setDeletedVehicles(loadedState.deletedVehicles);
          setSlabRates(loadedState.slabRates);
          setAdvances(loadedState.advances);
          setPaymentLogs(loadedState.paymentLogs);
          setRecoveries(loadedState.recoveries);
          setDailyRunning(loadedState.dailyRunning);
          setInvoices(loadedState.invoices);
          setAttachments(loadedState.attachments);
          setPaymentsRecord(loadedState.paymentRecords);
          setVendors(loadedState.vendors);
          setManualLedger(loadedState.manualLedger);
          setRules(loadedState.rules);
          setSavedRecipients(loadedState.savedRecipients);
          setCustomLogo(loadedState.customLogo);
          if (cloud.financialSettings) setFinancialSettings(cloud.financialSettings);

          for (const [key, value] of Object.entries(loadedState)) {
            lastReceivedFromServer.current[key] = JSON.stringify(value);
            setLastSavedHash(key as keyof FleetState, value);
          }
          if (cloud.financialSettings) {
            lastReceivedFromServer.current.financialSettings = JSON.stringify(cloud.financialSettings);
            setLastSavedHash('financialSettings', cloud.financialSettings);
          }
          setIsFirestoreLoaded(true);
          setHasSyncedForSession(true);
          setCloudStatusMsg('success');
        } catch (error) {
          if (!active) return;
          hasSyncedRef.current = false;
          setCloudStatusMsg('error');
          setIsFirestoreLoaded(false);
          console.error('Failed to load ERP data from Firestore:', error);
        }
      }
      if (active) setIsAuthChecking(false);
    });

    return () => {
      active = false;
      unsubscribe();
    };
  }, []);
  // Real-time Firestore sync listeners to propagate changes instantly across tabs/devices
  useEffect(() => {
    if (!isFirestoreLoaded || isQuotaExceeded) return;

    const keys = [
      'vehicles',
      'owners',
      'drivers',
      'companies',
      'sites',
      'payments',
      'expenses',
      'enquiries',
      'deletedVehicles',
      'slabRates',
      'advances',
      'paymentLogs',
      'recoveries',
      'dailyRunning',
      'invoices',
      'attachments',
      'paymentRecords',
      'financialSettings',
      'vendors',
      'manualLedger',
      'rules',
      'savedRecipients',
      'customLogo',
    ] as const;

    const setters: Record<typeof keys[number], React.Dispatch<React.SetStateAction<any>>> = {
      vehicles: setVehicles,
      owners: setOwners,
      drivers: setDrivers,
      companies: setCompanies,
      sites: setSites,
      payments: setPayments,
      expenses: setExpenses,
      enquiries: setEnquiries,
      deletedVehicles: setDeletedVehicles,
      slabRates: setSlabRates,
      advances: setAdvances,
      paymentLogs: setPaymentLogs,
      recoveries: setRecoveries,
      dailyRunning: setDailyRunning,
      invoices: setInvoices,
      attachments: setAttachments,
      paymentRecords: setPaymentsRecord,
      financialSettings: setFinancialSettings,
      vendors: setVendors,
      manualLedger: setManualLedger,
      rules: setRules,
      savedRecipients: setSavedRecipients,
      customLogo: setCustomLogo,
    };

    const unsubscribes = keys.map((key) => {
      return onSnapshot(doc(db, 'fleet', key), (snapshot) => {
        // Skip updating if snapshot is a local write that hasn't finished propagating
        if (snapshot.metadata.hasPendingWrites) {
          return;
        }
        if (snapshot.exists()) {
          const cloudData = snapshot.data().data;
          if (cloudData === undefined) return;

          if (key === 'financialSettings' || key === 'manualLedger' || key === 'customLogo') {
            const cloudStr = JSON.stringify(cloudData);
            setters[key]((prev: any) => {
              if (JSON.stringify(prev) !== cloudStr) {
                lastReceivedFromServer.current[key] = cloudStr;
                setLastSavedHash(key, cloudData);
                return cloudData;
              }
              return prev;
            });
            return;
          }

          if (!Array.isArray(cloudData)) return;

          setters[key]((currentLocal: any) => {
            let finalCloud = cloudData;
            if (key === 'vehicles') {
              // Only filter by active uppercase registration numbers in deletedVehicles, never by recycled generic IDs like 'VEH001'
              const deletedRegSet = new Set(
                (deletedVehiclesRef.current || [])
                  .map((dv) => (dv.registrationNumber ? dv.registrationNumber.replace(/\s+/g, '').toUpperCase() : ''))
                  .filter(Boolean)
              );
              finalCloud = cloudData.filter((v: any) => {
                if (!v) return false;
                const vReg = v.registrationNumber ? String(v.registrationNumber).replace(/\s+/g, '').toUpperCase() : '';
                return !vReg || !deletedRegSet.has(vReg);
              });
            }

            if (key === 'vehicles' || key === 'owners' || key === 'drivers') {
              const prefix = key === 'vehicles' ? 'VEH' : key === 'owners' ? 'OWN' : 'DRV';
              const pad = 3;
              finalCloud = sanitizeUniqueEntities(finalCloud, prefix, pad);
            } else if (key === 'deletedVehicles') {
              finalCloud = deduplicateDeletedVehicles(finalCloud);
            }

            const cloudStr = JSON.stringify(finalCloud);
            const localStr = JSON.stringify(currentLocal);

            if (cloudStr !== localStr) {
              console.log(`Real-time online cloud sync applied for key: ${key} (${finalCloud.length} items)`);
              lastReceivedFromServer.current[key] = cloudStr;
              setLastSavedHash(key, finalCloud);
              return finalCloud;
            }
            return currentLocal;
          });
        }
      }, (error) => {
        if (isQuotaError(error)) {
          console.warn(`Real-time listener suspended for key "${key}" due to Firestore quota limits.`);
          setIsQuotaExceeded(true);
          setCloudStatusMsg('quota_exceeded');
          setIsFirestoreLoaded(false);
        } else {
          console.error(`Real-time subscription error for key ${key}:`, error);
        }
      });
    });

    return () => {
      unsubscribes.forEach((unsub) => unsub());
    };
  }, [isFirestoreLoaded, user, isQuotaExceeded]);

  // Helper to automatically save state changes to Firestore cloud in real-time
  const autoSaveToFirestore = React.useCallback((key: keyof FleetState, data: any) => {
    if (isQuotaExceeded || !isFirestoreLoaded) return;
    const str = JSON.stringify(data);
    const keyStr = String(key);
    if (lastReceivedFromServer.current[keyStr] === str) return;
    lastReceivedFromServer.current[keyStr] = str;

    setCloudStatusMsg('syncing');
    saveStateToFirestore(key, data)
      .then(() => {
        setCloudStatusMsg('success');
      })
      .catch((err) => {
        console.warn(`Auto-save ${keyStr} to Firestore failed:`, err);
        if (!isQuotaError(err)) {
          setCloudStatusMsg('error');
        }
      });
  }, [isQuotaExceeded, isFirestoreLoaded]);

  // Persist changes to Firestore only after the authenticated initial load.
  useEffect(() => {
    if (!isFirestoreLoaded) return;
    autoSaveToFirestore('vehicles', vehicles);
    autoSaveToFirestore('owners', owners);
    autoSaveToFirestore('drivers', drivers);
    autoSaveToFirestore('companies', companies);
    autoSaveToFirestore('sites', sites);
    autoSaveToFirestore('payments', payments);
    autoSaveToFirestore('expenses', expenses);
    autoSaveToFirestore('enquiries', enquiries);
    autoSaveToFirestore('deletedVehicles', deletedVehicles);
    autoSaveToFirestore('slabRates', slabRates);
    autoSaveToFirestore('advances', advances);
    autoSaveToFirestore('paymentLogs', paymentLogs);
    autoSaveToFirestore('recoveries', recoveries);
    autoSaveToFirestore('dailyRunning', dailyRunning);
    autoSaveToFirestore('invoices', invoices);
    autoSaveToFirestore('attachments', attachments);
    autoSaveToFirestore('paymentRecords', paymentsRecord);
    autoSaveToFirestore('financialSettings', financialSettings);
    autoSaveToFirestore('vendors', vendors);
    autoSaveToFirestore('manualLedger', manualLedger);
    autoSaveToFirestore('rules', rules);
    autoSaveToFirestore('savedRecipients', savedRecipients);
    autoSaveToFirestore('customLogo', customLogo);
  }, [
    isFirestoreLoaded, autoSaveToFirestore, vehicles, owners, drivers, companies, sites,
    payments, expenses, enquiries, deletedVehicles, slabRates, advances, paymentLogs,
    recoveries, dailyRunning, invoices, attachments, paymentsRecord, financialSettings,
    vendors, manualLedger, rules, savedRecipients, customLogo,
  ]);
  // Floating Toast notification state & auto-dismissal
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'error' | 'info' } | null>(null);
  
  const showToast = (message: string, type: 'success' | 'error' | 'info' = 'success') => {
    setToast({ message, type });
  };

  useEffect(() => {
    if (toast) {
      const timer = setTimeout(() => {
        setToast(null);
      }, 4000);
      return () => clearTimeout(timer);
    }
  }, [toast]);

  const handleExportBackupJSON = () => {
    try {
      const backupData = {
        vehicles,
        owners,
        drivers,
        companies,
        sites,
        payments,
        expenses,
        enquiries,
        deletedVehicles,
        slabRates,
        exportTimestamp: new Date().toISOString(),
        version: '1.0'
      };
      const jsonStr = JSON.stringify(backupData, null, 2);
      const blob = new Blob([jsonStr], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `E7_Travels_ERP_Backup_${new Date().toISOString().split('T')[0]}.json`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
      showToast('📥 Backup JSON exported successfully!', 'success');
    } catch (err) {
      console.error('Export failed:', err);
      showToast('❌ Failed to export backup JSON', 'error');
    }
  };

  const handleImportBackupJSON = async (importedData: any) => {
    try {
      if (!importedData || typeof importedData !== 'object') {
        throw new Error('Invalid JSON backup file structure.');
      }

      const mergedVehicles = importedData.vehicles ? mergeArraysById(vehicles, importedData.vehicles) : vehicles;
      const mergedOwners = importedData.owners ? mergeArraysById(owners, importedData.owners) : owners;
      const mergedDrivers = importedData.drivers ? mergeArraysById(drivers, importedData.drivers) : drivers;
      const mergedCompanies = importedData.companies ? mergeArraysById(companies, importedData.companies, ['name', 'id']) : companies;
      const mergedSites = importedData.sites ? mergeArraysById(sites, importedData.sites) : sites;
      const mergedPayments = importedData.payments ? mergeArraysById(payments, importedData.payments) : payments;
      const mergedExpenses = importedData.expenses ? mergeArraysById(expenses, importedData.expenses) : expenses;
      const mergedEnquiries = importedData.enquiries ? mergeArraysById(enquiries, importedData.enquiries) : enquiries;
      const mergedDeleted = importedData.deletedVehicles ? mergeArraysById(deletedVehicles, importedData.deletedVehicles) : deletedVehicles;
      const mergedSlabRates = importedData.slabRates ? mergeArraysById(slabRates, importedData.slabRates) : slabRates;

      setVehicles(mergedVehicles);
      setOwners(mergedOwners);
      setDrivers(mergedDrivers);
      setCompanies(mergedCompanies);
      setSites(mergedSites);
      setPayments(mergedPayments);
      setExpenses(mergedExpenses);
      setEnquiries(mergedEnquiries);
      setDeletedVehicles(mergedDeleted);
      setSlabRates(mergedSlabRates);

      if (user) {
        await saveStateToFirestore('vehicles', mergedVehicles);
        await saveStateToFirestore('owners', mergedOwners);
        await saveStateToFirestore('drivers', mergedDrivers);
        await saveStateToFirestore('companies', mergedCompanies);
        await saveStateToFirestore('sites', mergedSites);
        await saveStateToFirestore('payments', mergedPayments);
        await saveStateToFirestore('expenses', mergedExpenses);
        await saveStateToFirestore('enquiries', mergedEnquiries);
        await saveStateToFirestore('deletedVehicles', mergedDeleted);
        await saveStateToFirestore('slabRates', mergedSlabRates);
      }

      showToast('✅ Yesterday/Backup data merged & imported successfully!', 'success');
    } catch (err) {
      console.error('Import failed:', err);
      showToast('❌ Failed to import backup data', 'error');
    }
  };

  const handleRestoreFromCloud = async () => {
    try {
      setCloudStatusMsg('syncing');
      const cloud = await loadStateFromFirestore();
      setVehicles(sanitizeUniqueEntities(cloud.vehicles || [], 'VEH', 3));
      setOwners(sanitizeUniqueEntities(cloud.owners || [], 'OWN', 3));
      setDrivers(sanitizeUniqueEntities(cloud.drivers || [], 'DRV', 3));
      setCompanies(cloud.companies || []);
      setSites(cloud.sites || []);
      setPayments(cloud.payments || []);
      setExpenses(cloud.expenses || []);
      setEnquiries(cloud.enquiries || []);
      setDeletedVehicles(deduplicateDeletedVehicles(cloud.deletedVehicles || []));
      setSlabRates(cloud.slabRates || []);
      setAdvances(cloud.advances || []);
      setPaymentLogs(cloud.paymentLogs || []);
      setRecoveries(cloud.recoveries || []);
      setDailyRunning(cloud.dailyRunning || []);
      setInvoices(cloud.invoices || []);
      setAttachments(cloud.attachments || []);
      setPaymentsRecord(cloud.paymentRecords || []);
      setVendors(cloud.vendors || []);
      setManualLedger(cloud.manualLedger || {});
      setRules(cloud.rules || []);
      setSavedRecipients(cloud.savedRecipients || []);
      setCustomLogo(cloud.customLogo || null);
      if (cloud.financialSettings) setFinancialSettings(cloud.financialSettings);
      hasSyncedRef.current = true;
      setIsFirestoreLoaded(true);
      setCloudStatusMsg('success');
      showToast('📥 Loaded & synchronized latest records from Firebase!', 'success');
    } catch (err) {
      console.error('Error reloading from Firestore:', err);
      setCloudStatusMsg('error');
      showToast('Failed to reload data from Firebase.', 'error');
    }
  };

  // Route Navigation Mappings
  const normalizeRoutePath = (rawPath?: string): string => {
    if (typeof window === 'undefined') return '/dashboard';
    let path = (rawPath || window.location.pathname || '').toLowerCase().trim();
    const hash = (window.location.hash || '').toLowerCase().trim();

    // If on root or empty, check if hash contains route (e.g. #/vehicles or #vehicles)
    if (path === '/' || path === '') {
      if (hash.startsWith('#/')) {
        path = hash.substring(1);
      } else if (hash.startsWith('#') && hash.length > 1) {
        path = '/' + hash.substring(1);
      }
    }

    // Strip trailing slashes
    if (path.length > 1 && path.endsWith('/')) {
      path = path.slice(0, -1);
    }

    return path || '/';
  };

  const ROUTE_TO_TAB_MAP: Record<string, string> = {
    '/': 'Dashboard',
    '/dashboard': 'Dashboard',
    '/vehicles': 'Vehicles',
    '/owners': 'Owners',
    '/drivers': 'Drivers',
    '/companies': 'Companies / Sites',
    '/companies-sites': 'Companies / Sites',
    '/sites': 'Companies / Sites',
    '/attachments': 'Attachments',
    '/daily-running': 'Daily Running',
    '/payment-log': 'Payment Log',
    '/advances': 'Payment Log',
    '/recoveries': 'Recoveries',
    '/expenses': 'Payment Log',
    '/invoices': 'Invoices',
    '/payments': 'Payments',
    '/reports': 'Reports / MIS',
    '/reports-mis': 'Reports / MIS',
    '/documents': 'Documents',
    '/settings': 'Settings',
  };

  const TAB_TO_ROUTE_MAP: Record<string, string> = {
    'Dashboard': '/dashboard',
    'Vehicles': '/vehicles',
    'Vehicle Master': '/vehicles',
    'Owners': '/owners',
    'Owner Master': '/owners',
    'Drivers': '/drivers',
    'Driver Master': '/drivers',
    'Companies / Sites': '/companies',
    'Company Master': '/companies',
    'Site Master': '/companies',
    'Attachments': '/attachments',
    'Daily Running': '/daily-running',
    'Payment Log': '/payment-log',
    'Advances': '/payment-log',
    'Recoveries': '/recoveries',
    'Expenses': '/payment-log',
    'Expense Entry': '/payment-log',
    'Invoices': '/invoices',
    'Invoice': '/invoices',
    'Payments': '/payments',
    'Company Payments': '/payments',
    'Reports / MIS': '/reports',
    'Reports': '/reports',
    'Documents': '/documents',
    'Settings': '/settings',
  };

  // Layout & Navigation State: Route-driven active state
  const [currentRoute, setCurrentRoute] = useState<string>(() => {
    const p = normalizeRoutePath();
    return p === '/' ? '/dashboard' : p;
  });

  const [activeTab, setActiveTab] = useState<
    | 'Dashboard'
    | 'Vehicles'
    | 'Owners'
    | 'Drivers'
    | 'Companies / Sites'
    | 'Attachments'
    | 'Daily Running'
    | 'Payment Log'
    | 'Advances'
    | 'Recoveries'
    | 'Expenses'
    | 'Invoices'
    | 'Payments'
    | 'Reports / MIS'
    | 'Documents'
    | 'Settings'
    | 'Registers'
    | 'Transactions'
    | 'Ledgers'
    | 'Settlement'
    | 'Reports'
    | 'VBA Export'
    | 'Rules'
  >(() => {
    const p = normalizeRoutePath();
    return (ROUTE_TO_TAB_MAP[p] as any) || 'Dashboard';
  });
  const [activeSubTab, setActiveSubTab] = useState<string>('Vehicle Master');
  const [vehicleFilter, setVehicleFilter] = useState<'all' | 'running' | 'idle' | 'new' | 'doc_pending' | 'doc_submitted' | 'gps_hold' | 'duplicates'>('all');
  const [vehicleToEditTarget, setVehicleToEditTarget] = useState<{
    vehicleIdOrRegNo: string;
    tab?: 'vehicle' | 'owner' | 'driver';
  } | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [globalSearch, setGlobalSearch] = useState('');
  const [showNotifications, setShowNotifications] = useState(false);

  const handleNavigateToVehicleEdit = (vehicleIdOrRegNo: string, tab: 'vehicle' | 'owner' | 'driver' = 'vehicle') => {
    setVehicleToEditTarget({ vehicleIdOrRegNo, tab });
    handleNavigate('Vehicles');
  };


  // Search Results & Fleet Notification Counters
  const searchResults = React.useMemo(() => {
    const q = globalSearch.trim().toLowerCase();
    if (!q) return null;
    const matchVehicles = vehicles.filter(v =>
      (v.registrationNumber && v.registrationNumber.toLowerCase().includes(q)) ||
      (v.model && v.model.toLowerCase().includes(q)) ||
      (v.ownerName && v.ownerName.toLowerCase().includes(q)) ||
      (v.driverName && v.driverName.toLowerCase().includes(q))
    ).slice(0, 5);

    const matchOwners = owners.filter(o =>
      (o.name && o.name.toLowerCase().includes(q)) ||
      (o.phone && o.phone.includes(q))
    ).slice(0, 4);

    const matchDrivers = drivers.filter(d =>
      (d.name && d.name.toLowerCase().includes(q)) ||
      (d.phone && d.phone.includes(q))
    ).slice(0, 4);

    return {
      vehicles: matchVehicles.map(v => ({ id: v.id, vehicleNumber: v.registrationNumber, makeModel: `${v.manufacturer} ${v.model}`, ownerName: v.ownerName })),
      owners: matchOwners.map(o => ({ id: o.id, name: o.name, mobile: o.phone })),
      drivers: matchDrivers.map(d => ({ id: d.id, name: d.name, mobile: d.phone })),
      total: matchVehicles.length + matchOwners.length + matchDrivers.length
    };
  }, [globalSearch, vehicles, owners, drivers]);

  const docPendingCount = vehicles.filter((v) => !v.officeDocSubmitted).length;
  const inactiveVehiclesCount = vehicles.filter((v) => v.status !== 'Active').length;
  const totalAlertsCount = (docPendingCount > 0 ? 1 : 0) + (inactiveVehiclesCount > 0 ? 1 : 0);

  // Unified Navigation Router
  const handleNavigate = (route: string, filter?: 'all' | 'running' | 'idle' | 'new' | 'doc_pending' | 'doc_submitted' | 'gps_hold' | 'duplicates') => {
    setMobileMenuOpen(false);
    if (filter) {
      setVehicleFilter(filter);
    } else if (route === 'Vehicles' || route === 'Vehicle Master') {
      setVehicleFilter('all');
    }

    const targetRoute = TAB_TO_ROUTE_MAP[route] || (route.startsWith('/') ? route : '/dashboard');
    if (typeof window !== 'undefined' && window.location.pathname !== targetRoute) {
      window.history.pushState(null, '', targetRoute);
    }
    setCurrentRoute(targetRoute);

    switch (route) {
      case 'Dashboard':
        setActiveTab('Dashboard');
        break;
      case 'Vehicles':
      case 'Vehicle Master':
        setActiveTab('Vehicles');
        setActiveSubTab('Vehicle Master');
        break;
      case 'Owners':
      case 'Owner Master':
        setActiveTab('Owners');
        setActiveSubTab('Owner Master');
        break;
      case 'Drivers':
      case 'Driver Master':
        setActiveTab('Drivers');
        setActiveSubTab('Driver Master');
        break;
      case 'Companies / Sites':
      case 'Company Master':
      case 'Site Master':
        setActiveTab('Companies / Sites');
        setActiveSubTab(route);
        break;
      case 'Attachments':
        setActiveTab('Attachments');
        break;
      case 'Daily Running':
        setActiveTab('Daily Running');
        break;
      case 'Advances':
        setActiveTab('Advances');
        break;
      case 'Recoveries':
        setActiveTab('Recoveries');
        break;
      case 'Expenses':
      case 'Expense Entry':
        setActiveTab('Expenses');
        break;
      case 'Invoices':
      case 'Invoice':
        setActiveTab('Invoices');
        break;
      case 'Payments':
      case 'Company Payments':
        setActiveTab('Payments');
        break;
      case 'Reports / MIS':
      case 'Reports':
      case 'Profit & Loss':
        setActiveTab('Reports / MIS');
        break;
      case 'Documents':
      case 'Tax Invoice':
      case 'Letter Head':
        setActiveTab('Documents');
        setActiveSubTab(route === 'Documents' ? 'Tax Invoice' : route);
        break;
      case 'Settings':
        setActiveTab('Settings');
        break;
      case 'Rules':
        setActiveTab('Rules');
        break;
      case 'VBA Export':
        setActiveTab('VBA Export');
        break;
      case 'Vehicle Ledger':
      case 'Owner Ledger':
      case 'Ledgers':
        setActiveTab('Ledgers');
        setActiveSubTab(route === 'Ledgers' ? 'Vehicle Ledger' : route);
        break;
      case 'Monthly Settlement':
      case 'Owner Statement':
      case 'Driver Statement':
      case 'Settlement':
        setActiveTab('Settlement');
        setActiveSubTab(route === 'Settlement' ? 'Monthly Settlement' : route);
        break;
      default:
        setActiveTab((route as any) || 'Dashboard');
        break;
    }
  };

  const handleLogout = async () => {
    try {
      await signOut(auth);
      window.history.replaceState(null, '', '/login');
    } catch (error) {
      console.error('Firebase sign-out failed:', error);
      showToast('Unable to sign out. Please try again.', 'error');
    }
  };
  // Mutators
  const updateVehicles = (newVehicles: Vehicle[]) => {
    const cleanVehicles = sanitizeUniqueEntities(newVehicles, 'VEH', 3);
    // Cross-sync owner and driver names from owners/drivers arrays if matched
    const synced = cleanVehicles.map((v) => {
      const d = (v.driverId ? drivers.find((drv) => drv.id === v.driverId) : null) ||
                (v.driverName && v.driverName.trim() ? drivers.find((drv) => drv.name && drv.name.trim().toLowerCase() === v.driverName.trim().toLowerCase()) : null);
      const o = (v.ownerId ? owners.find((own) => own.id === v.ownerId) : null) ||
                (v.ownerName && v.ownerName.trim() ? owners.find((own) => own.name && own.name.trim().toLowerCase() === v.ownerName.trim().toLowerCase()) : null);
      return {
        ...v,
        driverId: v.driverId || (d ? d.id : ''),
        driverName: v.driverName || (d ? d.name : 'Unknown Driver'),
        ownerId: v.ownerId || (o ? o.id : ''),
        ownerName: v.ownerName || (o ? o.name : 'Unknown Owner'),
      };
    });
    setVehicles(synced);
    lastReceivedFromServer.current['vehicles'] = JSON.stringify(synced);
    saveStateToFirestore('vehicles', synced).catch((err) =>
      console.error('Auto-sync vehicles to Firestore failed:', err)
    );
  };

  const handleClearAllVehicles = () => {
    setVehicles([]);
    setOwners([]);
    setDrivers([]);
    
    
    
    
    
    lastReceivedFromServer.current['vehicles'] = JSON.stringify([]);
    lastReceivedFromServer.current['owners'] = JSON.stringify([]);
    lastReceivedFromServer.current['drivers'] = JSON.stringify([]);
    setLastSavedHash('vehicles', []);
    setLastSavedHash('owners', []);
    setLastSavedHash('drivers', []);
    saveStateToFirestore('vehicles', []);
    saveStateToFirestore('owners', []);
    saveStateToFirestore('drivers', []);
    showToast('🗑️ All fleet vehicles, respective owners, and drivers deleted. Ready for new upload.', 'info');
  };

  const handleClearAllOwners = () => {
    setOwners([]);
    
    
    lastReceivedFromServer.current['owners'] = JSON.stringify([]);
    setLastSavedHash('owners', []);
    saveStateToFirestore('owners', []);
    const strippedVehicles = vehicles.map((v) => ({
      ...v,
      ownerId: '',
      ownerName: '',
      ownerPhone: '',
      ownerAddress: '',
    }));
    setVehicles(strippedVehicles);
    
    lastReceivedFromServer.current['vehicles'] = JSON.stringify(strippedVehicles);
    setLastSavedHash('vehicles', strippedVehicles);
    saveStateToFirestore('vehicles', strippedVehicles);
    showToast('🗑️ All Owner records and vehicle owner assignments deleted successfully.', 'info');
  };

  const handleClearAllDrivers = () => {
    setDrivers([]);
    
    lastReceivedFromServer.current['drivers'] = JSON.stringify([]);
    setLastSavedHash('drivers', []);
    saveStateToFirestore('drivers', []);
    const strippedVehicles = vehicles.map((v) => ({
      ...v,
      driverId: '',
      driverName: '',
      driverPhone: '',
    }));
    setVehicles(strippedVehicles);
    
    lastReceivedFromServer.current['vehicles'] = JSON.stringify(strippedVehicles);
    setLastSavedHash('vehicles', strippedVehicles);
    saveStateToFirestore('vehicles', strippedVehicles);
    showToast('🗑️ All Driver records and vehicle driver details deleted successfully.', 'info');
  };

  const handleClearAllOwnersAndDrivers = () => {
    setOwners([]);
    setDrivers([]);
    
    
    lastReceivedFromServer.current['owners'] = JSON.stringify([]);
    lastReceivedFromServer.current['drivers'] = JSON.stringify([]);
    setLastSavedHash('owners', []);
    setLastSavedHash('drivers', []);
    saveStateToFirestore('owners', []);
    saveStateToFirestore('drivers', []);
    const strippedVehicles = vehicles.map((v) => ({
      ...v,
      driverId: '',
      driverName: '',
      driverPhone: '',
      ownerId: '',
      ownerName: '',
      ownerPhone: '',
      ownerAddress: '',
    }));
    setVehicles(strippedVehicles);
    
    lastReceivedFromServer.current['vehicles'] = JSON.stringify(strippedVehicles);
    setLastSavedHash('vehicles', strippedVehicles);
    saveStateToFirestore('vehicles', strippedVehicles);
    showToast('🗑️ All Owners and Drivers data deleted successfully.', 'info');
  };
  // Combined atomic mutator for saving Vehicle + Owner + Driver without stale state race condition
  const saveVehicleWithOwnerAndDriver = (vehicleRecord: Vehicle, ownerRecord?: Owner, driverRecord?: Driver) => {
    // 1. Remove from deletedVehicles so this vehicle can never be filtered out as deleted
    const regNorm = (vehicleRecord.registrationNumber || '').trim().toUpperCase();
    const updatedDeleted = (deletedVehicles || []).filter((dv) => {
      const dvReg = (dv.registrationNumber || '').trim().toUpperCase();
      const dvOrigId = (dv.originalVehicleId || '').trim();
      const dvId = (dv.id || '').trim();
      return dvReg !== regNorm && dvOrigId !== vehicleRecord.id && dvId !== vehicleRecord.id;
    });
    setDeletedVehicles(updatedDeleted);
    deletedVehiclesRef.current = updatedDeleted;
    saveStateToFirestore('deletedVehicles', updatedDeleted).catch(() => {});

    const nextVehicles = sanitizeUniqueEntities([
      vehicleRecord,
      ...vehicles.filter(
        (v) => v.id !== vehicleRecord.id && (v.registrationNumber || '').toUpperCase().trim() !== regNorm
      ),
    ], 'VEH', 3);

    // Resolve or synthesize Owner record if ownerName exists
    let resolvedOwner = ownerRecord;
    const cleanOwnerName = vehicleRecord.ownerName?.trim();
    if (!resolvedOwner && cleanOwnerName && cleanOwnerName.toUpperCase() !== 'N/A' && cleanOwnerName.toLowerCase() !== 'unknown owner') {
      const existing = owners.find(
        (o) => (vehicleRecord.ownerId && o.id === vehicleRecord.ownerId) || (o.name && o.name.trim().toLowerCase() === cleanOwnerName.toLowerCase())
      );
      if (existing) {
        resolvedOwner = {
          ...existing,
          name: cleanOwnerName,
          phone: vehicleRecord.ownerPhone || existing.phone,
          vehicleNumber: vehicleRecord.registrationNumber,
          address: vehicleRecord.ownerAddress || existing.address,
        };
      } else {
        resolvedOwner = {
          id: vehicleRecord.ownerId && vehicleRecord.ownerId !== 'new' ? vehicleRecord.ownerId : generateUniqueOwnerId(owners),
          name: cleanOwnerName,
          phone: vehicleRecord.ownerPhone || '',
          vehicleNumber: vehicleRecord.registrationNumber,
          address: vehicleRecord.ownerAddress || '',
          email: '',
          bankName: '',
          accountNumber: '',
          ifsc: '',
          upiId: '',
          pan: '',
          aadhaar: '',
          emergencyContactName: '',
          emergencyContactNumber: '',
          relationship: '',
          remarks: `Associated with ${vehicleRecord.registrationNumber}`,
        };
      }
    }

    let nextOwners = owners;
    if (resolvedOwner) {
      nextOwners = sanitizeUniqueEntities([
        resolvedOwner,
        ...owners.filter(
          (o) => o.id !== resolvedOwner!.id && (o.name || '').trim().toLowerCase() !== (resolvedOwner!.name || '').trim().toLowerCase()
        ),
      ], 'OWN', 3);
    }

    // Resolve or synthesize Driver record if driverName exists
    let resolvedDriver = driverRecord;
    const cleanDriverName = vehicleRecord.driverName?.trim();
    if (!resolvedDriver && cleanDriverName && cleanDriverName.toUpperCase() !== 'N/A' && cleanDriverName.toLowerCase() !== 'unknown driver') {
      const existing = drivers.find(
        (d) => (vehicleRecord.driverId && d.id === vehicleRecord.driverId) || (d.name && d.name.trim().toLowerCase() === cleanDriverName.toLowerCase())
      );
      if (existing) {
        resolvedDriver = {
          ...existing,
          name: cleanDriverName,
          phone: vehicleRecord.driverPhone || existing.phone,
          vehicle: vehicleRecord.registrationNumber,
          vehicleNumber: vehicleRecord.registrationNumber,
          site: vehicleRecord.site || vehicleRecord.company || existing.site || '',
        };
      } else {
        resolvedDriver = {
          id: vehicleRecord.driverId && vehicleRecord.driverId !== 'new' ? vehicleRecord.driverId : generateUniqueDriverId(drivers),
          name: cleanDriverName,
          phone: vehicleRecord.driverPhone || '',
          vehicle: vehicleRecord.registrationNumber,
          vehicleNumber: vehicleRecord.registrationNumber,
          site: vehicleRecord.site || vehicleRecord.company || '',
          address: '',
          badgeNumber: '',
          badgeExpiry: '',
          licenceNumber: '',
          licenceExpiry: '',
          licenseExpiry: '',
          status: 'Active',
          aadhaar: '',
          pan: '',
          emergencyContact: '',
          emergencyContactName: '',
          emergencyContactNumber: '',
          salary: 20000,
          joiningDate: new Date().toISOString().substring(0, 10),
          driverType: cleanOwnerName && cleanDriverName.toLowerCase() === cleanOwnerName.toLowerCase() ? 'Owner-cum-Driver' : 'Owner-Paid',
        };
      }
    }

    let nextDrivers = drivers;
    if (resolvedDriver) {
      nextDrivers = sanitizeUniqueEntities([
        resolvedDriver,
        ...drivers.filter(
          (d) => d.id !== resolvedDriver!.id && (d.name || '').trim().toLowerCase() !== (resolvedDriver!.name || '').trim().toLowerCase()
        ),
      ], 'DRV', 3);
    }

    setVehicles(nextVehicles);
    if (resolvedOwner) setOwners(nextOwners);
    if (resolvedDriver) setDrivers(nextDrivers);

    lastReceivedFromServer.current['vehicles'] = JSON.stringify(nextVehicles);
    if (resolvedOwner) {
      lastReceivedFromServer.current['owners'] = JSON.stringify(nextOwners);
    }
    if (resolvedDriver) {
      lastReceivedFromServer.current['drivers'] = JSON.stringify(nextDrivers);
    }

    // Persist explicitly to cloud Firestore
    saveStateToFirestore('vehicles', nextVehicles).catch((err) => console.error('Save vehicles failed:', err));
    if (resolvedOwner) saveStateToFirestore('owners', nextOwners).catch((err) => console.error('Save owners failed:', err));
    if (resolvedDriver) saveStateToFirestore('drivers', nextDrivers).catch((err) => console.error('Save drivers failed:', err));
  };

  const updateOwners = (newOwners: Owner[]) => {
    const cleanOwners = sanitizeUniqueEntities(newOwners, 'OWN', 3);
    setOwners(cleanOwners);
    lastReceivedFromServer.current['owners'] = JSON.stringify(cleanOwners);
    saveStateToFirestore('owners', cleanOwners).catch((err) => console.error('Failed to save owners to Firestore:', err));

    const ownerIdMap = new Map<string, Owner>();
    const ownerNameMap = new Map<string, Owner>();
    cleanOwners.forEach((o) => {
      if (o.id) ownerIdMap.set(o.id, o);
      if (o.name && o.name.trim()) ownerNameMap.set(o.name.trim().toLowerCase(), o);
    });
    setVehicles((prevVehicles) => {
      const updatedVehicles = prevVehicles.map((v) => {
        const match = (v.ownerId ? ownerIdMap.get(v.ownerId) : null) ||
                      (v.ownerName && v.ownerName.trim() ? ownerNameMap.get(v.ownerName.trim().toLowerCase()) : null);
        if (match && (v.ownerName !== match.name || v.ownerId !== match.id)) {
          return { ...v, ownerId: match.id, ownerName: match.name };
        }
        return v;
      });
      return updatedVehicles;
    });
  };

  const updateDrivers = (newDrivers: Driver[]) => {
    const cleanDrivers = sanitizeUniqueEntities(newDrivers, 'DRV', 3);
    setDrivers(cleanDrivers);
    lastReceivedFromServer.current['drivers'] = JSON.stringify(cleanDrivers);
    saveStateToFirestore('drivers', cleanDrivers).catch((err) => console.error('Failed to save drivers to Firestore:', err));

    const driverIdMap = new Map<string, Driver>();
    const driverNameMap = new Map<string, Driver>();
    cleanDrivers.forEach((d) => {
      if (d.id) driverIdMap.set(d.id, d);
      if (d.name && d.name.trim()) driverNameMap.set(d.name.trim().toLowerCase(), d);
    });
    setVehicles((prevVehicles) => {
      const updatedVehicles = prevVehicles.map((v) => {
        const match = (v.driverId ? driverIdMap.get(v.driverId) : null) ||
                      (v.driverName && v.driverName.trim() ? driverNameMap.get(v.driverName.trim().toLowerCase()) : null);
        if (match && (v.driverName !== match.name || v.driverId !== match.id)) {
          return { ...v, driverId: match.id, driverName: match.name };
        }
        return v;
      });
      return updatedVehicles;
    });
  };
  const updateCompanies = (newCompanies: Company[]) => {
    let updatedVehicles = [...vehicles];
    let updatedPayments = [...payments];
    let updatedSites = [...sites];
    let hasChanges = false;

    // Compare old companies vs new companies by companySite
    companies.forEach((oldC) => {
      const match = newCompanies.find(
        (nc) => nc.companySite && oldC.companySite && nc.companySite.trim().toLowerCase() === oldC.companySite.trim().toLowerCase()
      );
      if (match && match.name && oldC.name !== match.name) {
        const oldName = oldC.name;
        const newName = match.name;

        // 1. Update Vehicles
        updatedVehicles = updatedVehicles.map((v) => {
          let changed = false;
          let nextCompany = v.company;
          let nextCompany2 = v.company2;
          if (v.company === oldName) {
            nextCompany = newName;
            changed = true;
          }
          if (v.company2 === oldName) {
            nextCompany2 = newName;
            changed = true;
          }
          return changed ? { ...v, company: nextCompany, company2: nextCompany2 } : v;
        });

        // 2. Update Sites
        updatedSites = updatedSites.map((s) => {
          if (s.companyName === oldName) {
            return { ...s, companyName: newName };
          }
          return s;
        });

        // 3. Update Payments
        updatedPayments = updatedPayments.map((p) => {
          if (p.company === oldName) {
            return { ...p, company: newName };
          }
          return p;
        });

        hasChanges = true;
      }
    });

    setCompanies(newCompanies);
    lastReceivedFromServer.current['companies'] = JSON.stringify(newCompanies);
    saveStateToFirestore('companies', newCompanies).catch((err) => console.error('Failed to save companies to Firestore:', err));

    if (hasChanges) {
      setVehicles(updatedVehicles);
      setSites(updatedSites);
      setPayments(updatedPayments);
      saveStateToFirestore('vehicles', updatedVehicles).catch(() => {});
      saveStateToFirestore('sites', updatedSites).catch(() => {});
      saveStateToFirestore('payments', updatedPayments).catch(() => {});
    } else {
    }
  };
  const updateSites = (newSites: Site[]) => {
    setSites(newSites);
    lastReceivedFromServer.current['sites'] = JSON.stringify(newSites);
    saveStateToFirestore('sites', newSites).catch((err) => console.error('Failed to save sites to Firestore:', err));
  };
  const updatePayments = (newPayments: CompanyPayment[]) => {
    setPayments(newPayments);
    lastReceivedFromServer.current['payments'] = JSON.stringify(newPayments);
    saveStateToFirestore('payments', newPayments).catch((err) => console.error('Failed to save payments to Firestore:', err));
  };
  const updateExpenses = (newExpenses: Expense[]) => {
    setExpenses(newExpenses);
    lastReceivedFromServer.current['expenses'] = JSON.stringify(newExpenses);
    saveStateToFirestore('expenses', newExpenses).catch((err) => console.error('Failed to save expenses to Firestore:', err));
  };
  const updateEnquiries = (newEnquiries: Enquiry[]) => {
    setEnquiries(newEnquiries);
    lastReceivedFromServer.current['enquiries'] = JSON.stringify(newEnquiries);
    saveStateToFirestore('enquiries', newEnquiries).catch((err) => console.error('Failed to save enquiries to Firestore:', err));
  };
  const updateDeletedVehicles = (newDeletedVehicles: DeletedVehicle[]) => {
    const cleanList = deduplicateDeletedVehicles(newDeletedVehicles);
    setDeletedVehicles(cleanList);
    lastReceivedFromServer.current['deletedVehicles'] = JSON.stringify(cleanList);
    saveStateToFirestore('deletedVehicles', cleanList).catch((err) =>
      console.error('Auto-sync deletedVehicles to Firestore failed:', err)
    );
  };
  const updateSlabRates = (newRates: SlabRate[]) => {
    setSlabRates(newRates);
    lastReceivedFromServer.current['slabRates'] = JSON.stringify(newRates);
    saveStateToFirestore('slabRates', newRates).catch((err) =>
      console.error('Auto-sync slabRates to Firestore failed:', err)
    );
  };

  const updatePaymentLogs = (newLogs: PaymentLogEntry[]) => {
    setPaymentLogs(newLogs);
    lastReceivedFromServer.current['paymentLogs'] = JSON.stringify(newLogs);
    saveStateToFirestore('paymentLogs', newLogs).catch((err) =>
      console.error('Auto-sync paymentLogs to Firestore failed:', err)
    );

    // Keep advances state and Firestore in sync
    const advList: AdvanceRecord[] = newLogs
      .filter((p) => p.category === 'Advance')
      .map((p) => ({
        id: p.id,
        date: p.date,
        vehicleNumber: p.vehicleNumber,
        type: (p.type as AdvanceType) || 'CNG Advance',
        amount: Number(p.amount) || 0,
        cngPercent: p.cngPercent || 5,
        recoverable: p.recoverable ?? (Number(p.amount) || 0),
        recovered: p.recovered ?? 0,
        balance: p.balance ?? (Number(p.amount) || 0),
        status: (p.status as any) || 'Pending',
        paymentMethod: p.paymentMethod,
        referenceNumber: p.referenceNumber,
        recipient: p.recipient,
        remarks: p.remarks,
      }));
    setAdvances(advList);
    lastReceivedFromServer.current['advances'] = JSON.stringify(advList);
    saveStateToFirestore('advances', advList).catch((err) => console.error('Failed to save advances to Firestore:', err));

    // Keep expenses state and Firestore in sync
    const expList: Expense[] = newLogs
      .filter((p) => p.category === 'Expense')
      .map((p) => ({
        id: p.id,
        date: p.date,
        month: p.month || p.date.substring(0, 7),
        vehicleNumber: p.vehicleNumber,
        expenseType: (p.type as ExpenseType) || 'Miscellaneous',
        amount: Number(p.amount) || 0,
        paymentMethod: p.paymentMethod,
        referenceNumber: p.referenceNumber,
        recipient: p.recipient,
        remarks: p.remarks || '',
      }));
    setExpenses(expList);
    lastReceivedFromServer.current['expenses'] = JSON.stringify(expList);
    saveStateToFirestore('expenses', expList).catch((err) => console.error('Failed to save expenses to Firestore:', err));
  };

  // Synchronize initial advances & expenses into paymentLogs if paymentLogs is empty
  useEffect(() => {
    if (paymentLogs.length === 0 && (advances.length > 0 || expenses.length > 0)) {
      const fromAdv: PaymentLogEntry[] = advances.map((a) => ({
        id: a.id,
        date: a.date,
        vehicleNumber: a.vehicleNumber,
        category: 'Advance',
        type: a.type,
        amount: a.amount,
        paymentMethod: a.paymentMethod || 'UPI',
        recipient: a.recipient || 'Driver',
        referenceNumber: a.referenceNumber || '',
        status: a.status,
        recoverable: a.recoverable,
        recovered: a.recovered,
        balance: a.balance,
        remarks: a.remarks,
      }));
      const fromExp: PaymentLogEntry[] = expenses.map((e) => ({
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
      const merged = [...fromAdv, ...fromExp].sort((a, b) => b.date.localeCompare(a.date));
      if (merged.length > 0) {
        setPaymentLogs(merged);
        saveStateToFirestore('paymentLogs', merged).catch((err) => console.error('Failed to save payment logs to Firestore:', err));
      }
    }
  }, [advances, expenses, paymentLogs.length]);

  const updateAdvances = (newAdv: AdvanceRecord[]) => {
    setAdvances(newAdv);
    lastReceivedFromServer.current['advances'] = JSON.stringify(newAdv);
    saveStateToFirestore('advances', newAdv).catch((err) => console.error('Failed to save advances to Firestore:', err));
  };

  const updateRecoveries = (newRec: RecoveryRecord[]) => {
    setRecoveries(newRec);
    lastReceivedFromServer.current['recoveries'] = JSON.stringify(newRec);
    saveStateToFirestore('recoveries', newRec).catch((err) => console.error('Failed to save recoveries to Firestore:', err));
  };

  const updateDailyRunning = (newRun: DailyRunningEntry[]) => {
    setDailyRunning(newRun);
    lastReceivedFromServer.current['dailyRunning'] = JSON.stringify(newRun);
    saveStateToFirestore('dailyRunning', newRun).catch((err) => console.error('Failed to save daily running to Firestore:', err));
  };

  const updateInvoices = (newInv: InvoiceRecord[]) => {
    setInvoices(newInv);
    lastReceivedFromServer.current['invoices'] = JSON.stringify(newInv);
    saveStateToFirestore('invoices', newInv).catch((err) => console.error('Failed to save invoices to Firestore:', err));
  };

  const updateAttachments = (newAtt: AttachmentRecord[]) => {
    setAttachments(newAtt);
    lastReceivedFromServer.current['attachments'] = JSON.stringify(newAtt);
    saveStateToFirestore('attachments', newAtt).catch((err) => console.error('Failed to save attachments to Firestore:', err));
  };

  const updatePaymentsRecord = (newPay: PaymentRecord[]) => {
    setPaymentsRecord(newPay);
    lastReceivedFromServer.current['paymentRecords'] = JSON.stringify(newPay);
    saveStateToFirestore('paymentRecords', newPay).catch((err) => console.error('Failed to save payments record to Firestore:', err));
  };

  const updateFinancialSettings = (newSettings: FinancialSettings) => {
    setFinancialSettings(newSettings);
    lastReceivedFromServer.current['financialSettings'] = JSON.stringify(newSettings);
    saveStateToFirestore('financialSettings', newSettings).catch((err) => console.error('Failed to save financial settings to Firestore:', err));
  };

  const updateVendors = (newVendors: Vendor[]) => {
    setVendors(newVendors);
    lastReceivedFromServer.current.vendors = JSON.stringify(newVendors);
    saveStateToFirestore('vendors', newVendors).catch((err) => console.error('Failed to save vendors to Firestore:', err));
  };

  const updateManualLedger = (newLedger: ManualLedgerStore) => {
    setManualLedger(newLedger);
    lastReceivedFromServer.current.manualLedger = JSON.stringify(newLedger);
    saveStateToFirestore('manualLedger', newLedger).catch((err) => console.error('Failed to save manual ledger to Firestore:', err));
  };

  const updateRules = (newRules: RuleRecord[]) => {
    setRules(newRules);
    lastReceivedFromServer.current.rules = JSON.stringify(newRules);
    saveStateToFirestore('rules', newRules).catch((err) => console.error('Failed to save rules to Firestore:', err));
  };

  const updateSavedRecipients = (newRecipients: DocumentRecipient[]) => {
    setSavedRecipients(newRecipients);
    lastReceivedFromServer.current.savedRecipients = JSON.stringify(newRecipients);
    saveStateToFirestore('savedRecipients', newRecipients).catch((err) => console.error('Failed to save document recipients to Firestore:', err));
  };

  const updateCustomLogo = async (logo: string | null) => {
    try {
      let logoUrl = logo;
      if (logo?.startsWith('data:')) {
        const logoRef = ref(storage, 'branding/custom-logo');
        await uploadString(logoRef, logo, 'data_url');
        logoUrl = await getDownloadURL(logoRef);
      }
      setCustomLogo(logoUrl);
      lastReceivedFromServer.current.customLogo = JSON.stringify(logoUrl);
      await saveStateToFirestore('customLogo', logoUrl);
    } catch (error) {
      console.error('Failed to update the Firebase branding logo:', error);
      showToast('Failed to update the logo in Firebase.', 'error');
    }
  };

  const restoreVehicle = (recordToRestore: DeletedVehicle, target: 'master' | 'enquiry' = 'master') => {
    const orig = recordToRestore.originalVehicle;

    if (target === 'enquiry') {
      let maxNum = 0;
      enquiries.forEach((e) => {
        const match = e.id.match(/\d+/);
        if (match) {
          const val = parseInt(match[0], 10);
          if (val > maxNum) maxNum = val;
        }
      });
      const newEnqId = `ENQ${(maxNum + 1).toString().padStart(3, '0')}`;

      const newEnq: Enquiry = {
        id: newEnqId,
        vehicleNumber: recordToRestore.registrationNumber || orig?.registrationNumber || '',
        vehicleType: recordToRestore.vehicleType || orig?.vehicleType || 'Sedan',
        vehicleModelYear: recordToRestore.model
          ? `${recordToRestore.model} ${recordToRestore.year ? '(' + recordToRestore.year + ')' : ''}`.trim()
          : orig?.model || '',
        vehicleColor: '',
        ownerNamePhone: recordToRestore.ownerName || orig?.ownerName || '',
        reference: 'Restored from Deleted Vehicles',
        driverName: recordToRestore.driverName || orig?.driverName || '',
        driverAge: '',
        driverPhone: '',
        driverArea: '',
        driverBatchExp: orig?.remarks || '',
        alreadyRunningCompany: recordToRestore.company || orig?.company || orig?.sitePreference1 || '',
        sitePreference1: recordToRestore.company || orig?.company || orig?.sitePreference1 || '',
        sitePreference2: orig?.company2 || orig?.sitePreference2 || '',
        sitePreference3: recordToRestore.site || orig?.site || orig?.sitePreference3 || '',
        sitePreference4: orig?.site2 || orig?.sitePreference4 || '',
        enquiryDate: new Date().toISOString().substring(0, 10),
        status: 'New',
        remarks: `Restored from Deleted Vehicles (${recordToRestore.deletedAt || 'Previously Deleted'})`,
        ownerName: recordToRestore.ownerName || orig?.ownerName || '',
        fuelType: recordToRestore.fuelType || orig?.fuelType || '',
        insuranceExpiry: orig?.insuranceExpiry || '',
        permitExpiry: orig?.permitExpiry || '',
        fcExpiry: orig?.fcExpiry || '',
        comments: [
          {
            date: new Date().toISOString().substring(0, 10),
            text: `Restored to Enquiry Desk from Deleted Vehicles (Deletion Reason: ${recordToRestore.deletionReason || 'N/A'})`,
            author: adminEmail || 'Admin',
          },
        ],
      };

      // Reactivate any existing matching closed enquiry for this vehicle number
      const vehNoNorm = (recordToRestore.registrationNumber || orig?.registrationNumber || '').replace(/\s+/g, '').toUpperCase();
      const updatedList = enquiries.map((item) => {
        const itemVehNorm = (item.vehicleNumber || '').replace(/\s+/g, '').toUpperCase();
        if (vehNoNorm && itemVehNorm === vehNoNorm && item.status === 'Closed') {
          return {
            ...item,
            status: 'New' as const,
            remarks: `Reactivated from Deleted Vehicles restore on ${new Date().toISOString().substring(0, 10)}`,
          };
        }
        return item;
      });

      updateEnquiries([newEnq, ...updatedList]);
    } else {
      let nextVehicles = [...vehicles];
      if (orig) {
        if (!vehicles.some((v) => v.id === orig.id || v.registrationNumber === orig.registrationNumber)) {
          nextVehicles = [{ ...orig, status: 'Active' }, ...vehicles];
        } else {
          const restoredVeh: Vehicle = {
            ...orig,
            id: `VEH${(vehicles.length + 1).toString().padStart(3, '0')}`,
            status: 'Active',
            remarks: `Restored from Deleted Vehicles on ${new Date().toISOString().substring(0, 10)}`,
          };
          nextVehicles = [restoredVeh, ...vehicles];
        }
      } else {
        const fallbackVeh: Vehicle = {
          id: `VEH${(vehicles.length + 1).toString().padStart(3, '0')}`,
          registrationNumber: recordToRestore.registrationNumber,
          model: recordToRestore.model || 'Unknown Model',
          manufacturer: recordToRestore.manufacturer || 'Unknown',
          year: recordToRestore.year || new Date().getFullYear(),
          fuelType: recordToRestore.fuelType || 'Diesel',
          transmission: 'Manual',
          vehicleType: recordToRestore.vehicleType || 'Sedan',
          ownerId: 'new',
          ownerName: recordToRestore.ownerName || 'Unknown Owner',
          driverId: 'new',
          driverName: recordToRestore.driverName || 'Unknown Driver',
          company: recordToRestore.company || '',
          site: recordToRestore.site || '',
          joiningDate: recordToRestore.joiningDate || new Date().toISOString().substring(0, 10),
          status: 'Active',
          emiAmount: 0,
          emiDueDate: '',
          insuranceExpiry: '',
          permitExpiry: '',
          fcExpiry: '',
          pollutionExpiry: '',
          fastagNumber: '',
          remarks: 'Restored from Deleted Vehicles',
        };
        nextVehicles = [fallbackVeh, ...vehicles];
      }

      // Automatically restore/add Owner to Owner Master if missing
      const ownerNameCandidate = recordToRestore.ownerName || orig?.ownerName || '';
      const hasValidOwnerName = ownerNameCandidate && ownerNameCandidate.trim() && ownerNameCandidate.trim().toUpperCase() !== 'N/A' && ownerNameCandidate.trim().toLowerCase() !== 'unknown owner';

      const ownerExists = owners.some((o) => {
        if (recordToRestore.associatedOwner && o.id === recordToRestore.associatedOwner.id) return true;
        if (orig?.ownerId && orig.ownerId !== 'new' && o.id === orig.ownerId) return true;
        if (hasValidOwnerName && o.name && o.name.trim().toLowerCase() === ownerNameCandidate.trim().toLowerCase()) return true;
        return false;
      });

      if (!ownerExists && (recordToRestore.associatedOwner || hasValidOwnerName)) {
        const ownerToStore: Owner = recordToRestore.associatedOwner || {
          id: orig?.ownerId && orig.ownerId !== 'new' ? orig.ownerId : `OWN${(owners.length + 1).toString().padStart(2, '0')}`,
          name: ownerNameCandidate,
          phone: '',
          email: '',
          address: '',
          bankName: '',
          accountNumber: '',
          ifsc: '',
          upiId: '',
          pan: '',
          aadhaar: '',
          remarks: `Restored automatically with Vehicle ${recordToRestore.registrationNumber || ''}`,
        };
        updateOwners(sanitizeUniqueEntities([ownerToStore, ...owners], 'OWN', 3));
      }

      // Automatically restore/add Driver to Driver Master if missing
      const driverNameCandidate = recordToRestore.driverName || orig?.driverName || '';
      const hasValidDriverName = driverNameCandidate && driverNameCandidate.trim() && driverNameCandidate.trim().toUpperCase() !== 'N/A' && driverNameCandidate.trim().toLowerCase() !== 'unknown driver';

      const driverExists = drivers.some((d) => {
        if (recordToRestore.associatedDriver && d.id === recordToRestore.associatedDriver.id) return true;
        if (orig?.driverId && orig.driverId !== 'new' && d.id === orig.driverId) return true;
        if (hasValidDriverName && d.name && d.name.trim().toLowerCase() === driverNameCandidate.trim().toLowerCase()) return true;
        return false;
      });

      if (!driverExists && (recordToRestore.associatedDriver || hasValidDriverName)) {
        const driverToStore: Driver = recordToRestore.associatedDriver || {
          id: orig?.driverId && orig.driverId !== 'new' ? orig.driverId : generateUniqueDriverId(drivers),
          name: driverNameCandidate,
          phone: '',
          address: '',
          badgeNumber: '',
          badgeExpiry: '',
          licenceNumber: '',
          licenceExpiry: '',
          aadhaar: '',
          pan: '',
          emergencyContact: '',
          salary: 0,
          joiningDate: new Date().toISOString().substring(0, 10),
          status: 'Active',
        };
        updateDrivers(sanitizeUniqueEntities([driverToStore, ...drivers], 'DRI', 3));
      }

      updateVehicles(nextVehicles);
    }

    updateDeletedVehicles(deletedVehicles.filter((dv) => dv.id !== recordToRestore.id));
  };

  if (isAuthChecking) {
    return (
      <div className="min-h-screen bg-[#00382E] flex flex-col items-center justify-center p-6 text-white font-sans">
        <div className="flex items-center justify-center w-14 h-14 rounded-2xl bg-[#004D40] border-2 border-[#D4A72C] shadow-2xl mb-4">
          <span className="text-2xl font-black text-white tracking-tighter">
            E<span className="text-[#D4A72C]">7</span>
          </span>
        </div>
        <div className="flex items-center gap-2.5 mb-2">
          <div className="w-4 h-4 border-2 border-[#D4A72C] border-t-transparent rounded-full animate-spin"></div>
          <span className="text-sm font-bold text-emerald-100">Verifying Firebase session...</span>
        </div>
        <p className="text-xs text-emerald-300/70">Connecting to E7 Travels ERP command hub</p>
      </div>
    );
  }

  if (!adminEmail) {
    return (
      <AdminLogin
        onLoginSuccess={(email, user) => {
          setAdminEmail(email);
          setUser({ email: user.email, displayName: user.displayName });
          setIsAuthChecking(true);
          setActiveTab('Dashboard');
          window.history.replaceState(null, '', '/dashboard');
        }}
      />
    );
  }

  const renderSidebarContent = () => {
    const navItems = [
      { name: 'Dashboard' as const, route: '/dashboard', aliases: ['/', '/dashboard'], icon: LayoutDashboard },
      { name: 'Vehicles' as const, route: '/vehicles', icon: Car },
      { name: 'Owners' as const, route: '/owners', icon: Users },
      { name: 'Drivers' as const, route: '/drivers', icon: ShieldCheck },
      { name: 'Companies / Sites' as const, route: '/companies', aliases: ['/companies', '/companies-sites', '/sites'], icon: Building2 },
      { name: 'Attachments' as const, route: '/attachments', icon: FileCheck2 },
      { name: 'Payment Log' as const, route: '/payment-log', aliases: ['/payment-log', '/advances', '/expenses'], icon: CreditCard },
      { name: 'Recoveries' as const, route: '/recoveries', icon: RotateCcw },
      { name: 'Invoices' as const, route: '/invoices', icon: Receipt },
      { name: 'Payments' as const, route: '/payments', icon: DollarSign },
      { name: 'Reports / MIS' as const, route: '/reports', aliases: ['/reports', '/reports-mis'], icon: TrendingUp },
      { name: 'Documents' as const, route: '/documents', icon: Files },
      { name: 'Settings' as const, route: '/settings', icon: SettingsIcon },
    ];

    // The active sidebar item is determined ONLY from the current route
    const activePath = normalizeRoutePath(currentRoute);

    return (
      <div className="space-y-1">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isSelected = activePath === item.route || Boolean(item.aliases && item.aliases.includes(activePath));
          return (
            <button
              key={item.name}
              id={`sidebar-btn-${item.name.toLowerCase().replace(/[^a-z0-9]/g, '-')}`}
              onClick={() => handleNavigate(item.name)}
              className={`w-full flex items-center gap-3 px-3.5 py-2.5 text-xs font-semibold rounded-xl transition-all cursor-pointer ${
                isSelected
                  ? 'bg-[#007A63] text-white shadow-xs font-bold'
                  : 'text-[#172033] hover:bg-[#006B57]/10 hover:text-[#006B57]'
              }`}
            >
              <Icon className={`h-4 w-4 shrink-0 ${isSelected ? 'text-[#D4A72C]' : 'text-[#64748B]'}`} />
              <span className="truncate">{item.name}</span>
            </button>
          );
        })}

        <div className="pt-3 mt-3 border-t border-[#E2E8F0]">
          <button
            id="sidebar-btn-logout"
            onClick={handleLogout}
            className="w-full flex items-center gap-3 px-3.5 py-2.5 text-xs font-semibold rounded-xl text-rose-600 hover:bg-rose-50 transition-colors cursor-pointer"
          >
            <LogOut className="h-4 w-4 shrink-0 text-rose-500" />
            <span>Logout</span>
          </button>
        </div>
      </div>
    );
  };

  return (
    <div className="h-screen bg-[#F5F7F9] text-[#172033] flex flex-col font-sans antialiased selection:bg-[#006B57]/20 overflow-hidden">
      
      {/* 1. HEADER BAR - Dark Emerald with Gold Accents */}
      <header className="bg-[#004D40] text-white border-b border-[#00382E] h-16 flex items-center justify-between px-4 sm:px-6 lg:px-8 z-40 shadow-sm print:hidden shrink-0">
        
        {/* Left: Mobile Toggle & Brand Logo */}
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => setMobileMenuOpen(true)}
            className="p-1.5 rounded-lg text-emerald-100 hover:text-white hover:bg-[#006B57] lg:hidden transition-colors cursor-pointer"
            title="Open Navigation Menu"
          >
            <Menu className="h-5 w-5" />
          </button>

          <div
            className="flex items-center gap-3 cursor-pointer group select-none"
            onClick={() => handleNavigate('Dashboard')}
          >
            <div className="flex items-center justify-center w-10 h-10 overflow-hidden rounded-xl bg-[#00382E] border border-[#D4A72C]/40 shadow-xs shrink-0 group-hover:border-[#D4A72C] transition-all">
              {customLogo ? (
                <img src={customLogo} alt="E7 Logo" className="w-8 h-8 object-contain" referrerPolicy="no-referrer" />
              ) : (
                <svg className="w-7 h-7" viewBox="0 0 36 36" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M4 18C4 10.268 10.268 4 18 4C25.732 4 32 10.268 32 18" stroke="#D4A72C" strokeWidth="2" strokeLinecap="round" strokeDasharray="4 2"/>
                  <path d="M10 12H18M10 18H16M10 24H18M10 12V24" stroke="#ffffff" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"/>
                  <path d="M20 12H28L22 24" stroke="#D4A72C" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"/>
                </svg>
              )}
            </div>
            <div className="flex flex-col">
              <div className="flex items-center gap-1.5">
                <span className="text-xl font-black text-[#D4A72C] tracking-tighter leading-none">E7</span>
                <span className="text-sm font-black text-white tracking-widest leading-none uppercase">TRAVELS</span>
              </div>
              <div className="flex items-center gap-1.5 mt-0.5">
                <span className="text-[9px] font-bold text-[#F5E7B2] tracking-wider uppercase">FLEET ERP</span>
                <span className="text-[8px] px-1.5 py-0.2 rounded-full bg-[#00382E] text-emerald-200 border border-emerald-600/40 font-semibold uppercase">Chennai Hub</span>
              </div>
            </div>
          </div>
        </div>

        {/* Center: Global Search Bar */}
        <div className="relative flex-1 max-w-md mx-4 hidden md:block">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-emerald-300 pointer-events-none" />
            <input
              type="text"
              value={globalSearch}
              onChange={(e) => setGlobalSearch(e.target.value)}
              placeholder="Search vehicle number, owner, driver, site..."
              className="w-full bg-[#00382E] text-white placeholder-emerald-200/60 text-xs rounded-lg pl-9 pr-8 py-2 border border-[#006B57] focus:border-[#D4A72C] focus:ring-1 focus:ring-[#D4A72C] focus:outline-hidden transition-all shadow-inner"
            />
            {globalSearch && (
              <button
                onClick={() => setGlobalSearch('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-0.5 text-emerald-300 hover:text-white rounded cursor-pointer"
                title="Clear search"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            )}
          </div>

          {/* Quick Match Results Floating Dropdown */}
          {searchResults && globalSearch.trim().length > 0 && (
            <div className="absolute left-0 right-0 top-full mt-2 bg-white text-[#172033] rounded-xl shadow-2xl border border-[#E2E8F0] overflow-hidden z-50 max-h-96 overflow-y-auto">
              <div className="p-2.5 border-b border-[#E2E8F0] bg-[#F5F7F9] flex items-center justify-between text-2xs font-bold text-[#64748B] uppercase">
                <span>Fleet Records Matched ({searchResults.total})</span>
                <button onClick={() => setGlobalSearch('')} className="text-slate-400 hover:text-slate-700 cursor-pointer">Close</button>
              </div>
              {searchResults.total === 0 ? (
                <div className="p-5 text-center text-xs text-slate-500 font-medium">
                  No matching fleet records found for "{globalSearch}"
                </div>
              ) : (
                <div className="divide-y divide-[#E2E8F0] text-xs">
                  {searchResults.vehicles.length > 0 && (
                    <div className="p-2">
                      <span className="text-[10px] font-bold text-[#006B57] uppercase tracking-wider block mb-1">Vehicles</span>
                      {searchResults.vehicles.map(v => (
                        <button
                          key={v.id}
                          onClick={() => {
                            handleNavigate('Vehicle Master');
                            setGlobalSearch('');
                          }}
                          className="w-full text-left p-1.5 hover:bg-[#006B57]/5 rounded-lg flex items-center justify-between cursor-pointer"
                        >
                          <span className="font-bold text-[#172033]">{v.vehicleNumber}</span>
                          <span className="text-2xs text-[#64748B]">{v.makeModel} • {v.ownerName}</span>
                        </button>
                      ))}
                    </div>
                  )}
                  {searchResults.owners.length > 0 && (
                    <div className="p-2">
                      <span className="text-[10px] font-bold text-[#2563EB] uppercase tracking-wider block mb-1">Owners</span>
                      {searchResults.owners.map(o => (
                        <button
                          key={o.id}
                          onClick={() => {
                            handleNavigate('Owner Master');
                            setGlobalSearch('');
                          }}
                          className="w-full text-left p-1.5 hover:bg-[#006B57]/5 rounded-lg flex items-center justify-between cursor-pointer"
                        >
                          <span className="font-bold text-[#172033]">{o.name}</span>
                          <span className="text-2xs text-[#64748B]">{o.mobile}</span>
                        </button>
                      ))}
                    </div>
                  )}
                  {searchResults.drivers.length > 0 && (
                    <div className="p-2">
                      <span className="text-[10px] font-bold text-[#7C3AED] uppercase tracking-wider block mb-1">Drivers</span>
                      {searchResults.drivers.map(d => (
                        <button
                          key={d.id}
                          onClick={() => {
                            handleNavigate('Driver Master');
                            setGlobalSearch('');
                          }}
                          className="w-full text-left p-1.5 hover:bg-[#006B57]/5 rounded-lg flex items-center justify-between cursor-pointer"
                        >
                          <span className="font-bold text-[#172033]">{d.name}</span>
                          <span className="text-2xs text-[#64748B]">{d.mobile}</span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Right: Sync Controls, Notifications & Admin profile */}
        <div className="flex items-center gap-3">
          {/* Automatic Firebase Sync Status Indicator (Passive, non-interactive) */}
          <div
            id="cloud-db-sync-status"
            className={`hidden sm:flex items-center gap-2 border rounded-lg p-1.5 px-3 select-none transition-colors ${
              isQuotaExceeded
                ? 'bg-[#00382E] border-amber-500/50 text-amber-300'
                : 'bg-[#00382E] border-[#006B57] text-white'
            }`}
            title={
              isQuotaExceeded
                ? 'Firestore daily quota reached. Data safely saved locally in browser.'
                : 'All fleet changes are automatically saved to Firebase Firestore in real time.'
            }
          >
            <span className="relative flex h-2 w-2 shrink-0">
              {cloudStatusMsg === 'syncing' ? (
                <span className="animate-spin inline-flex h-full w-full rounded-full border border-[#D4A72C] border-t-transparent"></span>
              ) : isQuotaExceeded ? (
                <span className="relative inline-flex rounded-full h-2 w-2 bg-amber-400"></span>
              ) : (
                <>
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-400"></span>
                </>
              )}
            </span>
            <div className="text-left select-none">
              <p className={`text-[9px] font-bold leading-none uppercase tracking-wider ${isQuotaExceeded ? 'text-amber-300' : 'text-[#F5E7B2]'}`}>
                {isQuotaExceeded ? 'Offline Mode' : 'Firebase Cloud'}
              </p>
              <p className={`text-[8px] leading-none mt-0.5 font-extrabold ${isQuotaExceeded ? 'text-amber-400' : 'text-emerald-300'}`}>
                {cloudStatusMsg === 'syncing' ? 'AUTO-SAVING...' : isQuotaExceeded ? 'QUOTA LIMIT' : 'AUTO-SAVED'}
              </p>
            </div>
          </div>

          {/* Notifications Popover */}
          <div className="relative">
            <button
              onClick={() => setShowNotifications(!showNotifications)}
              className="p-2 rounded-lg bg-[#00382E] hover:bg-[#006B57] text-emerald-100 hover:text-white border border-[#006B57] transition-colors relative cursor-pointer"
              title="Fleet Alerts & Notifications"
            >
              <Bell className="h-4 w-4" />
              {totalAlertsCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-[#D4A72C] text-[#172033] font-black text-[9px] w-4 h-4 rounded-full flex items-center justify-center shadow-xs">
                  {totalAlertsCount}
                </span>
              )}
            </button>

            {showNotifications && (
              <div className="absolute right-0 top-full mt-2 w-80 sm:w-96 bg-white text-[#172033] rounded-xl shadow-2xl border border-[#E2E8F0] p-4 z-50">
                <div className="flex items-center justify-between pb-3 border-b border-[#E2E8F0]">
                  <h4 className="text-xs font-bold text-[#172033] uppercase tracking-wider flex items-center gap-2">
                    <Bell className="h-3.5 w-3.5 text-[#006B57]" /> Operations & Fleet Alerts
                  </h4>
                  <button onClick={() => setShowNotifications(false)} className="text-slate-400 hover:text-slate-600 p-0.5 rounded cursor-pointer">
                    <X className="h-3.5 w-3.5" />
                  </button>
                </div>
                <div className="mt-3 space-y-2 text-xs">
                  {docPendingCount > 0 && (
                    <div
                      onClick={() => {
                        handleNavigate('Vehicle Master', 'doc_pending');
                        setShowNotifications(false);
                      }}
                      className="p-2.5 rounded-lg bg-purple-50 hover:bg-purple-100 border border-purple-200 cursor-pointer transition-colors flex items-start gap-2.5"
                    >
                      <span className="w-2 h-2 rounded-full bg-[#7C3AED] mt-1 shrink-0"></span>
                      <div className="flex-1">
                        <p className="font-bold text-purple-900">{docPendingCount} Vehicles Pending Office Docs</p>
                        <p className="text-2xs text-purple-700 mt-0.5">Physical office document submission pending</p>
                      </div>
                    </div>
                  )}
                  {inactiveVehiclesCount > 0 && (
                    <div
                      onClick={() => {
                        handleNavigate('Vehicle Master', 'idle');
                        setShowNotifications(false);
                      }}
                      className="p-2.5 rounded-lg bg-slate-50 hover:bg-slate-100 border border-slate-200 cursor-pointer transition-colors flex items-start gap-2.5"
                    >
                      <span className="w-2 h-2 rounded-full bg-slate-400 mt-1 shrink-0"></span>
                      <div className="flex-1">
                        <p className="font-bold text-slate-800">{inactiveVehiclesCount} Inactive Vehicles</p>
                        <p className="text-2xs text-slate-500 mt-0.5">Review readiness or maintenance status</p>
                      </div>
                    </div>
                  )}
                  <div className="p-2 bg-emerald-50/70 border border-emerald-200/60 rounded-lg text-2xs text-emerald-800 flex items-center gap-2">
                    <CheckCircle2 className="h-3.5 w-3.5 text-[#006B57] shrink-0" />
                    <span>Firebase Cloud sync is operating in real time.</span>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Admin Profile Card */}
          <div className="flex items-center gap-2 bg-[#00382E] border border-[#006B57] rounded-lg p-1.5 pl-2 pr-2 text-white">
            <div className="w-7 h-7 rounded-md bg-[#D4A72C] text-[#172033] font-black flex items-center justify-center text-xs shadow-xs shrink-0">
              {adminEmail ? adminEmail.charAt(0).toUpperCase() : 'A'}
            </div>
            <div className="hidden lg:block text-left overflow-hidden">
              <p className="text-[11px] font-bold text-white leading-none truncate max-w-[130px]" title={adminEmail || 'admin'}>
                {adminEmail || 'admin'}
              </p>
              <p className="text-[8px] text-[#F5E7B2] font-semibold mt-0.5 tracking-wider uppercase">
                {adminRole || 'Administrator'}
              </p>
            </div>
            <button
              id="header-logout-btn"
              onClick={handleLogout}
              className="p-1 hover:bg-[#004D40] text-emerald-200 hover:text-rose-400 rounded transition-colors cursor-pointer ml-1"
              title="Logout Administrator"
            >
              <LogOut className="h-3.5 w-3.5" />
            </button>
          </div>

          {/* Firestore refresh */}
          <div className="hidden xl:flex items-center gap-2 pl-1 border-l border-[#006B57]">
            <button
              id="sync-trigger-btn"
              onClick={handleRestoreFromCloud}
              className={`p-2 border border-[#006B57] bg-[#00382E] hover:bg-[#006B57] rounded-lg text-emerald-100 hover:text-white transition-all cursor-pointer ${
                cloudStatusMsg === 'syncing' ? 'animate-spin text-[#D4A72C]' : ''
              }`}
              title="Reload from Firebase"
            >
              <RefreshCw className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>
      </header>

      {/* Quota Exceeded Banner */}
      {isQuotaExceeded && (
        <div className="bg-amber-500 text-slate-950 px-4 py-2 flex flex-col sm:flex-row items-center justify-between text-xs font-semibold gap-2 border-b border-amber-600 shadow-xs print:hidden z-50">
          <div className="flex items-center gap-2 text-center sm:text-left">
            <AlertTriangle className="h-4 w-4 shrink-0 text-slate-950" />
            <span>
              <strong>Firestore quota exceeded:</strong> Cloud reads or writes are being rejected. Data is not being saved locally as a substitute.
            </span>
          </div>
          <a
            href="https://console.firebase.google.com/"
            target="_blank"
            rel="noopener noreferrer"
            className="bg-slate-950 text-white hover:bg-slate-800 px-3 py-1 rounded text-2xs font-bold uppercase tracking-wider whitespace-nowrap shrink-0 transition-colors shadow-xs"
          >
            Manage / Upgrade Firestore Plan →
          </a>
        </div>
      )}

      {/* Main Body Layout: Sidebar + Workspace */}
      <div className="flex-1 flex overflow-hidden min-h-0">
        {/* Mobile Navigation Drawer Overlay */}
        {mobileMenuOpen && (
          <div
            className="fixed inset-0 bg-slate-900/60 backdrop-blur-xs z-50 lg:hidden flex"
            onClick={() => setMobileMenuOpen(false)}
          >
            <div
              className="w-72 bg-white h-full flex flex-col shadow-2xl"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="p-4 bg-[#004D40] text-white flex items-center justify-between shrink-0">
                <div className="flex items-center gap-2">
                  <span className="text-lg font-black text-[#D4A72C]">E7</span>
                  <span className="text-xs font-black text-white tracking-widest uppercase">TRAVELS</span>
                </div>
                <button
                  onClick={() => setMobileMenuOpen(false)}
                  className="p-1 rounded-lg text-emerald-100 hover:text-white hover:bg-[#006B57]"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
              <div className="p-3 flex-1 overflow-y-auto">
                {renderSidebarContent()}
              </div>
            </div>
          </div>
        )}

        {/* 2. SIDEBAR - White Background, Dark Navy/Emerald Text, Emerald Active Background */}
        <aside className="w-64 bg-white text-[#172033] hidden lg:flex flex-col shrink-0 h-full border-r border-[#E2E8F0] shadow-xs select-none print:hidden">
          <div className="p-3 flex-1 overflow-y-auto">
            {renderSidebarContent()}
          </div>
          <div className="p-3 border-t border-[#E2E8F0] bg-[#F5F7F9] text-[#64748B] text-4xs font-mono shrink-0">
            <div className="flex items-center justify-between px-2 bg-white p-2 rounded-lg border border-[#E2E8F0]">
              <span className="font-semibold text-slate-700">Hub: Chennai HQ</span>
              <span className="text-[#006B57] font-bold">ONLINE</span>
            </div>
          </div>
        </aside>

        {/* 3. MAIN WORKSPACE */}
        <main className="flex-1 overflow-y-auto p-4 sm:p-5 lg:p-6 space-y-5 print:p-0 print:overflow-visible bg-[#F5F7F9]">
          
          {cloudStatusMsg === 'error' && (
            <div role="alert" className="bg-rose-50 border border-rose-200 text-rose-800 p-4 rounded-xl flex items-center justify-between gap-4 shadow-sm">
              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider">Firebase data unavailable</h4>
                <p className="text-xs mt-1">The Firestore request failed. Check your Firebase configuration, Authentication, and security rules, then retry.</p>
              </div>
              <button onClick={handleRestoreFromCloud} className="btn-primary px-3 py-1.5 text-[11px] font-bold rounded-lg cursor-pointer shrink-0">Retry</button>
            </div>
          )}
          
          {/* Sub Navigation deck (Where necessary depending on chosen Tab) */}
          {['Registers', 'Transactions', 'Ledgers', 'Settlement', 'Documents'].includes(activeTab) && (
            <div className="flex flex-wrap gap-1 bg-white p-1 rounded-xl max-w-max border border-[#E2E8F0] print:hidden shadow-xs mb-4">
              {activeTab === 'Registers' &&
                (['Vehicle Master', 'Owner Master', 'Driver Master', 'Company Master', 'Vendor Register', 'Deleted Vehicles'] as const).map((sub) => (
                  <button
                    id={`sub-tab-btn-${sub.toLowerCase().replace(/\s+/g, '-')}`}
                    key={sub}
                    onClick={() => setActiveSubTab(sub)}
                    className={`px-4 py-1.5 text-2xs font-bold rounded-lg transition-all flex items-center gap-1.5 cursor-pointer ${
                      activeSubTab === sub ? 'bg-[#006B57] text-white shadow-xs' : 'text-[#64748B] hover:text-[#006B57] hover:bg-[#006B57]/5'
                    }`}
                  >
                    {sub === 'Vendor Register' ? 'Vendor Register' : sub === 'Deleted Vehicles' ? 'Deleted Vehicles' : `${sub.split(' ')[0]} Master`}
                    {sub === 'Deleted Vehicles' && deletedVehicles.length > 0 && (
                      <span className="bg-[#EF4444] text-white text-[9px] px-1.5 py-0.2 rounded-full font-extrabold leading-none">
                        {deletedVehicles.length}
                      </span>
                    )}
                  </button>
                ))}

              {activeTab === 'Transactions' &&
                (['Company Payments', 'Expense Entry', 'Weekly Settlement'] as const).map((sub) => (
                  <button
                    id={`sub-tab-btn-${sub}`}
                    key={sub}
                    onClick={() => setActiveSubTab(sub)}
                    className={`px-4 py-1.5 text-2xs font-bold rounded-lg transition-all cursor-pointer ${
                      activeSubTab === sub ? 'bg-[#006B57] text-white shadow-xs' : 'text-[#64748B] hover:text-[#006B57] hover:bg-[#006B57]/5'
                    }`}
                  >
                    {sub}
                  </button>
                ))}

              {activeTab === 'Ledgers' &&
                (['Vehicle Ledger', 'Owner Ledger'] as const).map((sub) => (
                  <button
                    id={`sub-tab-btn-${sub}`}
                    key={sub}
                    onClick={() => setActiveSubTab(sub)}
                    className={`px-4 py-1.5 text-2xs font-bold rounded-lg transition-all cursor-pointer ${
                      activeSubTab === sub ? 'bg-[#006B57] text-white shadow-xs' : 'text-[#64748B] hover:text-[#006B57] hover:bg-[#006B57]/5'
                    }`}
                  >
                    {sub}
                  </button>
                ))}

              {activeTab === 'Settlement' &&
                (['Monthly Settlement', 'Owner Statement', 'Driver Statement', 'Invoice', 'Payment Voucher'] as const).map((sub) => (
                  <button
                    id={`sub-tab-btn-${sub}`}
                    key={sub}
                    onClick={() => setActiveSubTab(sub)}
                    className={`px-4 py-1.5 text-2xs font-bold rounded-lg transition-all cursor-pointer ${
                      activeSubTab === sub ? 'bg-[#006B57] text-white shadow-xs' : 'text-[#64748B] hover:text-[#006B57] hover:bg-[#006B57]/5'
                    }`}
                  >
                    {sub.split(' ')[0]}
                  </button>
                ))}

              {activeTab === 'Documents' &&
                (['Tax Invoice', 'Letter Head'] as const).map((sub) => (
                  <button
                    id={`sub-tab-btn-${sub}`}
                    key={sub}
                    onClick={() => setActiveSubTab(sub as any)}
                    className={`px-4 py-1.5 text-2xs font-bold rounded-lg transition-all cursor-pointer ${
                      activeSubTab === sub ? 'bg-[#006B57] text-white shadow-xs' : 'text-[#64748B] hover:text-[#006B57] hover:bg-[#006B57]/5'
                    }`}
                  >
                    {sub}
                  </button>
                ))}
            </div>
          )}

          {/* RENDER SELECTED MAIN TAB */}
          {activeTab === 'Dashboard' && (
            <Dashboard
              vehicles={vehicles}
              owners={owners}
              drivers={drivers}
              companies={companies}
              sites={sites}
              expenses={expenses}
              payments={payments}
              advances={advances}
              recoveries={recoveries}
              invoices={invoices}
              onNavigate={handleNavigate}
              onQuickEntry={() => handleNavigate('Vehicles')}
              customLogo={customLogo}
            />
          )}

          {activeTab === 'Vehicles' && (
            <VehiclesView
              vehicles={vehicles}
              owners={owners}
              drivers={drivers}
              companies={companies}
              sites={sites}
              vendors={vendors}
              customLogo={customLogo}
              payments={payments}
              expenses={expenses}
              advances={advances}
              recoveries={recoveries}
              dailyRunning={dailyRunning}
              invoices={invoices}
              paymentLogs={paymentLogs}
              paymentsRecord={paymentsRecord}
              deletedVehicles={deletedVehicles}
              initialVehicleToEdit={vehicleToEditTarget}
              onClearInitialVehicleToEdit={() => setVehicleToEditTarget(null)}
              onUpdateVehicles={updateVehicles}
              onUpdateOwners={updateOwners}
              onUpdateDrivers={updateDrivers}
              onUpdateAdvances={updateAdvances}
              onUpdateExpenses={updateExpenses}
              onUpdatePaymentLogs={updatePaymentLogs}
              onUpdatePaymentsRecord={updatePaymentsRecord}
              onUpdateDeletedVehicles={updateDeletedVehicles}
              onUpdateRecoveries={updateRecoveries}
              onUpdateInvoices={updateInvoices}
              onClearAllVehicles={handleClearAllVehicles}
              onSaveVehicleComplete={saveVehicleWithOwnerAndDriver}
              onNavigateToInvoice={() => handleNavigate('Invoices')}
              onNavigateToSettlement={() => handleNavigate('Settlement')}
              onNavigateTab={handleNavigate}
            />
          )}

          {activeTab === 'Owners' && (
            <OwnersView
              owners={owners}
              vehicles={vehicles}
              advances={advances}
              onUpdateOwners={updateOwners}
              onNavigateToVehicles={() => handleNavigate('Vehicles')}
              onNavigateToVehicleEdit={handleNavigateToVehicleEdit}
            />
          )}

          {activeTab === 'Drivers' && (
            <DriversView
              drivers={drivers}
              vehicles={vehicles}
              onUpdateDrivers={updateDrivers}
              onUpdateVehicles={updateVehicles}
              onNavigateToVehicles={() => handleNavigate('Vehicles')}
              onNavigateToVehicleEdit={handleNavigateToVehicleEdit}
            />
          )}

          {activeTab === 'Companies / Sites' && (
            <CompaniesSitesView
              companies={companies}
              sites={sites}
              vehicles={vehicles}
              vendors={vendors}
              onUpdateCompanies={updateCompanies}
              onUpdateSites={updateSites}
              onUpdateVendors={updateVendors}
            />
          )}

          {activeTab === 'Attachments' && (
            <AttachmentsView
              attachments={attachments}
              vehicles={vehicles}
              owners={owners}
              drivers={drivers}
              onUpdateAttachments={updateAttachments}
            />
          )}

          {activeTab === 'Daily Running' && (
            <DailyRunningView
              dailyRunning={dailyRunning}
              vehicles={vehicles}
              drivers={drivers}
              onUpdateDailyRunning={updateDailyRunning}
            />
          )}

          {(activeTab === 'Payment Log' || activeTab === 'Advances' || activeTab === 'Expenses') && (
            <PaymentLogView
              paymentLogs={paymentLogs}
              vehicles={vehicles}
              onUpdatePaymentLogs={updatePaymentLogs}
              onNavigateToRecovery={() => handleNavigate('Recoveries')}
            />
          )}

          {activeTab === 'Recoveries' && (
            <RecoveriesView
              recoveries={recoveries}
              advances={advances}
              vehicles={vehicles}
              onUpdateRecoveries={updateRecoveries}
              onUpdateAdvances={updateAdvances}
            />
          )}

          {activeTab === 'Invoices' && (
            <InvoicesView
              invoices={invoices}
              vehicles={vehicles}
              companies={companies}
              onUpdateInvoices={updateInvoices}
            />
          )}

          {activeTab === 'Payments' && (
            <PaymentsView
              payments={paymentsRecord}
              companies={companies}
              invoices={invoices}
              onUpdatePayments={updatePaymentsRecord}
            />
          )}

          {activeTab === 'Reports / MIS' && (
            <ReportsMisView
              vehicles={vehicles}
              owners={owners}
              companies={companies}
              sites={sites}
              payments={payments}
              expenses={expenses}
              advances={advances}
              recoveries={recoveries}
            />
          )}

          {activeTab === 'Registers' && (
            <MasterViews
              vehicles={vehicles}
              owners={owners}
              drivers={drivers}
              companies={companies}
              sites={sites}
              vendors={vendors}
              activeSubView={activeSubTab as any}
              vehicleFilter={vehicleFilter}
              onSetVehicleFilter={setVehicleFilter}
              onUpdateVehicles={updateVehicles}
              onUpdateOwners={updateOwners}
              onUpdateDrivers={updateDrivers}
              onClearAllOwners={handleClearAllOwners}
              onClearAllDrivers={handleClearAllDrivers}
              onUpdateCompanies={updateCompanies}
              onUpdateSites={updateSites}
              deletedVehicles={deletedVehicles}
              onUpdateDeletedVehicles={updateDeletedVehicles}
              onRestoreVehicle={restoreVehicle}
              customLogo={customLogo}
            />
          )}

          {activeTab === 'Transactions' && (
            <TransactionViews
              vehicles={vehicles}
              companies={companies}
              payments={payments}
              expenses={expenses}
              activeSubView={activeSubTab as any}
              onUpdatePayments={updatePayments}
              onUpdateExpenses={updateExpenses}
            />
          )}

          {activeTab === 'Ledgers' && (
            <LedgerViews
              vehicles={vehicles}
              owners={owners}
              drivers={drivers}
              payments={payments}
              expenses={expenses}
              activeSubView={activeSubTab as any}
              manualStore={manualLedger}
              onUpdateManualLedger={updateManualLedger}
            />
          )}

          {activeTab === 'Settlement' && (
            <SettlementViews
              vehicles={vehicles}
              owners={owners}
              drivers={drivers}
              payments={payments}
              expenses={expenses}
              activeSubView={activeSubTab as any}
              customLogo={customLogo}
              manualStore={manualLedger}
              onUpdateManualLedger={updateManualLedger}
            />
          )}

          {activeTab === 'Reports' && (
            <Reports
              vehicles={vehicles}
              expenses={expenses}
              payments={payments}
            />
          )}

          {activeTab === 'Rules' && (
            <RulesView rules={rules} onUpdateRules={updateRules} customLogo={customLogo} />
          )}

          {activeTab === 'Documents' && (
            <DocumentViews
              vehicles={vehicles}
              companies={companies}
              owners={owners}
              drivers={drivers}
              activeSubView={activeSubTab as any}
              customLogo={customLogo}
              savedRecipients={savedRecipients}
              onUpdateSavedRecipients={updateSavedRecipients}
              onUpdateLogo={updateCustomLogo}
            />
          )}

          {activeTab === 'VBA Export' && (
            <VbaExport
              vehicles={vehicles}
              owners={owners}
              drivers={drivers}
              payments={payments}
              expenses={expenses}
            />
          )}

          {activeTab === 'Settings' && (
            <SettingsView
              financialSettings={financialSettings}
              vehicles={vehicles}
              companies={companies}
              sites={sites}
              adminEmail={adminEmail}
              adminRole={adminRole}
              onUpdateFinancialSettings={updateFinancialSettings}
              onUpdateAdminEmail={(newEmail) => {
                setAdminEmail(newEmail);
                showToast(`Admin email updated to ${newEmail}`, 'success');
              }}
              onExportBackupJSON={handleExportBackupJSON}
              onImportBackupJSON={handleImportBackupJSON}
            />
          )}

        </main>
      </div>

      {/* FLOATING TOAST NOTIFICATION */}
      {toast && (
        <div className={`fixed bottom-6 right-6 flex items-center gap-2.5 px-4 py-3 rounded-xl border shadow-2xl z-[9999] transition-all duration-300 animate-slide-up ${
          toast.type === 'success' 
            ? 'bg-emerald-50 text-emerald-800 border-emerald-200 animate-fade-in' 
            : toast.type === 'error' 
            ? 'bg-rose-50 text-rose-800 border-rose-200 animate-fade-in' 
            : 'bg-blue-50 text-blue-800 border-blue-200 animate-fade-in'
        }`}>
          {toast.type === 'success' ? (
            <CheckCircle2 className="h-4.5 w-4.5 text-emerald-600 shrink-0" />
          ) : toast.type === 'error' ? (
            <AlertCircle className="h-4.5 w-4.5 text-rose-600 shrink-0" />
          ) : (
            <Database className="h-4.5 w-4.5 text-blue-600 shrink-0" />
          )}
          <span className="text-[11px] font-bold tracking-tight">{toast.message}</span>
          <button 
            onClick={() => setToast(null)} 
            className="p-0.5 hover:bg-black/5 rounded text-slate-400 hover:text-slate-600 transition-colors cursor-pointer ml-1"
          >
            <X className="h-3 w-3" />
          </button>
        </div>
      )}
    </div>
  );
}
