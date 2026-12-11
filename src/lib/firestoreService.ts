/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { db, auth } from './firebase';
import { doc, getDoc, setDoc } from 'firebase/firestore';
import { Vehicle, Owner, Driver, Company, Site, CompanyPayment, Expense, Enquiry, DeletedVehicle, AdvanceRecord, PaymentLogEntry, RecoveryRecord, DailyRunningEntry, InvoiceRecord, PaymentRecord, AttachmentRecord, FinancialSettings, Vendor, ManualLedgerStore, RuleRecord, DocumentRecipient } from '../types';
import { sanitizeUniqueEntities, deduplicateDeletedVehicles } from './idUtils';

export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId?: string | null;
    email?: string | null;
    emailVerified?: boolean | null;
    isAnonymous?: boolean | null;
    tenantId?: string | null;
    providerInfo?: {
      providerId?: string | null;
      email?: string | null;
    }[];
  };
}

export function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null) {
  const currentUser = auth.currentUser;
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: currentUser?.uid,
      email: currentUser?.email,
      emailVerified: currentUser?.emailVerified,
      isAnonymous: currentUser?.isAnonymous,
      tenantId: currentUser?.tenantId,
      providerInfo: currentUser?.providerData?.map((provider) => ({
        providerId: provider.providerId,
        email: provider.email,
      })) || [],
    },
    operationType,
    path,
  };
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}

export interface FleetState {
  vehicles: Vehicle[];
  owners: Owner[];
  drivers: Driver[];
  companies: Company[];
  sites: Site[];
  payments: CompanyPayment[];
  expenses: Expense[];
  enquiries: Enquiry[];
  deletedVehicles?: DeletedVehicle[];
  slabRates?: any[];
  advances?: AdvanceRecord[];
  paymentLogs?: PaymentLogEntry[];
  recoveries?: RecoveryRecord[];
  dailyRunning?: DailyRunningEntry[];
  invoices?: InvoiceRecord[];
  attachments?: AttachmentRecord[];
  paymentRecords?: PaymentRecord[];
  financialSettings?: FinancialSettings;
  vendors?: Vendor[];
  manualLedger?: ManualLedgerStore;
  rules?: RuleRecord[];
  savedRecipients?: DocumentRecipient[];
  customLogo?: string | null;
}

export interface FleetStateResult {
  state: Partial<FleetState>;
  isQuotaExceeded: boolean;
  error?: string;
}

const FLEET_COLLECTION = 'fleet';

const lastSavedHashes: Record<string, string> = {};

export const setLastSavedHash = (key: keyof FleetState, data: any) => {
  const sanitizedData = data === undefined ? [] : JSON.parse(JSON.stringify(data));
  lastSavedHashes[key] = JSON.stringify(sanitizedData);
};

export const isQuotaError = (error: unknown): boolean => {
  if (!error) return false;
  const msg = error instanceof Error ? error.message : String(error);
  return (
    msg.toLowerCase().includes('quota') ||
    msg.toLowerCase().includes('resource_exhausted') ||
    msg.toLowerCase().includes('limit exceeded')
  );
};

export const saveStateToFirestore = async (key: keyof FleetState, data: any, forceWrite: boolean = true) => {
  const docPath = `${FLEET_COLLECTION}/${key}`;
  try {
    const docRef = doc(db, FLEET_COLLECTION, key);
    // Sanitize data: convert undefined values/properties into clean JSON without undefined fields
    const sanitizedLocal = data === undefined ? [] : JSON.parse(JSON.stringify(data));

    let finalData = sanitizedLocal;
    if (Array.isArray(sanitizedLocal)) {
      if (key === 'vehicles' || key === 'owners' || key === 'drivers') {
        const prefix = key === 'vehicles' ? 'VEH' : key === 'owners' ? 'OWN' : 'DRV';
        const pad = 3;
        finalData = sanitizeUniqueEntities(finalData, prefix, pad);
      } else if (key === 'deletedVehicles') {
        finalData = deduplicateDeletedVehicles(finalData);
      }
    }

    const serialized = JSON.stringify(finalData);

    // Skip only if not forced AND serialized is identical to last known write
    if (!forceWrite && lastSavedHashes[key] === serialized) {
      return;
    }

    lastSavedHashes[key] = serialized;
    await setDoc(docRef, { data: finalData, lastUpdated: new Date().toISOString() }, { merge: false });
  } catch (error) {
    delete lastSavedHashes[key];
    console.error(`Error saving ${key} to Firestore:`, error);
    handleFirestoreError(error, OperationType.WRITE, docPath);
  }
};

export const saveAllStateToFirestore = async (state: FleetState) => {
  const keys: (keyof FleetState)[] = [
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
  ];
  for (const key of keys) {
    if (state[key]) {
      await saveStateToFirestore(key, state[key]);
    }
  }
};

export function smartMergeRecords<T extends Record<string, any>>(
  localList: T[] = [],
  cloudList: T[] = [],
  keyFields: string[] = ['id', 'name', 'registrationNumber']
): T[] {
  const map = new Map<string, T>();

  const getKey = (item: T): string | null => {
    if (!item) return null;
    for (const f of keyFields) {
      if (item[f] !== undefined && item[f] !== null && String(item[f]).trim() !== '') {
        return String(item[f]).trim();
      }
    }
    return null;
  };

  // Process cloud records first; local data is only used for explicit imports.
  if (Array.isArray(cloudList)) {
    cloudList.forEach((item) => {
      if (!item) return;
      const k = getKey(item);
      if (!k) return;

      const existing = map.get(k);
      if (!existing) {
        map.set(k, { ...item });
      } else {
        map.set(k, { ...existing, ...item });
      }
    });
  }

  // Explicit local imports override matching cloud records.
  if (Array.isArray(localList)) {
    localList.forEach((item) => {
      if (!item) return;
      const k = getKey(item);
      if (!k) return;

      const existing = map.get(k);
      if (!existing) {
        map.set(k, { ...item });
      } else {
        map.set(k, { ...existing, ...item });
      }
    });
  }

  return Array.from(map.values());
}

export function mergeArraysById<T extends Record<string, any>>(
  local: T[] = [],
  cloud: T[] = [],
  keyFields: string[] = ['id', 'name'],
  preferCloud: boolean = false
): T[] {
  return smartMergeRecords(local, cloud, keyFields);
}

export const loadStateFromFirestore = async (): Promise<Partial<FleetState>> => {
  const keys: (keyof FleetState)[] = [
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
  ];
  
  const state: Partial<FleetState> = {};
  
  for (const key of keys) {
    try {
      const docRef = doc(db, FLEET_COLLECTION, key);
      const snapshot = await getDoc(docRef);
      if (snapshot.exists()) {
        const loadedData = snapshot.data().data;
        state[key] = loadedData;
        setLastSavedHash(key, loadedData);
      }
    } catch (error) {
      console.error(`Error loading state for key "${key}" from Firestore:`, error);
      handleFirestoreError(error, OperationType.GET, `${FLEET_COLLECTION}/${key}`);
    }
  }
  
  return state;
};
