/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { Expense, CATEGORIES, Language, TRANSLATIONS } from '../types';
import { 
  X, 
  Utensils, 
  ShoppingBag, 
  Car, 
  ReceiptText, 
  Tv, 
  HeartPulse, 
  GraduationCap, 
  Coins, 
  Calendar, 
  FileText,
  AlertCircle
} from 'lucide-react';
import { motion } from 'motion/react';

interface ExpenseFormProps {
  lang: Language;
  onSave: (expense: Omit<Expense, 'id'>) => void;
  onClose: () => void;
  editingExpense?: Expense | null;
  initialAmount?: number | null;
}

// Icon helper map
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

export default function ExpenseForm({ lang, onSave, onClose, editingExpense, initialAmount }: ExpenseFormProps) {
  const t = TRANSLATIONS[lang];

  // Form State
  const [description, setDescription] = useState('');
  const [amount, setAmount] = useState('');
  const [category, setCategory] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [notes, setNotes] = useState('');

  // Local Validation
  const [errors, setErrors] = useState<{ [key: string]: string }>({});

  // Fill in editing database details if editing
  useEffect(() => {
    if (editingExpense) {
      setDescription(editingExpense.description);
      setAmount(editingExpense.amount.toString());
      setCategory(editingExpense.category);
      setDate(editingExpense.date);
      setNotes(editingExpense.notes || '');
    }
  }, [editingExpense]);

  // Intercept calculator input amount transfer
  useEffect(() => {
    if (initialAmount !== undefined && initialAmount !== null) {
      setAmount(initialAmount.toString());
    }
  }, [initialAmount]);

  const validate = () => {
    const newErrors: { [key: string]: string } = {};

    if (!description.trim()) {
      newErrors.description = t.validationDesc;
    }
    const parsedAmount = parseFloat(amount);
    if (!amount || isNaN(parsedAmount) || parsedAmount <= 0) {
      newErrors.amount = t.validationAmount;
    }
    if (!category) {
      newErrors.category = t.validationCategory;
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!validate()) return;

    onSave({
      description: description.trim(),
      amount: parseFloat(amount),
      category,
      date,
      notes: notes.trim() || undefined
    });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end sm:items-center justify-center bg-black/85 backdrop-blur-md p-0 sm:p-4" id="expense-form-overlay">
      
      {/* Dialog body */}
      <motion.div
        initial={{ opacity: 0, y: 100 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: 100 }}
        transition={{ type: 'spring', damping: 25, stiffness: 350 }}
        className="bg-gray-900 border border-t sm:border-t-0 border-gray-800 rounded-t-[2.5rem] sm:rounded-3xl w-full max-w-lg overflow-hidden flex flex-col max-h-[92vh] sm:max-h-[85vh] shadow-2xl"
        id="expense-form-card"
      >
        {/* Modal Header */}
        <div className="flex items-center justify-between px-6 py-5 border-b border-gray-800 shrink-0">
          <div>
            <h3 className="font-extrabold text-xl text-gray-100 font-sans tracking-tight">
              {editingExpense ? t.editExpenseTitle : t.addExpenseTitle}
            </h3>
            {initialAmount && (
              <p className="text-[11px] text-emerald-400 font-medium font-sans">
                {lang === 'bn' ? '* ক্যালকুলেটর থেকে প্রাপ্ত পরিমাণ যোগ করা হয়েছে' : '* Added calculated amount'}
              </p>
            )}
          </div>
          <button
            id="btn-close-expense-modal"
            onClick={onClose}
            className="w-10 h-10 rounded-full bg-gray-800/80 hover:bg-gray-800 text-gray-400 flex items-center justify-center cursor-pointer transition-all duration-200"
          >
            <X className="w-5 h-5 text-gray-300" />
          </button>
        </div>

        {/* Scrollable form controls */}
        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto no-scrollbar p-6 space-y-5">
          
          {/* Description */}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-gray-400 font-sans">{t.description}</label>
            <input
              type="text"
              id="input-expense-description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder={lang === 'bn' ? 'যেমন: চাল ও ডাল কুড়ানি' : 'e.g. Grocery details'}
              className={`w-full bg-gray-950 border rounded-xl py-3 px-4 text-sm text-gray-100 placeholder-gray-600 focus:outline-none focus:ring-2 focus:ring-emerald-500/40 transition-all font-sans ${
                errors.description ? 'border-red-500/50' : 'border-gray-800'
              }`}
            />
            {errors.description && (
              <span className="text-[11px] text-red-400 flex items-center gap-1 mt-0.5">
                <AlertCircle className="w-3.5 h-3.5" />
                {errors.description}
              </span>
            )}
          </div>

          {/* Amount input in Taka */}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-gray-400 font-sans">{t.amount}</label>
            <div className="relative">
              <span className="absolute left-4 top-1/2 -translate-y-1/2 text-emerald-400 font-bold text-lg">
                ৳
              </span>
              <input
                type="number"
                id="input-expense-amount"
                step="any"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                placeholder="0.00"
                className={`w-full bg-gray-950 border rounded-xl py-3 pl-10 pr-4 text-lg font-bold font-mono text-emerald-400 placeholder-gray-700 focus:outline-none focus:ring-2 focus:ring-emerald-500/40 transition-all ${
                  errors.amount ? 'border-red-500/50' : 'border-gray-800'
                }`}
              />
            </div>
            {errors.amount && (
              <span className="text-[11px] text-red-400 flex items-center gap-1 mt-0.5">
                <AlertCircle className="w-3.5 h-3.5" />
                {errors.amount}
              </span>
            )}
          </div>

          {/* Date Picker */}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-gray-400 font-sans flex items-center gap-1.5">
              <Calendar className="w-3.5 h-3.5 text-gray-500" />
              {t.date}
            </label>
            <input
              type="date"
              id="input-expense-date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full bg-gray-950 border border-gray-800 rounded-xl py-3 px-4 text-sm text-gray-200 focus:outline-none focus:ring-2 focus:ring-emerald-500/40 transition-all font-mono"
            />
          </div>

          {/* Premium Selector Matrix for Category */}
          <div className="flex flex-col gap-2">
            <label className="text-xs font-semibold text-gray-400 font-sans">{t.category}</label>
            <div className="grid grid-cols-2 gap-2" id="category-selection-grid">
              {CATEGORIES.map((cat) => {
                const isSelected = category === cat.id;
                const IconComponent = IconMap[cat.iconName] || Coins;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    id={`btn-select-category-${cat.id}`}
                    onClick={() => setCategory(cat.id)}
                    className={`flex items-center gap-2.5 p-2 px-3 rounded-xl border text-left cursor-pointer transition-all duration-150 ${
                      isSelected
                        ? 'bg-emerald-500/10 border-emerald-500 text-emerald-400 shadow-mesh shadow-emerald-500/10'
                        : 'bg-gray-950/60 border-gray-800/80 hover:border-gray-700 text-gray-300'
                    }`}
                  >
                    <div className={`p-1.5 rounded-lg shrink-0 ${cat.accentColor}`}>
                      <IconComponent className="w-4 h-4" />
                    </div>
                    <span className="text-xs font-medium font-sans truncate">
                      {lang === 'bn' ? cat.labelBn : cat.labelEn}
                    </span>
                  </button>
                );
              })}
            </div>
            {errors.category && (
              <span className="text-[11px] text-red-400 flex items-center gap-1 mt-1">
                <AlertCircle className="w-3.5 h-3.5" />
                {errors.category}
              </span>
            )}
          </div>

          {/* Notes Option */}
          <div className="flex flex-col gap-1.5">
            <label className="text-xs font-semibold text-gray-400 font-sans flex items-center gap-1.5">
              <FileText className="w-3.5 h-3.5 text-gray-500" />
              {t.notes}
            </label>
            <textarea
              id="input-expense-notes"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder={lang === 'bn' ? 'যেমন: রিকশা ভাড়া ৮ টাকা বাদ দিয়ে' : 'e.g. Any specific details'}
              rows={2}
              className="w-full bg-gray-950 border border-gray-800 rounded-xl py-3 px-4 text-sm text-gray-200 placeholder-gray-600 focus:outline-none focus:ring-2 focus:ring-emerald-500/40 transition-all font-sans"
            />
          </div>

          {/* Bottom actions sticking inside dialog */}
          <div className="flex gap-3 pt-4 border-t border-gray-800 shrink-0">
            <button
              type="button"
              id="btn-cancel-expense"
              onClick={onClose}
              className="flex-1 border border-gray-700 hover:bg-gray-800 text-gray-300 py-3 rounded-xl text-center text-sm font-semibold transition-all duration-200 cursor-pointer"
            >
              {t.btnCancel}
            </button>
            <button
              type="submit"
              id="btn-submit-expense"
              className="flex-1 bg-gradient-to-r from-emerald-500 to-teal-500 hover:from-emerald-400 hover:to-teal-400 text-gray-950 py-3 rounded-xl text-center text-sm font-bold transition-all duration-200 shadow-md shadow-emerald-500/20 cursor-pointer"
            >
              {editingExpense ? t.btnUpdate : t.btnSave}
            </button>
          </div>

        </form>
      </motion.div>
    </div>
  );
}
