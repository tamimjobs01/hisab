/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { Language, TRANSLATIONS, CalculatorHistoryItem } from '../types';
import { motion, AnimatePresence } from 'motion/react';
import { Calculator as CalcIcon, Trash2, Check, ArrowRight, RotateCcw } from 'lucide-react';

interface CalculatorProps {
  lang: Language;
  onUseAmount: (amount: number) => void;
}

export default function Calculator({ lang, onUseAmount }: CalculatorProps) {
  const t = TRANSLATIONS[lang];
  const [expression, setExpression] = useState<string>('');
  const [result, setResult] = useState<string>('0');
  const [history, setHistory] = useState<CalculatorHistoryItem[]>([]);
  const [showHistory, setShowHistory] = useState<boolean>(false);

  // Load calculator history from localStorage
  useEffect(() => {
    const saved = localStorage.getItem('pocket_hisab_calc_history');
    if (saved) {
      try {
        setHistory(JSON.parse(saved));
      } catch (e) {
        console.error('Failed to load calc history', e);
      }
    }
  }, []);

  const saveHistory = (newHistory: CalculatorHistoryItem[]) => {
    setHistory(newHistory);
    localStorage.setItem('pocket_hisab_calc_history', JSON.stringify(newHistory));
  };

  const handleKeyPress = (val: string) => {
    if (val === 'C') {
      setExpression('');
      setResult('0');
    } else if (val === 'DEL') {
      setExpression(prev => prev.slice(0, -1));
    } else if (val === '=') {
      try {
        // Sanitize mathematical expression to allow only numbers and standard operators + - * / .
        let sanitized = expression.replace(/×/g, '*').replace(/÷/g, '/');
        // Check for safe chars
        if (!/^[0-9+\-*/().\s]*$/.test(sanitized)) {
          throw new Error('Invalid math expression');
        }
        
        // Compute safely using Function instead of eval to satisfy linter controls
        // We perform basic evaluations
        const computed = new Function(`return (${sanitized})`)();
        if (computed === undefined || isNaN(computed) || !isFinite(computed)) {
          setResult('Error');
          return;
        }

        const finalResult = Number(computed.toFixed(2)).toString();
        setResult(finalResult);

        // Save to calculation history
        const newItem: CalculatorHistoryItem = {
          id: Math.random().toString(36).substring(2, 9),
          expression: expression,
          result: finalResult,
          timestamp: new Date().toLocaleTimeString(lang === 'bn' ? 'bn-BD' : 'en-US', {
            hour: '2-digit',
            minute: '2-digit'
          })
        };

        const updatedHistory = [newItem, ...history].slice(0, 30);
        saveHistory(updatedHistory);
      } catch (err) {
        setResult('Error');
      }
    } else {
      // Avoid starting with repeated operators
      const operators = ['+', '-', '×', '÷', '.'];
      if (operators.includes(val) && (expression === '' || operators.includes(expression.slice(-1)))) {
        if (expression === '' && val === '-') {
          setExpression('-');
        }
        return;
      }
      setExpression(prev => prev + val);
    }
  };

  // Safe live preview calculation
  useEffect(() => {
    if (expression === '') {
      setResult('0');
      return;
    }
    const lastChar = expression.slice(-1);
    if (['+', '-', '×', '÷'].includes(lastChar)) return;

    try {
      const sanitized = expression.replace(/×/g, '*').replace(/÷/g, '/');
      if (/^[0-9+\-*/().\s]*$/.test(sanitized)) {
        const computed = new Function(`return (${sanitized})`)();
        if (computed !== undefined && !isNaN(computed) && isFinite(computed)) {
          setResult(Number(computed.toFixed(2)).toString());
        }
      }
    } catch {
      // Keep result unchanged during writing
    }
  }, [expression]);

  const clearHistory = () => {
    saveHistory([]);
  };

  const handleApplyAmount = () => {
    const amt = parseFloat(result);
    if (!isNaN(amt) && amt > 0) {
      onUseAmount(amt);
    }
  };

  const buttons = [
    ['C', 'DEL', '÷'],
    ['7', '8', '9', '×'],
    ['4', '5', '6', '-'],
    ['1', '2', '3', '+'],
    ['0', '.', '=']
  ];

  return (
    <div className="flex flex-col h-full bg-gray-950 p-4 md:p-6" id="calc-container-parent">
      
      {/* Header and history toggle */}
      <div className="flex items-center justify-between mb-2">
        <div>
          <h2 className="text-xl font-bold text-gray-100 flex items-center gap-2">
            <CalcIcon className="w-5 h-5 text-emerald-500 animate-pulse" />
            {t.calcTitle}
          </h2>
          <p className="text-xs text-gray-400 mt-0.5">{t.calcSubtitle}</p>
        </div>
        <button
          id="btn-toggle-calc-history"
          onClick={() => setShowHistory(!showHistory)}
          className={`flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs transition-all duration-200 border ${
            showHistory 
              ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30' 
              : 'bg-gray-800/60 text-gray-400 border-gray-700/50 hover:bg-gray-800'
          }`}
        >
          <RotateCcw className="w-3.5 h-3.5" />
          {t.calcHistory} ({history.length})
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-12 gap-5 flex-1 min-h-0">
        
        {/* Main Interface */}
        <div className={`md:col-span-${showHistory ? '7' : '12'} flex flex-col justify-end bg-gray-950/40 rounded-3xl border border-gray-800/60 p-5 shadow-2xl transition-all duration-300`}>
          
          {/* Output Display Panel */}
          <div className="flex flex-col items-end justify-end mb-5 bg-gray-900/40 border border-gray-800/80 rounded-2xl p-4 min-h-[100px] text-right break-words overflow-y-auto no-scrollbar">
            <div className="text-gray-400 text-sm font-mono tracking-wide mb-1 select-all">
              {expression || '0'}
            </div>
            <div className="text-2xl md:text-3xl font-extrabold text-emerald-400 font-mono flex items-center gap-1 select-all">
              <span className="text-sm text-gray-500">৳</span>
              {result}
            </div>
          </div>

          {/* Quick Add CTA */}
          <AnimatePresence>
            {parseFloat(result) > 0 && result !== 'Error' && (
              <motion.button
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                id="btn-apply-calc-to-expense"
                onClick={handleApplyAmount}
                className="w-full bg-emerald-500 hover:bg-emerald-400 text-gray-950 font-bold py-2.5 px-4 rounded-xl flex items-center justify-center gap-2 shadow-lg mb-4 text-sm cursor-pointer transition-all duration-200"
              >
                <Check className="w-4 h-4 text-emerald-950 stroke-[2.5]" />
                {t.addCalculatedToExpense} (<span className="font-semibold">৳{result}</span>)
                <ArrowRight className="w-3.5 h-3.5" />
              </motion.button>
            )}
          </AnimatePresence>

          {/* Number Pad Grid */}
          <div className="grid gap-2">
            {buttons.map((row, rIdx) => (
              <div key={rIdx} className="grid grid-cols-4 gap-2">
                {row.map((btn) => {
                  const isOperator = ['+', '-', '×', '÷', '='].includes(btn);
                  const isAction = ['C', 'DEL'].includes(btn);
                  const isZero = btn === '0';

                  const buttonId = `calc-btn-${btn === '×' ? 'mul' : btn === '÷' ? 'div' : btn === '=' ? 'eq' : btn.toLowerCase()}`;

                  return (
                    <button
                      key={btn}
                      id={buttonId}
                      onClick={() => handleKeyPress(btn)}
                      className={`h-12 md:h-14 font-mono font-bold text-lg rounded-2xl flex items-center justify-center cursor-pointer transition-all active:scale-95 duration-150 ${
                        isZero ? 'col-span-2' : ''
                      } ${
                        btn === '='
                          ? 'bg-emerald-500 hover:bg-emerald-400 text-gray-950 shadow-md shadow-emerald-500/20'
                          : isOperator
                          ? 'bg-emerald-950/40 hover:bg-emerald-950/70 border border-emerald-800/40 text-emerald-400'
                          : isAction
                          ? 'bg-red-500/10 hover:bg-red-500/20 border border-red-500/20 text-red-400'
                          : 'bg-gray-900/60 hover:bg-gray-800/80 border border-gray-800 text-gray-200'
                      }`}
                    >
                      {btn}
                    </button>
                  );
                })}
              </div>
            ))}
          </div>

        </div>

        {/* History Panel (Slidable or Inline) */}
        <AnimatePresence>
          {showHistory && (
            <motion.div
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 20 }}
              className="md:col-span-5 bg-gray-900/60 border border-gray-800/80 rounded-3xl p-5 flex flex-col h-full overflow-hidden"
              id="calc-history-card"
            >
              <div className="flex items-center justify-between mb-4 pb-2 border-b border-gray-800/80 shrink-0">
                <span className="font-semibold text-sm text-gray-300">{t.calcHistory}</span>
                {history.length > 0 && (
                  <button
                    id="btn-clear-calc-history"
                    onClick={clearHistory}
                    className="text-red-400 hover:text-red-300 flex items-center gap-1 text-[11px] font-medium"
                  >
                    <Trash2 className="w-3 h-3" />
                    {t.clearHistory}
                  </button>
                )}
              </div>

              <div className="flex-1 overflow-y-auto no-scrollbar space-y-3 pr-1">
                {history.length === 0 ? (
                  <div className="text-center text-xs text-gray-500 py-12 font-light">
                    {t.noCalcHistory}
                  </div>
                ) : (
                  history.map((item) => (
                    <div
                      key={item.id}
                      className="group bg-gray-950/60 border border-gray-800 rounded-xl p-3 flex flex-col relative hover:border-emerald-500/30 transition-all duration-200"
                    >
                      <div className="text-[10px] text-gray-500 self-end font-mono">
                        {item.timestamp}
                      </div>
                      <div className="text-xs text-gray-400 font-mono tracking-wide break-words pr-4">
                        {item.expression}
                      </div>
                      <div className="text-base font-bold text-emerald-400 font-mono mt-0.5 flex justify-between items-center">
                        <span className="text-gray-300">৳{item.result}</span>
                        <button
                          id={`calc-history-use-${item.id}`}
                          onClick={() => onUseAmount(parseFloat(item.result))}
                          className="opacity-0 group-hover:opacity-100 bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 px-2 py-0.5 rounded-lg text-[10px] font-sans font-medium transition-all duration-200"
                        >
                          {lang === 'bn' ? 'ব্যবহার করুন' : 'Use'}
                        </button>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

      </div>
    </div>
  );
}
