/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useRef, useState, useMemo, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { Vehicle, Owner, Driver, Company, Site } from '../types';
import { Printer, X, Download, FileText, CheckCircle2, ChevronDown, Check, Upload, Camera, Trash2 } from 'lucide-react';
import { printDocument, sanitizePrintTitle } from '../utils/printService';
import { formatDate } from '../lib/dateUtils';
import { parseEmergencyDetails } from '../lib/emergencyUtils';

interface PrintVehicleProfileFormProps {
  vehicle: Vehicle;
  owners?: Owner[];
  drivers?: Driver[];
  companies?: Company[];
  sites?: Site[];
  customLogo?: string | null;
  onClose: () => void;
}

export default function PrintVehicleProfileForm({
  vehicle,
  owners = [],
  drivers = [],
  companies = [],
  sites = [],
  customLogo: propLogo,
  onClose,
}: PrintVehicleProfileFormProps) {
  const printAreaRef = useRef<HTMLDivElement>(null);

  const customLogo = propLogo || null;

  // 1. Resolve Linked Owner
  const linkedOwner = useMemo(() => {
    if (!vehicle) return null;
    return (
      owners.find((o) => o.id === vehicle.ownerId) ||
      owners.find((o) => o.name && vehicle.ownerName && o.name.trim().toLowerCase() === vehicle.ownerName.trim().toLowerCase()) ||
      owners.find((o) => o.vehicleNumber && o.vehicleNumber.replace(/[^A-Z0-9]/gi, '') === vehicle.registrationNumber.replace(/[^A-Z0-9]/gi, '')) ||
      null
    );
  }, [vehicle, owners]);

  // 2. Resolve Linked Driver
  const linkedDriver = useMemo(() => {
    if (!vehicle) return null;
    return (
      drivers.find((d) => d.id === vehicle.driverId) ||
      drivers.find((d) => d.name && vehicle.driverName && d.name.trim().toLowerCase() === vehicle.driverName.trim().toLowerCase()) ||
      drivers.find((d) => d.vehicle && d.vehicle.replace(/[^A-Z0-9]/gi, '') === vehicle.registrationNumber.replace(/[^A-Z0-9]/gi, '')) ||
      drivers.find((d) => d.vehicleNumber && d.vehicleNumber.replace(/[^A-Z0-9]/gi, '') === vehicle.registrationNumber.replace(/[^A-Z0-9]/gi, '')) ||
      null
    );
  }, [vehicle, drivers]);

  // Induction type state: mostly Owner Attach by default as per requirement
  const [inductionType, setInductionType] = useState<'OwnerAttach' | 'DriverAttach'>(
    vehicle.driverType === 'Owner-cum-Driver' ? 'OwnerAttach' : 'OwnerAttach'
  );

  // Print Scope: All 4 Pages (Form + Rules) or Page 1 Only
  const [printScope, setPrintScope] = useState<'all' | 'formOnly' | 'rulesOnly'>('all');

  // Photo upload and dragging state
  const [photoUrl, setPhotoUrl] = useState<string>('');
  const [isDraggingPhoto, setIsDraggingPhoto] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handlePhotoFile = (file: File) => {
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      alert('Please select a valid image file (JPEG, PNG, WEBP, etc.)');
      return;
    }
    const reader = new FileReader();
    reader.onload = (e) => {
      const result = e.target?.result as string;
      if (result) {
        setPhotoUrl(result);
      }
    };
    reader.readAsDataURL(file);
  };

  // Form date uses DD-MM-YYYY format.
  const todayDDMMYYYY = useMemo(() => {
    const d = new Date();
    const day = String(d.getDate()).padStart(2, '0');
    const month = String(d.getMonth() + 1).padStart(2, '0');
    const year = d.getFullYear();
    return `${day}-${month}-${year}`;
  }, []);

  const [formDate, setFormDate] = useState<string>(() => {
    if (vehicle.joiningDate) {
      const parts = vehicle.joiningDate.split(/[-/]/);
      if (parts.length === 3) {
        if (parts[0].length === 4) return `${parts[2].padStart(2, '0')}-${parts[1].padStart(2, '0')}-${parts[0]}`;
        return `${parts[0].padStart(2, '0')}-${parts[1].padStart(2, '0')}-${parts[2]}`;
      }
      return formatDate(vehicle.joiningDate);
    }
    return todayDDMMYYYY;
  });

  // Application No state
  const [applicationNo, setApplicationNo] = useState<string>(() => {
    if (vehicle.id) {
      if (vehicle.id.startsWith('VEH-')) {
        return 'IND-' + vehicle.id.replace('VEH-', '');
      }
      return vehicle.id;
    }
    const cleanReg = vehicle.registrationNumber ? vehicle.registrationNumber.replace(/[^A-Z0-9]/gi, '').slice(-4) : '001';
    return `IND-${cleanReg}`;
  });

  // Recognized Data mapping:
  // 1. Induction & Owner Data
  const ownerId = linkedOwner?.id || vehicle.ownerId || '-';
  const ownerName = linkedOwner?.name || vehicle.ownerName || '-';
  const ownerMobile = linkedOwner?.phone || vehicle.ownerPhone || '-';
  const ownerPan = linkedOwner?.pan || linkedOwner?.pancard || (vehicle as any).ownerPan || (vehicle as any).pan || '-';
  const ownerAadhaar = linkedOwner?.aadhaar || linkedOwner?.aadhaarCardNo || (vehicle as any).ownerAadhaar || (vehicle as any).aadhaar || '-';
  const ownerAddress = linkedOwner?.address || (vehicle as any).ownerAddress || (vehicle as any).address || '-';
  const bankName = linkedOwner?.bankName || (vehicle as any).bankName || '-';
  const accountHolder = linkedOwner?.name || ownerName || '-';
  const accountNumber = linkedOwner?.accountNumber || (vehicle as any).accountNumber || '-';
  const ifscCode = linkedOwner?.ifsc || (vehicle as any).ifsc || '-';

  // 2. Vehicle Details
  const regNo = vehicle.registrationNumber || '-';
  const makeModel = `${vehicle.manufacturer || ''} ${vehicle.model || ''}`.trim() || 'Sedan';
  const yearMfd = vehicle.mfdYear || (vehicle.year ? String(vehicle.year) : '-');
  const fuelType = vehicle.fuelType || '-';
  const rcExpiry = vehicle.rcExpiry ? formatDate(vehicle.rcExpiry) : '-';
  const insuranceExpiry = vehicle.insuranceExpiry ? formatDate(vehicle.insuranceExpiry) : '-';
  const permitExpiry = vehicle.permitExpiry ? formatDate(vehicle.permitExpiry) : '-';
  const fcExpiry = vehicle.fcExpiry ? formatDate(vehicle.fcExpiry) : '-';

  // 3. Driver Details
  const driverFullName = linkedDriver?.name || vehicle.driverName || '-';
  const driverMobile = linkedDriver?.phone || vehicle.driverPhone || '-';

  // User Requirement:
  // - Emergency details MUST come strictly from Driver data (NEVER from Owner data)
  // - If empty, displays '-' (no automatic fallback to owner data)
  const emergencyInfo = useMemo(() => {
    const rawDriverContact = (linkedDriver?.emergencyContact || '').trim();
    const explicitDriverName = (linkedDriver?.emergencyContactName || '').trim();
    const explicitDriverRel = (linkedDriver?.emergencyContactRelation || '').trim();
    const explicitDriverNum = (linkedDriver?.emergencyContactNumber || '').trim();

    // If driver emergency details are empty, do NOT take from owner data
    if (!rawDriverContact && !explicitDriverName && !explicitDriverNum) {
      return {
        name: '-',
        number: '-'
      };
    }

    const parsed = parseEmergencyDetails(
      rawDriverContact,
      explicitDriverName,
      explicitDriverRel,
      explicitDriverNum
    );

    // Extract pure number: digits (and + if leading) only
    let pureNum = '';
    if (parsed.number) {
      pureNum = parsed.number.replace(/[^\d+]/g, '').trim();
    } else if (rawDriverContact) {
      const match = rawDriverContact.match(/(?:\+?\d[\d\s-]{6,}\d)/);
      if (match) {
        pureNum = match[0].replace(/[^\d+]/g, '').trim();
      }
    }

    // Determine clean display name (guarantee no phone number appears in name spot)
    let displayName = (explicitDriverName || parsed.name || '').trim();
    if (!displayName) {
      if (parsed.relation) {
        displayName = parsed.relation;
      } else if (rawDriverContact && rawDriverContact.includes('-')) {
        const parts = rawDriverContact.split('-');
        const textPart = parts[0].trim();
        if (!/^\+?[\d\s]+$/.test(textPart)) {
          displayName = textPart.replace(/^\(+|\)+$/g, '').trim();
        }
      }
    }

    return {
      name: displayName || '-',
      number: pureNum || '-'
    };
  }, [linkedDriver]);

  const emergencyName = emergencyInfo.name;
  const emergencyNumber = emergencyInfo.number;

  const driverAadhaar = linkedDriver?.aadhaar || '-';
  const driverDl = linkedDriver?.licenceNumber || '-';
  const dlValidity = (linkedDriver?.licenceExpiry || linkedDriver?.licenseExpiry)
    ? formatDate(linkedDriver?.licenceExpiry || linkedDriver?.licenseExpiry)
    : '-';
  const driverAddress = linkedDriver?.address || (vehicle as any).driverAddress || '-';

  // Form states for the owner and driver sections.
  const [ownerIdState, setOwnerIdState] = useState<string>(ownerId !== '-' ? ownerId : '');
  const [ownerNameState, setOwnerNameState] = useState<string>(ownerName !== '-' ? ownerName : '');
  const [ownerMobileState, setOwnerMobileState] = useState<string>(ownerMobile !== '-' ? ownerMobile : '');
  const [ownerAddressState, setOwnerAddressState] = useState<string>(ownerAddress !== '-' ? ownerAddress : '');
  const [driverAddressState, setDriverAddressState] = useState<string>(driverAddress !== '-' ? driverAddress : '');

  useEffect(() => {
    if (ownerId && ownerId !== '-') setOwnerIdState(ownerId);
    if (ownerName && ownerName !== '-') setOwnerNameState(ownerName);
    if (ownerMobile && ownerMobile !== '-') setOwnerMobileState(ownerMobile);
    if (ownerAddress && ownerAddress !== '-') setOwnerAddressState(ownerAddress);
  }, [ownerId, ownerName, ownerMobile, ownerAddress]);

  useEffect(() => {
    if (driverAddress && driverAddress !== '-') setDriverAddressState(driverAddress);
  }, [driverAddress]);

  // 4. GPS Details
  const gpsVendor = vehicle.gpsVendor || '-';
  const gpsImei = vehicle.gpsImei || '-';

  // 5. Allocated Operational Locations / Sites (ONLY company allocated in running sites)
  const allocatedSitesList = useMemo(() => {
    const list: string[] = [];
    const addCompany = (c?: string) => {
      const trimmed = (c || '').trim();
      if (
        trimmed &&
        trimmed !== '-' &&
        !list.some((item) => item.toUpperCase() === trimmed.toUpperCase())
      ) {
        list.push(trimmed);
      }
    };

    if (vehicle.runningSites && vehicle.runningSites.length > 0) {
      vehicle.runningSites.forEach((rs) => {
        addCompany(rs.company || rs.site);
      });
    } else {
      // If no runningSites list, use only the single allocated company from the vehicle record
      const single = vehicle.site || vehicle.companySite || vehicle.company;
      if (single) {
        addCompany(single);
      }
    }

    return list;
  }, [vehicle]);

  const site1 = allocatedSitesList[0] || '-';
  const site2 = allocatedSitesList[1] || '-';
  const site3 = allocatedSitesList[2] || '-';
  const site4 = allocatedSitesList[3] || '-';

  // Handle Print Action
  const handlePrint = async () => {
    const cleanReg = sanitizePrintTitle(regNo);
    const docTitle = `E7_Travels_Vehicle_Induction_Profile_${cleanReg}_${printScope.toUpperCase()}`;

    try {
      if (printAreaRef.current) {
        await printDocument({
          title: docTitle,
          element: printAreaRef.current,
          paperSize: 'A4',
          openInNewTab: false,
        });
      } else {
        window.focus();
        window.print();
      }
    } catch (err) {
      console.warn('[PrintVehicleProfileForm] Direct print failed, falling back to window.print():', err);
      window.focus();
      window.print();
    }
  };

  return createPortal(
    <div className="fixed inset-0 z-50 bg-slate-900/80 backdrop-blur-xs flex items-center justify-center p-2 sm:p-4 overflow-y-auto print:p-0 print:bg-white print:static print:overflow-visible print:block">
      <div className="bg-slate-100 rounded-2xl shadow-2xl border border-slate-300 max-w-5xl w-full flex flex-col max-h-[96vh] overflow-hidden animate-in fade-in zoom-in-95 duration-150 print:max-h-none print:max-w-none print:shadow-none print:border-none print:bg-white print:rounded-none print:overflow-visible print:block">
        
        {/* TOP BAR / CONTROLS (NOT PRINTED) */}
        <div className="bg-white px-5 py-3.5 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3 shrink-0 print:hidden">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#006B57] to-[#004D40] text-white flex items-center justify-center shadow-xs">
              <FileText className="h-5 w-5 text-[#D4A72C]" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base font-black text-slate-900">
                  Vehicle Induction Profile &amp; Rules Dossier
                </h3>
                <span className="px-2 py-0.5 rounded text-[10px] font-mono font-black bg-emerald-100 text-[#006B57] border border-emerald-300">
                  {regNo}
                </span>
              </div>
              <p className="text-xs text-slate-500 mt-0.5">
                Exact 4-Page Replica matching Official Vehicle Induction Application Form &amp; Rules PDF
              </p>
            </div>
          </div>

          <div className="flex items-center flex-wrap gap-2.5">
            {/* Induction Type Toggle */}
            <div className="flex items-center bg-slate-100 p-1 rounded-xl border border-slate-200 text-xs font-bold">
              <span className="text-slate-500 text-[10px] uppercase font-bold px-2">Type:</span>
              <button
                type="button"
                onClick={() => setInductionType('OwnerAttach')}
                className={`px-2.5 py-1 rounded-lg transition-all cursor-pointer ${
                  inductionType === 'OwnerAttach'
                    ? 'bg-emerald-600 text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Owner Attach
              </button>
              <button
                type="button"
                onClick={() => setInductionType('DriverAttach')}
                className={`px-2.5 py-1 rounded-lg transition-all cursor-pointer ${
                  inductionType === 'DriverAttach'
                    ? 'bg-emerald-600 text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                Driver Attach
              </button>
            </div>

            {/* Scope Filter */}
            <select
              value={printScope}
              onChange={(e) => setPrintScope(e.target.value as any)}
              className="text-xs font-bold px-3 py-1.5 bg-slate-100 border border-slate-200 rounded-xl text-slate-700 cursor-pointer focus:ring-2 focus:ring-emerald-500"
            >
              <option value="all">All 4 Pages (Dossier)</option>
              <option value="formOnly">Page 1 Only (Application Form)</option>
              <option value="rulesOnly">Pages 2-4 (Tamil Rules Only)</option>
            </select>

            {/* Print Button */}
            <button
              onClick={handlePrint}
              className="px-4 py-2 bg-[#006B57] hover:bg-[#005444] text-white text-xs font-bold rounded-xl shadow-xs transition-all flex items-center gap-1.5 cursor-pointer"
            >
              <Printer className="h-4 w-4" />
              <span>Print / Save PDF</span>
            </button>

            {/* Close */}
            <button
              onClick={onClose}
              className="p-2 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-xl transition-colors cursor-pointer"
              title="Close Preview"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
        </div>

        {/* SCROLLABLE DOCUMENT PREVIEW AREA */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 flex flex-col items-center space-y-8">
          
          <div ref={printAreaRef} className="w-full max-w-[800px] flex flex-col space-y-8 print:space-y-0 print:w-full print:max-w-none">
            
            {/* ========================================================================= */}
            {/* PAGE 1: VEHICLE INDUCTION APPLICATION FORM                                 */}
            {/* ========================================================================= */}
            {(printScope === 'all' || printScope === 'formOnly') && (
              <div 
                className="bg-white p-7 sm:p-9 shadow-lg rounded-xl border border-slate-200 text-slate-900 relative font-sans print:shadow-none print:border-none print:p-0 print:rounded-none"
                style={{
                  minHeight: '1050px',
                  pageBreakAfter: printScope === 'all' ? 'always' : 'auto',
                  breakAfter: printScope === 'all' ? 'page' : 'auto',
                }}
              >
                {/* Header Section */}
                <div className="pb-1 mb-2 font-sans">
                  {/* Top Row: Left Logo, Center Title, Right Passport Photo */}
                  <div className="flex items-stretch justify-between gap-3">
                    
                    {/* Left: Brand Logo & Medallion */}
                    <div className="w-40 shrink-0 flex flex-col items-center justify-center">
                      {customLogo ? (
                        <img 
                          src={customLogo} 
                          alt="E7 Travels" 
                          className="h-24 w-auto object-contain max-w-[150px] drop-shadow-sm"
                        />
                      ) : (
                        <div className="flex flex-col items-center justify-center">
                          {/* 3D Gold Circular Medallion with Interlocking E7 */}
                          <svg className="w-24 h-24 drop-shadow-sm" viewBox="0 0 120 120" fill="none" xmlns="http://www.w3.org/2000/svg">
                            <defs>
                              <linearGradient id="goldCircleGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                                <stop offset="0%" stopColor="#FDE68A" />
                                <stop offset="25%" stopColor="#F59E0B" />
                                <stop offset="50%" stopColor="#D97706" />
                                <stop offset="75%" stopColor="#FBBF24" />
                                <stop offset="100%" stopColor="#92400E" />
                              </linearGradient>
                              <linearGradient id="goldInnerGrad" x1="0%" y1="0%" x2="100%" y2="100%">
                                <stop offset="0%" stopColor="#FFFBEB" />
                                <stop offset="40%" stopColor="#F59E0B" />
                                <stop offset="100%" stopColor="#78350F" />
                              </linearGradient>
                            </defs>
                            
                            {/* Outer Gold Ring with 3D Depth */}
                            <circle cx="60" cy="50" r="42" fill="none" stroke="url(#goldCircleGrad)" strokeWidth="8" />
                            <circle cx="60" cy="50" r="38" fill="#FFFDF5" />
                            <circle cx="60" cy="50" r="38" fill="url(#goldInnerGrad)" opacity="0.15" />

                            {/* Stylized Faceted E at top */}
                            <path d="M 32 30 L 88 30 L 78 44 L 46 44 L 46 48 L 74 48 L 68 56 L 46 56 L 46 62 L 78 62 L 84 70 L 32 70 Z" fill="url(#goldCircleGrad)" />
                            
                            {/* Bold Interlocking 7 descending with sharp point */}
                            <path d="M 40 32 L 88 32 L 64 96 L 50 96 L 70 44 L 40 44 Z" fill="url(#goldCircleGrad)" />
                            
                            {/* Highlights */}
                            <path d="M 40 32 L 88 32 L 80 40 L 46 40 Z" fill="#FEF3C7" opacity="0.7" />
                            <path d="M 64 96 L 70 44 L 75 44 L 56 96 Z" fill="#FEF3C7" opacity="0.5" />
                          </svg>
                          <div className="bg-[#004D40] text-white text-[9.5px] font-black uppercase text-center px-4 py-1 tracking-[0.25em] rounded-xs shadow-xs -mt-1 border border-[#00332A]">
                            TRAVELS
                          </div>
                        </div>
                      )}
                    </div>

                    {/* Center: Brand Name & Title */}
                    <div className="flex-1 min-w-0 flex flex-col items-center justify-center text-center px-2 py-1">
                      <h1 
                        className="font-serif font-black tracking-widest uppercase leading-none whitespace-nowrap" 
                        style={{ 
                          fontFamily: "'Playfair Display', Georgia, Cambria, 'Times New Roman', serif",
                          fontSize: '28px',
                          color: '#C26700',
                          letterSpacing: '0.15em'
                        }}
                      >
                        E7 TRAVELS
                      </h1>
                      <p className="text-[10px] font-extrabold text-[#475569] uppercase tracking-[0.25em] mt-2 mb-1.5 whitespace-nowrap">
                        FLEET OPERATIONS &amp; LOGISTICS
                      </p>
                      <div className="w-full max-w-[340px] border-t border-slate-300 my-0.5" />
                      <h2 
                        className="text-[14px] sm:text-[15px] font-black tracking-wider uppercase py-1 px-3 whitespace-nowrap"
                        style={{ 
                          color: '#00875A',
                          letterSpacing: '0.08em',
                          whiteSpace: 'nowrap'
                        }}
                      >
                        VEHICLE JOINING APPLICATION FORM
                      </h2>
                      <div className="w-full max-w-[340px] border-b border-slate-300 my-0.5" />
                    </div>

                    {/* Right: PASSPORT SIZE PHOTO COLUMN */}
                    <div className="w-40 shrink-0 flex flex-col items-end justify-center">
                      {/* Hidden file input for uploading from computer */}
                      <input
                        type="file"
                        ref={fileInputRef}
                        accept="image/*"
                        className="hidden"
                        style={{ display: 'none' }}
                        onChange={(e) => {
                          const file = e.target.files?.[0];
                          if (file) {
                            handlePhotoFile(file);
                            e.target.value = '';
                          }
                        }}
                      />

                      {/* Passport Size Photo Space for Driver or Owner */}
                      <div 
                        className={`border-2 border-dashed ${isDraggingPhoto ? 'border-blue-500 bg-blue-50/80 scale-[1.02]' : 'border-slate-400 bg-slate-50/90'} rounded flex flex-col items-center justify-center text-center p-1 text-slate-600 relative group overflow-hidden transition-all select-none cursor-pointer`}
                        style={{ width: '115px', height: '145px', minHeight: '145px' }}
                        onClick={() => fileInputRef.current?.click()}
                        onDragOver={(e) => {
                          e.preventDefault();
                          setIsDraggingPhoto(true);
                        }}
                        onDragLeave={(e) => {
                          e.preventDefault();
                          setIsDraggingPhoto(false);
                        }}
                        onDrop={(e) => {
                          e.preventDefault();
                          setIsDraggingPhoto(false);
                          const file = e.dataTransfer.files?.[0];
                          if (file) handlePhotoFile(file);
                        }}
                        title={photoUrl ? "Click to change passport photo" : "Click or drag & drop to upload passport photo from computer"}
                      >
                        {photoUrl ? (
                          <>
                            <img
                              src={photoUrl}
                              alt="Passport Photo"
                              className="w-full h-full object-cover rounded-xs block"
                              style={{ width: '100%', height: '100%' }}
                            />
                            {/* On-screen hover overlay for instant change or delete (no-print) */}
                            <div className="no-print absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center gap-1.5 p-1 text-white z-10">
                              <Camera className="w-4 h-4 text-white drop-shadow" />
                              <span className="text-[7.5px] font-bold uppercase tracking-tight text-center">Change Photo</span>
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  setPhotoUrl('');
                                }}
                                className="mt-0.5 px-2 py-0.5 bg-rose-600 hover:bg-rose-700 text-white rounded text-[7.5px] font-bold flex items-center gap-0.5 shadow cursor-pointer"
                                title="Remove photo"
                              >
                                <Trash2 className="w-2.5 h-2.5" />
                                <span>Remove</span>
                              </button>
                            </div>
                          </>
                        ) : (
                          <div className="p-1 flex flex-col items-center justify-center h-full w-full">
                            <span className="text-[8.5px] font-black tracking-tight leading-none text-slate-700 uppercase">
                              AFFIX RECENT
                            </span>
                            <span className="text-[9px] font-black tracking-tight leading-tight text-slate-900 uppercase my-1">
                              PASSPORT SIZE PHOTO
                            </span>
                            <span className="text-[7.5px] font-bold text-slate-500 uppercase leading-none">
                              (DRIVER / OWNER)
                            </span>

                            {/* Interactive upload trigger button for on-screen view (no-print) */}
                            <div className="no-print mt-2 flex items-center justify-center gap-1 bg-blue-50 border border-blue-200 text-blue-700 rounded px-2 py-1 w-full hover:bg-blue-100 transition-colors shadow-2xs">
                              <Upload className="w-3 h-3 text-blue-600" />
                              <span className="text-[7px] font-bold uppercase leading-none">UPLOAD PHOTO</span>
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Bottom Sub-Bar: Application No below logo, Date below passport photo */}
                  <div className="flex items-center justify-between pt-2 pb-1.5 text-xs">
                    {/* Below Logo: APPLICATION NO */}
                    <div className="flex items-center gap-1.5">
                      <span className="font-extrabold text-slate-700 uppercase text-[10px] tracking-wide">
                        APPLICATION NO:
                      </span>
                      <input
                        type="text"
                        value={applicationNo}
                        onChange={(e) => setApplicationNo(e.target.value)}
                        className="font-bold font-mono px-2 py-0.5 bg-[#F8FAFC] border border-slate-400 rounded-md text-[11px] text-slate-900 w-[115px] text-center focus:ring-1 focus:ring-emerald-500 focus:outline-none print:border-slate-500 print:bg-transparent"
                        placeholder="e.g. IND-001"
                      />
                    </div>

                    {/* Below Passport Photo: DATE */}
                    <div className="flex items-center gap-1.5">
                      <span className="font-extrabold text-slate-700 uppercase text-[10px] tracking-wide">
                        DATE:
                      </span>
                      <input
                        type="text"
                        value={formDate}
                        onChange={(e) => setFormDate(e.target.value)}
                        className="font-bold font-mono px-2 py-0.5 bg-[#F8FAFC] border border-slate-400 rounded-md text-[11px] text-slate-900 w-[115px] text-center focus:ring-1 focus:ring-emerald-500 focus:outline-none print:border-slate-500 print:bg-transparent"
                        placeholder="DD-MM-YYYY"
                      />
                    </div>
                  </div>

                  {/* Full-width separator */}
                  <div className="border-b-[2.5px] border-black w-full mb-3" />
                </div>

                {/* Section 1: INDUCTION CATEGORY & DETAILS */}
                <div className="mb-4">
                  <div className="bg-[#F1F5F9] border-l-4 border-l-[#DC2626] px-3 py-1.5 flex items-center justify-between mb-2">
                    <span className="text-[12px] font-black uppercase tracking-wider text-[#16A34A]">
                      1. INDUCTION CATEGORY &amp; DETAILS
                    </span>
                  </div>

                  <div className="border border-[#bfdbfe] rounded-lg overflow-hidden bg-white text-xs shadow-2xs">
                    {/* Row 1: Induction Type (Left) | Owner ID (Right) */}
                    <div className="grid grid-cols-2 divide-x divide-[#bfdbfe] border-b border-[#bfdbfe] bg-[#f0f7ff]/70 min-h-[38px]">
                      <div className="p-2.5 flex items-center gap-4">
                        <span className="font-bold text-[#0f172a] text-[12px] shrink-0">Induction Type:</span>
                        <div className="flex items-center gap-4">
                          <label className="inline-flex items-center gap-1.5 cursor-pointer font-bold text-slate-900 text-[11.5px]">
                            <input
                              type="checkbox"
                              checked={inductionType === 'OwnerAttach'}
                              onChange={() => setInductionType('OwnerAttach')}
                              className="h-4 w-4 rounded border-[#93c5fd] text-blue-600 focus:ring-0 cursor-pointer accent-blue-600"
                            />
                            <span>Owner Attach</span>
                          </label>
                          <label className="inline-flex items-center gap-1.5 cursor-pointer font-bold text-slate-900 text-[11.5px]">
                            <input
                              type="checkbox"
                              checked={inductionType === 'DriverAttach'}
                              onChange={() => setInductionType('DriverAttach')}
                              className="h-4 w-4 rounded border-[#93c5fd] text-blue-600 focus:ring-0 cursor-pointer accent-blue-600"
                            />
                            <span>Driver Attach</span>
                          </label>
                        </div>
                      </div>

                      <div className="p-2.5 flex items-center gap-3">
                        <span className="font-bold text-[#0f172a] text-[12px] w-28 shrink-0">Owner ID:</span>
                        <input
                          type="text"
                          value={ownerIdState}
                          onChange={(e) => setOwnerIdState(e.target.value)}
                          className="flex-1 bg-white border border-[#bfdbfe] rounded-md px-3 py-1 text-slate-900 font-semibold font-mono text-xs focus:outline-hidden focus:border-blue-500 print:border-slate-300"
                          placeholder="e.g. OWN07"
                        />
                      </div>
                    </div>

                    {/* Row 2: Owner Name (Left) | Owner Mobile (Right) */}
                    <div className="grid grid-cols-2 divide-x divide-[#bfdbfe] border-b border-[#bfdbfe] bg-white min-h-[38px]">
                      <div className="p-2.5 flex items-center gap-3">
                        <span className="font-bold text-[#0f172a] text-[12px] w-28 shrink-0">Owner Name:</span>
                        <input
                          type="text"
                          value={ownerNameState}
                          onChange={(e) => setOwnerNameState(e.target.value)}
                          className="flex-1 bg-white border border-[#bfdbfe] rounded-md px-3 py-1 text-slate-900 font-semibold uppercase text-xs focus:outline-hidden focus:border-blue-500 print:border-slate-300"
                          placeholder="e.g. RAGHURAMAN"
                        />
                      </div>

                      <div className="p-2.5 flex items-center gap-3">
                        <span className="font-bold text-[#0f172a] text-[12px] w-28 shrink-0">Owner Mobile:</span>
                        <input
                          type="text"
                          value={ownerMobileState}
                          onChange={(e) => setOwnerMobileState(e.target.value)}
                          className="flex-1 bg-white border border-[#bfdbfe] rounded-md px-3 py-1 text-slate-900 font-semibold tabular-nums text-xs focus:outline-hidden focus:border-blue-500 print:border-slate-300"
                          placeholder="e.g. 8778575600"
                        />
                      </div>
                    </div>

                    {/* Row 3: Owner Address (Full Width Multiline Box) */}
                    <div className="p-3 bg-white">
                      <label className="block font-bold text-[#0f172a] text-[12px] mb-1.5">
                        Owner Address:
                      </label>
                      <textarea
                        rows={2}
                        value={ownerAddressState}
                        onChange={(e) => setOwnerAddressState(e.target.value)}
                        placeholder="Enter complete owner address..."
                        className="w-full bg-white border border-[#bfdbfe] rounded-md p-2.5 text-xs font-medium text-slate-900 leading-relaxed focus:outline-hidden focus:border-blue-500 print:border-slate-300 resize-y min-h-[58px]"
                      />
                    </div>
                  </div>
                </div>

                {/* Section 2: VEHICLE DETAILS */}
                <div className="mb-4">
                  <div className="bg-[#F1F5F9] border-l-4 border-l-[#DC2626] px-3 py-1.5 flex items-center justify-between mb-2">
                    <span className="text-[12px] font-black uppercase tracking-wider text-[#16A34A]">
                      2. VEHICLE DETAILS
                    </span>
                  </div>

                  <div className="border border-slate-300 rounded-xs text-[11.5px] overflow-hidden">
                    <div className="grid grid-cols-2 divide-x divide-slate-300">
                      <div className="p-2 flex items-center justify-between border-b border-slate-300">
                        <span className="font-bold text-slate-700 w-32">Vehicle Reg. No:</span>
                        <span className="font-mono font-black text-slate-900 flex-1 border-b border-dotted border-slate-300 pl-2">
                          {regNo}
                        </span>
                      </div>
                      <div className="p-2 flex items-center justify-between border-b border-slate-300">
                        <span className="font-bold text-slate-700 w-32">Make / Model:</span>
                        <span className="font-semibold text-slate-900 flex-1 border-b border-dotted border-slate-300 pl-2">
                          {makeModel}
                        </span>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 divide-x divide-slate-300">
                      <div className="p-2 flex items-center justify-between border-b border-slate-300">
                        <span className="font-bold text-slate-700 w-32">Year of Mfd:</span>
                        <span className="font-mono font-semibold text-slate-900 flex-1 border-b border-dotted border-slate-300 pl-2">
                          {yearMfd}
                        </span>
                      </div>
                      <div className="p-2 flex items-center justify-between border-b border-slate-300">
                        <span className="font-bold text-slate-700 w-32">Fuel Type:</span>
                        <span className="font-semibold text-slate-900 flex-1 border-b border-dotted border-slate-300 pl-2">
                          {fuelType}
                        </span>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 divide-x divide-slate-300">
                      <div className="p-2 flex items-center justify-between border-b border-slate-300">
                        <span className="font-bold text-slate-700 w-32">RC Expiry Date:</span>
                        <span className="font-mono font-semibold text-slate-900 flex-1 border-b border-dotted border-slate-300 pl-2">
                          {rcExpiry}
                        </span>
                      </div>
                      <div className="p-2 flex items-center justify-between border-b border-slate-300">
                        <span className="font-bold text-slate-700 w-32">Insurance Expiry:</span>
                        <span className="font-mono font-semibold text-slate-900 flex-1 border-b border-dotted border-slate-300 pl-2">
                          {insuranceExpiry}
                        </span>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 divide-x divide-slate-300">
                      <div className="p-2 flex items-center justify-between">
                        <span className="font-bold text-slate-700 w-32">Permit Type / Expiry:</span>
                        <span className="font-mono font-semibold text-slate-900 flex-1 border-b border-dotted border-slate-300 pl-2">
                          {permitExpiry}
                        </span>
                      </div>
                      <div className="p-2 flex items-center justify-between">
                        <span className="font-bold text-slate-700 w-32">Fitness Cert Expiry:</span>
                        <span className="font-mono font-semibold text-slate-900 flex-1 border-b border-dotted border-slate-300 pl-2">
                          {fcExpiry}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Section 3: DRIVER & CONTACT DETAILS */}
                <div className="mb-4">
                  <div className="bg-[#F1F5F9] border-l-4 border-l-[#DC2626] px-3 py-1.5 flex items-center justify-between mb-2">
                    <span className="text-[12px] font-black uppercase tracking-wider text-[#16A34A]">
                      3. DRIVER &amp; CONTACT DETAILS
                    </span>
                  </div>

                  <div className="border border-slate-300 rounded-lg overflow-hidden bg-white text-xs shadow-2xs">
                    <div className="grid grid-cols-2 divide-x divide-slate-300 border-b border-slate-300 min-h-[36px]">
                      <div className="p-2.5 flex items-center justify-between">
                        <span className="font-bold text-slate-700 w-32 shrink-0">Driver Full Name:</span>
                        <span className="font-bold text-slate-900 flex-1 border-b border-dotted border-slate-300 pl-2">
                          {driverFullName}
                        </span>
                      </div>
                      <div className="p-2.5 flex items-center justify-between">
                        <span className="font-bold text-slate-700 w-32 shrink-0">Mobile Number:</span>
                        <span className="font-mono font-bold text-slate-900 flex-1 border-b border-dotted border-slate-300 pl-2">
                          {driverMobile}
                        </span>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 divide-x divide-slate-300 border-b border-slate-300 min-h-[36px]">
                      {/* Emergency Name: displays person/relation name only */}
                      <div className="p-2.5 flex items-center justify-between">
                        <span className="font-bold text-slate-700 w-32 shrink-0">Emergency Name:</span>
                        <span className="font-semibold text-slate-900 flex-1 border-b border-dotted border-slate-300 pl-2">
                          {emergencyName}
                        </span>
                      </div>
                      {/* Emergency Number: displays pure contact number only */}
                      <div className="p-2.5 flex items-center justify-between">
                        <span className="font-bold text-slate-700 w-32 shrink-0">Emergency Number:</span>
                        <span className="font-mono font-bold text-slate-900 flex-1 border-b border-dotted border-slate-300 pl-2">
                          {emergencyNumber}
                        </span>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 divide-x divide-slate-300 border-b border-slate-300 min-h-[36px]">
                      <div className="p-2.5 flex items-center justify-between">
                        <span className="font-bold text-slate-700 w-32 shrink-0">Aadhaar Number:</span>
                        <span className="font-mono font-semibold text-slate-900 flex-1 border-b border-dotted border-slate-300 pl-2">
                          {driverAadhaar}
                        </span>
                      </div>
                      <div className="p-2.5 flex items-center justify-between">
                        <span className="font-bold text-slate-700 w-32 shrink-0">DL Number:</span>
                        <span className="font-mono font-bold text-slate-900 flex-1 border-b border-dotted border-slate-300 pl-2">
                          {driverDl}
                        </span>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 divide-x divide-slate-300 border-b border-slate-300 min-h-[36px]">
                      <div className="p-2.5 flex items-center justify-between">
                        <span className="font-bold text-slate-700 w-32 shrink-0">DL Validity Date:</span>
                        <span className="font-mono font-semibold text-slate-900 flex-1 border-b border-dotted border-slate-300 pl-2">
                          {dlValidity}
                        </span>
                      </div>
                      <div className="p-2.5 flex items-center justify-between">
                        <span className="font-bold text-slate-700 w-32 shrink-0">Driver Type:</span>
                        <span className="font-semibold text-slate-900 flex-1 border-b border-dotted border-slate-300 pl-2">
                          {vehicle.driverType || (linkedDriver as any)?.driverType || 'Owner-cum-Driver'}
                        </span>
                      </div>
                    </div>

                    {/* Driver Address */}
                    <div className="p-3 bg-white">
                      <label className="block font-bold text-[#0f172a] text-[12px] mb-1.5">
                        Driver Address:
                      </label>
                      <textarea
                        rows={2}
                        value={driverAddressState}
                        onChange={(e) => setDriverAddressState(e.target.value)}
                        placeholder="Enter complete driver permanent address..."
                        className="w-full bg-white border border-[#bfdbfe] rounded-md p-2.5 text-xs font-medium text-slate-900 leading-relaxed focus:outline-hidden focus:border-blue-500 print:border-slate-300 resize-y min-h-[58px]"
                      />
                    </div>
                  </div>
                </div>

                {/* Section 4: GPS & BANK ACCOUNT DETAILS */}
                <div className="mb-4">
                  <div className="bg-[#F1F5F9] border-l-4 border-l-[#DC2626] px-3 py-1.5 flex items-center justify-between mb-2">
                    <span className="text-[12px] font-black uppercase tracking-wider text-[#16A34A]">
                      4. GPS &amp; BANK ACCOUNT DETAILS
                    </span>
                  </div>

                  <div className="border border-slate-300 rounded-xs text-[11.5px] overflow-hidden">
                    <div className="grid grid-cols-2 divide-x divide-slate-300">
                      <div className="p-2 flex items-center justify-between border-b border-slate-300">
                        <span className="font-bold text-slate-700 w-32">Bank Name:</span>
                        <span className="font-bold text-slate-900 flex-1 border-b border-dotted border-slate-300 pl-2">
                          {bankName}
                        </span>
                      </div>
                      <div className="p-2 flex items-center justify-between border-b border-slate-300">
                        <span className="font-bold text-slate-700 w-32">Account Holder:</span>
                        <span className="font-bold text-slate-900 flex-1 border-b border-dotted border-slate-300 pl-2">
                          {accountHolder}
                        </span>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 divide-x divide-slate-300">
                      <div className="p-2 flex items-center justify-between border-b border-slate-300">
                        <span className="font-bold text-slate-700 w-32">Account Number:</span>
                        <span className="font-mono font-bold text-slate-900 flex-1 border-b border-dotted border-slate-300 pl-2">
                          {accountNumber}
                        </span>
                      </div>
                      <div className="p-2 flex items-center justify-between border-b border-slate-300">
                        <span className="font-bold text-slate-700 w-32">IFSC Code:</span>
                        <span className="font-mono font-bold text-slate-900 flex-1 border-b border-dotted border-slate-300 pl-2">
                          {ifscCode}
                        </span>
                      </div>
                    </div>

                    <div className="grid grid-cols-2 divide-x divide-slate-300">
                      <div className="p-2 flex items-center justify-between">
                        <span className="font-bold text-slate-700 w-32">Owner Aadhaar No:</span>
                        <span className="font-mono font-semibold text-slate-900 flex-1 border-b border-dotted border-slate-300 pl-2">
                          {ownerAadhaar}
                        </span>
                      </div>
                      <div className="p-2 flex items-center justify-between">
                        <span className="font-bold text-slate-700 w-32">PAN Card Number:</span>
                        <span className="font-mono font-bold text-slate-900 flex-1 border-b border-dotted border-slate-300 pl-2 uppercase">
                          {ownerPan}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Section 5: VEHICLE INDUCTED FOR SITES (OPERATIONAL LOCATIONS) */}
                <div className="mb-4">
                  <div className="bg-[#F1F5F9] border-l-4 border-l-[#DC2626] px-3 py-1.5 flex items-center justify-between mb-1">
                    <span className="text-[12px] font-black uppercase tracking-wider text-[#16A34A]">
                      5. VEHICLE INDUCTED FOR SITES (OPERATIONAL LOCATIONS)
                    </span>
                  </div>
                  <p className="text-[10px] text-slate-500 mb-1.5 italic">
                    Operational sites / client companies allocated to this vehicle:
                  </p>

                  <div className="border border-slate-300 rounded-xs text-[11.5px] overflow-hidden bg-white">
                    {/* Row 1: Site 1 & Site 2 */}
                    <div className="grid grid-cols-2 divide-x divide-slate-300">
                      <div className="p-2 flex items-center justify-between border-b border-slate-300">
                        <span className="font-bold text-slate-700 w-32 shrink-0">Site 1:</span>
                        <span className="font-bold text-slate-900 flex-1 border-b border-dotted border-slate-300 pl-2 uppercase">
                          {site1}
                        </span>
                      </div>
                      <div className="p-2 flex items-center justify-between border-b border-slate-300">
                        <span className="font-bold text-slate-700 w-32 shrink-0">Site 2:</span>
                        <span className="font-bold text-slate-900 flex-1 border-b border-dotted border-slate-300 pl-2 uppercase">
                          {site2}
                        </span>
                      </div>
                    </div>
                    {/* Row 2: Site 3 & Site 4 */}
                    <div className="grid grid-cols-2 divide-x divide-slate-300">
                      <div className="p-2 flex items-center justify-between">
                        <span className="font-bold text-slate-700 w-32 shrink-0">Site 3:</span>
                        <span className="font-bold text-slate-900 flex-1 border-b border-dotted border-slate-300 pl-2 uppercase">
                          {site3}
                        </span>
                      </div>
                      <div className="p-2 flex items-center justify-between">
                        <span className="font-bold text-slate-700 w-32 shrink-0">Site 4:</span>
                        <span className="font-bold text-slate-900 flex-1 border-b border-dotted border-slate-300 pl-2 uppercase">
                          {site4}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Section 6: DECLARATION & AUTHORIZATION */}
                <div className="mb-4">
                  <div className="bg-[#F1F5F9] border-l-4 border-l-[#DC2626] px-3 py-1.5 flex items-center justify-between mb-2">
                    <span className="text-[12px] font-black uppercase tracking-wider text-[#16A34A]">
                      6. DECLARATION &amp; AUTHORIZATION
                    </span>
                  </div>

                  <p className="text-[10.5px] text-slate-700 text-justify leading-relaxed mb-6">
                    I hereby declare that the details furnished above are true and correct to the best of my knowledge and belief. I undertake to intimate E7 TOURS &amp; TRAVELS immediately in case of any change in the statutory vehicle documents, driver deployment, bank accounts, or contact details.
                  </p>

                  <div className="grid grid-cols-2 gap-8 text-center pt-5">
                    <div>
                      <div className="border-b border-slate-400 w-4/5 mx-auto mb-1"></div>
                      <span className="text-[11px] font-bold text-slate-800">
                        Owner / Driver Signature
                      </span>
                    </div>
                    <div>
                      <div className="border-b border-slate-400 w-4/5 mx-auto mb-1"></div>
                      <span className="text-[11px] font-bold text-slate-800">
                        Authorized Signatory (E7 TRAVELS)
                      </span>
                    </div>
                  </div>
                </div>

                {/* Yellow Required Documents Box */}
                <div className="p-2.5 bg-[#FEFCE8] border border-amber-300 rounded-sm text-[10px] text-amber-950 font-medium leading-relaxed">
                  <span className="font-extrabold text-amber-900">Required Documents Checklist: </span>
                  Please attach clear photocopies of RC, Insurance, Permit, Fitness Certificate, Driver DL, Aadhaar Card, PAN Card, and a Cancelled Cheque along with this form.
                </div>

                {/* Page Number */}
                <div className="text-right text-[10px] text-slate-400 font-mono mt-4">
                  Page 1 of {printScope === 'formOnly' ? '1' : '4'}
                </div>
              </div>
            )}

            {/* ========================================================================= */}
            {/* PAGE 2: RULES 1 TO 8 (TAMIL)                                              */}
            {/* ========================================================================= */}
            {(printScope === 'all' || printScope === 'rulesOnly') && (
              <div 
                className="bg-white p-7 sm:p-9 shadow-lg rounded-xl border border-slate-200 text-slate-900 relative font-sans print:shadow-none print:border-none print:p-0 print:rounded-none"
                style={{
                  minHeight: '1050px',
                  pageBreakAfter: 'always',
                  breakAfter: 'page',
                }}
              >
                <div className="text-center pb-3 border-b-2 border-slate-800 mb-5">
                  <h2 className="text-base sm:text-lg font-black text-slate-950">
                    E7 TRAVELS – வாகன இணைப்பு மற்றும் ஓட்டுநர்களுக்கான விதிமுறைகள்
                  </h2>
                </div>

                <div className="space-y-4 text-[11.5px] leading-relaxed text-justify text-slate-900">
                  <p>
                    <strong className="font-bold text-slate-950">1. </strong>
                    வண்டியின் முதல் மாதப் பேமெண்ட்டில் (Payment) ரூ. 3,000 பிணைப்புத் தொகை (Caution Deposit) பிடித்தம் செய்யப்படும். வாகனத்தை நிறுவனத்திலிருந்து வெளியேற்றும்போது, விலகல் படிவத்தைப் (Exit Form) பூர்த்தி செய்த 60 நாட்களுக்குள் இப்பணம் திரும்பத் தரப்படும். சொந்த எரிபொருள் (Own Fuel) வாகனங்களுக்கு ரூ. 1,500 பிணைப்புத் தொகை பிடித்தம் செய்யப்படும்.
                  </p>

                  <p>
                    <strong className="font-bold text-slate-950">2. </strong>
                    E7 TRAVELS நிறுவனத்திலிருந்து வாகனத்தை வெளியேற்றிய பிறகு, இறுதிப் பேமெண்ட் (Final Payment) பெற்ற பின்புதான் விலகல் படிவத்தைப் (Exit Form) பூர்த்தி செய்து தர வேண்டும். இறுதிப் பேமெண்ட் பெற்ற நாளிலிருந்து 2 மாதங்களுக்குள் இப்பforward படிவத்தை எழுதித் தர வேண்டும்; தவறினால் பிணைப்புத் தொகை (Caution Deposit) திருப்பித் தரப்பட மாட்டாது. E7 TRAVELS அலுவலகப் பணி நேரத்தில் (காலை 10:00 மணி முதல் மாலை 6:00 மணி வரை) நேரில் வந்து விலகல் படிவத்தைப் பூர்த்தி செய்ய வேண்டும். நிறுவனத்திடம் திரும்ப ஒப்படைக்க வேண்டிய பொருட்களான GPS சாதனம், ஓட்டுநர் அடையாள அட்டை (Driver ID Card), வாகனப் பார்க்கிங் பாஸ் (Parking Pass), மெப்ஸ் நுழைவுச் சீட்டு (MEPS Entry Pass - உங்களிடம் பணம் பிடிக்கப்பட்டு பாஸ் எடுக்கப்பட்டிருந்தால் மட்டும்), E7 TRAVELS ஸ்டிக்கர், நிறுவன ஸ்டிக்கர், டிரிப் ஷீட் புக் (Trip Sheet Book) மற்றும் டிரிப் கார்டு (Trip Card) போன்றவற்றை முழுமையாக ஒப்படைத்த பிறகே விலகல் படிவம் ஏற்றுக்கொள்ளப்படும்.
                  </p>

                  <p>
                    <strong className="font-bold text-slate-950">3. </strong>
                    பில் சமர்ப்பித்து 2 மாதங்களுக்குப் பிறகே, கிளையண்ட் நிறுவனத்தில் (Company) அனுமதி அளிக்கப்பட்ட (Pass செய்யப்பட்ட) கிலோமீட்டர் (KM) தகவலை நிர்வாகப் பிரிவு (Administration) நமக்குத் தெரிவிக்கும். ஆனால், E7 TRAVELS வாகனத்திற்கான பேமெண்ட்டை முன்கூட்டியே வழங்குவதால், கிளையண்ட் நிறுவனம் செய்யும் கிலோமீட்டர் குறைப்புகளை (KM Deduction) வாகனத்தின் அடுத்த மாதப் பேமெண்ட்டில் E7 TRAVELS நிறுவனம் சரிசெய்து குறைத்துக் கொள்ளும்.
                  </p>

                  <p>
                    <strong className="font-bold text-slate-950">4. </strong>
                    டிரிப் கார்டில் (Trip Card) மேற்பார்வையாளர் (Supervisor) போடும் கையொப்பம் டிரிப் ஷீட்டைப் பெற்றுக் கொண்டதற்கான அத்தாட்சியே தவிர, அது கிலோமீட்டருக்கான (KM) உத்தரவாதம் கிடையாது. வாகனம் சென்ற பகுதிக்கு (Area) ஏற்ப, நிர்ணயிக்கப்பட்ட தரநிலையான கிலோமீட்டர் வார்ப்புருவை (Standard KM Template) வைத்து, E7 TRAVELS நிறுவனத்தின் MIS துறை அனுமதிக்கும் (Pass செய்யும்) கிலோமீட்டர் கணக்கின்படியே பேமெண்ட் வழங்கப்படும். ஓட்டுநர் டிரிப் ஷீட்டில் எழுதும் கிலோமீட்டர் கணக்கில் எடுத்துக் கொள்ளப்பட மாட்டாது. ஏதேனும் குறிப்பிட்ட பகுதிக்கான கிலோமீட்டரில் கருத்து வேறுபாடு ஏற்பட்டால், கூகுள் மேப் (Google Map) மூலம் கணக்கிடப்படும் கிலோமீட்டரே இறுதியானது (Final) எனக் கருதப்படும்.
                  </p>

                  <p>
                    <strong className="font-bold text-slate-950">5. </strong>
                    டிரிப் முடிந்த உடனேயே டிரிப் ஷீட்டைச் சமர்ப்பிக்க வேண்டும். மறுநாளோ அல்லது தாமதமாகவோ வரும் டிரிப் ஷீட்டுகள் எந்தக் காரணத்தைக் கொண்டும் ஏற்றுக்கொள்ளப்பட மாட்டாது.
                  </p>

                  <p>
                    <strong className="font-bold text-slate-950">6. </strong>
                    ஓட்டுநரை மாற்றுவதற்கு முன்பாக, பழைய ஓட்டுநரின் அடையாள அட்டையைத் (ID Card) திரும்ப ஒப்படைக்க வேண்டும். புதிய ஓட்டுநரின் ஓட்டுநர் உரிமம் (Driving License) மற்றும் இதர ஆவணங்களைச் சமர்ப்பித்து, முறையாக புதிய அடையாள அட்டை பெற்ற பிறகே வாகனத்தை இயக்க அனுமதிக்க வேண்டும். E7 TRAVELS அலுவலகத்தில் அடையாள அட்டை பெறாமல் ஓட்டுநர் வாகனத்தை இயக்குவது கண்டறியப்பட்டால் ரூ. 1,000 அபராதம் விதிக்கப்படும்.
                  </p>

                  <p>
                    <strong className="font-bold text-slate-950">7. </strong>
                    முன்அனுமதியின்றி எந்தக் காரணத்தைக் கொண்டும் விடுப்பு (Leave) எடுக்கக் கூடாது. விடுப்போ அல்லது அனுமதியோ (Permission) தேவைப்பட்டால், இரண்டு நாட்களுக்கு முன்பே பிரிவுப் பொறுப்பாளரிடம் (Unit In-charge) கூறி முறையாக அனுமதி பெற வேண்டும். முன்அனுமதி இல்லாமல் விடுப்பு எடுக்கும் அல்லது இயக்கப்படாமல் நிறுத்தப்படும் வாகனங்களுக்கு ரூ. 1,000 அபராதம் விதிக்கப்படும்.
                  </p>

                  <p>
                    <strong className="font-bold text-slate-950">8. </strong>
                    விலகல் படிவம் (Exit Form) ஏற்றுக்கொள்ளப்பட்ட 60-வது நாளில் தான் பிணைப்புத் தொகை (Caution Deposit) விடுவிக்கப்படும். E7 TRAVELS நிறுவனமே தன்னிச்சையாக வாகனத்தை வெளியேற்றினாலும், விலகல் படிவம் மற்றும் பிணைப்புத் தொகை விதிமுறைகள் முழுமையாகப் பின்பற்றப்படும்; அதன்பின்தான் பேமெண்ட் வழங்கப்படும். எந்தக் காரணத்தைக் கொண்டும் முன்கூட்டியே பேமெண்ட்டோ அல்லது பிணைப்புத் தொகையோ வழங்கப்பட மாட்டாது.
                  </p>
                </div>

                {/* Footer Signatures */}
                <div className="mt-8 pt-4 border-t border-slate-300 space-y-3">
                  <div className="grid grid-cols-3 gap-2 text-xs">
                    <div>
                      <span className="font-bold text-slate-700">Owner Name : </span>
                      <span className="border-b border-slate-400 inline-block min-w-[130px] pb-0.5">&nbsp;</span>
                    </div>
                    <div>
                      <span className="font-bold text-slate-700">Owner Signature : </span>
                      <span className="border-b border-slate-400 inline-block min-w-[110px] pb-0.5">&nbsp;</span>
                    </div>
                    <div>
                      <span className="font-bold text-slate-700">Date : </span>
                      <span className="border-b border-slate-400 inline-block min-w-[90px] pb-0.5">&nbsp;</span>
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-2 text-xs">
                    <div>
                      <span className="font-bold text-slate-700">Driver Name : </span>
                      <span className="border-b border-slate-400 inline-block min-w-[130px] pb-0.5">&nbsp;</span>
                    </div>
                    <div>
                      <span className="font-bold text-slate-700">Driver Signature : </span>
                      <span className="border-b border-slate-400 inline-block min-w-[110px] pb-0.5">&nbsp;</span>
                    </div>
                    <div>
                      <span className="font-bold text-slate-700">Date : </span>
                      <span className="border-b border-slate-400 inline-block min-w-[90px] pb-0.5">&nbsp;</span>
                    </div>
                  </div>

                  <p className="text-xs font-bold text-slate-950 pt-2 text-center">
                    மேலே குறிப்பிட்ட அனைத்து விதிமுறைகளையும் நான் மனப்பூர்வமாக ஏற்றுக் கொள்கிறேன்.
                  </p>
                </div>

                <div className="text-right text-[10px] text-slate-400 font-mono mt-3">
                  Page 2 of 4
                </div>
              </div>
            )}

            {/* ========================================================================= */}
            {/* PAGE 3: RULES 9 TO 18 (TAMIL)                                             */}
            {/* ========================================================================= */}
            {(printScope === 'all' || printScope === 'rulesOnly') && (
              <div 
                className="bg-white p-7 sm:p-9 shadow-lg rounded-xl border border-slate-200 text-slate-900 relative font-sans print:shadow-none print:border-none print:p-0 print:rounded-none"
                style={{
                  minHeight: '1050px',
                  pageBreakAfter: 'always',
                  breakAfter: 'page',
                }}
              >
                <div className="space-y-3.5 text-[11.5px] leading-relaxed text-justify text-slate-900">
                  <p>
                    <strong className="font-bold text-slate-950">9. </strong>
                    எழுத்துப்பூர்வமாக கடிதம் கொடுக்காமல் 5 நாட்களுக்கு மேல் வராத வாகனங்களுக்கான பேமெண்ட் (Payment) நிறுத்தி வைக்கப்படும். மேலும், நீண்ட நாள் வராமைக்கான அபராதம் (Long Absent Penalty) விதிக்கப்பட்டு, 15 நாட்கள் தாமதமாகத்தான் அந்தப் பேமெண்ட் வழங்கப்படும்.
                  </p>

                  <p>
                    <strong className="font-bold text-slate-950">10. </strong>
                    வாகன ஓட்டுநர் அல்லது உரிமையாளரின் தவறுகளால் (முன்னறிவிப்பற்ற விடுப்பு, பிக்-அப் தவறவிடுதல் (Missing Pickup), மொபைல் சுவிட்ச் ஆஃப் செய்தல் போன்ற காரணங்களால்) ஊழியர்கள் (Staff) சொந்தச் செலவில் கால் டாக்ஸி அல்லது ஆட்டோ மூலம் வர நேர்ந்தால், அதற்கான முழுத் தொகையும் சம்பந்தப்பட்ட வாகனத்தின் பேமெண்ட்டில் இருந்து பிடித்தம் செய்யப்படும்.
                  </p>

                  <p>
                    <strong className="font-bold text-slate-950">11. </strong>
                    வாகனத்தில் உள்ள ஜிபிஎஸ் (GPS) ஒயரைப் பிடுங்கினால் ரூ. 5,000 அபராதமும், அவசர அழைப்புப் பொத்தானை (Panic Alert) வீணாக அழுத்தினால் ரூ. 2,000 அபராதமும் விதிக்கப்படும். அதிவேகமாகச் சென்றால் (Over Speed), ஒவ்வொரு முறையும் அதிவேகப் பதிவிற்கும் தலா ரூ. 2,000 அபராதம் விதிக்கப்படும். ஸ்டெப்னி டயர், ஸ்பீட் கவர்னர், டூல்கிட், தீயணைப்பு உருளை (Fire Extinguisher), குடை, டார்ச் லைட், முதலுதவிப் பெட்டி மற்றும் ஹேண்ட்ஸ்ஃப்ரீ (Hands-free) வசதியுடன் கூடிய மொபைல் போன் போன்றவை வாகனத்தில் எப்பொழுதும் பயன்படுத்தும் தயார் நிலையிலேயே இருக்க வேண்டும். வாகனத்தில் E7 TRAVELS மற்றும் கிளையண்ட் நிறுவனத்தின் ஸ்டிக்கர்கள், பார்க்கிங் பாஸ் மற்றும் வாகன ஆவணங்கள் முறையாக இருக்க வேண்டும். ஓட்டுநர் முகச்சவரம் செய்து, தூய்மையான வெள்ளை நிறப் பேண்ட், வெள்ளை நிறச் சட்டை அணிந்து, சீருடையில் அடையாள அட்டையுடன் (ID Card) சுத்தமாக இருக்க வேண்டும். இவற்றில் எப்போது குறைபாடுகள் கண்டறியப்பட்டாலும், ஒவ்வொன்றிற்கும் தலா ரூ. 500 வரை அபராதம் விதிக்கப்படும்.
                  </p>

                  <p>
                    <strong className="font-bold text-slate-950">11 (A). </strong>
                    ஜிபிஎஸ் சாதனம் தொலைந்து போனாலோ அல்லது ஜிபிஎஸ் சாதனத்தைத் திரும்ப ஒப்படைக்காமல் 15 தினங்களுக்கு மேல் விடுமுறையில் இருந்தாலோ, பேமெண்ட்டிலிருந்து ரூ. 15,000 பிடித்தம் செய்யப்பட்டு, மாற்று ஜிபிஎஸ் சாதனம் வாங்கி வேறு வாகனத்தில் பொருத்தப்படும்.
                  </p>

                  <p>
                    <strong className="font-bold text-slate-950">12. </strong>
                    E7 TRAVELS அலுவலகத்தில் எரிபொருள் பணம் (Fuel Cash) வாங்குபவர்களுக்கு, மாதந்தோறும் அவர்களின் பேமெண்ட்டிலிருந்து 4% எரிபொருள் சேவை எஞ்சல் கட்டணம் (Fuel Service Charge), சேர்க்கைக் கட்டணம் (Admission Charge - ரூ. 200), மூலத்தில் பிடித்தம் செய்யப்படும் வரி (TDS), பெனால்டி, டிரிப் ஷீட் புத்தகக் கட்டணம் (Trip Sheet Book Charge) மற்றும் ஸ்டிக்கர் கட்டணம் போன்றவை பிடித்தம் செய்யப்படும்.
                  </p>

                  <p>
                    <strong className="font-bold text-slate-950">13. </strong>
                    வாகனத்தின் ஓட்டுநர், உரிமையாளர் அல்லது அவருடைய நண்பர்/உறவினர் யாரேனும் மது அருந்திவிட்டு (குடிபோதையில்) வாகனத்தை ஓட்டினாலோ, அல்லது கிளையண்ட் நிறுவனம் மற்றும் E7 TRAVELS அலுவலகத்திற்குள் நுழைந்தாலோ ரூ. 20,000 அபராதம் விதிக்கப்படும். ஓட்டுநர் போதையில் வாகனம் ஓட்டியதாக நிறுவன ஊழியர்கள் யாரேனும் புகார் அளித்தாலும் இந்த அபராதம் விதிக்கப்படும்.
                  </p>

                  <p>
                    <strong className="font-bold text-slate-950">16. </strong>
                    வாகன இன்டக்ஷன் (Induction) முடிந்து முதல் ரூட்டை எடுத்த நாளிலிருந்து குறைந்தபட்சம் 15 நாட்கள் வாகனம் கட்டாயமாக இயக்கப்பட்டிருக்க வேண்டும். வாகனம் இயக்கத் தொடங்கிய பிறகு 15 நாட்களுக்குள் எந்தவித முன் அறிவிப்பும் இன்றி வாகனத்தை நிறுத்தினால், அந்த வாகனத்திற்கான பேமெண்ட் வழங்கப்படாது.
                  </p>

                  <p>
                    <strong className="font-bold text-slate-950">17. </strong>
                    வாகனத்தை எங்கள் நிறுவன சேவையிலிருந்து விலக்க விரும்பினால், குறைந்தபட்சம் 15 நாட்களுக்கு முன்பாக எழுத்துப்பூர்வமாக அல்லது அதிகாரப்பூர்வமாக தகவல் தெரிவிக்க வேண்டும். மேற்கண்ட முன் அறிவிப்பு வழங்கப்படாமல் வாகனம் நிறுத்தப்பட்டால், அந்த மாதத்திற்கான பேமெண்ட் வழங்கப்படாது.
                  </p>

                  <p>
                    <strong className="font-bold text-slate-950">18. </strong>
                    E7 Travels நிறுவனத்தில் இணையும் அனைத்து வாகன ஓட்டுநர்களுக்கும் Background Verification (பின்னணி சரிபார்ப்பு) கட்டாயமாக மேற்கொள்ளப்படும். இந்த சரிபார்ப்பு எங்கள் நிறுவனத்தின் சார்பில் செய்யப்படும். அதற்கான கட்டணம் சம்பந்தப்பட்ட ஓட்டுநர் அல்லது வாகன உரிமையாளரின் பேமெண்ட்டிலிருந்து பிடித்தம் செய்யப்படும்.
                  </p>
                </div>

                {/* Footer Signatures */}
                <div className="mt-8 pt-4 border-t border-slate-300 space-y-3">
                  <div className="grid grid-cols-3 gap-2 text-xs">
                    <div>
                      <span className="font-bold text-slate-700">Owner Name : </span>
                      <span className="border-b border-slate-400 inline-block min-w-[130px] pb-0.5">&nbsp;</span>
                    </div>
                    <div>
                      <span className="font-bold text-slate-700">Owner Signature : </span>
                      <span className="border-b border-slate-400 inline-block min-w-[110px] pb-0.5">&nbsp;</span>
                    </div>
                    <div>
                      <span className="font-bold text-slate-700">Date : </span>
                      <span className="border-b border-slate-400 inline-block min-w-[90px] pb-0.5">&nbsp;</span>
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-2 text-xs">
                    <div>
                      <span className="font-bold text-slate-700">Driver Name : </span>
                      <span className="border-b border-slate-400 inline-block min-w-[130px] pb-0.5">&nbsp;</span>
                    </div>
                    <div>
                      <span className="font-bold text-slate-700">Driver Signature : </span>
                      <span className="border-b border-slate-400 inline-block min-w-[110px] pb-0.5">&nbsp;</span>
                    </div>
                    <div>
                      <span className="font-bold text-slate-700">Date : </span>
                      <span className="border-b border-slate-400 inline-block min-w-[90px] pb-0.5">&nbsp;</span>
                    </div>
                  </div>

                  <p className="text-xs font-bold text-slate-950 pt-2 text-center">
                    மேலே குறிப்பிட்ட அனைத்து விதிமுறைகளையும் நான் மனப்பூர்வமாக ஏற்றுக் கொள்கிறேன்
                  </p>
                </div>

                <div className="text-right text-[10px] text-slate-400 font-mono mt-3">
                  Page 3 of 4
                </div>
              </div>
            )}

            {/* ========================================================================= */}
            {/* PAGE 4: RULES 19 TO 29 (TAMIL)                                            */}
            {/* ========================================================================= */}
            {(printScope === 'all' || printScope === 'rulesOnly') && (
              <div 
                className="bg-white p-7 sm:p-9 shadow-lg rounded-xl border border-slate-200 text-slate-900 relative font-sans print:shadow-none print:border-none print:p-0 print:rounded-none"
                style={{
                  minHeight: '1050px',
                  pageBreakAfter: 'auto',
                  breakAfter: 'auto',
                }}
              >
                <div className="space-y-3 text-[11.2px] leading-relaxed text-justify text-slate-900">
                  <p>
                    <strong className="font-bold text-slate-950">19. </strong>
                    வாகனம் ஓட்டத்திலிருந்து நிறுத்தப்பட்ட பிறகு, நிறுவனத்தின் டீசல் கூப்பனைப் பயன்படுத்தி டீசல் போடப்பட்டிருந்தால், ஒவ்வொரு முறை டீசல் போட்டதற்கும் தலா ரூ. 5,000 அபராதம் விதிக்கப்படுவதோடு, நிலுவையில் உள்ள பேமெண்ட் அல்லது பிணைப்புத் தொகையிலிருந்து (Caution Deposit) அதற்கான எரிபொருள் தொகை பிடித்தம் செய்யப்படும்.
                  </p>

                  <p>
                    <strong className="font-bold text-slate-950">20. </strong>
                    மேற்பார்வையாளர் (Supervisor), நிறுவன ஊழியர்கள் (Staff) மற்றும் பாதுகாப்புப் பணியாளர்கள் (Security) யாருடனும் எந்த நேரத்திலும் வாக்குவாதத்தில் ஈடுபடக் கூடாது. அவ்வாறு ஒழுங்கீனமாக நடப்பவர்கள் மீது ஒழுங்கு நடவடிக்கை எடுக்கப்பட்டு ரூ. 20,000 அபராதம் விதிக்கப்படும்.
                  </p>

                  <p>
                    <strong className="font-bold text-slate-950">21. </strong>
                    அஜாக்கிரதையாக வாகனம் ஓட்டுதல் (Rash Driving), வாகனத்தை ஓட்டும்போது தூங்குதல் (Slept while Driving) மற்றும் தடை செய்யப்பட்ட பைபாஸ் (Bypass) சாலைகளில் பயணம் செய்தல் போன்ற புகார்கள் வந்தால் ரூ. 20,000 அபராதம் விதிக்கப்படும்.
                  </p>

                  <p>
                    <strong className="font-bold text-slate-950">22. </strong>
                    எந்தக் காரணத்தைக் கொண்டும், நட்பு ரீதியாகக்கூட பெண் ஊழியர்களுக்கு (Lady Associates) குறுஞ்செய்தி (SMS), வாட்ஸ்அப் (WhatsApp) செய்தி அல்லது போன் கால் செய்தல் கூடாது. தேவையில்லாமல் 'Hi' என்றோ அல்லது 'How are you' என்றோ செய்தி அனுப்பினால் கூட ரூ. 20,000 அபராதம் (Penalty) விதிக்கப்படும்.
                  </p>

                  <p>
                    <strong className="font-bold text-slate-950">23. </strong>
                    வாகன பிக்-அப் (Pickup) மற்றும் டிராப் (Drop) செய்யப் போகும்போது, வெளிநபர்களை (அந்நியர்களை) வாகனத்தில் ஏற்றக் கூடாது (டிக்கெட் அடித்து சவாரி செய்யக் கூடாது). அவ்வாறு செய்வது கண்டறியப்பட்டால் ரூ. 20,000 அபராதம் விதிக்கப்படும்.
                  </p>

                  <p>
                    <strong className="font-bold text-slate-950">24. </strong>
                    காலை 7 மணிக்கு முன்பாகவோ அல்லது மாலை 6 மணிக்கு பின்பாகவோ, பெண் ஊழியர்களைப் பாதுகாப்புப் பணியாளர் (Security Escort) இல்லாமல் தனியாக பிக்-அப் செய்யக் கூடாது. தவறினால் ரூ. 20,000 அபராதம் விதிக்கப்படும்.
                  </p>

                  <p>
                    <strong className="font-bold text-slate-950">25. </strong>
                    எந்தக் காரணத்தைக் கொண்டும் பயண வழியில் (On the way) வாகனத்தை நிறுத்தக் கூடாது.
                  </p>

                  <p>
                    <strong className="font-bold text-slate-950">26. </strong>
                    ஊழியர்களை (Associate) நிறுவனத்தின் உள்ளே கொண்டு வந்துதான் இறக்கி விட வேண்டும். நிறுவன வாசலில் (Company Main Gate) எக்காரணம் கொண்டும் இறக்கி விடக்கூடாது. மீறினால், கிளையண்ட் நிறுவனம் விதிக்கும் அபராதத் தொகை (Penalty) வாகனத்தின் பேமெண்ட்டில் இருந்து பிடித்தம் செய்யப்படும்.
                  </p>

                  <p>
                    <strong className="font-bold text-slate-950">27. </strong>
                    ஊழியர்களை அவர்களின் வீடு அல்லது நிறுவனத்தால் நியமிக்கப்பட்ட டிராப் பாயிண்ட்டில் (Drop Point) தான் இறக்கி விட வேண்டும். எந்தக் காரணத்தைக் கொண்டும் வழியில் இறக்கி விடக் கூடாது. பாதுகாப்புப் பணியாளரை (Security Escort) மீண்டும் நிறுவனத்திற்கே கொண்டு வந்து விட வேண்டும்; அவரையும் வழியில் இறக்கிவிடக் கூடாது.
                  </p>

                  <p>
                    <strong className="font-bold text-slate-950">28. </strong>
                    டிரிப் ஷீட்டில் (Trip Sheet) ஓட்டுநர் எந்தக் காரணத்தைக் கொண்டும் ஊழியர்களைப் பற்றிய விவரங்களை எழுதக் கூடாது. அந்தந்த விவரங்களைச் சம்பந்தப்பட்ட ஊழியர்கள்தான் (Associates) எழுத வேண்டும். ஊழியரின் பெயர், அடையாள எண் (ID) மற்றும் பகுதி (Area) போன்றவை தெளிவாக எழுதப்பட்டிருப்பதை ஓட்டுநர் உறுதி செய்ய வேண்டும்.
                  </p>

                  <p>
                    <strong className="font-bold text-slate-950">29. </strong>
                    வாகனம் யார் பெயரில் பதிவு செய்யப்பட்டுள்ளதோ, அவர் பெயரில்தான் காசோலை (Cheque OR Bank Transfer) வழங்கப்படும். காசோலை பெறும் பெயர் மாற்றம் தேவைப்பட்டால், வாகனப் பதிவு உரிமையாளரிடமிருந்து ரூ. 20 மதிப்புள்ள முத்திரைத்தாளில் (Stamp Paper) எழுத்துப்பூர்வமான சம்மதக் கடிதம் பெற்றுத் தர வேண்டும். உறவினர் பெயருக்கு மாற்ற வேண்டும் என்றால் அதற்கான முறையான உறவுமுறைச் சான்றிதழ் சமர்ப்பிக்கப்பட வேண்டும்.
                  </p>
                </div>

                {/* Footer Signatures */}
                <div className="mt-8 pt-4 border-t border-slate-300 space-y-3">
                  <div className="grid grid-cols-3 gap-2 text-xs">
                    <div>
                      <span className="font-bold text-slate-700">Owner Name : </span>
                      <span className="border-b border-slate-400 inline-block min-w-[130px] pb-0.5">&nbsp;</span>
                    </div>
                    <div>
                      <span className="font-bold text-slate-700">Owner Signature : </span>
                      <span className="border-b border-slate-400 inline-block min-w-[110px] pb-0.5">&nbsp;</span>
                    </div>
                    <div>
                      <span className="font-bold text-slate-700">Date : </span>
                      <span className="border-b border-slate-400 inline-block min-w-[90px] pb-0.5">&nbsp;</span>
                    </div>
                  </div>

                  <div className="grid grid-cols-3 gap-2 text-xs">
                    <div>
                      <span className="font-bold text-slate-700">Driver Name : </span>
                      <span className="border-b border-slate-400 inline-block min-w-[130px] pb-0.5">&nbsp;</span>
                    </div>
                    <div>
                      <span className="font-bold text-slate-700">Driver Signature : </span>
                      <span className="border-b border-slate-400 inline-block min-w-[110px] pb-0.5">&nbsp;</span>
                    </div>
                    <div>
                      <span className="font-bold text-slate-700">Date : </span>
                      <span className="border-b border-slate-400 inline-block min-w-[90px] pb-0.5">&nbsp;</span>
                    </div>
                  </div>

                  <p className="text-xs font-bold text-slate-950 pt-2 text-center">
                    மேலே குறிப்பிட்ட அனைத்து விதிமுறைகளையும் நான் மனப்பூர்வமாக ஏற்றுக் கொள்கிறேன்
                  </p>
                </div>

                <div className="text-right text-[10px] text-slate-400 font-mono mt-3">
                  Page 4 of 4
                </div>
              </div>
            )}

          </div>
        </div>

      </div>
    </div>,
    document.body
  );
}
