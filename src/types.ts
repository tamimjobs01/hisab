/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type Language = 'bn' | 'en';

export interface Expense {
  id: string;
  description: string;
  amount: number;
  category: string;
  date: string; // YYYY-MM-DD
  notes?: string;
}

export interface Budget {
  amount: number;
  month: string; // YYYY-MM
}

export interface CalculatorHistoryItem {
  id: string;
  expression: string;
  result: string;
  timestamp: string;
}

// Visual category details
export interface CategoryDetail {
  id: string;
  labelEn: string;
  labelBn: string;
  color: string; // Tailwind bg color (hex or class)
  accentColor: string; // Border or ring or hover color
  iconName: string; // Name for lucide icon
}

export const CATEGORIES: CategoryDetail[] = [
  { id: 'food', labelEn: 'Food & Dining', labelBn: 'খাবার ও রেস্তোরাঁ', color: '#f59e0b', accentColor: 'bg-amber-500/20 text-amber-500', iconName: 'Utensils' },
  { id: 'shopping', labelEn: 'Shopping', labelBn: 'কেনাকাটা', color: '#ec4899', accentColor: 'bg-pink-500/20 text-pink-500', iconName: 'ShoppingBag' },
  { id: 'transport', labelEn: 'Transport', labelBn: 'যাতায়াত', color: '#3b82f6', accentColor: 'bg-blue-500/20 text-blue-500', iconName: 'Car' },
  { id: 'utilities', labelEn: 'Bills & Utilities', labelBn: 'বিল ও ইউটিলিটি', color: '#10b981', accentColor: 'bg-emerald-500/20 text-emerald-500', iconName: 'ReceiptText' },
  { id: 'entertainment', labelEn: 'Entertainment', labelBn: 'বিনোদন', color: '#8b5cf6', accentColor: 'bg-purple-500/20 text-purple-500', iconName: 'Tv' },
  { id: 'medical', labelEn: 'Medical & Health', labelBn: 'চিকিৎসা ও স্বাস্থ্য', color: '#ef4444', accentColor: 'bg-red-500/20 text-red-500', iconName: 'HeartPulse' },
  { id: 'education', labelEn: 'Education', labelBn: 'শিক্ষা', color: '#06b6d4', accentColor: 'bg-cyan-500/20 text-cyan-500', iconName: 'GraduationCap' },
  { id: 'others', labelEn: 'Others', labelBn: 'অন্যান্য', color: '#6b7280', accentColor: 'bg-gray-500/20 text-gray-400', iconName: 'Coins' }
];

export const TRANSLATIONS = {
  bn: {
    appName: 'পকেট হিসাব',
    appSubtitle: 'সহজ ও আধুনিক খরচ ট্র্যাকার',
    currency: '৳',
    defaultLanguage: 'বাংলা',
    enLanguage: 'English',
    languageToggle: 'ভাষা পরিবর্তন (বাংলা/English)',
    
    // Bottom Tabs
    tabDashboard: 'ড্যাশবোর্ড',
    tabExpenses: 'খরচসমূহ',
    tabCalc: 'ক্যালকুলেটর',
    tabProfile: 'প্রোফাইল',

    // Dashboard Items
    totalSpent: 'সর্বমোট খরচ',
    budgetLimit: 'মাসিক বাজেট',
    budgetLeft: 'অবশিষ্ট বাজেট',
    noBudgetSet: 'কোনো বাজেট নির্ধারণ করা নেই',
    budgetStatusSafe: 'বাজেটের মধ্যে রয়েছে',
    budgetStatusWarning: 'বাজেট শেষের পথে!',
    budgetStatusExceeded: 'বাজেট সীমা ছাড়িয়ে গেছে!',
    spendingCategory: 'ক্যাটাগরি ভিত্তিক খরচ',
    recentExpenses: 'সাম্প্রতিক খরচসমূহ',
    noRecentExpenses: 'সাম্প্রতিক কোনো খরচ পাওয়া যায়নি',
    quickSummary: 'দ্রুত সারসংক্ষেপ',
    activeLimit: 'বাজেট ব্যবহার হয়েছে',
    averageDaily: 'দৈনিক গড় খরচ',
    highestCategory: 'সর্বোচ্চ খরচ ক্ষেত্র',

    // Expense Form
    addExpenseTitle: 'নতুন খরচ যুক্ত করুন',
    editExpenseTitle: 'খরচ সংশোধন করুন',
    description: 'বিবরণ (উদা: বাজারের খরচ)',
    amount: 'পরিমাণ (৳)',
    category: 'ক্যাটাগরি',
    selectCategory: 'ক্যাটাগরি নির্বাচন করুন',
    date: 'তারিখ',
    notes: 'অতিরিক্ত নোট (ঐচ্ছিক)',
    btnSave: 'যুক্ত করুন',
    btnUpdate: 'আপডেট করুন',
    btnCancel: 'বাতিল',
    validationDesc: 'অনগ্রহ করে একটি সঠিক বিবরণ লিখুন',
    validationAmount: 'অনুগ্রহ করে সঠিক টাকার পরিমাণ লিখুন',
    validationCategory: 'অনুগ্রহ করে ক্যাটাগরি সিলেক্ট করুন',

    // List Filtering
    searchPlaceholder: 'খরচ খুঁজুন...',
    allCategories: 'সব ক্যাটাগরি',
    filterByMonth: 'মাস দিয়ে ফিল্টার',
    noExpenses: 'কোনো খরচের রেকর্ড পাওয়া যায়নি!',
    matchingResults: 'টি রেকর্ড পাওয়া গেছে',
    totalFiltered: 'নির্বাচিত খরচ',

    // Dialog & Modals
    confirmDelete: 'আপনি কি নিশ্চিতভাবে এই খরচটি মুছে ফেলতে চান?',
    importChoose: 'ডাটা ইমপোর্ট অপশন',
    importChooseDesc: 'আপনি কি পূর্ববর্তী খরচের সাথে নতুন ডাটা যোগ করতে চান (Merge) নাকি সম্পূর্ণ প্রতিস্থাপন করতে চান (Replace)?',
    btnMerge: 'একত্রিত করুন (Merge)',
    btnReplace: 'প্রতিস্থাপন করুন (Replace)',
    importSuccess: 'সফলভাবে ডাটা ইমপোর্ট সম্পন্ন হয়েছে!',
    importError: 'ভুল ফাইল ফরম্যাট! সঠিক JSON ফাইল আপলোড করুন।',
    exportSuccess: 'খরচের বিবরণ ডাউনলোড শুরু হয়েছে...',

    // Calculator Tab
    calcTitle: 'স্মার্ট ক্যালকুলেটর',
    calcSubtitle: 'হিসাব কষে সরাসরি খরচে যোগ করুন',
    calcHistory: 'হিসাবের ইতিহাস',
    noCalcHistory: 'ইতিহাস সমূহের রেকর্ড খালি',
    clearHistory: 'ইতিহাস মুছুন',
    addCalculatedToExpense: 'পরিমাণটি খরচে যোগ করুন',

    // Profile & Creator Tab
    settingsTitle: 'সেটিংস ও প্রোফাইল',
    monthlyBudgetTitle: 'মাসিক বাজেট সেট করুন',
    setBudgetBtn: 'বাজেট সেট করুন',
    budgetSuccess: 'মাসিক বাজেট সফলভাবে আপডেট হয়েছে!',
    creatorTitle: 'ক্রিয়েটর ইনফো',
    creatorName: 'মোঃ তানিম ইকবাল (Md. Tanim Iqbal)',
    creatorEmail: 'tamimjobs01@gmail.com',
    syncTitle: 'ডাটা ব্যাকআপ ও রিস্টোর',
    btnExport: 'ডাটা এক্সপোর্ট করুন (Export JSON)',
    btnImport: 'ডাটা ইমপোর্ট করুন (Import JSON)',

    // GitHub & PWA How-to
    pwaTitle: 'অ্যাপটি মোবাইলের হোম স্ক্রিনে যুক্ত করুন',
    pwaStep1: '১. আপনার মোবাইলের ক্রোম ব্রাউজারে সাইটটি ওপেন করুন।',
    pwaStep2: '২. ব্রাউজারের ডানদিকের ৩-ডটে ক্লিক করে "Add to Home screen" বা "Install App" এ ক্লিক করুন।',
    pwaStep3: '৩. এখন মোবাইলের হোম স্ক্রিনে অ্যাপ আইকন থেকে সরাসরি অফলাইনে ব্যবহার করতে পারবেন।',
    gitTitle: 'GitHub এ হোস্ট করার উপায়',
    gitStep1: '১. কোডগুলো ডাউনলোড করে গিটহাব রিপোজিটরিতে আপলোড করুন।',
    gitStep2: '২. Settings > Pages এ গিয়ে Build and deployment এ "Deploy from a branch" সিলেক্ট করুন এবং সেভ করুন।',
    gitStep3: '৩. গিটহাব পেজের লিঙ্কটি ব্যবহার করে সহজেই শেয়ার ও ইনস্টল করতে পারবেন!'
  },
  en: {
    appName: 'Pocket Hisab',
    appSubtitle: 'Sleek & Visual Expense Tracker',
    currency: '৳',
    defaultLanguage: 'বাংলা',
    enLanguage: 'English',
    languageToggle: 'Change Language (বাংলা/English)',

    // Bottom Tabs
    tabDashboard: 'Dashboard',
    tabExpenses: 'Expenses',
    tabCalc: 'Calculator',
    tabProfile: 'Profile',

    // Dashboard Items
    totalSpent: 'Total Spent',
    budgetLimit: 'Monthly Budget',
    budgetLeft: 'Budget Left',
    noBudgetSet: 'No budget set for this month',
    budgetStatusSafe: 'Within budget',
    budgetStatusWarning: 'Running low on budget!',
    budgetStatusExceeded: 'Exceeded budget!',
    spendingCategory: 'Spending by Category',
    recentExpenses: 'Recent Expenses',
    noRecentExpenses: 'No recent expenses recorded',
    quickSummary: 'Quick Summary',
    activeLimit: 'Budget Utilized',
    averageDaily: 'Daily Average',
    highestCategory: 'Top Spending Category',

    // Expense Form
    addExpenseTitle: 'Add New Expense',
    editExpenseTitle: 'Edit Expense',
    description: 'Description (e.g. Rice & Vegetables)',
    amount: 'Amount (৳)',
    category: 'Category',
    selectCategory: 'Select Category',
    date: 'Date',
    notes: 'Extra notes (Optional)',
    btnSave: 'Add Expense',
    btnUpdate: 'Update Expense',
    btnCancel: 'Cancel',
    validationDesc: 'Please enter a valid description.',
    validationAmount: 'Please enter a valid expense amount.',
    validationCategory: 'Please select a category.',

    // List Filtering
    searchPlaceholder: 'Search expenses...',
    allCategories: 'All Categories',
    filterByMonth: 'Filter by Month',
    noExpenses: 'No expense records found!',
    matchingResults: 'records found',
    totalFiltered: 'Filtered Expenses',

    // Dialog & Modals
    confirmDelete: 'Are you sure you want to delete this expense?',
    importChoose: 'Import Data Options',
    importChooseDesc: 'Do you want to Merge the uploaded data with existing local expenses, or Replace all current data completely?',
    btnMerge: 'Merge Data',
    btnReplace: 'Replace All',
    importSuccess: 'Data imported successfully!',
    importError: 'Invalid file format! Please upload a valid JSON file.',
    exportSuccess: 'Downloading all expenses in JSON format...',

    // Calculator Tab
    calcTitle: 'Smart Calculator',
    calcSubtitle: 'Perform calculations and insert directly',
    calcHistory: 'Calculation History',
    noCalcHistory: 'No calculation history',
    clearHistory: 'Clear History',
    addCalculatedToExpense: 'Use Amount in Expense',

    // Profile & Creator Tab
    settingsTitle: 'Settings & Profile',
    monthlyBudgetTitle: 'Set Monthly Budget',
    setBudgetBtn: 'Set Budget',
    budgetSuccess: 'Monthly budget updated successfully!',
    creatorTitle: 'Creator Information',
    creatorName: 'Md. Tanim Iqbal',
    creatorEmail: 'tamimjobs01@gmail.com',
    syncTitle: 'Data Backup & Restore',
    btnExport: 'Export All Data (JSON)',
    btnImport: 'Import Data (JSON)',

    // GitHub & PWA How-to
    pwaTitle: 'Add App to Mobile Home Screen',
    pwaStep1: '1. Open the app link in your mobile Chrome browser.',
    pwaStep2: '2. Tap the 3-dot Chrome menu and select "Add to Home Screen" or "Install App".',
    pwaStep3: '3. Now open the app directly from your home screen icon with PWA offline feel.',
    gitTitle: 'How to Host on GitHub Pages',
    gitStep1: '1. Download the code or push it to your GitHub repository.',
    gitStep2: '2. In Settings > Pages, choose main branch under Build and deployment and SAVE.',
    gitStep3: '3. Your app will be live and ready to add on multiple phones!'
  }
};
