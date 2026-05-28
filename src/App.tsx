/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useMemo } from 'react';
import { 
  Expense, 
  Language, 
  TRANSLATIONS, 
  CATEGORIES, 
  CategoryDetail 
} from './types';
import CategoriesChart from './components/CategoriesChart';
import Calculator from './components/Calculator';
import ExpenseForm from './components/ExpenseForm';
import MergeModal from './components/MergeModal';

import { 
  Plus, 
  LayoutDashboard, 
  ReceiptText, 
  Calculator as CalcIcon, 
  User, 
  Search, 
  Filter, 
  CalendarDays, 
  Trash2, 
  Edit3, 
  Share2, 
  Download, 
  Upload, 
  Globe, 
  Sparkles, 
  PiggyBank, 
  Utensils, 
  ShoppingBag, 
  Car, 
  Tv, 
  HeartPulse, 
  GraduationCap, 
  Coins,
  ChevronRight,
  Github,
  Mail,
  AlertTriangle,
  CheckCircle,
  X,
  FileJson
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

// Maps string name of icon to Lucide component
const IconMap: { [key: string]: React.ComponentType<any> } = {
  Utensils,
  ShoppingBag,
  Car,
  ReceiptText,
  Tv,
  HeartPulse,
  GraduationCap,
  Coins
};

// Beautiful default transactions to show when application is launched for first time
const SAMPLE_EXPENSES: Expense[] = [
  {
    id: 's1',
    description: 'দুপুরের খাবার (ভাত ও কাচ্চি মাংস)',
    amount: 180,
    category: 'food',
    date: new Date().toISOString().split('T')[0],
    notes: 'অফিসের সহকর্মীদের সাথে দুপুরের খাবার'
  },
  {
    id: 's2',
    description: 'রিকশা ভাড়া (বাস স্ট্যান্ড থেকে অফিস)',
    amount: 40,
    category: 'transport',
    date: new Date().toISOString().split('T')[0],
    notes: 'জরুরি যাতায়াত'
  },
  {
    id: 's3',
    description: 'মুদি বাজার ও চাল ডাল ক্রয়',
    amount: 1450,
    category: 'shopping',
    date: new Date(Date.now() - 86400000).toISOString().split('T')[0], // Yesterday
    notes: 'সাপ্তাহিক বাজার'
  },
  {
    id: 's4',
    description: 'বিদ্যুৎ বিল পরিশোধ',
    amount: 850,
    category: 'utilities',
    date: new Date(Date.now() - 172800000).toISOString().split('T')[0], // 2 days ago
    notes: 'মে মাসের বিদ্যুৎ বিল'
  }
];

export default function App() {
  // --- Persistent States ---
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [budget, setBudget] = useState<number>(5000); // Default 5000 ৳
  const [lang, setLang] = useState<Language>('bn'); // Default Bangla

  // --- UI Control States ---
  const [activeTab, setActiveTab] = useState<'dashboard' | 'expenses' | 'calc' | 'profile'>('dashboard');
  const [showFormModal, setShowFormModal] = useState<boolean>(false);
  const [editingExpense, setEditingExpense] = useState<Expense | null>(null);
  const [calcInitialAmount, setCalcInitialAmount] = useState<number | null>(null);
  
  // --- Import workflow states ---
  const [showMergeModal, setShowMergeModal] = useState<boolean>(false);
  const [importedExpenses, setImportedExpenses] = useState<Expense[] | null>(null);

  // --- Filters ---
  const [searchQuery, setSearchQuery] = useState('');
  const [filterCategory, setFilterCategory] = useState('all');
  const [filterMonth, setFilterMonth] = useState(''); // YYYY-MM
  const [filterDate, setFilterDate] = useState(''); // YYYY-MM-DD

  // --- Budget config input state ---
  const [budgetInput, setBudgetInput] = useState('5000');

  // --- Toasts notification state ---
  const [toast, setToast] = useState<{ message: string; type: 'success' | 'info' | 'error' } | null>(null);

  const t = TRANSLATIONS[lang];

  // Helper trigger toast message
  const triggerToast = (message: string, type: 'success' | 'info' | 'error' = 'success') => {
    setToast({ message, type });
    setTimeout(() => {
      setToast(null);
    }, 3000);
  };

  // --- Setup on initial mount ---
  useEffect(() => {
    // 1. Language
    const savedLang = localStorage.getItem('pocket_hisab_lang');
    if (savedLang === 'en' || savedLang === 'bn') {
      setLang(savedLang);
    }

    // 2. Budget
    const savedBudget = localStorage.getItem('pocket_hisab_monthly_budget');
    if (savedBudget) {
      setBudget(Number(savedBudget));
      setBudgetInput(savedBudget);
    }

    // 3. Expenses
    const savedExpenses = localStorage.getItem('pocket_hisab_expenses');
    if (savedExpenses) {
      try {
        setExpenses(JSON.parse(savedExpenses));
      } catch (e) {
        console.error('Failed to parse expenses, using sample records', e);
        setExpenses(SAMPLE_EXPENSES);
        localStorage.setItem('pocket_hisab_expenses', JSON.stringify(SAMPLE_EXPENSES));
      }
    } else {
      // Setup sample expenses so screen isn't empty!
      setExpenses(SAMPLE_EXPENSES);
      localStorage.setItem('pocket_hisab_expenses', JSON.stringify(SAMPLE_EXPENSES));
    }
  }, []);

  // Sync state update to local storage
  const syncExpensesToLocalStorage = (updatedExpenses: Expense[]) => {
    setExpenses(updatedExpenses);
    localStorage.setItem('pocket_hisab_expenses', JSON.stringify(updatedExpenses));
  };

  // Toggle Language Handler
  const toggleLanguage = (selectedLang?: Language) => {
    const nextLang = selectedLang || (lang === 'bn' ? 'en' : 'bn');
    setLang(nextLang);
    localStorage.setItem('pocket_hisab_lang', nextLang);
    triggerToast(nextLang === 'bn' ? 'ভাষা বাংলায় পরিবর্তিত হয়েছে' : 'Language changed to English', 'info');
  };

  // Set Budget Handler
  const handleSaveBudget = () => {
    const parsed = parseFloat(budgetInput);
    if (!isNaN(parsed) && parsed >= 0) {
      setBudget(parsed);
      localStorage.setItem('pocket_hisab_monthly_budget', parsed.toString());
      triggerToast(t.budgetSuccess, 'success');
    }
  };

  // --- CRUD Operations ---
  const handleSaveExpense = (fields: Omit<Expense, 'id'>) => {
    if (editingExpense) {
      // Edit mode
      const updated = expenses.map(exp => 
        exp.id === editingExpense.id ? { ...fields, id: editingExpense.id } : exp
      );
      syncExpensesToLocalStorage(updated);
      triggerToast(lang === 'bn' ? 'খরচের বিবরণ সংশোধন করা হয়েছে।' : 'Expense updated successfully!', 'success');
      setEditingExpense(null);
    } else {
      // Create mode
      const newExpense: Expense = {
        ...fields,
        id: Math.random().toString(36).substring(2, 9)
      };
      
      const updated = [newExpense, ...expenses];
      syncExpensesToLocalStorage(updated);
      triggerToast(lang === 'bn' ? 'নতুন খরচের হিসাব যোগ করা হয়েছে!' : 'Expense added successfully!', 'success');
    }
    setShowFormModal(false);
    setCalcInitialAmount(null);
  };

  const handleEditTrigger = (expense: Expense) => {
    setEditingExpense(expense);
    setCalcInitialAmount(null);
    setShowFormModal(true);
  };

  const handleDeleteExpense = (id: string) => {
    if (window.confirm(t.confirmDelete)) {
      const updated = expenses.filter(exp => exp.id !== id);
      syncExpensesToLocalStorage(updated);
      triggerToast(lang === 'bn' ? 'খরচের হিসাব মুছে ফেলা হয়েছে।' : 'Expense record deleted.', 'error');
    }
  };

  // --- Import Backup Workflow ---
  const triggerImportJSON = (e: React.ChangeEvent<HTMLInputElement>) => {
    const fileReader = new FileReader();
    const file = e.target.files?.[0];
    if (!file) return;

    fileReader.onload = (event) => {
      try {
        const parsed = JSON.parse(event.target?.result as string);
        if (Array.isArray(parsed)) {
          // Validate minimum keys
          const isValid = parsed.every(item => item.description && typeof item.amount === 'number' && item.category && item.date);
          if (isValid) {
            setImportedExpenses(parsed);
            setShowMergeModal(true);
          } else {
            triggerToast(t.importError, 'error');
          }
        } else {
          triggerToast(t.importError, 'error');
        }
      } catch (err) {
        triggerToast(t.importError, 'error');
      }
      // Reset input value to allow uploading same file again
      e.target.value = '';
    };

    fileReader.readAsText(file);
  };

  const handleMergeData = () => {
    if (importedExpenses) {
      // Remove duplicates based on ID or merge based on content
      const existingIds = new Set(expenses.map(e => e.id));
      const formattedImported = importedExpenses.map(item => {
        if (!item.id || existingIds.has(item.id)) {
          return { ...item, id: Math.random().toString(36).substring(2, 9) };
        }
        return item;
      });

      const merged = [...formattedImported, ...expenses];
      // Sort chronologically
      merged.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
      
      syncExpensesToLocalStorage(merged);
      triggerToast(t.importSuccess, 'success');
    }
    setShowMergeModal(false);
    setImportedExpenses(null);
  };

  const handleReplaceData = () => {
    if (importedExpenses) {
      const formattedImported = importedExpenses.map(item => ({
        ...item,
        id: item.id || Math.random().toString(36).substring(2, 9)
      }));
      syncExpensesToLocalStorage(formattedImported);
      triggerToast(t.importSuccess, 'success');
    }
    setShowMergeModal(false);
    setImportedExpenses(null);
  };

  // --- Export Backup Workflow ---
  const exportDataAsJSON = () => {
    try {
      const dataStr = JSON.stringify(expenses, null, 2);
      const dataUri = 'data:application/json;charset=utf-8,'+ encodeURIComponent(dataStr);
      
      const exportFileDefaultName = `pocket_hisab_backup_${new Date().toISOString().split('T')[0]}.json`;
      
      const linkElement = document.createElement('a');
      linkElement.setAttribute('href', dataUri);
      linkElement.setAttribute('download', exportFileDefaultName);
      linkElement.click();
      
      triggerToast(t.exportSuccess, 'success');
    } catch (e) {
      triggerToast('Export failed', 'error');
    }
  };

  // --- Calculator callback ---
  const handleUseCalculatorAmount = (amount: number) => {
    setCalcInitialAmount(amount);
    setEditingExpense(null);
    setShowFormModal(true);
    triggerToast(lang === 'bn' ? `৳${amount} নতুন খরচে যোগ করার জন্য প্রস্তুত!` : `৳${amount} is ready to save!`, 'info');
  };

  // --- Analytics & Aggregations ---
  const currentMonthString = useMemo(() => {
    return new Date().toISOString().substring(0, 7); // YYYY-MM
  }, []);

  // Filter current month expenses for budget calculations
  const currentMonthExpensesTotal = useMemo(() => {
    return expenses
      .filter(exp => exp.date.substring(0, 7) === currentMonthString)
      .reduce((sum, exp) => sum + exp.amount, 0);
  }, [expenses, currentMonthString]);

  // Overall statistics
  const totalSpentAllTime = useMemo(() => {
    return expenses.reduce((sum, exp) => sum + exp.amount, 0);
  }, [expenses]);

  const budgetUsagePercent = useMemo(() => {
    if (budget <= 0) return 0;
    return Math.min((currentMonthExpensesTotal / budget) * 100, 100);
  }, [currentMonthExpensesTotal, budget]);

  const budgetLeft = useMemo(() => {
    return Math.max(budget - currentMonthExpensesTotal, 0);
  }, [budget, currentMonthExpensesTotal]);

  const averageDailySpentCurrentMonth = useMemo(() => {
    const currentMonthExpenses = expenses.filter(exp => exp.date.substring(0, 7) === currentMonthString);
    if (currentMonthExpenses.length === 0) return 0;
    
    // Find unique days recorded in current month or count calendar progress
    const dates = new Set(currentMonthExpenses.map(e => e.date));
    const divisor = dates.size || 1;
    return Math.round(currentMonthExpensesTotal / divisor);
  }, [expenses, currentMonthString, currentMonthExpensesTotal]);

  const highestExpenseCategory = useMemo(() => {
    if (expenses.length === 0) return { category: '', amount: 0 };
    
    const totals: { [key: string]: number } = {};
    expenses.forEach(e => {
      totals[e.category] = (totals[e.category] || 0) + e.amount;
    });

    let maxCat = '';
    let maxAmt = 0;
    Object.entries(totals).forEach(([cat, amt]) => {
      if (amt > maxAmt) {
        maxAmt = amt;
        maxCat = cat;
      }
    });

    const detail = CATEGORIES.find(c => c.id === maxCat);
    return {
      id: maxCat,
      labelBn: detail?.labelBn || 'অন্যান্য',
      labelEn: detail?.labelEn || 'Others',
      amount: maxAmt,
      color: detail?.color || '#6b7280'
    };
  }, [expenses]);


  // --- Filtering Expenses list ---
  const filteredExpenses = useMemo(() => {
    return expenses.filter(exp => {
      const matchSearch = exp.description.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          (exp.notes && exp.notes.toLowerCase().includes(searchQuery.toLowerCase()));
      const matchCategory = filterCategory === 'all' || exp.category === filterCategory;
      const matchMonth = !filterMonth || exp.date.substring(0, 7) === filterMonth;
      const matchDate = !filterDate || exp.date === filterDate;

      return matchSearch && matchCategory && matchMonth && matchDate;
    });
  }, [expenses, searchQuery, filterCategory, filterMonth, filterDate]);

  // Group filtered expenses by Date for Whatsapp/Spotify feed aesthetic
  const groupedExpensesByDate = useMemo(() => {
    const groups: { [key: string]: Expense[] } = {};
    filteredExpenses.forEach(exp => {
      const d = exp.date;
      if (!groups[d]) {
        groups[d] = [];
      }
      groups[d].push(exp);
    });

    // Sort dates descending
    return Object.entries(groups).sort((a, b) => new Date(b[0]).getTime() - new Date(a[0]).getTime());
  }, [filteredExpenses]);

  // Format Date for Group headers (e.g., "Сегодня" / "Today" / custom Bengali formatting)
  const formatDateHeader = (dateStr: string) => {
    const today = new Date().toISOString().split('T')[0];
    const yesterday = new Date(Date.now() - 86400000).toISOString().split('T')[0];

    if (dateStr === today) {
      return lang === 'bn' ? 'আজ (Today)' : 'Today';
    } else if (dateStr === yesterday) {
      return lang === 'bn' ? 'গতকাল (Yesterday)' : 'Yesterday';
    }

    const dateObj = new Date(dateStr);
    return dateObj.toLocaleDateString(lang === 'bn' ? 'bn-BD' : 'en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  // Quick reset all filters
  const resetFilters = () => {
    setSearchQuery('');
    setFilterCategory('all');
    setFilterMonth('');
    setFilterDate('');
  };

  return (
    <div className="flex flex-col h-screen max-w-md mx-auto bg-gray-950 border-x border-gray-900 overflow-hidden relative shadow-2xl" id="mobile-viewport-wrapper">
      
      {/* Toast Overlay */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: -50, scale: 0.9 }}
            animate={{ opacity: 1, y: 16, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.9 }}
            className={`absolute top-4 left-4 right-4 z-50 p-4 rounded-2xl flex items-center gap-3 shadow-2xl border ${
              toast.type === 'success' 
                ? 'bg-emerald-950/90 border-emerald-500/30 text-emerald-300' 
                : toast.type === 'error'
                ? 'bg-red-950/90 border-red-500/30 text-red-300'
                : 'bg-blue-950/90 border-blue-500/30 text-blue-300'
            }`}
          >
            {toast.type === 'success' ? (
              <CheckCircle className="w-5 h-5 shrink-0 text-emerald-400" />
            ) : toast.type === 'error' ? (
              <AlertTriangle className="w-5 h-5 shrink-0 text-red-400" />
            ) : (
              <Sparkles className="w-5 h-5 shrink-0 text-blue-400" />
            )}
            <span className="text-xs font-semibold font-sans leading-tight">{toast.message}</span>
            <button onClick={() => setToast(null)} className="ml-auto text-gray-400 hover:text-white">
              <X className="w-4 h-4" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* FIXED HEADER WITH LOGO & LANG TOGGLE */}
      <header className="px-5 pt-7 pb-4 bg-gray-950/80 backdrop-blur-md border-b border-gray-900 shrink-0 flex items-center justify-between z-10" id="main-header">
        <div className="flex items-center gap-3">
          {/* Logo graphic */}
          <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-emerald-500 to-teal-500 flex items-center justify-center shadow-lg shadow-emerald-500/20">
            <Sparkles className="w-5 h-5 text-gray-950 stroke-[2.5] animate-bounce" />
          </div>
          <div>
            <h1 className="text-lg font-extrabold text-white leading-none font-sans tracking-tight">
              {t.appName}
            </h1>
            <p className="text-[10px] text-emerald-400 font-mono mt-0.5 font-semibold">
              ৳ POCKET BUDGET
            </p>
          </div>
        </div>

        {/* Custom Bangla & English language pills switch */}
        <div className="bg-gray-900 border border-gray-800 rounded-full p-1 flex items-center gap-1" id="language-toggle-pill">
          <button
            onClick={() => toggleLanguage('bn')}
            className={`px-3 py-1 rounded-full text-[11px] font-bold transition-all duration-200 cursor-pointer ${
              lang === 'bn' 
                ? 'bg-gradient-to-r from-emerald-500 to-teal-500 text-gray-950 shadow-md' 
                : 'text-gray-400 hover:text-white'
            }`}
          >
            বাং
          </button>
          <button
            onClick={() => toggleLanguage('en')}
            className={`px-3 py-1 rounded-full text-[11px] font-bold transition-all duration-200 cursor-pointer ${
              lang === 'en' 
                ? 'bg-gradient-to-r from-emerald-500 to-teal-500 text-gray-950 shadow-md' 
                : 'text-gray-400 hover:text-white'
            }`}
          >
            EN
          </button>
        </div>
      </header>

      {/* SCROLLABLE VIEW CONTAINER */}
      <main className="flex-1 overflow-y-auto no-scrollbar pb-24" id="view-scroller">
        
        {/* VIEW 1: DASHBOARD */}
        {activeTab === 'dashboard' && (
          <div className="p-5 space-y-6" id="dashboard-view">
            
            {/* Total spend big card */}
            <div className="bg-gradient-to-br from-emerald-600/30 to-teal-700/20 border border-emerald-500/20 rounded-3xl p-6 relative overflow-hidden" id="dashboard-spend-banner">
              <div className="absolute top-0 right-0 w-24 h-24 bg-emerald-500/10 rounded-full blur-2xl -mr-6 -mt-6 pointer-events-none" />
              
              <div className="flex justify-between items-start mb-2">
                <span className="text-xs text-emerald-300/80 font-semibold font-sans tracking-wider uppercase">
                  {lang === 'bn' ? 'চলতি মাসের মোট খরচ' : 'Spent This Month'}
                </span>
                <span className="text-[10px] bg-emerald-500/20 text-emerald-300 font-mono px-2 py-0.5 rounded-full uppercase border border-emerald-500/20 font-bold">
                  {new Date().toLocaleDateString(lang === 'bn' ? 'bn-BD' : 'en-US', { month: 'long' })}
                </span>
              </div>

              <div className="flex items-baseline gap-1.5 mb-5">
                <span className="text-2xl font-bold text-emerald-300">৳</span>
                <span className="text-4xl font-extrabold font-mono text-white tracking-tight">
                  {currentMonthExpensesTotal.toLocaleString()}
                </span>
              </div>

              {/* Monthly Budget section */}
              <div className="space-y-2 border-t border-emerald-500/10 pt-4">
                <div className="flex justify-between text-xs font-semibold">
                  <span className="text-gray-300 flex items-center gap-1">
                    <PiggyBank className="w-4 h-4 text-emerald-400" />
                    {t.budgetLimit}: ৳{budget.toLocaleString()}
                  </span>
                  <span className={`font-medium ${
                    budgetUsagePercent >= 100 
                      ? 'text-red-400' 
                      : budgetUsagePercent > 80 
                      ? 'text-amber-400' 
                      : 'text-emerald-300'
                  }`}>
                    {budgetUsagePercent.toFixed(1)}%
                  </span>
                </div>

                {/* Progress bar */}
                <div className="w-full h-2.5 bg-gray-950/80 rounded-full overflow-hidden border border-gray-900">
                  <div 
                    className={`h-full rounded-full transition-all duration-500 ${
                      budgetUsagePercent >= 100 
                        ? 'bg-gradient-to-r from-red-500 to-rose-500' 
                        : budgetUsagePercent > 80 
                        ? 'bg-gradient-to-r from-amber-500 to-orange-500' 
                        : 'bg-gradient-to-r from-emerald-400 to-teal-400'
                    }`}
                    style={{ width: `${budgetUsagePercent}%` }}
                  />
                </div>

                {/* Status indicator alerts */}
                <div className="flex justify-between items-center text-[10px] pt-1">
                  <span className="text-gray-400">
                    {t.budgetLeft}: <span className="font-bold text-gray-200">৳{budgetLeft.toLocaleString()}</span>
                  </span>
                  
                  {budgetUsagePercent >= 100 ? (
                    <span className="text-red-400 flex items-center gap-1 font-bold animate-pulse">
                      <AlertTriangle className="w-3.5 h-3.5" />
                      {t.budgetStatusExceeded}
                    </span>
                  ) : budgetUsagePercent > 80 ? (
                    <span className="text-amber-400 flex items-center gap-1 font-bold">
                      <AlertTriangle className="w-3.5 h-3.5" />
                      {t.budgetStatusWarning}
                    </span>
                  ) : (
                    <span className="text-emerald-400 font-bold">
                      ✓ {t.budgetStatusSafe}
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* QUICK SUMMARY GRID ("something is missing") */}
            <div className="grid grid-cols-2 gap-4" id="stats-dashboard-grid">
              
              {/* Daily average */}
              <div className="bg-gray-900/60 border border-gray-800/85 rounded-2xl p-4 flex flex-col justify-between">
                <div>
                  <span className="text-[10px] text-gray-400 font-bold font-sans uppercase">
                    {t.averageDaily}
                  </span>
                  <div className="text-xl font-bold text-white font-mono mt-1">
                    ৳{averageDailySpentCurrentMonth.toLocaleString()}
                  </div>
                </div>
                <div className="text-[9px] text-emerald-400/80 mt-2 font-mono">
                  {lang === 'bn' ? '*রেকর্ডকৃত দিন ভিত্তিক' : '*Based on active logs'}
                </div>
              </div>

              {/* Highest category */}
              <div className="bg-gray-900/60 border border-gray-800/85 rounded-2xl p-4 flex flex-col justify-between">
                <div>
                  <span className="text-[10px] text-gray-400 font-bold font-sans uppercase">
                    {t.highestCategory}
                  </span>
                  <div className="text-sm font-extrabold text-white truncate mt-1.5 flex items-center gap-1.5">
                    <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: highestExpenseCategory.color }} />
                    {expenses.length > 0 
                      ? (lang === 'bn' ? highestExpenseCategory.labelBn : highestExpenseCategory.labelEn) 
                      : (lang === 'bn' ? 'ডাটা নেই' : 'No logs')
                    }
                  </div>
                </div>
                <div className="text-[10px] font-mono text-gray-300 mt-2">
                  ৳{highestExpenseCategory.amount.toLocaleString()}
                </div>
              </div>

            </div>

            {/* Category Donut chart */}
            <CategoriesChart expenses={expenses} lang={lang} />

            {/* RECENT EXPENSES PREVIEW CONTAINER */}
            <div className="space-y-3" id="recent-expenses-preview">
              <div className="flex items-center justify-between">
                <h3 className="font-extrabold text-base text-gray-200 font-sans flex items-center gap-1.5">
                  <ReceiptText className="w-4.5 h-4.5 text-gray-400" />
                  {t.recentExpenses}
                </h3>
                <button
                  id="btn-goto-all-expenses"
                  onClick={() => setActiveTab('expenses')}
                  className="text-xs text-emerald-400 hover:text-emerald-300 flex items-center font-bold"
                >
                  {lang === 'bn' ? 'সব দেখুন' : 'View All'}
                  <ChevronRight className="w-3.5 h-3.5 ml-0.5" />
                </button>
              </div>

              {/* Stack items */}
              <div className="space-y-2.5">
                {expenses.length === 0 ? (
                  <div className="bg-gray-900/40 border border-gray-800/80 rounded-2xl p-6 text-center text-xs text-gray-500 font-light">
                    {t.noRecentExpenses}
                  </div>
                ) : (
                  expenses.slice(0, 5).map((exp) => {
                    const catDetail = CATEGORIES.find(c => c.id === exp.category) || CATEGORIES[CATEGORIES.length - 1];
                    const IconComponent = IconMap[catDetail.iconName] || Coins;
                    return (
                      <div 
                        key={exp.id}
                        className="bg-gray-900/40 border border-gray-800/80 rounded-[1.25rem] p-3 flex items-center justify-between hover:border-gray-700 transition-all duration-200"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          {/* Visual color bubble */}
                          <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${catDetail.accentColor}`}>
                            <IconComponent className="w-4.5 h-4.5" />
                          </div>
                          <div className="min-w-0">
                            <h4 className="text-xs font-semibold text-gray-200 truncate font-sans">
                              {exp.description}
                            </h4>
                            <div className="flex items-center gap-2 mt-0.5">
                              <span className="text-[9px] text-gray-500 font-mono">
                                {exp.date}
                              </span>
                              {exp.notes && (
                                <span className="text-[9px] text-emerald-400 shrink-0 font-sans truncate max-w-28">
                                  • {exp.notes}
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                        <div className="text-right shrink-0">
                          <span className="text-sm font-bold font-mono text-gray-100">
                            ৳{exp.amount.toLocaleString()}
                          </span>
                        </div>
                      </div>
                    );
                  })
                )}
              </div>
            </div>

          </div>
        )}

        {/* VIEW 2: ALL EXPENSES LIST */}
        {activeTab === 'expenses' && (
          <div className="p-5 space-y-4" id="all-expenses-view">
            
            {/* SEARCH AND FILTERS CARD */}
            <div className="bg-gray-900/60 border border-gray-800/80 rounded-3xl p-4 space-y-3 shadow-xl" id="expenses-filter-panel">
              {/* Search Bar */}
              <div className="relative">
                <Search className="w-4 h-4 text-gray-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  id="input-filter-search"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder={t.searchPlaceholder}
                  className="w-full bg-gray-950 border border-gray-800 rounded-xl py-2.5 pl-10 pr-4 text-xs text-gray-100 placeholder-gray-600 focus:outline-none focus:ring-1 focus:ring-emerald-500/40 transition-all font-sans"
                />
                {searchQuery && (
                  <button onClick={() => setSearchQuery('')} className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-500 hover:text-white text-xs">
                    Clear
                  </button>
                )}
              </div>

              <div className="grid grid-cols-2 gap-2">
                {/* Category select filter */}
                <div className="flex flex-col gap-1">
                  <span className="text-[10px] text-gray-400 font-bold flex items-center gap-1">
                    <Filter className="w-3 h-3 text-gray-500" />
                    {t.category}
                  </span>
                  <select
                    id="select-filter-category"
                    value={filterCategory}
                    onChange={(e) => setFilterCategory(e.target.value)}
                    className="w-full bg-gray-950 border border-gray-800 rounded-xl py-2 px-3 text-xs text-gray-300 focus:outline-none focus:ring-1 focus:ring-emerald-500/40 font-sans"
                  >
                    <option value="all">{t.allCategories}</option>
                    {CATEGORIES.map(cat => (
                      <option key={cat.id} value={cat.id}>
                        {lang === 'bn' ? cat.labelBn : cat.labelEn}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Calendar month filter picker */}
                <div className="flex flex-col gap-1">
                  <span className="text-[10px] text-gray-400 font-bold flex items-center gap-1">
                    <CalendarDays className="w-3 h-3 text-gray-500" />
                    {t.filterByMonth}
                  </span>
                  <input
                    type="month"
                    id="input-filter-month"
                    value={filterMonth}
                    onChange={(e) => setFilterMonth(e.target.value)}
                    className="w-full bg-gray-950 border border-gray-800 rounded-xl py-1.5 px-3 text-xs text-gray-300 focus:outline-none focus:ring-1 focus:ring-emerald-500/40 font-mono"
                  />
                </div>
              </div>

              {/* Option to clear all filters if active */}
              {(searchQuery || filterCategory !== 'all' || filterMonth || filterDate) && (
                <button
                  id="btn-reset-filters"
                  onClick={resetFilters}
                  className="w-full bg-gray-950 text-gray-400 border border-gray-800/80 hover:bg-gray-800 hover:text-white py-1.5 rounded-xl text-[10px] font-bold transition-all duration-200"
                >
                  {lang === 'bn' ? 'সব ফিল্টার বাতিল মুছুন' : 'Reset All Filters'}
                </button>
              )}
            </div>

            {/* STATS HEADER FOR FILTERED RESULTS */}
            <div className="flex items-center justify-between px-1">
              <span className="text-xs text-gray-400 font-sans">
                {lang === 'bn' ? 'ফলাফল: ' : 'Results: '}
                <span className="font-extrabold text-emerald-400 font-mono">{filteredExpenses.length}</span> {t.matchingResults}
              </span>
              <span className="text-xs text-gray-400 font-sans">
                {t.totalFiltered}: <span className="font-extrabold text-emerald-400 font-mono">৳{filteredExpenses.reduce((sum, e) => sum + e.amount, 0).toLocaleString()}</span>
              </span>
            </div>

            {/* GROUPED TRANSACTIONS FEED (Spotify/Whatsapp aesthetic) */}
            <div className="space-y-4" id="grouped-transactions-column">
              {groupedExpensesByDate.length === 0 ? (
                <div className="bg-gray-900/40 border border-gray-800 rounded-3xl p-12 text-center text-xs text-gray-500 font-light space-y-4" id="no-matching-expenses">
                  <ReceiptText className="w-12 h-12 stroke-[1] text-gray-650 mx-auto animate-pulse" />
                  <p>{t.noExpenses}</p>
                </div>
              ) : (
                groupedExpensesByDate.map(([date, items]) => (
                  <div key={date} className="space-y-2">
                    {/* Date Subheader */}
                    <div className="sticky top-0 bg-gray-950 py-1.5 z-2 text-[10px] text-gray-400 font-bold font-sans tracking-wide border-b border-gray-900 flex justify-between items-center">
                      <span>{formatDateHeader(date)}</span>
                      <span className="text-slate-500 font-mono mr-1">
                        ৳{items.reduce((sum, e) => sum + e.amount, 0).toLocaleString()}
                      </span>
                    </div>

                    {/* Sub-items block */}
                    <div className="space-y-2">
                      {items.map((exp) => {
                        const catDetail = CATEGORIES.find(c => c.id === exp.category) || CATEGORIES[CATEGORIES.length - 1];
                        const IconComponent = IconMap[catDetail.iconName] || Coins;
                        return (
                          <div 
                            key={exp.id}
                            className="bg-gray-900/40 border border-gray-800/60 rounded-2xl p-3.5 flex items-center justify-between hover:border-gray-700/80 group transition-all duration-200"
                            id={`expense-row-${exp.id}`}
                          >
                            <div className="flex items-center gap-3 min-w-0 flex-1">
                              {/* Visual Category Bubble */}
                              <div className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${catDetail.accentColor}`}>
                                <IconComponent className="w-4.5 h-4.5" />
                              </div>
                              
                              <div className="min-w-0 pr-4">
                                <h4 className="text-sm font-semibold text-gray-100 truncate font-sans">
                                  {exp.description}
                                </h4>
                                {exp.notes && (
                                  <p className="text-[10px] text-emerald-400 font-light font-sans truncate mt-0.5">
                                    {exp.notes}
                                  </p>
                                )}
                              </div>
                            </div>

                            {/* Actions overlay & Amount display */}
                            <div className="flex items-center gap-2.5 shrink-0 ml-2">
                              {/* Standard visible actions on hover or mobile tap focus */}
                              <div className="flex items-center gap-1 justify-end">
                                <button
                                  id={`btn-edit-expense-${exp.id}`}
                                  onClick={() => handleEditTrigger(exp)}
                                  className="p-1 px-1.5 rounded-lg hover:bg-gray-800 text-gray-400 hover:text-emerald-400 cursor-pointer transition-colors duration-150"
                                >
                                  <Edit3 className="w-3.5 h-3.5" />
                                </button>
                                <button
                                  id={`btn-delete-expense-${exp.id}`}
                                  onClick={() => handleDeleteExpense(exp.id)}
                                  className="p-1 px-1.5 rounded-lg hover:bg-gray-800 text-gray-400 hover:text-red-400 cursor-pointer transition-colors duration-150"
                                >
                                  <Trash2 className="w-3.5 h-3.5" />
                                </button>
                              </div>

                              <span className="text-sm font-bold font-mono text-gray-100 min-w-[60px] text-right">
                                ৳{exp.amount.toLocaleString()}
                              </span>
                            </div>

                          </div>
                        );
                      })}
                    </div>
                  </div>
                ))
              )}
            </div>

          </div>
        )}

        {/* VIEW 3: BUILT-IN CALCULATOR */}
        {activeTab === 'calc' && (
          <Calculator lang={lang} onUseAmount={handleUseCalculatorAmount} />
        )}

        {/* VIEW 4: USER PROFILE & CREATOR DETAILS */}
        {activeTab === 'profile' && (
          <div className="p-5 space-y-6" id="profile-view">
            
            {/* SLEEK CREATOR INFOCARD PASS (Designed professionally) */}
            <div className="bg-gradient-to-br from-indigo-950/40 via-gray-900 to-slate-900 border border-gray-800 rounded-3xl p-5 relative overflow-hidden" id="creator-pass-card">
              <div className="absolute top-0 right-0 w-20 h-20 bg-indigo-500/10 rounded-full blur-2xl pointer-events-none" />
              
              <div className="flex items-center gap-4 mb-4">
                {/* Professional Avatar Mockup using sleek gradient */}
                <div className="w-14 h-14 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 border-2 border-indigo-500/30 flex items-center justify-center shrink-0 shadow-lg text-white font-extrabold text-xl font-sans tracking-wide">
                  TI
                </div>
                <div>
                  <span className="text-[9px] bg-indigo-500/15 text-indigo-300 font-bold px-2.5 py-0.5 rounded-full border border-indigo-500/20 uppercase tracking-widest">
                    SYSTEM CREATOR
                  </span>
                  <h3 className="text-base font-extrabold text-white font-sans mt-1">
                    {t.creatorName}
                  </h3>
                  <a href="mailto:tamimjobs01@gmail.com" className="text-xs text-gray-400 hover:text-indigo-400 flex items-center gap-1.5 mt-0.5 select-all font-mono">
                    <Mail className="w-3.5 h-3.5 text-indigo-400" />
                    {t.creatorEmail}
                  </a>
                </div>
              </div>

              <div className="bg-gray-950/60 rounded-2xl p-3 border border-gray-800 text-[11px] leading-relaxed text-gray-400 italic">
                {lang === 'bn' 
                  ? '"সহজ অফলাইন সমাধান এবং আধুনিক ইন্টারফেসের মাধ্যমে দৈনিক খরচের হিসাব রাখার অভিজ্ঞতাকে আরও আনন্দদায়ক করার উদ্দেশ্যেই পকেট হিসাব তৈরি করা হয়েছে।"' 
                  : '"Sleek Expense is crafted to deliver high craftsmanship, pixel-perfect visual density, and clean local-first personal finance tracking."'
                }
              </div>
            </div>

            {/* MONTHLY BUDGET SETTINGS CARD */}
            <div className="bg-gray-900/60 border border-gray-800 rounded-3xl p-5 space-y-4 shadow-xl" id="budget-settings-card">
              <h3 className="font-extrabold text-sm text-gray-200 font-sans flex items-center gap-2">
                <PiggyBank className="w-4.5 h-4.5 text-emerald-400" />
                {t.monthlyBudgetTitle}
              </h3>
              
              <div className="flex gap-2">
                <div className="relative flex-1">
                  <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-emerald-400 font-bold text-sm">৳</span>
                  <input
                    type="number"
                    id="input-budget-config"
                    value={budgetInput}
                    onChange={(e) => setBudgetInput(e.target.value)}
                    className="w-full bg-gray-950 border border-gray-800 rounded-xl py-2.5 pl-8 pr-3 text-sm font-bold font-mono text-emerald-400 focus:outline-none focus:ring-1 focus:ring-emerald-500/40 transition-all"
                    placeholder="0"
                  />
                </div>
                <button
                  id="btn-save-budget-config"
                  onClick={handleSaveBudget}
                  className="bg-emerald-500 hover:bg-emerald-400 text-gray-950 font-bold py-2.5 px-4 rounded-xl text-xs transition-all duration-200 shrink-0 cursor-pointer"
                >
                  {t.setBudgetBtn}
                </button>
              </div>
            </div>

            {/* BACKUP & RESTORE INTEGRATED SYSTEMS */}
            <div className="bg-gray-900/60 border border-gray-800 rounded-3xl p-5 space-y-4 shadow-xl" id="backup-restore-card">
              <h3 className="font-extrabold text-sm text-gray-200 font-sans flex items-center gap-2">
                <Share2 className="w-4.5 h-4.5 text-blue-400" />
                {t.syncTitle}
              </h3>

              <div className="grid grid-cols-2 gap-3">
                {/* Export JSON CTA */}
                <button
                  id="btn-export-backup"
                  onClick={exportDataAsJSON}
                  className="bg-gray-950 border border-gray-800 hover:border-gray-700 hover:bg-gray-800 text-white font-bold p-3.5 rounded-xl flex flex-col items-center justify-center gap-1.5 transition-all text-center cursor-pointer group"
                >
                  <Download className="w-5 h-5 text-emerald-400 group-hover:scale-110 transition-transform" />
                  <span className="text-[10px] font-sans font-semibold leading-tight">{t.btnExport}</span>
                </button>

                {/* Import JSON CTA */}
                <label
                  htmlFor="input-json-import"
                  className="bg-gray-950 border border-gray-800/80 hover:border-gray-700 hover:bg-gray-800 text-white font-bold p-3.5 rounded-xl flex flex-col items-center justify-center gap-1.5 transition-all text-center cursor-pointer group"
                >
                  <Upload className="w-5 h-5 text-blue-400 group-hover:scale-110 transition-transform" />
                  <span className="text-[10px] font-sans font-semibold leading-tight">{t.btnImport}</span>
                  <input
                    type="file"
                    id="input-json-import"
                    accept=".json"
                    onChange={triggerImportJSON}
                    className="hidden"
                  />
                </label>
              </div>
            </div>

            {/* PWA HOMESCREEN HOW-TO DIRECTIVES */}
            <div className="bg-gray-900/30 border border-gray-800/80 rounded-3xl p-5 space-y-3" id="pwa-guide-card">
              <h4 className="text-xs font-black text-gray-200 uppercase tracking-wider flex items-center gap-1.5">
                <Sparkles className="w-4 h-4 text-emerald-500 animate-pulse" />
                {t.pwaTitle}
              </h4>
              <div className="text-[11px] leading-relaxed text-gray-400 space-y-1.5 font-sans">
                <p>{t.pwaStep1}</p>
                <p>{t.pwaStep2}</p>
                <p>{t.pwaStep3}</p>
              </div>
            </div>

            {/* GITHUB PAGES HOSTING HOW-TO DIRECTIVES */}
            <div className="bg-gray-900/30 border border-gray-800/80 rounded-3xl p-5 space-y-3" id="github-guide-card">
              <h4 className="text-xs font-black text-gray-200 uppercase tracking-wider flex items-center gap-1.5">
                <Github className="w-4 h-4 text-indigo-400" />
                {t.gitTitle}
              </h4>
              <div className="text-[11px] leading-relaxed text-gray-400 space-y-1.5 font-sans">
                <p>{t.gitStep1}</p>
                <p>{t.gitStep2}</p>
                <p>{t.gitStep3}</p>
              </div>
            </div>

            {/* RESET ALL DATA OPTION */}
            <div className="pt-2 text-center">
              <button
                id="btn-safety-wipe-localstorage"
                onClick={() => {
                  if (window.confirm(lang === 'bn' ? 'সতর্কতা! এই কাজ শুরু করলে আপনার সব জমানো খরচের হিসাব চিরতরে মুছে যাবে। আপনি কি নিশ্চিত?' : 'Danger! Wiping out localStorage removes all transactions forever! Are you sure?')) {
                    setExpenses([]);
                    setBudget(5000);
                    setBudgetInput('5000');
                    localStorage.removeItem('pocket_hisab_expenses');
                    localStorage.removeItem('pocket_hisab_monthly_budget');
                    triggerToast(lang === 'bn' ? 'সব ডাটা সফলভাবে মুছে ফেলা হয়েছে।' : 'Wiped clean.', 'error');
                  }
                }}
                className="text-[10px] text-red-500/80 hover:text-red-400 font-bold underline cursor-pointer"
              >
                {lang === 'bn' ? 'অ্যাপের সব রেকর্ড রিসেট করুন' : 'Clear & Reset All Saved Metrics'}
              </button>
            </div>

          </div>
        )}

      </main>

      {/* FLOATING ACTION ADD EXPENSE BUTTON (FAB) */}
      <AnimatePresence>
        <motion.button
          initial={{ scale: 0, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0, opacity: 0 }}
          whileHover={{ scale: 1.08 }}
          whileTap={{ scale: 0.93 }}
          id="btn-trigger-add-expense-modal"
          onClick={() => {
            setEditingExpense(null);
            setCalcInitialAmount(null);
            setShowFormModal(true);
          }}
          className="fixed bottom-4 left-1/2 -translate-x-1/2 z-20 w-14 h-14 bg-gradient-to-tr from-emerald-500 via-teal-500 to-cyan-500 hover:from-emerald-400 hover:to-cyan-400 text-gray-950 font-bold rounded-full flex items-center justify-center shadow-xl shadow-emerald-500/25 border-2 border-emerald-300/30 cursor-pointer group"
        >
          <Plus className="w-8 h-8 text-gray-950 stroke-[3] group-hover:rotate-90 transition-transform duration-200" />
        </motion.button>
      </AnimatePresence>

      {/* BOTTOM TAB NAVIGATION BAR */}
      <nav className="fixed bottom-0 left-1/2 -translate-x-1/2 max-w-md w-full bg-gray-950/80 backdrop-blur-xl border-t border-gray-900/80 p-2 py-3 flex items-center justify-around z-10" id="bottom-navigation-rail">
        
        {/* Tab 1: Dashboard */}
        <button
          id="nav-tab-dashboard"
          onClick={() => setActiveTab('dashboard')}
          className={`flex flex-col items-center gap-1 cursor-pointer transition-colors duration-200 ${
            activeTab === 'dashboard' ? 'text-emerald-400' : 'text-gray-500 hover:text-gray-300'
          }`}
        >
          <LayoutDashboard className="w-5.5 h-5.5" />
          <span className="text-[10px] font-bold font-sans">{t.tabDashboard}</span>
        </button>
 
        {/* Tab 2: Expenses List */}
        <button
          id="nav-tab-expenses"
          onClick={() => setActiveTab('expenses')}
          className={`flex flex-col items-center gap-1 cursor-pointer transition-colors duration-200 ${
            activeTab === 'expenses' ? 'text-emerald-400' : 'text-gray-500 hover:text-gray-300'
          }`}
        >
          <ReceiptText className="w-5.5 h-5.5" />
          <span className="text-[10px] font-bold font-sans">{t.tabExpenses}</span>
        </button>
 
        {/* Spacer for FAB on desktop centered view */}
        <div className="w-14 shrink-0" />
 
        {/* Tab 3: Built-in Calculator */}
        <button
          id="nav-tab-calc"
          onClick={() => setActiveTab('calc')}
          className={`flex flex-col items-center gap-1 cursor-pointer transition-colors duration-200 ${
            activeTab === 'calc' ? 'text-emerald-400' : 'text-gray-500 hover:text-gray-300'
          }`}
        >
          <CalcIcon className="w-5.5 h-5.5" />
          <span className="text-[10px] font-bold font-sans">{t.tabCalc}</span>
        </button>

        {/* Tab 4: Profile and Creator */}
        <button
          id="nav-tab-profile"
          onClick={() => setActiveTab('profile')}
          className={`flex flex-col items-center gap-1 cursor-pointer transition-colors duration-200 ${
            activeTab === 'profile' ? 'text-emerald-400' : 'text-gray-500 hover:text-gray-300'
          }`}
        >
          <User className="w-5.5 h-5.5" />
          <span className="text-[10px] font-bold font-sans">{t.tabProfile}</span>
        </button>

      </nav>

      {/* DYNAMIC MODALS OVERLAY */}
      <AnimatePresence>
        {showFormModal && (
          <ExpenseForm
            lang={lang}
            editingExpense={editingExpense}
            initialAmount={calcInitialAmount}
            onClose={() => {
              setShowFormModal(false);
              setEditingExpense(null);
              setCalcInitialAmount(null);
            }}
            onSave={handleSaveExpense}
          />
        )}

        {showMergeModal && (
          <MergeModal
            lang={lang}
            onMerge={handleMergeData}
            onReplace={handleReplaceData}
            onCancel={() => {
              setShowMergeModal(false);
              setImportedExpenses(null);
            }}
          />
        )}
      </AnimatePresence>

    </div>
  );
}
