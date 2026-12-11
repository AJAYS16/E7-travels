/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export interface DeletedVehicle {
  id: string; // Unique ID for deleted record
  originalVehicleId: string;
  registrationNumber: string;
  model: string;
  manufacturer: string;
  year: number;
  fuelType: 'CNG' | 'Diesel' | 'Petrol' | 'EV';
  vehicleType: 'Sedan' | 'SUV' | 'MPV' | 'Hatchback' | 'Tempo' | string;
  ownerName: string;
  driverName: string;
  company: string;
  site: string;
  joiningDate: string;
  deletedAt: string; // Formatted date & time
  deletedBy?: string;
  deletionReason?: string;
  originalVehicle: Vehicle; // Complete Vehicle object preserved for restore
  associatedOwner?: Owner;
  associatedDriver?: Driver;
}

export interface Vehicle {
  id: string; // Vehicle ID
  registrationNumber: string; // Unique Reg Number
  model: string;
  manufacturer: string;
  year: number;
  registrationDate?: string; // YYYY-MM-DD
  fuelType: 'CNG' | 'Diesel' | 'Petrol' | 'EV';
  transmission: 'Manual' | 'Automatic';
  vehicleType: 'Sedan' | 'SUV' | 'MPV' | 'Hatchback' | 'Tempo' | string;
  ownerId: string;
  ownerName: string;
  ownerPhone?: string;
  ownerAddress?: string;
  driverId: string;
  driverName: string;
  driverPhone?: string;
  company: string; // Assigned Site (Field 1)
  vendor?: string;
  companySite?: string; // Selected Company/Site name
  applicablePriceSlab?: string; // Selected price slab / rate model
  priceSlabDetails?: {
    type?: 'slab' | 'package' | 'fixed' | 'kmBasis';
    slabId?: string;
    slabName?: string;
    vendorAmount?: number;
    driverAmount?: number;
    description?: string;
  };
  company2?: string; // Site Preference 2 (Field 2)
  site: string; // Site Preference 3 (Field 3)
  site2?: string; // Site Preference 4 (Field 4)
  sitePreference1?: string; // Assigned Site alias
  sitePreference2?: string; // Site Preference 2 alias
  sitePreference3?: string; // Site Preference 3 alias
  sitePreference4?: string; // Site Preference 4 alias
  joiningDate: string;
  status: 'Active' | 'Inactive';
  emiAmount: number;
  emiDueDate: string; // YYYY-MM-DD
  rcExpiry?: string; // YYYY-MM-DD
  mfdYear?: string;
  driverType?: 'Owner-Paid' | 'Owner-cum-Driver' | 'Company';
  insuranceExpiry: string; // YYYY-MM-DD
  permitExpiry: string; // YYYY-MM-DD
  fcExpiry: string; // YYYY-MM-DD
  pollutionExpiry: string; // YYYY-MM-DD
  fastagNumber: string;
  remarks: string;
  paymentCycle?: 'Monthly' | 'Weekly';
  comments?: Array<{ date: string; text: string; author: string }>;
  // Vendor company office document submission tracking.
  officeDocSubmitted?: boolean;
  officeDocSubmitDate?: string;
  officeDocVendorCompany?: string; // e.g. 'Fiesta', 'Eco Mobility', 'TCS', etc.
  officeDocLetterpadRef?: string;  // Letterpad reference number
  officeDocRemarks?: string;
  officeDocChecklist?: OfficeDocChecklist;
  // GPS INSTALLATION & INACTIVATION RETURN TRACKING
  gpsRequired?: 'Yes' | 'No' | boolean; // Whether GPS is mandatory/installed for this vehicle
  gpsVendor?: string;              // e.g. 'Fiesta GPS', 'Autoplant', 'Fleetx'
  gpsImei?: string;                // GPS IMEI number
  gpsFittingDate?: string;         // YYYY-MM-DD
  gpsReturned?: boolean;           // true if returned when vehicle went inactive
  gpsReturnDate?: string;          // YYYY-MM-DD
  gpsReturnRemarks?: string;       // Notes on removal / return
  gpsReturnedBy?: string;          // Person who handed over or received
  runningSites?: RunningSiteEntry[];
  attachmentType?: string;
  badgeNumber?: string;
  badgeExpiry?: string;
}

export interface RunningSiteEntry {
  id: string;
  company: string;
  site: string;
  location?: string;
  vendor?: string;
  fromDate: string;
  toDate?: string;
  status: 'Current' | 'Completed' | 'Inactive';
}

export function isGpsRequiredForVehicle(v?: {
  gpsRequired?: 'Yes' | 'No' | boolean;
  gpsVendor?: string;
  gpsImei?: string;
  gpsFittingDate?: string;
} | null): boolean {
  if (!v) return false;
  if (v.gpsRequired === 'No' || v.gpsRequired === false) return false;
  if (v.gpsRequired === 'Yes' || v.gpsRequired === true) return true;
  const vendor = v.gpsVendor?.trim().toLowerCase();
  if (!vendor || vendor === 'none' || vendor === 'no' || vendor === 'n/a' || vendor === 'not required' || vendor === 'not mandatory' || vendor === 'disabled') {
    return false;
  }
  return !!(v.gpsVendor || v.gpsImei || v.gpsFittingDate);
}

export interface OfficeDocChecklist {
  rc?: boolean;
  insurance?: boolean;
  permit?: boolean;
  pollution?: boolean;
  aadhaarCard?: boolean;
  policeVerification?: boolean;
  drivingLicense?: boolean;
  medicalCertificate?: boolean;
}

export interface Owner {
  id: string; // Owner ID
  name: string; // 1. Owner Name
  phone: string; // 2. Phone
  vehicleNumber?: string; // 3. Owner Vehicle Number
  vehicle?: string; // Alias for vehicleNumber
  address: string; // 4. Address
  pan: string; // 5. PAN Card / pancard
  pancard?: string; // Alias for pan
  aadhaar: string; // 6. Aadhaar Card No
  aadhaarCardNo?: string; // Alias for aadhaar
  bankName: string; // 7. Bank Name
  accountNumber: string; // 8. Account Number
  ifsc: string; // 9. IFSC Code
  emergencyContactName?: string; // 10. Emergency Contact Name
  emergencyContactNumber?: string; // 11. Emergency Number
  emergencyNumber?: string; // Alias for emergencyContactNumber
  emergencyContactRelation?: string; // 12. Relationship
  relationship?: string; // Alias for emergencyContactRelation
  email?: string;
  upiId?: string;
  remarks?: string;
  comments?: Array<{ date: string; text: string; author: string }>;
}

export interface Driver {
  id: string; // Driver ID
  name: string; // DRIVER NAME
  phone: string; // PHONE
  altPhone?: string;
  email?: string;
  vehicle?: string; // VEHICLE (e.g. TN01AB1234)
  vehicleNumber?: string; // VEHICLE ALIAS
  site?: string; // SITE name
  address: string; // ADDRESS
  badgeNumber: string;
  badgeExpiry: string; // BADGE EXPIRY (YYYY-MM-DD)
  licenceNumber: string;
  licenceExpiry: string; // LICENSE EXPIRY (YYYY-MM-DD)
  licenseExpiry?: string; // LICENSE EXPIRY ALIAS (YYYY-MM-DD)
  aadhaar: string; // AADHAAR CARD
  pan: string; // PANCARD
  emergencyContact: string; // EMERGENCY CONTACT NUMBER
  emergencyContactName?: string; // EMERGENCY CONTACT NAME
  emergencyContactNumber?: string; // EMERGENCY CONTACT NUMBER
  emergencyContactRelation?: string;
  salary: number;
  joiningDate: string;
  status: 'Active' | 'Inactive'; // STATUS
  driverType?: 'Owner-Paid' | 'Owner-cum-Driver';
  comments?: Array<{ date: string; text: string; author: string }>;
}

export interface Company {
  name: string; // Company Name (Primary Key)
  billingCycle: string; // e.g. "Monthly", "15 Days"
  paymentTerms: string; // e.g. "Net 30", "Net 45"
  contactPerson: string;
  phone: string;
  email: string;
  address: string;
  vendorName?: string;
  companySite?: string;
  comments?: Array<{ date: string; text: string; author: string }>;
}

export interface SitePackageRate {
  enabled: boolean;
  packageName?: string;
  includedKm: number; // e.g. 2500
  monthlyAmount: number; // Client billing ₹
  driverPayout: number; // Driver payout ₹
  extraKmRate: number; // ₹/km
  extraHourRate?: number; // ₹/hr
  workingDays?: string; // e.g. '5 Days / Week' or '6 Days / Week'
}

export interface SiteKmSlabEntry {
  id: string;
  fromKm: number;
  toKm: number | string;
  vendorAmount: number; // Client rate ₹
  directAmount: number; // Driver payout ₹
}

export interface SiteSlabRateConfig {
  enabled: boolean;
  kmType: 'One Way KM' | 'Two Way KM';
  slabs: SiteKmSlabEntry[];
}

export interface SiteFixedRateConfig {
  enabled: boolean;
  dayTripRate: number; // ₹/trip
  nightTripRate: number; // ₹/trip
  escortTripRate?: number; // ₹/trip
  driverFlatRate?: number; // ₹/trip
  description?: string;
}

export interface SiteKmBasisConfig {
  enabled: boolean;
  vendorRatePerKm: number; // ₹/km client billing
  driverRatePerKm: number; // ₹/km driver payout
  minDailyKm: number; // Minimum guaranteed KM
  kmCalculationType: 'One Way KM' | 'Two Way KM' | 'Actual GPS KM';
  tollParkingIncluded: boolean;
}

export interface Vendor {
  id: string; // Unique Vendor Code (e.g. VND01, VND02)
  name: string; // Vendor Code / Short Name
  displayName: string; // Full Display Name
  color?: string;
  contactPerson?: string;
  phone?: string;
  email?: string;
  address?: string;
  remarks?: string;
  status?: 'Active' | 'Inactive';
}

export interface Site {
  id: string;
  name: string;
  companyName: string;
  vendorName?: string;
  location: string;
  contactPerson: string;
  phone: string;
  remarks: string;
  workingDays?: string;
  status?: 'Active' | 'Inactive';
  comments?: Array<{ date: string; text: string; author: string }>;
  primaryVehicleCategory?: VehicleCategory | 'All';
  // Rate configurations
  packageRate?: SitePackageRate;
  slabRate?: SiteSlabRateConfig;
  fixedRate?: SiteFixedRateConfig;
  kmBasisRate?: SiteKmBasisConfig;
  vehicleRates?: Record<string, VehicleTypeRateConfig>;
}

export type VehicleCategory = 'Sedan' | 'SUV' | 'MPV' | 'Tempo Traveller' | 'EV' | 'Hatchback';

export const RATE_VEHICLE_CATEGORIES: VehicleCategory[] = [
  'Sedan',
  'SUV',
  'EV',
  'MPV',
  'Tempo Traveller',
];

export interface VehicleTypeRateConfig {
  enabled?: boolean; // Can be enabled or disabled separately for each company/site
  packageRate?: SitePackageRate;
  slabRate?: SiteSlabRateConfig;
  fixedRate?: SiteFixedRateConfig;
  kmBasisRate?: SiteKmBasisConfig;
}

export function getSiteRatesForVehicle(
  site: Site,
  vehicleCategory?: VehicleCategory | string
): VehicleTypeRateConfig {
  const category = vehicleCategory as VehicleCategory | undefined;
  return (category && site.vehicleRates?.[category]) || {};
}

export interface CompanyPayment {
  id: string;
  month: string; // YYYY-MM
  vehicleNumber: string;
  company: string;
  invoiceNumber: string;
  paymentDate: string;
  amountReceived: number;
  remarks: string;
  fromDate?: string;
  toDate?: string;
}

export interface Expense {
  id: string;
  date: string; // YYYY-MM-DD
  month: string; // YYYY-MM
  vehicleNumber: string;
  expenseType: ExpenseType;
  category?: string;
  amount: number;
  remarks: string;
  adjustedInInvoice?: string; // Tracks weekly payment invoice this advance was adjusted/deducted in
  paymentMethod?: PaymentMethod;
  referenceNumber?: string;
  recipient?: string;
}

export type PaymentMethod =
  | 'Cash'
  | 'UPI'
  | 'Bank Transfer'
  | 'Fuel Card'
  | 'FASTag'
  | 'Cheque'
  | 'Debit/Credit Card'
  | 'Net Banking'
  | 'Other';

export const PAYMENT_METHODS: PaymentMethod[] = [
  'Cash',
  'UPI',
  'Bank Transfer',
  'Fuel Card',
  'FASTag',
  'Cheque',
  'Debit/Credit Card',
  'Net Banking',
  'Other',
];

export type PaymentCategory = 'Advance' | 'Expense';

export interface PaymentLogEntry {
  id: string; // e.g. 'PAY-1001', 'ADV-101', 'EXP-101'
  date: string; // YYYY-MM-DD
  month?: string; // YYYY-MM
  vehicleNumber: string; // Respective vehicle registration number (normalized)
  category: PaymentCategory; // 'Advance' | 'Expense'
  type: string; // e.g. 'CNG Advance', 'Driver Advance', 'EMI Advance', 'Fuel / CNG', 'Maintenance', 'FASTag', 'Repair', 'Service', 'Other'
  amount: number;
  paymentMethod: PaymentMethod;
  recipient?: string; // Driver, Owner, Petrol Station, Vendor
  referenceNumber?: string; // UPI ref, UTR, Cheque No, Fuel Card slip
  status?: 'Paid' | 'Pending' | 'Recovered' | 'Partially Recovered' | 'Fully Recovered';
  recoverable?: number;
  recovered?: number;
  balance?: number;
  cngPercent?: number;
  remarks?: string;
  createdAt?: string;
}

export type ExpenseType =
  | 'CNG'
  | 'Fuel'
  | 'EMI'
  | 'FASTag'
  | 'Advance'
  | 'Deduct'
  | 'Service'
  | 'Repair'
  | 'Tyre'
  | 'Battery'
  | 'Insurance'
  | 'Permit'
  | 'FC'
  | 'Pollution'
  | 'Penalty'
  | 'Driver Salary'
  | 'Driver Advance'
  | 'TDS'
  | 'D&R'
  | 'Caution Deposit'
  | 'Admin Charges'
  | 'GPS Rent'
  | 'Miscellaneous';

export const EXPENSE_TYPES: ExpenseType[] = [
  'CNG',
  'Fuel',
  'EMI',
  'FASTag',
  'Advance',
  'Deduct',
  'Service',
  'Repair',
  'Tyre',
  'Battery',
  'Insurance',
  'Permit',
  'FC',
  'Pollution',
  'Penalty',
  'Driver Salary',
  'Driver Advance',
  'TDS',
  'D&R',
  'Caution Deposit',
  'Admin Charges',
  'GPS Rent',
  'Miscellaneous',
];

export const FUEL_TYPES = ['CNG', 'Diesel', 'Petrol', 'EV'] as const;
export const TRANSMISSION_TYPES = ['Manual', 'Automatic'] as const;
export const VEHICLE_TYPES = ['Sedan', 'SUV', 'MPV', 'Hatchback', 'Tempo'] as const;
export const VEHICLE_STATUSES = ['Active', 'Inactive'] as const;

export interface Enquiry {
  id: string; // e.g., ENQ001
  
  // VEHICLE DETAILS
  vehicleNumber: string;      // NUMBER
  vehicleType: string;        // TYPE
  vehicleModelYear: string;   // MODEL/YEAR
  vehicleColor: string;       // COLOR
  ownerNamePhone: string;     // OWNER NAME/PHONE
  reference: string;          // REFERENCE

  // DRIVER DETAILS
  driverName: string;         // NAME
  driverAge: string;          // AGE
  driverPhone: string;        // PHONE NO
  driverArea: string;         // AREA
  driverBatchExp: string;     // BATCH EXP

  alreadyRunningCompany: string; // ALREADY RUNNING COMPANY
  sitePreference1: string;       // SITE PREFERENCE 1
  sitePreference2: string;       // SITE PREFERENCE 2

  enquiryDate: string; // YYYY-MM-DD
  status: 'New' | 'Interested' | 'Site Offered' | 'Induction' | 'Closed';
  remarks: string;
  comments?: Array<{ date: string; text: string; author: string }>;

  // ENHANCED VEHICLE JOINING FORM EXTRA FIELDS (for printing & full profile creation)
  inductionType?: 'OwnerAttach' | 'DriverAttach';
  ownerId?: string;
  ownerName?: string;
  ownerMobile?: string;
  ownerAddress?: string;
  mfdYear?: string;
  registrationDate?: string;
  fuelType?: string;
  rcExpiry?: string;
  insuranceExpiry?: string;
  permitExpiry?: string;
  fcExpiry?: string;
  driverAltPhone?: string;
  driverEmail?: string;
  driverEmergencyContactName?: string;
  driverEmergencyContactNumber?: string;
  driverEmergencyRelation?: string;
  driverAadhaar?: string;
  driverDlNumber?: string;
  driverDlExpiry?: string;
  driverAddress?: string;
  photoUrl?: string;
  gpsVendor?: string;
  gpsImei?: string;
  bankName?: string;
  bankAccountHolder?: string;
  bankAccountNumber?: string;
  bankIfsc?: string;
  sitePreference3?: string;
  sitePreference4?: string;
  ownerPan?: string;
  ownerAadhaar?: string;

  // Induction Flow Step Fields
  inductionCompany?: string;
  inductionDate?: string;
  inductionCompleted?: boolean;
  gpsRequired?: 'Yes' | 'No';
  gpsFittingDate?: string;
  routeActivated?: boolean;
  routeStartDate?: string;

  // Office / Vendor Document Submission Track (Fiesta, Eco, etc.)
  officeDocSubmitted?: boolean;
  officeDocSubmitDate?: string;
  officeDocVendorCompany?: string;
  officeDocLetterpadRef?: string;
  officeDocRemarks?: string;
  officeDocChecklist?: OfficeDocChecklist;
}

export const ENQUIRY_STATUSES = ['New', 'Interested', 'Site Offered', 'Induction', 'Closed'] as const;

export type RateSource = 'Vendor Rate' | 'Direct Rate' | 'Dual Rate (Vendor & Direct)';
export type RateCategory = 'Kilometer Slab' | 'Package' | 'Flat Rate';

export interface KmSlabRow {
  id: string;
  fromKm: number;
  toKm: number | string;
  vendorAmount: number; // Company Rate (Charged to client) (₹)
  directAmount: number; // Driver Rate (Payout to driver) (₹)
  amount?: number;      // Legacy compatibility
}

export interface PackageDetails {
  packageName: string;
  includedKm: number;
  vendorPackageAmount: number; // Company Package Rate (Client billing) (₹)
  directPackageAmount: number; // Driver Package Rate (Driver payout) (₹)
  packageAmount?: number;      // Legacy compatibility
  vendorExtraKmRate?: number;  // Company Extra KM Rate (₹)
  directExtraKmRate?: number;  // Driver Extra KM Rate (₹)
  extraKmRate?: number;        // Legacy compatibility
  description?: string;
}

export interface FlatRateDetails {
  tripName: string;
  vendorFlatAmount: number; // Company Flat Rate (Client billing) (₹)
  directFlatAmount: number; // Driver Flat Rate (Driver payout) (₹)
  flatAmount?: number;      // Legacy compatibility
  description?: string;
}

export interface SlabRate {
  id: string;
  slabName: string;
  rateSource: RateSource;
  companyName?: string; // Company providing this slab rate e.g. 'TCS', 'Amazon', 'Optum', 'All Companies'
  vehicleType: string; // Primary Vehicle Type: 'Sedan' | 'SUV' | 'EV' | 'Tempo Traveller'
  applicableVehicles?: string[]; // Array of vehicles provided by this company e.g. ['Sedan', 'SUV']
  rateCategory: RateCategory;
  isTwoWayKm?: boolean; // Company provides Two Way KM option
  kmType?: 'One Way KM' | 'Two Way KM'; // KM Calculation method
  kmSlabs?: KmSlabRow[];
  packageDetails?: PackageDetails;
  flatRateDetails?: FlatRateDetails;
  status: 'Active' | 'Inactive';
  createdDate: string; // YYYY-MM-DD
  updatedDate?: string;
  description?: string;
}

export function detectManufacturer(modelStr?: string): string {
  if (!modelStr) return 'Toyota';
  const str = modelStr.toLowerCase();
  if (str.includes('toyota') || str.includes('innova') || str.includes('crysta') || str.includes('hycross') || str.includes('etios') || str.includes('fortuner') || str.includes('glanza') || str.includes('rumion') || str.includes('urban cruiser')) return 'Toyota';
  if (str.includes('maruti') || str.includes('suzuki') || str.includes('dzire') || str.includes('ertiga') || str.includes('swift') || str.includes('baleno') || str.includes('wagon') || str.includes('eeco') || str.includes('tour s') || str.includes('ciaz') || str.includes('xl6') || str.includes('brezza') || str.includes('invicto')) return 'Maruti Suzuki';
  if (str.includes('hyundai') || str.includes('aura') || str.includes('verna') || str.includes('creta') || str.includes('i10') || str.includes('i20') || str.includes('venue') || str.includes('alcazar')) return 'Hyundai';
  if (str.includes('mahindra') || str.includes('bolero') || str.includes('scorpio') || str.includes('xuv') || str.includes('thar') || str.includes('marazzo')) return 'Mahindra';
  if (str.includes('tata') || str.includes('tigor') || str.includes('tiago') || str.includes('nexon') || str.includes('harrier') || str.includes('safari') || str.includes('express') || str.includes('altroz') || str.includes('punch')) return 'Tata Motors';
  if (str.includes('force') || str.includes('traveller') || str.includes('traveler') || str.includes('urbania') || str.includes('trax')) return 'Force Motors';
  if (str.includes('honda') || str.includes('city') || str.includes('amaze') || str.includes('elevate')) return 'Honda';
  if (str.includes('kia') || str.includes('carens') || str.includes('seltos') || str.includes('sonet') || str.includes('carnival')) return 'Kia';
  if (str.includes('mg') || str.includes('hector') || str.includes('comet')) return 'MG Motors';
  if (str.includes('chevrolet') || str.includes('tavera') || str.includes('beat')) return 'Chevrolet';
  if (str.includes('ford') || str.includes('aspire') || str.includes('figo') || str.includes('endeavour')) return 'Ford';
  if (str.includes('nissan') || str.includes('sunny') || str.includes('magnite')) return 'Nissan';
  if (str.includes('renault') || str.includes('triber') || str.includes('kiger') || str.includes('kwid')) return 'Renault';
  if (str.includes('volkswagen') || str.includes('vento') || str.includes('virtus')) return 'Volkswagen';
  if (str.includes('skoda') || str.includes('slavia') || str.includes('kushaq')) return 'Skoda';

  const clean = modelStr.trim();
  const firstWord = clean.split(/\s+/)[0];
  if (firstWord && firstWord.length > 2 && !/\d/.test(firstWord)) {
    return firstWord.charAt(0).toUpperCase() + firstWord.slice(1);
  }
  return 'Toyota';
}

export interface DailyRunningEntry {
  id: string;
  date: string; // YYYY-MM-DD
  vehicleNumber: string;
  driverName: string;
  openingKm: number;
  closingKm: number;
  totalKm: number;
  trips: number;
  amount: number;
  remarks?: string;
}

export type AdvanceType = 'CNG Advance' | 'EMI Advance' | 'Driver Advance' | 'Maintenance' | 'Other';

export interface AdvanceRecord {
  id: string; // e.g. ADV-001
  date: string; // YYYY-MM-DD
  vehicleNumber: string;
  type: AdvanceType;
  amount: number;
  cngPercent: number; // e.g. 5%
  recoverable: number;
  recovered: number;
  balance: number;
  status: 'Pending' | 'Partially Recovered' | 'Fully Recovered';
  paymentMethod?: PaymentMethod;
  referenceNumber?: string;
  recipient?: string;
  remarks?: string;
}

export interface RecoveryRecord {
  id: string; // e.g. REC-001
  date: string; // YYYY-MM-DD
  vehicleNumber: string;
  advanceId: string;
  amount: number;
  recoveryMonth: string; // YYYY-MM
  balance: number;
  status: 'Applied' | 'Reversed';
  remarks?: string;
}

export interface InvoiceRecord {
  id: string;
  invoiceNumber: string;
  date: string;
  company: string;
  vehicleNumber: string;
  billingPeriod: string;
  amount: number;
  deductions: number;
  netAmount: number;
  status: 'Draft' | 'Sent' | 'Paid' | 'Cancelled';
  paymentTerms?: string;
  invoiceDate?: string;
  period?: string;
  totalAmount?: number;
}

export interface PaymentRecord {
  id: string;
  date: string;
  paymentId: string;
  invoiceNo: string;
  company: string;
  amount: number;
  paid: number;
  balance: number;
  status: 'Paid' | 'Partial' | 'Pending';
  paymentMode?: string;
}

export interface AttachmentRecord {
  id: string;
  vehicleNumber: string;
  ownerName: string;
  driverName: string;
  site: string;
  attachDate: string;
  packageType: string;
  kmLimit: number;
  status: 'Active' | 'Under Notice' | 'Detached';
  remarks?: string;
}

export interface FinancialSettings {
  cngProfitPercent: number; // e.g. 5
  e7TravelsCharge: number; // e.g. 1500
  fixedDeductionDefault: number; // e.g. 1000
  vehicleFixedDeductions: Record<string, number>; // Per-vehicle fixed deduction overrides
  serviceCommissionPercent: number; // e.g. 2
  defaultGstPercent: number; // e.g. 5
  defaultTdsPercent: number; // e.g. 1
}

export interface ManualLedgerRecord {
  tdsRate?: number;
  tdsOverride?: number;
  penalty?: number;
  dnr?: number;
  cautionDeposit?: number;
  adminCharges?: number;
  gpsRent?: number;
}

export type ManualLedgerStore = Record<string, ManualLedgerRecord>;

export interface RuleRecord {
  id: string;
  number: string;
  text: string;
  textEn: string;
  category: 'payment' | 'conduct' | 'gps' | 'safety' | 'general';
  categoryLabel: string;
  categoryLabelEn: string;
  severity: 'high' | 'medium' | 'info';
}

export interface DocumentRecipient {
  id: string;
  name: string;
  gstin: string;
  address: string;
  mobile: string;
  email: string;
}
