import React, { useState, useEffect, useRef } from 'react';
import { Award, Printer, Search, FileText, AlertTriangle, Shield, Landmark, Globe, Plus, Trash2 } from 'lucide-react';
import { printDocument } from '../utils/printService';
import { RuleRecord } from '../types';

interface RulesViewProps {
  rules: RuleRecord[];
  onUpdateRules: (rules: RuleRecord[]) => void;
  customLogo?: string | null;
}

export default function RulesView({ rules, onUpdateRules, customLogo: propLogo }: RulesViewProps) {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [lang, setLang] = useState<'ta' | 'en'>('ta');
  const [printScope, setPrintScope] = useState<'all' | 'filtered'>('all');
  const [printLang, setPrintLang] = useState<'ta' | 'en' | 'bilingual'>('bilingual');
  const [includeSignatures, setIncludeSignatures] = useState<boolean>(true);
  const [printDensity, setPrintDensity] = useState<'standard' | 'compact' | 'super-compact'>('compact');
  const [isInIframe, setIsInIframe] = useState(false);
  const [printError, setPrintError] = useState(false);
  const [newRuleText, setNewRuleText] = useState('');
  const [newRuleTextEn, setNewRuleTextEn] = useState('');
  const [newRuleCategory, setNewRuleCategory] = useState<RuleRecord['category']>('general');
  const [newRuleSeverity, setNewRuleSeverity] = useState<RuleRecord['severity']>('info');
  const [newRuleError, setNewRuleError] = useState<string | null>(null);

  useEffect(() => {
    try {
      setIsInIframe(window.self !== window.top);
    } catch (e) {
      setIsInIframe(true);
    }
  }, []);

  const customLogo = propLogo || null;
  const categories = [
    { id: 'all', label: lang === 'ta' ? 'அனைத்து விதிகள் (All)' : 'All Rules' },
    { id: 'payment', label: lang === 'ta' ? 'பிணைப்புத் தொகை & பணம்' : 'Caution Deposit & Payments' },
    { id: 'conduct', label: lang === 'ta' ? 'ஓட்டுநர் & ஒழுங்குமுறை' : 'Driver & Code of Conduct' },
    { id: 'gps', label: lang === 'ta' ? 'ஜிபிஎஸ் & கருவிகள்' : 'GPS & Spares' },
    { id: 'safety', label: lang === 'ta' ? 'பாதுகாப்பு & ஆபத்துக் கட்டுப்பாடு' : 'Safety & Penalties' },
    { id: 'general', label: lang === 'ta' ? 'பொதுவானவை' : 'General Guidelines' },
  ];

  const filteredRules = rules.filter((rule) => {
    const matchesCategory = selectedCategory === 'all' || rule.category === selectedCategory;
    const ruleText = lang === 'ta' ? rule.text : rule.textEn;
    const catLabel = lang === 'ta' ? rule.categoryLabel : rule.categoryLabelEn;
    const matchesSearch =
      ruleText.toLowerCase().includes(searchTerm.toLowerCase()) ||
      rule.number.includes(searchTerm) ||
      catLabel.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  const handleAddRule = () => {
    const text = newRuleText.trim();
    const textEn = newRuleTextEn.trim();
    if (!text || !textEn) {
      setNewRuleError('Enter the rule in both Tamil and English.');
      return;
    }

    const labels: Record<RuleRecord['category'], [string, string]> = {
      payment: ['பணம் மற்றும் கட்டணங்கள்', 'Payments'],
      conduct: ['நடத்தை', 'Conduct'],
      gps: ['ஜிபிஎஸ் மற்றும் உபகரணங்கள்', 'GPS and equipment'],
      safety: ['பாதுகாப்பு', 'Safety'],
      general: ['பொதுவானவை', 'General'],
    };
    const number = String(Math.max(0, ...rules.map((rule) => Number(rule.number) || 0)) + 1);
    onUpdateRules([
      ...rules,
      {
        id: crypto.randomUUID(),
        number,
        text,
        textEn,
        category: newRuleCategory,
        categoryLabel: labels[newRuleCategory][0],
        categoryLabelEn: labels[newRuleCategory][1],
        severity: newRuleSeverity,
      },
    ]);
    setNewRuleText('');
    setNewRuleTextEn('');
    setNewRuleError(null);
  };

  const handlePrint = () => {
    try {
      setPrintError(false);
      const originalTitle = document.title;
      document.title = 'E7_Travels_Vehicle_Induction_and_Driver_Rules_Regulations';
      window.focus();
      window.print();
      setTimeout(() => {
        document.title = originalTitle;
      }, 3000);
    } catch (err) {
      console.error('Print failed:', err);
      setPrintError(true);
    }
  };

  return (
    <div className="space-y-6">
      
      {/* Dynamic Print Stylesheet Override */}
      <style dangerouslySetInnerHTML={{ __html: `
        @media print {
          /* Remove browser headers and footers (title, date/time, URL) */
          @page {
            size: A4 portrait;
            margin: 0;
          }

          * {
            box-sizing: border-box;
          }

          /* Hide standard non-print components of RulesView and App.tsx */
          aside, header, nav, .print\\:hidden, [print\\:hidden] {
            display: none !important;
            height: 0 !important;
            overflow: hidden !important;
          }
          
          /* Reset parent layout restrictions */
          html, body, #root, #root > div, #root > div > div, main {
            width: 210mm !important;
            margin: 0 !important;
            padding: 0 !important;
            background: white !important;
            color: black !important;
            overflow: visible !important;
          }

          body {
            font-family: "Nirmala UI", "Latha", Arial, sans-serif !important;
            font-size: 10pt !important;
            line-height: 1.32 !important;
            margin: 0 !important;
            padding: 0 !important;
          }

          h1, h2, h3, p {
            margin-top: 0 !important;
          }

          /* Exact Page Containers */
          .page {
            width: 210mm !important;
            height: 297mm !important;
            max-height: 297mm !important;
            box-sizing: border-box !important;
            position: relative !important;
            overflow: hidden !important;
            background: white !important;
            page-break-after: always !important;
            break-after: page !important;
          }

          .page:last-child {
            page-break-after: auto !important;
            break-after: auto !important;
          }

          .page-content {
            width: 210mm !important;
            max-width: 210mm !important;
            padding-left: 14mm !important;
            padding-right: 14mm !important;
            padding-top: 9mm !important;
            padding-bottom: 8mm !important;
            box-sizing: border-box !important;
            height: 297mm !important;
            max-height: 297mm !important;
            display: flex !important;
            flex-direction: column !important;
            justify-content: space-between !important;
          }

          .document-title {
            font-size: 11pt !important;
            font-weight: bold !important;
            text-align: center !important;
            margin-bottom: 2mm !important;
            line-height: 1.2 !important;
          }

          .rules-container {
            flex: 1 1 auto !important;
            display: flex !important;
            flex-direction: column !important;
            justify-content: flex-start !important;
          }

          .rule {
            font-size: 9.8pt !important;
            line-height: 1.34 !important;
            margin: 0 0 2.2mm 0 !important;
            padding: 0 !important;
            text-align: justify !important;
          }

          .rule:last-child {
            margin-bottom: 0 !important;
          }

          .rule-number {
            font-weight: bold !important;
            margin-right: 3px !important;
          }

          .rule-en {
            font-size: 8.8pt !important;
            line-height: 1.24 !important;
            color: #374151 !important;
            margin: 0.5mm 0 0 0 !important;
            text-align: justify !important;
          }

          .page-3-rule {
            font-size: 9.4pt !important;
            line-height: 1.28 !important;
            margin: 0 0 1.8mm 0 !important;
          }

          .page-footer {
            margin-top: auto !important;
            padding-top: 1.5mm !important;
            border-top: 1px solid #cbd5e1 !important;
            flex-shrink: 0 !important;
          }

          .signature-section {
            width: 100% !important;
            font-size: 8.5pt !important;
            line-height: 1.25 !important;
            margin-top: 2mm !important;
            box-sizing: border-box !important;
            flex-shrink: 0 !important;
          }
        }
      `}} />

      {/* Preview Warning Banners */}
      {isInIframe && (
        <div className="bg-amber-500 text-slate-950 p-4 text-xs font-extrabold rounded-2xl border-2 border-amber-600 print:hidden shadow-md leading-relaxed">
          <div className="flex items-start gap-2.5">
            <span className="text-base shrink-0">💡</span>
            <p>
              <strong>Running inside the Preview Panel:</strong> Browser security restricts printer trigger actions from inside nested iframes. Please click the <strong>"Open in New Tab"</strong> button in the top-right corner of your browser screen to print or save as PDF flawlessly!
            </p>
          </div>
        </div>
      )}

      {printError && (
        <div className="bg-rose-500 text-white p-4 text-xs font-extrabold rounded-2xl border-2 border-rose-600 print:hidden shadow-md leading-relaxed">
          <div className="flex items-start gap-2.5">
            <span className="text-base shrink-0">⚠️</span>
            <p>
              <strong>Print Action Interrupted:</strong> The browser blocked printing. Click the <strong>"Open in New Tab"</strong> button in the top-right corner of the screen and run the print action from there.
            </p>
          </div>
        </div>
      )}
      
      {/* Header section */}
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 bg-white p-6 rounded-2xl border border-slate-200 shadow-3xs print:hidden">
        <div className="flex items-center gap-3">
          <div className="p-3 bg-blue-100 rounded-xl text-blue-800">
            <Award className="h-6 w-6" />
          </div>
          <div>
            <h2 className="text-xl font-extrabold text-slate-900 tracking-tight">
              {lang === 'ta' ? 'வாகன இணைப்பு மற்றும் ஓட்டுநர்களுக்கான விதிமுறைகள்' : 'Vehicle Induction & Driver Rules'}
            </h2>
            <p className="text-xs font-semibold text-slate-500 uppercase tracking-wider mt-0.5">
              E7 TRAVELS — {lang === 'ta' ? 'விதிமுறைகள் ஆவணம்' : 'Rules & Regulations Document'}
            </p>
          </div>
        </div>

        {/* Action Controls */}
        <div className="flex flex-wrap items-center gap-2.5 w-full md:w-auto">
          {/* Language Toggle Selector */}
          <div className="bg-slate-100 p-1 rounded-xl flex items-center border border-slate-200">
            <button
              onClick={() => setLang('ta')}
              className={`px-3 py-1.5 text-3xs font-black rounded-lg transition-all flex items-center gap-1 cursor-pointer ${
                lang === 'ta' ? 'bg-white text-blue-900 shadow-xs' : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              <Globe className="h-3.5 w-3.5 shrink-0 text-blue-600" /> தமிழ்
            </button>
            <button
              onClick={() => setLang('en')}
              className={`px-3 py-1.5 text-3xs font-black rounded-lg transition-all flex items-center gap-1 cursor-pointer ${
                lang === 'en' ? 'bg-white text-blue-900 shadow-xs' : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              <Globe className="h-3.5 w-3.5 shrink-0 text-amber-600" /> English
            </button>
          </div>

          <button
            onClick={handlePrint}
            className="px-4 py-2 bg-slate-800 hover:bg-slate-900 text-white font-bold text-xs rounded-xl transition-all shadow-sm flex items-center gap-2 border border-slate-700 cursor-pointer"
          >
            <Printer className="h-4 w-4" /> {lang === 'ta' ? 'அச்சிடு / PDF சேமி' : 'Print Rules / Save PDF'}
          </button>
        </div>
      </div>

      {/* Official Print and Document Customizer Panel */}
      <div className="bg-slate-900 text-white rounded-2xl p-6 border border-slate-800 shadow-xl print:hidden space-y-4">
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div className="flex items-center gap-2.5">
            <div className="p-2.5 bg-blue-500/15 text-blue-400 rounded-xl border border-blue-500/20">
              <Printer className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-sm font-extrabold tracking-wide text-white uppercase">Official Print & PDF Customizer</h3>
              <p className="text-[10px] text-slate-400 font-medium mt-0.5">Configure rules directory layout before exporting or printing</p>
            </div>
          </div>
          
          <button
            onClick={handlePrint}
            className="px-5 py-2.5 bg-[#006B57] hover:bg-[#004D40] active:scale-95 text-white font-bold text-xs rounded-xl transition-all shadow-md flex items-center gap-2 border border-emerald-500 cursor-pointer"
          >
            <Printer className="h-4 w-4" />
            {lang === 'ta' ? 'அச்சிடு / PDF சேமி' : 'Print Document / Save PDF'}
          </button>
        </div>

        {/* Options Grid */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 pt-4 border-t border-slate-800/80">
          {/* Option 1: Print Language */}
          <div className="space-y-1.5">
            <label className="text-[10px] font-black text-slate-400 uppercase tracking-wider">Print Language Format</label>
            <div className="grid grid-cols-3 gap-1 bg-slate-950 p-1 rounded-xl border border-slate-800">
              <button
                onClick={() => setPrintLang('ta')}
                className={`py-1.5 text-[10px] font-bold rounded-lg transition-all cursor-pointer ${
                  printLang === 'ta' ? 'bg-[#007A63] text-white shadow-sm' : 'text-slate-400 hover:text-white'
                }`}
              >
                தமிழ்
              </button>
              <button
                onClick={() => setPrintLang('en')}
                className={`py-1.5 text-[10px] font-bold rounded-lg transition-all cursor-pointer ${
                  printLang === 'en' ? 'bg-[#007A63] text-white shadow-sm' : 'text-slate-400 hover:text-white'
                }`}
              >
                English
              </button>
              <button
                onClick={() => setPrintLang('bilingual')}
                className={`py-1.5 text-[10px] font-bold rounded-lg transition-all cursor-pointer ${
                  printLang === 'bilingual' ? 'bg-[#007A63] text-white shadow-sm' : 'text-slate-400 hover:text-white'
                }`}
              >
                Bilingual
              </button>
            </div>
          </div>

          {/* Option 2: Rules Scope */}
          <div className="space-y-1.5">
            <label className="text-[10px] font-black text-slate-400 uppercase tracking-wider">Included Content Scope</label>
            <div className="grid grid-cols-2 gap-1 bg-slate-950 p-1 rounded-xl border border-slate-800">
              <button
                onClick={() => setPrintScope('all')}
                className={`py-1.5 text-[10px] font-bold rounded-lg transition-all cursor-pointer ${
                  printScope === 'all' ? 'bg-[#007A63] text-white shadow-sm' : 'text-slate-400 hover:text-white'
                }`}
              >
                All Rules ({rules.length})
              </button>
              <button
                onClick={() => setPrintScope('filtered')}
                className={`py-1.5 text-[10px] font-bold rounded-lg transition-all cursor-pointer ${
                  printScope === 'filtered' ? 'bg-[#007A63] text-white shadow-sm' : 'text-slate-400 hover:text-white'
                }`}
              >
                Filtered Only ({filteredRules.length})
              </button>
            </div>
          </div>

          {/* Option 3: Signatures Toggles */}
          <div className="space-y-1.5">
            <label className="text-[10px] font-black text-slate-400 uppercase tracking-wider">Signature Blocks</label>
            <div className="grid grid-cols-2 gap-1 bg-slate-950 p-1 rounded-xl border border-slate-800">
              <button
                onClick={() => setIncludeSignatures(true)}
                className={`py-1.5 text-[10px] font-bold rounded-lg transition-all cursor-pointer ${
                  includeSignatures ? 'bg-[#007A63] text-white shadow-sm' : 'text-slate-400 hover:text-white'
                }`}
              >
                With Signatures
              </button>
              <button
                onClick={() => setIncludeSignatures(false)}
                className={`py-1.5 text-[10px] font-bold rounded-lg transition-all cursor-pointer ${
                  !includeSignatures ? 'bg-[#007A63] text-white shadow-sm' : 'text-slate-400 hover:text-white'
                }`}
              >
                Text Only
              </button>
            </div>
          </div>

          {/* Option 4: Page Fit & Density */}
          <div className="space-y-1.5">
            <label className="text-[10px] font-black text-slate-400 uppercase tracking-wider">Page-Fit / Print Scaling</label>
            <div className="grid grid-cols-3 gap-1 bg-slate-950 p-1 rounded-xl border border-slate-800">
              <button
                onClick={() => setPrintDensity('compact')}
                className={`py-1.5 text-[9px] font-bold rounded-lg transition-all cursor-pointer ${
                  printDensity === 'compact' ? 'bg-[#007A63] text-white shadow-sm' : 'text-slate-400 hover:text-white'
                }`}
                title="Slightly smaller spacing and text to fit within 3 pages"
              >
                Compact (3 Pgs)
              </button>
              <button
                onClick={() => setPrintDensity('super-compact')}
                className={`py-1.5 text-[9px] font-bold rounded-lg transition-all cursor-pointer ${
                  printDensity === 'super-compact' ? 'bg-[#007A63] text-white shadow-sm' : 'text-slate-400 hover:text-white'
                }`}
                title="Ultra tight layout and text to fit within 2 pages"
              >
                Tight (2 Pgs)
              </button>
              <button
                onClick={() => setPrintDensity('standard')}
                className={`py-1.5 text-[9px] font-bold rounded-lg transition-all cursor-pointer ${
                  printDensity === 'standard' ? 'bg-[#007A63] text-white shadow-sm' : 'text-slate-400 hover:text-white'
                }`}
                title="Default layout size, might take 4 pages"
              >
                Standard
              </button>
            </div>
          </div>
        </div>

        {/* Browser Preview Info Box */}
        <div className="flex items-start gap-2.5 bg-blue-950/40 p-3.5 rounded-xl border border-blue-900/40 text-[11px] text-blue-300">
          <span className="text-sm">💡</span>
          <p className="leading-relaxed font-sans">
            <strong>Printing from the AI Studio iframe:</strong> If the print dialog is blank or blocked by browser settings, click the <strong>"Open in New Tab"</strong> button in the top-right corner of your browser screen.
          </p>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 print:hidden">
        {/* Search */}
        <div className="lg:col-span-4 relative">
          <input
            type="text"
            placeholder={lang === 'ta' ? "விதிமுறைகளைத் தேடுங்கள்..." : "Search company rules..."}
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full bg-white border border-slate-300 rounded-xl pl-10 pr-4 py-3 text-xs focus:ring-1 focus:ring-blue-500 focus:border-blue-500 font-medium"
          />
          <Search className="absolute left-3 top-3.5 h-4 w-4 text-slate-400" />
        </div>

        {/* Category buttons */}
        <div className="lg:col-span-8 flex flex-wrap gap-2">
          {categories.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setSelectedCategory(cat.id)}
              className={`px-3 py-2 text-3xs font-black rounded-lg border transition-all ${
                selectedCategory === cat.id
                  ? 'bg-blue-900 border-blue-950 text-white shadow-xs'
                  : 'bg-white border-slate-200 text-slate-600 hover:text-slate-800 hover:bg-slate-50'
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>
      </div>

      <section className="bg-white border border-slate-200 rounded-xl p-4 space-y-3 print:hidden">
        <h3 className="text-xs font-black text-slate-800">Add a rule</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          <textarea aria-label="Rule text in Tamil" value={newRuleText} onChange={(event) => setNewRuleText(event.target.value)} placeholder="Rule text in Tamil" className="min-h-20 px-3 py-2 text-xs border border-slate-300 rounded-lg" />
          <textarea aria-label="Rule text in English" value={newRuleTextEn} onChange={(event) => setNewRuleTextEn(event.target.value)} placeholder="Rule text in English" className="min-h-20 px-3 py-2 text-xs border border-slate-300 rounded-lg" />
        </div>
        <div className="flex flex-wrap gap-2 items-center">
          <select aria-label="Rule category" value={newRuleCategory} onChange={(event) => setNewRuleCategory(event.target.value as RuleRecord['category'])} className="px-3 py-2 text-xs border border-slate-300 rounded-lg">
            {categories.filter((category) => category.id !== 'all').map((category) => <option key={category.id} value={category.id}>{category.label}</option>)}
          </select>
          <select aria-label="Rule severity" value={newRuleSeverity} onChange={(event) => setNewRuleSeverity(event.target.value as RuleRecord['severity'])} className="px-3 py-2 text-xs border border-slate-300 rounded-lg">
            <option value="info">Info</option>
            <option value="medium">Medium</option>
            <option value="high">High</option>
          </select>
          <button type="button" onClick={handleAddRule} className="inline-flex items-center gap-1.5 px-3 py-2 bg-[#006B57] text-white text-xs font-bold rounded-lg"><Plus className="h-3.5 w-3.5" /> Save to Firebase</button>
          {newRuleError && <p role="alert" className="text-xs text-rose-700">{newRuleError}</p>}
        </div>
      </section>

      {/* Rules list */}
      <div className="space-y-4 print:hidden">
        {filteredRules.length > 0 ? (
          filteredRules.map((rule) => {
            // Severity styles
            let severityBg = 'border-l-blue-600';
            let iconColor = 'text-blue-600 bg-blue-50';

            if (rule.severity === 'high') {
              severityBg = 'border-l-red-600';
              iconColor = 'text-red-700 bg-red-50';
            } else if (rule.severity === 'medium') {
              severityBg = 'border-l-amber-500';
              iconColor = 'text-amber-700 bg-amber-50';
            } else if (rule.category === 'payment') {
              severityBg = 'border-l-emerald-600';
              iconColor = 'text-emerald-700 bg-emerald-50';
            }

            return (
              <div
                key={rule.id}
                className={`bg-white p-5 rounded-xl border border-slate-200 border-l-[6px] ${severityBg} shadow-3xs flex gap-4 transition-all hover:shadow-2xs print:border-l-[4px] print:border-slate-300 print:shadow-none print:p-3 print:rounded-none`}
              >
                <div className={`w-8 h-8 rounded-lg ${iconColor} flex items-center justify-center font-bold text-xs shrink-0 print:border print:border-slate-300`}>
                  {rule.number}
                </div>
                <div className="space-y-2 flex-1">
                  <p className="text-xs font-semibold leading-relaxed text-slate-850 font-sans tracking-wide">
                    {lang === 'ta' ? rule.text : rule.textEn}
                  </p>
                  <div className="flex flex-wrap items-center gap-2 pt-1 print:hidden">
                    <span className="text-[9px] font-black uppercase tracking-wider text-slate-400 bg-slate-100 px-2 py-0.5 rounded">
                      {lang === 'ta' ? rule.categoryLabel : rule.categoryLabelEn}
                    </span>
                    {rule.severity === 'high' && (
                      <span className="text-[9px] font-black uppercase tracking-wider text-red-600 bg-red-50 px-2 py-0.5 rounded border border-red-100">
                        {lang === 'ta' ? 'கண்டிப்பான விதி (Strict)' : 'Strict Rule'}
                      </span>
                    )}
                  </div>
                  <button type="button" aria-label={`Delete rule ${rule.number}`} onClick={() => onUpdateRules(rules.filter((item) => item.id !== rule.id))} className="text-slate-400 hover:text-rose-600 print:hidden">
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            );
          })
        ) : (
          <div className="bg-white p-12 text-center rounded-2xl border border-slate-200 print:hidden">
            <AlertTriangle className="h-8 w-8 text-amber-500 mx-auto mb-3" />
            <p className="text-xs font-bold text-slate-700">
              {rules.length === 0
                ? (lang === 'ta' ? 'Firebase-இல் விதிமுறைகள் எதுவும் சேமிக்கப்படவில்லை.' : 'No rules are saved in Firebase yet.')
                : (lang === 'ta' ? 'தேடலுக்குப் பொருத்தமான விதிமுறைகள் எதுவும் கண்டறியப்படவில்லை.' : 'No matching rules found for the query.')}
            </p>
            <p className="text-[11px] text-slate-400 mt-1">
              {lang === 'ta' ? 'வேறு ஏதேனும் முக்கிய வார்த்தையைத் தேடிப் பாருங்கள்.' : 'Try searching with another keyword.'}
            </p>
          </div>
        )}
      </div>

      {/* Printing Only Layout - Exactly 3 Pages */}
      <div className="hidden print:block font-sans text-xs">
        {(() => {
          const printableRules = printScope === 'all' ? rules : filteredRules;
          // Exact pagination: Page 1 (1 to 10), Page 2 (11 to 20), Page 3 (21 to 29 + photo + signatures)
          const p1Rules = printableRules.slice(0, 10);
          const p2Rules = printableRules.slice(10, 20);
          const p3Rules = printableRules.slice(20);

          const renderLogoHeader = () => (
            <div className="document-title border-b-2 border-slate-900 pb-1.5 mb-2">
              <div className="flex items-center justify-center gap-2 mb-1">
                {customLogo ? (
                  <img src={customLogo} alt="E7 Travels" className="h-8 w-auto max-w-[90px] max-h-8 object-contain shrink-0" referrerPolicy="no-referrer" />
                ) : (
                  <span className="font-black px-1.5 py-0.5 bg-amber-400 border border-slate-900 rounded text-xs">E7</span>
                )}
                <span className="text-[11pt] font-black uppercase tracking-tight text-slate-950">E7 TOURS & TRAVELS</span>
              </div>

              <div className="text-[10pt] font-bold text-slate-900 tracking-wide uppercase">
                {printLang === 'ta' && 'வாகன இணைப்பு மற்றும் ஓட்டுநர்களுக்கான விதிமுறைகள் (Rules & Regulations)'}
                {printLang === 'en' && 'Vehicle Induction & Driver Rules & Regulations'}
                {printLang === 'bilingual' && 'வாகன இணைப்பு & ஓட்டுநர் விதிமுறைகள் / Vehicle Induction & Driver Rules'}
              </div>
            </div>
          );

          const renderRuleRow = (rule: RuleRecord, isPage3 = false) => (
            <div key={rule.id} className={`rule ${isPage3 ? 'page-3-rule' : ''}`}>
              {(printLang === 'ta' || printLang === 'bilingual') && (
                <p className="rule-ta text-slate-950 font-normal">
                  <span className="rule-number font-bold text-slate-950">{rule.number}. </span>
                  {rule.text}
                </p>
              )}
              {(printLang === 'en' || printLang === 'bilingual') && (
                <p className={`rule-en ${printLang === 'en' ? 'text-slate-950' : 'text-slate-700 italic'}`}>
                  {printLang === 'en' && <span className="rule-number font-bold text-slate-950">{rule.number}. </span>}
                  {rule.textEn}
                </p>
              )}
            </div>
          );

          return (
            <>
              {/* PAGE 1: Rules 1 to 10 */}
              <div className="page">
                <div className="page-content">
                  <div>
                    {renderLogoHeader()}
                    <div className="rules-container mt-1">
                      {p1Rules.map((rule) => renderRuleRow(rule))}
                    </div>
                  </div>
                  <div className="page-footer flex justify-between items-center text-[7.5pt] text-slate-500 font-semibold">
                    <span>E7 Travels Official Rules & Regulations • Continued on Page 2</span>
                    <span>Page 1 of 3</span>
                  </div>
                </div>
              </div>

              {/* PAGE 2: Rules 11 to 20 */}
              <div className="page">
                <div className="page-content">
                  <div>
                    {renderLogoHeader()}
                    <div className="rules-container mt-1">
                      {p2Rules.map((rule) => renderRuleRow(rule))}
                    </div>
                  </div>
                  <div className="page-footer flex justify-between items-center text-[7.5pt] text-slate-500 font-semibold">
                    <span>E7 Travels Official Rules & Regulations • Continued on Page 3</span>
                    <span>Page 2 of 3</span>
                  </div>
                </div>
              </div>

              {/* PAGE 3: Rules 21 to 28 + Detailed Owner/Driver info + Photo + Office Use */}
              <div className="page">
                <div className="page-content">
                  <div>
                    {renderLogoHeader()}
                    <div className="rules-container mt-1">
                      {p3Rules.map((rule) => renderRuleRow(rule, true))}
                    </div>
                  </div>

                  {/* Print Verification, Details, Photo & Office Use Section */}
                  <div className="signature-section border-t-2 border-slate-900 pt-1.5 mt-1 space-y-1.5">
                    {includeSignatures && (
                      <>
                        {/* 1. Acceptance Declaration */}
                        <div className="bg-slate-100 px-2 py-0.5 rounded border border-slate-300 text-center text-[7.5pt] font-bold text-slate-900">
                          {printLang === 'ta' ? (
                            'மேலே குறிப்பிட்ட அனைத்து விதிமுறைகளையும் நான் முழுமையாகப் படித்து, மனப்பூர்வமாக ஏற்றுக் கொள்கிறேன்.'
                          ) : printLang === 'en' ? (
                            'I have read, understood, and hereby accept all the above mentioned rules and regulations wholeheartedly.'
                          ) : (
                            'மேலே குறிப்பிட்ட அனைத்து விதிமுறைகளையும் நான் மனப்பூர்வமாக ஏற்றுக் கொள்கிறேன். / I hereby accept all the above rules and regulations wholeheartedly.'
                          )}
                        </div>

                        {/* 2. Owner & Driver Comprehensive Details */}
                        <div className="grid grid-cols-2 gap-2 text-[7.5pt]">
                          {/* Owner Details & Bank Details */}
                          <div className="border border-slate-400 p-1.5 rounded bg-slate-50/80 flex flex-col justify-between">
                            <div>
                              <p className="font-bold text-slate-950 border-b border-slate-300 pb-0.5 text-[8pt] uppercase tracking-wide">
                                வாகன உரிமையாளர் & வங்கி விவரங்கள் (Owner & Bank Details)
                              </p>
                              <div className="grid grid-cols-2 gap-x-2 gap-y-1 mt-1 text-[7.2pt] text-slate-800">
                                <div><span className="font-semibold">பெயர் (Name):</span> ________________</div>
                                <div><span className="font-semibold">வண்டி எண் (Vehicle No):</span> ___________</div>
                                <div><span className="font-semibold">தொலைபேசி (Phone):</span> ____________</div>
                                <div><span className="font-semibold">ஆதார் எண் (Aadhaar):</span> ___________</div>
                                <div><span className="font-semibold">வங்கி பெயர் (Bank):</span> ______________</div>
                                <div><span className="font-semibold">கிளை (Branch):</span> _________________</div>
                                <div className="col-span-2"><span className="font-semibold">வங்கிக் கணக்கு எண் (A/C No):</span> _________________________________</div>
                                <div className="col-span-2"><span className="font-semibold">IFSC Code:</span> ______________________ <span className="font-semibold ml-2">UPI ID:</span> ________________</div>
                              </div>
                            </div>
                            <div className="pt-1.5 mt-1 border-t border-slate-300 flex justify-between items-center text-[7pt]">
                              <span>உரிமையாளர் கையொப்பம் (Sign): _________________</span>
                              <span>தேதி (Date): ___________</span>
                            </div>
                          </div>

                          {/* Driver Details & License Info */}
                          <div className="border border-slate-400 p-1.5 rounded bg-slate-50/80 flex flex-col justify-between">
                            <div>
                              <p className="font-bold text-slate-950 border-b border-slate-300 pb-0.5 text-[8pt] uppercase tracking-wide">
                                வாகன ஓட்டுநர் விவரங்கள் (Driver Details & License)
                              </p>
                              <div className="grid grid-cols-2 gap-x-2 gap-y-1 mt-1 text-[7.2pt] text-slate-800">
                                <div><span className="font-semibold">பெயர் (Name):</span> ________________</div>
                                <div><span className="font-semibold">தொலைபேசி (Mobile):</span> ____________</div>
                                <div><span className="font-semibold">ஓட்டுநர் உரிம எண் (DL No):</span> _______</div>
                                <div><span className="font-semibold">DL காலாவதி (Expiry):</span> ___________</div>
                                <div><span className="font-semibold">ஆதார் எண் (Aadhaar):</span> ___________</div>
                                <div><span className="font-semibold">இரத்த வகை (Blood Grp):</span> _________</div>
                                <div className="col-span-2"><span className="font-semibold">முகவரி (Address):</span> _____________________________________________</div>
                                <div className="col-span-2"><span className="font-semibold">அவசர தொடர்பு (Emergency Contact):</span> __________________________</div>
                              </div>
                            </div>
                            <div className="pt-1.5 mt-1 border-t border-slate-300 flex justify-between items-center text-[7pt]">
                              <span>ஓட்டுநர் கையொப்பம் (Sign): ___________________</span>
                              <span>தேதி (Date): ___________</span>
                            </div>
                          </div>
                        </div>

                        {/* 3. Photos (Owner & Driver) + Office Use Section */}
                        <div className="grid grid-cols-4 gap-2 text-[7.2pt]">
                          {/* Owner Passport Photo Box */}
                          <div className="border border-slate-400 p-1 rounded bg-slate-50/80 flex flex-col items-center justify-between text-center">
                            <p className="font-bold text-slate-900 text-[7pt] border-b border-slate-300 pb-0.5 w-full">
                              உரிமையாளர் புகைப்படம் (Owner Photo)
                            </p>
                            <div className="w-[25mm] h-[30mm] my-0.5 border border-dashed border-slate-500 rounded flex flex-col items-center justify-center p-0.5 bg-white text-slate-400">
                              <span className="text-[10px]">📷</span>
                              <span className="text-[6pt] font-bold text-slate-600 uppercase mt-0.5">PASTE PHOTO</span>
                              <span className="text-[5pt] text-slate-400">உரிமையாளர் படம்</span>
                            </div>
                            <p className="text-[6pt] text-slate-600 font-medium">Passport Size</p>
                          </div>

                          {/* Driver Passport Photo Box */}
                          <div className="border border-slate-400 p-1 rounded bg-slate-50/80 flex flex-col items-center justify-between text-center">
                            <p className="font-bold text-slate-900 text-[7pt] border-b border-slate-300 pb-0.5 w-full">
                              ஓட்டுநர் புகைப்படம் (Driver Photo)
                            </p>
                            <div className="w-[25mm] h-[30mm] my-0.5 border border-dashed border-slate-500 rounded flex flex-col items-center justify-center p-0.5 bg-white text-slate-400">
                              <span className="text-[10px]">📷</span>
                              <span className="text-[6pt] font-bold text-slate-600 uppercase mt-0.5">PASTE PHOTO</span>
                              <span className="text-[5pt] text-slate-400">ஓட்டுநர் படம்</span>
                            </div>
                            <p className="text-[6pt] text-slate-600 font-medium">Passport Size</p>
                          </div>

                          {/* Office Use & Document Verification */}
                          <div className="col-span-2 border border-slate-400 p-1.5 rounded bg-slate-50/80 flex flex-col justify-between">
                            <div>
                              <div className="flex justify-between items-center border-b border-slate-300 pb-0.5">
                                <span className="font-black text-slate-950 uppercase text-[7.5pt]">E7 TOURS & TRAVELS - FOR OFFICE USE ONLY</span>
                                <span className="text-[6.5pt] font-semibold text-slate-600 italic">அலுவலக சரிபார்ப்பு</span>
                              </div>
                              <div className="grid grid-cols-2 gap-x-2 gap-y-0.5 mt-1 text-[6.8pt] text-slate-800">
                                <div><span className="font-semibold">இன்டக்ஷன் தேதி (Induction):</span> ________</div>
                                <div><span className="font-semibold">ஜிபிஎஸ் எண் (GPS ID):</span> ____________</div>
                                <div><span className="font-semibold">பிணைப்பு தொகை (Caution Dep):</span> _____</div>
                                <div><span className="font-semibold">ரசீது எண் (Receipt No):</span> ___________</div>
                                <div className="col-span-2 pt-0.5">
                                  <span className="font-semibold">ஆவணங்கள் (Verified): </span>
                                  <span className="text-[6.2pt] text-slate-700 font-medium">
                                    [ ] RC &nbsp; [ ] Ins &nbsp; [ ] FC &nbsp; [ ] Permit &nbsp; [ ] DL &nbsp; [ ] Aadhaar &nbsp; [ ] Passbook
                                  </span>
                                </div>
                              </div>
                            </div>

                            <div className="grid grid-cols-2 gap-2 pt-1 border-t border-slate-300 text-[6.5pt]">
                              <div>
                                <p className="font-semibold text-slate-700">சரிபார்த்தவர் (Verified By):</p>
                                <p className="mt-2 text-slate-500 font-medium">மேற்பார்வையாளர் கையொப்பம்</p>
                              </div>
                              <div className="text-right">
                                <p className="font-bold text-slate-950 uppercase">Authorized Signatory</p>
                                <p className="mt-2 text-slate-500 font-medium">(Office Seal & Sign)</p>
                              </div>
                            </div>
                          </div>
                        </div>
                      </>
                    )}

                    <div className="page-footer flex justify-between items-center text-[7.5pt] text-slate-500 font-semibold mt-1">
                      <span>E7 Travels Official Rules & Regulations • End of Document</span>
                      <span>Page 3 of 3</span>
                    </div>
                  </div>
                </div>
              </div>
            </>
          );
        })()}
      </div>

    </div>
  );
}
