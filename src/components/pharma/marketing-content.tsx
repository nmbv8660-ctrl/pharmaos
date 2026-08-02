'use client';

/**
 * ============================================================
 * Marketing/Onboarding Content Component
 * ============================================================
 * Three tabs in one page: Screenshots, Help Guide, About Us.
 * Used in TWO places:
 *   1. Pre-signup landing page (new visitors see this FIRST)
 *   2. In-app info modal (top-right ? icon, after login)
 *
 * VISUAL-LAYER ONLY — does NOT touch any business logic.
 * ============================================================
 */

import React, { useState } from 'react';
import {
  Bot, ShoppingCart, Upload, Sparkles, BookOpen, Mail, Phone,
  TrendingUp, Package, CheckCircle, Heart, Target, Eye, Award,
  Image as ImageIcon, HelpCircle, Info, X, ArrowRight
} from 'lucide-react';

type ContentTab = 'screenshots' | 'help' | 'about';

export function MarketingContent({ compact = false }: { compact?: boolean }) {
  const [activeTab, setActiveTab] = useState<ContentTab>('screenshots');

  return (
    <div className={compact ? 'space-y-4' : 'space-y-6'}>
      {/* Tab Switcher */}
      <div className="flex gap-1 p-1 bg-slate-950/60 rounded-xl border border-slate-800">
        <TabButton active={activeTab === 'screenshots'} onClick={() => setActiveTab('screenshots')} icon={ImageIcon} label="Screenshots" />
        <TabButton active={activeTab === 'help'} onClick={() => setActiveTab('help')} icon={BookOpen} label="Help Guide" />
        <TabButton active={activeTab === 'about'} onClick={() => setActiveTab('about')} icon={Info} label="About Us" />
      </div>

      {/* Tab Content */}
      {activeTab === 'screenshots' && <ScreenshotsTab />}
      {activeTab === 'help' && <HelpGuideTab />}
      {activeTab === 'about' && <AboutUsTab />}
    </div>
  );
}

function TabButton({ active, onClick, icon: Icon, label }: { active: boolean; onClick: () => void; icon: any; label: string }) {
  return (
    <button
      onClick={onClick}
      className={`flex-1 flex items-center justify-center gap-1.5 py-2 rounded-lg text-xs font-bold cursor-pointer transition-all ${
        active ? 'bg-brand text-[#050a15] shadow-[0_0_10px_rgba(2,195,154,0.2)]' : 'text-slate-400 hover:text-slate-200'
      }`}
    >
      <Icon className="h-3.5 w-3.5" /> {label}
    </button>
  );
}

// ============================================================
// SCREENSHOTS TAB
// ============================================================
function ScreenshotsTab() {
  const screenshots = [
    { title: 'Dashboard', desc: 'Sales, stock, profit ek nazar mein', icon: TrendingUp, color: 'text-brand' },
    { title: 'POS Cashier Billing', desc: 'Fast billing with barcode + udhaar', icon: ShoppingCart, color: 'text-amber-400' },
    { title: 'Bulk Processor', desc: '300+ items CSV se upload, AI matching', icon: Upload, color: 'text-purple-400' },
    { title: 'AI Agents Hub', desc: 'Invoice Parser, Stock Advisor, Bulk Upload', icon: Bot, color: 'text-sky-400' },
    { title: 'AI Store Manager', desc: '4 AI roles: Manager, Doctor, Researcher, Pharmacist', icon: Sparkles, color: 'text-pink-400' },
    { title: 'Medicine Formulary', desc: '23,586 products + inline price editing', icon: Package, color: 'text-green-400' },
    { title: 'Sales Insights (Oracle)', desc: 'Natural Urdu mein business sawal jawab', icon: TrendingUp, color: 'text-indigo-400' },
    { title: 'Multi-Branch Management', desc: 'Har branch ka stock alag se track', icon: Package, color: 'text-orange-400' },
    { title: 'Expiry Alerts (4-Window)', desc: '30/60/90/150 days pehle alert', icon: CheckCircle, color: 'text-red-400' },
    { title: 'Udhaar (Customer Credit)', desc: 'Credit-limit tracking + reminders', icon: ShoppingCart, color: 'text-teal-400' },
    { title: 'Conversion Factor Engine', desc: '1 Box = kitni tablets? AI khud guess', icon: Sparkles, color: 'text-violet-400' },
    { title: 'Category-Based Icons', desc: 'Tablet/Syrup/Injection icons for quick ID', icon: Package, color: 'text-cyan-400' },
  ];

  return (
    <div className="space-y-3">
      <div className="text-center py-4">
        <h2 className="text-lg font-bold text-slate-100 mb-1">Feature Screenshots</h2>
        <p className="text-xs text-slate-400">12 key features jo PharmaOS offer karta hai</p>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
        {screenshots.map((s, i) => {
          const Icon = s.icon;
          return (
            <div key={i} className="bg-slate-950/50 border border-slate-800 rounded-lg p-4 hover:border-brand/30 transition-colors">
              <div className={`bg-slate-900 rounded-lg h-32 flex items-center justify-center mb-3 border border-slate-800`}>
                <Icon className={`h-12 w-12 ${s.color} opacity-80`} />
              </div>
              <h3 className="text-sm font-bold text-slate-200 mb-1">{s.title}</h3>
              <p className="text-[11px] text-slate-500 leading-relaxed">{s.desc}</p>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ============================================================
// HELP GUIDE TAB
// ============================================================
function HelpGuideTab() {
  const guides = [
    {
      title: '1. Login / Registration',
      icon: BookOpen,
      steps: [
        'Store PIN daalein (registration ke waqt set kiya tha)',
        'Apna role select karein: Owner (full access), Manager, ya Seller',
        'Email + password daalein → Login',
        'Pehli baar register karne par 7-din free trial milti hai',
      ],
    },
    {
      title: '2. Bulk Processor (CSV Upload)',
      icon: Upload,
      steps: [
        'AI Agents Hub → Bulk Upload tab kholain',
        'Paste Text/CSV mein data daalein: name,price,stock,expiry',
        'Parse Text → Process Items click karein',
        'AI khud matching karta hai — 75%+ match = UPDATE, kam = NEW',
        'Conversion Factor dialog mein 1 Box = kitni units set karein',
        'Icon category bhi select karein (Tablet/Syrup/Injection waghera)',
      ],
    },
    {
      title: '3. POS Cashier Billing',
      icon: ShoppingCart,
      steps: [
        'POS Cashier Billing page kholain',
        'Search bar mein medicine naam likhein (ya barcode scan karein)',
        'Product card par click karein → cart mein add ho jayega',
        'Quantity, discount set karein',
        'Payment method choose karein: Cash, Card, UPI, ya Credit (Udhaar)',
        'Complete Sale → invoice generate ho jayega',
        'Offline ho to sale local save hoti hai, internet aane par sync',
      ],
    },
    {
      title: '4. AI Agents Hub',
      icon: Bot,
      steps: [
        'AI Agents Hub mein 3 agents hain: Invoice Parser, Bulk Upload, Stock Advisor',
        'Invoice Parser: Single invoice text paste karein → AI medicines extract karta hai',
        'Stock Advisor: Low-stock items ke liye reorder plan chat karein',
        'Sab AI features Roman Urdu mein jawab dete hain',
        'Internet required — offline par disabled',
      ],
    },
    {
      title: '5. Medicine Formulary',
      icon: Package,
      steps: [
        'Medicine Formulary page mein 23,586 products maujood hain',
        'Search bar mein naam likhein — 3-layer search (exact → word → fuzzy)',
        'Har product ke saath category icon (Tablet/Syrup/Injection waghera)',
        'Price par click karein → inline edit karein, Enter se save',
        'Stock par click karein → adjust karein',
        'AI Price Estimator se blank prices auto-fill karein',
      ],
    },
    {
      title: '6. AI Store Manager',
      icon: Sparkles,
      steps: [
        'AI Store Manager mein 4 roles hain: Manager, Doctor, Researcher, Pharmacist',
        'Manager: Business insights — sales, stock, profit sawal jawab',
        'Doctor: Clinical advice — drug interactions, dosage, emergencies',
        'Researcher: Pharmacology, evidence, ML architecture',
        'Pharmacist: OTC advice, patient counseling, DDI screening',
        'Har role Roman Urdu mein professional jawab deta hai',
      ],
    },
  ];

  return (
    <div className="space-y-3">
      <div className="text-center py-4">
        <h2 className="text-lg font-bold text-slate-100 mb-1">Help Guide</h2>
        <p className="text-xs text-slate-400">Step-by-step guide har major feature ke liye</p>
      </div>
      <div className="space-y-4">
        {guides.map((g, i) => {
          const Icon = g.icon;
          return (
            <div key={i} className="bg-slate-950/50 border border-slate-800 rounded-lg p-4">
              <div className="flex items-center gap-2 mb-3">
                <Icon className="h-5 w-5 text-brand" />
                <h3 className="text-sm font-bold text-slate-200">{g.title}</h3>
              </div>
              <ol className="space-y-1.5 pl-3">
                {g.steps.map((step, j) => (
                  <li key={j} className="text-xs text-slate-400 flex items-start gap-2">
                    <span className="text-brand font-mono text-[10px] mt-0.5">{j + 1}.</span>
                    <span className="leading-relaxed">{step}</span>
                  </li>
                ))}
              </ol>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ============================================================
// ABOUT US TAB
// ============================================================
function AboutUsTab() {
  return (
    <div className="space-y-5">
      <div className="text-center py-4">
        <div className="inline-flex bg-brand/10 p-4 rounded-2xl text-brand border border-brand/20 mb-3">
          <Bot className="h-10 w-10" />
        </div>
        <h2 className="text-xl font-bold text-slate-100">Pharma<span className="text-brand">OS</span></h2>
        <p className="text-xs text-slate-400 mt-1">AI-Powered Medical Store Management System</p>
      </div>

      {/* Story */}
      <div className="bg-slate-950/50 border border-slate-800 rounded-lg p-4">
        <h3 className="text-sm font-bold text-slate-200 mb-2 flex items-center gap-2">
          <BookOpen className="h-4 w-4 text-brand" /> Hamari Kahani
        </h3>
        <p className="text-xs text-slate-400 leading-relaxed">
          PharmaOS Pakistan ki pharmacies ke liye banaya gaya hai. Hamne dekha ke
          pharmacy owners manual ledgers, Excel sheets, ya expensive software use
          karte hain jo slow aur complicated hain. Hamne ek aisa system banana chahte
          hain jo Roman Urdu mein baat kare, AI se medicines match kare, aur har
          pharmacy owner — chahe computer literate ho ya nahi — asani se use kar sake.
        </p>
      </div>

      {/* Mission */}
      <div className="bg-slate-950/50 border border-slate-800 rounded-lg p-4">
        <h3 className="text-sm font-bold text-slate-200 mb-2 flex items-center gap-2">
          <Target className="h-4 w-4 text-brand" /> Hamara Mission
        </h3>
        <p className="text-xs text-slate-400 leading-relaxed">
          Pakistan ki har pharmacy — chhoti ho ya bari — ko AI-powered tools dena,
          taake wo apni sales barhayen, stock losses kam karein, aur customers ko
          behtar service de sakein. Technology accessible honi chahiye, sirf ameer
          stores ke liye nahi.
        </p>
      </div>

      {/* Values */}
      <div className="bg-slate-950/50 border border-slate-800 rounded-lg p-4">
        <h3 className="text-sm font-bold text-slate-200 mb-2 flex items-center gap-2">
          <Heart className="h-4 w-4 text-brand" /> Hamari Values
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
          <ValueItem text="Simplicity — har koi use kar sake" />
          <ValueItem text="Affordability — har pharmacy ke liye" />
          <ValueItem text="AI-Powered — smart, fast, accurate" />
          <ValueItem text="Local Language — Roman Urdu native" />
          <ValueItem text="Offline-First — bina internet bhi kaam kare" />
          <ValueItem text="Data Safety — cloud sync, koi data loss nahi" />
        </div>
      </div>

      {/* Why Us */}
      <div className="bg-slate-950/50 border border-slate-800 rounded-lg p-4">
        <h3 className="text-sm font-bold text-slate-200 mb-2 flex items-center gap-2">
          <Award className="h-4 w-4 text-brand" /> Hum Kyun?
        </h3>
        <div className="space-y-1.5">
          <ValueItem text="23,586 medicines ka pre-loaded catalog" />
          <ValueItem text="AI Bulk Processor — 300+ items ek click mein" />
          <ValueItem text="4 AI roles: Manager, Doctor, Researcher, Pharmacist" />
          <ValueItem text="Multi-branch support — har branch ka stock alag" />
          <ValueItem text="POS + Inventory + Formulary + AI = ek platform" />
          <ValueItem text="7-din free trial — koi credit card nahi" />
        </div>
      </div>

      {/* Testimonials */}
      <div className="bg-slate-950/50 border border-slate-800 rounded-lg p-4">
        <h3 className="text-sm font-bold text-slate-200 mb-3 flex items-center gap-2">
          <Sparkles className="h-4 w-4 text-brand" /> Testimonials
        </h3>
        <div className="space-y-3">
          <Testimonial name="Ahmed Raza" store="MediCare Pharmacy, Lahore" text="Bulk Processor ne meri 3 din ki kaam 30 minute mein kar diya. 500 medicines CSV se upload!" />
          <Testimonial name="Fatima Khan" store="City Pharmacy, Karachi" text="AI Store Manager se apni sales aur stock ka hal puch leti hoon. Roman Urdu mein jawab milta hai." />
          <Testimonial name="Bilal Ahmed" store="HealthPlus Pharmacy, Islamabad" text="Multi-branch feature se 3 branches ka stock ek hi screen se manage karta hoon." />
        </div>
      </div>

      {/* Contact */}
      <div className="bg-slate-950/50 border border-slate-800 rounded-lg p-4">
        <h3 className="text-sm font-bold text-slate-200 mb-3 flex items-center gap-2">
          <Mail className="h-4 w-4 text-brand" /> Contact Us
        </h3>
        <div className="space-y-2">
          <a href="mailto:jouna863@gmail.com" className="flex items-center gap-2 text-xs text-slate-400 hover:text-brand transition-colors">
            <Mail className="h-3.5 w-3.5" /> jouna863@gmail.com
          </a>
          <a href="tel:+923494117212" className="flex items-center gap-2 text-xs text-slate-400 hover:text-brand transition-colors">
            <Phone className="h-3.5 w-3.5" /> +92 349 4117212
          </a>
        </div>
      </div>
    </div>
  );
}

function ValueItem({ text }: { text: string }) {
  return (
    <div className="flex items-start gap-2">
      <CheckCircle className="h-3.5 w-3.5 text-brand flex-shrink-0 mt-0.5" />
      <span className="text-xs text-slate-400">{text}</span>
    </div>
  );
}

function Testimonial({ name, store, text }: { name: string; store: string; text: string }) {
  return (
    <div className="bg-slate-900/50 border border-slate-800 rounded-lg p-3">
      <p className="text-xs text-slate-300 italic mb-2">"{text}"</p>
      <div className="flex items-center gap-2">
        <div className="bg-brand/10 text-brand border border-brand/20 rounded-full w-7 h-7 flex items-center justify-center text-[10px] font-bold">
          {name.charAt(0)}
        </div>
        <div>
          <p className="text-[11px] font-bold text-slate-200">{name}</p>
          <p className="text-[9px] text-slate-500">{store}</p>
        </div>
      </div>
    </div>
  );
}
