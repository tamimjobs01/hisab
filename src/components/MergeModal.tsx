/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Language, TRANSLATIONS } from '../types';
import { motion } from 'motion/react';
import { HelpCircle, ClipboardCheck, Shuffle } from 'lucide-react';

interface MergeModalProps {
  lang: Language;
  onMerge: () => void;
  onReplace: () => void;
  onCancel: () => void;
}

export default function MergeModal({ lang, onMerge, onReplace, onCancel }: MergeModalProps) {
  const t = TRANSLATIONS[lang];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/85 backdrop-blur-md" id="merge-modal-overlay">
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.9 }}
        className="bg-gray-900 border border-gray-800 rounded-3xl p-6 md:p-8 max-w-md w-full shadow-2xl relative overflow-hidden"
        id="merge-modal-card"
      >
        <div className="flex flex-col items-center text-center">
          
          {/* Action icon bubble */}
          <div className="w-16 h-16 rounded-full bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center mb-5">
            <HelpCircle className="w-8 h-8 text-emerald-400 animate-pulse" />
          </div>

          <h3 className="text-xl font-extrabold text-white mb-2 leading-tight">
            {t.importChoose}
          </h3>
          <p className="text-sm text-gray-400 leading-relaxed mb-6">
            {t.importChooseDesc}
          </p>

          <div className="space-y-3 w-full">
            {/* Merge CTA */}
            <button
              id="btn-import-merge"
              onClick={onMerge}
              className="w-full bg-emerald-500 hover:bg-emerald-400 text-gray-950 font-bold py-3.5 px-4 rounded-xl flex items-center justify-center gap-2 transition-all duration-200 cursor-pointer shadow-md shadow-emerald-500/10"
            >
              <Shuffle className="w-4 h-4 text-emerald-950 stroke-[2.5]" />
              {t.btnMerge}
            </button>

            {/* Replace CTA */}
            <button
              id="btn-import-replace"
              onClick={onReplace}
              className="w-full bg-gray-800 hover:bg-gray-700 text-gray-100 font-bold py-3.5 px-4 rounded-xl flex items-center justify-center gap-2 transition-all duration-200 cursor-pointer border border-gray-700"
            >
              <ClipboardCheck className="w-4 h-4 text-emerald-400" />
              {t.btnReplace}
            </button>

            {/* Cancel CTA */}
            <button
              id="btn-import-cancel"
              onClick={onCancel}
              className="w-full text-xs text-gray-500 hover:text-gray-400 font-medium py-2 transition-colors duration-200"
            >
              {t.btnCancel}
            </button>
          </div>

        </div>
      </motion.div>
    </div>
  );
}
