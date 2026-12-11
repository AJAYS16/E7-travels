import { ManualLedgerRecord, ManualLedgerStore } from '../types';

export function getManualLedgerEntry(
  vehicleNumber: string,
  month: string,
  store: ManualLedgerStore
): ManualLedgerRecord {
  return store[`${vehicleNumber}_${month || 'default'}`] || {};
}

export function saveManualLedgerEntry(
  store: ManualLedgerStore,
  vehicleNumber: string,
  month: string,
  record: Partial<ManualLedgerRecord>
): ManualLedgerStore {
  const key = `${vehicleNumber}_${month || 'default'}`;
  return { ...store, [key]: { ...(store[key] || {}), ...record } };
}
