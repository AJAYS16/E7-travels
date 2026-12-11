import React, { useState, useRef, useEffect } from 'react';
import { Download, ChevronDown, FileSpreadsheet, FileText, FileCode2, Check } from 'lucide-react';
import { exportToExcel, exportToPDF, exportToCSV } from '../lib/exportUtils';

export interface ExportDropdownProps {
  filename: string;
  pdfTitle?: string;
  sheetName?: string;
  headers: string[];
  rows: (string | number | boolean | null | undefined)[][];
  orientation?: 'portrait' | 'landscape';
  buttonLabel?: string;
  className?: string;
  onExportSuccess?: (format: 'pdf' | 'excel' | 'csv') => void;
}

export default function ExportDropdown({
  filename,
  pdfTitle,
  sheetName,
  headers,
  rows,
  orientation = 'landscape',
  buttonLabel = 'Export',
  className = '',
  onExportSuccess,
}: ExportDropdownProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [lastExported, setLastExported] = useState<string | null>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);

  // Close dropdown on click outside
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    if (isOpen) {
      document.addEventListener('mousedown', handleClickOutside);
    }
    return () => {
      document.removeEventListener('mousedown', handleClickOutside);
    };
  }, [isOpen]);

  const timestamp = new Date().toISOString().slice(0, 10);
  const resolvedFilename = `${filename}_${timestamp}`;
  const resolvedPdfTitle = pdfTitle || `E7 Travels - ${filename.replace(/_/g, ' ')}`;
  const resolvedSheetName = sheetName || filename.slice(0, 28);

  const handleExportPDF = () => {
    exportToPDF(resolvedFilename, resolvedPdfTitle, headers, rows, orientation);
    setLastExported('PDF');
    setIsOpen(false);
    onExportSuccess?.('pdf');
    setTimeout(() => setLastExported(null), 3000);
  };

  const handleExportExcel = () => {
    exportToExcel(resolvedFilename, resolvedSheetName, headers, rows);
    setLastExported('Excel');
    setIsOpen(false);
    onExportSuccess?.('excel');
    setTimeout(() => setLastExported(null), 3000);
  };

  const handleExportCSV = () => {
    exportToCSV(resolvedFilename, headers, rows);
    setLastExported('CSV');
    setIsOpen(false);
    onExportSuccess?.('csv');
    setTimeout(() => setLastExported(null), 3000);
  };

  return (
    <div className={`relative inline-block text-left ${className}`} ref={dropdownRef}>
      <button
        type="button"
        onClick={() => setIsOpen((prev) => !prev)}
        className="px-3.5 py-2 text-xs font-bold text-[#006B57] bg-emerald-50 hover:bg-emerald-100 active:bg-emerald-200 border border-emerald-200 rounded-xl shadow-xs transition-all flex items-center gap-1.5 cursor-pointer shrink-0 select-none"
        title="Export options: PDF, Excel, CSV"
        aria-expanded={isOpen}
      >
        {lastExported ? (
          <Check className="h-4 w-4 text-emerald-600 animate-pulse" />
        ) : (
          <Download className="h-4 w-4" />
        )}
        <span>{lastExported ? `Exported ${lastExported}` : buttonLabel}</span>
        <ChevronDown className={`h-3.5 w-3.5 text-emerald-700 transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`} />
      </button>

      {isOpen && (
        <div className="absolute right-0 mt-1.5 w-56 rounded-2xl bg-white shadow-xl border border-slate-200 py-1.5 z-50 animate-in fade-in slide-in-from-top-1 duration-150">
          <div className="px-3 py-2 border-b border-slate-100">
            <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
              Select Export Format ({rows.length} rows)
            </p>
          </div>

          <div className="p-1 space-y-0.5">
            {/* PDF Option */}
            <button
              type="button"
              onClick={handleExportPDF}
              className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-semibold text-slate-700 hover:text-rose-700 hover:bg-rose-50/70 rounded-xl transition-colors text-left cursor-pointer group"
            >
              <div className="w-7 h-7 rounded-lg bg-rose-100 text-rose-600 flex items-center justify-center shrink-0 group-hover:bg-rose-200 transition-colors">
                <FileText className="h-4 w-4" />
              </div>
              <div className="flex-1">
                <div className="font-bold text-slate-800 group-hover:text-rose-700">PDF Document</div>
                <div className="text-[10px] text-slate-400 group-hover:text-rose-600/80 font-mono">.pdf (Print Ready / A4)</div>
              </div>
            </button>

            {/* Excel Option */}
            <button
              type="button"
              onClick={handleExportExcel}
              className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-semibold text-slate-700 hover:text-emerald-700 hover:bg-emerald-50/70 rounded-xl transition-colors text-left cursor-pointer group"
            >
              <div className="w-7 h-7 rounded-lg bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0 group-hover:bg-emerald-200 transition-colors">
                <FileSpreadsheet className="h-4 w-4" />
              </div>
              <div className="flex-1">
                <div className="font-bold text-slate-800 group-hover:text-emerald-700">Excel Spreadsheet</div>
                <div className="text-[10px] text-slate-400 group-hover:text-emerald-600/80 font-mono">.xlsx (Formulas / Columns)</div>
              </div>
            </button>

            {/* CSV Option */}
            <button
              type="button"
              onClick={handleExportCSV}
              className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-semibold text-slate-700 hover:text-sky-700 hover:bg-sky-50/70 rounded-xl transition-colors text-left cursor-pointer group"
            >
              <div className="w-7 h-7 rounded-lg bg-sky-100 text-sky-600 flex items-center justify-center shrink-0 group-hover:bg-sky-200 transition-colors">
                <FileCode2 className="h-4 w-4" />
              </div>
              <div className="flex-1">
                <div className="font-bold text-slate-800 group-hover:text-sky-700">CSV Text File</div>
                <div className="text-[10px] text-slate-400 group-hover:text-sky-600/80 font-mono">.csv (Comma-Separated)</div>
              </div>
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
