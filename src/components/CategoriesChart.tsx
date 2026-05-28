/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { CATEGORIES, Language, TRANSLATIONS, Expense } from '../types';
import { motion, AnimatePresence } from 'motion/react';
import { Slice, PieChart as ChartIcon } from 'lucide-react';

interface CategoriesChartProps {
  expenses: Expense[];
  lang: Language;
}

export default function CategoriesChart({ expenses, lang }: CategoriesChartProps) {
  const t = TRANSLATIONS[lang];
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);

  // Group expenses by category
  const categoryTotals: { [key: string]: number } = {};
  let overallTotal = 0;

  // Initialize
  CATEGORIES.forEach(cat => {
    categoryTotals[cat.id] = 0;
  });

  expenses.forEach(exp => {
    const catId = exp.category || 'others';
    if (categoryTotals[catId] !== undefined) {
      categoryTotals[catId] += exp.amount;
    } else {
      categoryTotals['others'] = (categoryTotals['others'] || 0) + exp.amount;
    }
    overallTotal += exp.amount;
  });

  const chartData = CATEGORIES.map(cat => ({
    ...cat,
    amount: categoryTotals[cat.id] || 0,
    percentage: overallTotal > 0 ? ((categoryTotals[cat.id] || 0) / overallTotal) * 100 : 0
  })).filter(item => item.amount > 0);

  // Calculate coordinates for SVG donut chart
  let cumulativePercent = 0;

  const getCoordinatesForPercent = (percent: number) => {
    const x = Math.cos(2 * Math.PI * percent);
    const y = Math.sin(2 * Math.PI * percent);
    return [x, y];
  };

  const arcs = chartData.map((item, idx) => {
    const startPercent = cumulativePercent;
    cumulativePercent += item.percentage / 100;
    const endPercent = cumulativePercent;

    const [startX, startY] = getCoordinatesForPercent(startPercent);
    const [endX, endY] = getCoordinatesForPercent(endPercent);

    const largeArcFlag = item.percentage > 50 ? 1 : 0;

    // Radius of donut path is 0.75, stroke width is 0.3
    const pathData = [
      `M ${startX} ${startY}`,
      `A 1 1 0 ${largeArcFlag} 1 ${endX} ${endY}`,
      `L 0 0`,
      `Z`
    ].join(' ');

    return {
      ...item,
      pathData,
      startPercent,
      endPercent,
      idx
    };
  });

  return (
    <div className="bg-gray-900/60 backdrop-blur-xl border border-gray-800/80 rounded-3xl p-6 shadow-xl" id="category-chart-card">
      <div className="flex items-center justify-between mb-5">
        <div className="flex items-center gap-2">
          <ChartIcon className="w-5 h-5 text-emerald-400" />
          <h3 className="font-semibold text-lg text-gray-200">{t.spendingCategory}</h3>
        </div>
        <div className="text-xs bg-emerald-500/10 text-emerald-400 font-mono px-2.5 py-1 rounded-full border border-emerald-500/20">
          {lang === 'bn' ? 'সরাসরি হিসাব' : 'Live Data'}
        </div>
      </div>

      {chartData.length === 0 ? (
        <div className="flex flex-col items-center justify-center py-10 text-gray-500">
          <Slice className="w-12 h-12 stroke-[1.5] mb-2 text-gray-600 animate-pulse" />
          <p className="text-sm font-light text-center">
            {lang === 'bn' ? 'ক্যাটাগরি চার্ট দেখানোর জন্য কোনো খরচের হিসাব নেই।' : 'No expenses recorded to build the chart.'}
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-center">
          
          {/* Interactive Donut SVG */}
          <div className="md:col-span-5 flex justify-center relative py-2">
            <div className="w-44 h-44 relative">
              <svg viewBox="-1.2 -1.2 2.4 2.4" className="w-full h-full transform -rotate-90">
                {arcs.map((arc) => {
                  const isHovered = hoveredIdx === arc.idx;
                  return (
                    <motion.path
                      key={arc.id}
                      d={arc.pathData}
                      fill={arc.color}
                      initial={{ scale: 0.8, opacity: 0 }}
                      animate={{ 
                        scale: isHovered ? 1.05 : 1, 
                        opacity: hoveredIdx !== null && !isHovered ? 0.6 : 1 
                      }}
                      transition={{ type: 'spring', stiffness: 200, damping: 15 }}
                      onMouseEnter={() => setHoveredIdx(arc.idx)}
                      onMouseLeave={() => setHoveredIdx(null)}
                      onTouchStart={() => setHoveredIdx(arc.idx)}
                      className="cursor-pointer transition-colors duration-200"
                    />
                  );
                })}
                {/* Hole to make it a donut */}
                <circle cx="0" cy="0" r="0.6" fill="#0b0f19" />
              </svg>

              {/* Central Details Overlay */}
              <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none text-center">
                <span className="text-xs text-gray-400 font-medium">
                  {hoveredIdx !== null ? (lang === 'bn' ? arcs[hoveredIdx].labelBn : arcs[hoveredIdx].labelEn) : (lang === 'bn' ? 'মোট খরচ' : 'Total')}
                </span>
                <span className="text-lg font-bold text-white transition-all duration-200">
                  ৳{hoveredIdx !== null ? arcs[hoveredIdx].amount.toLocaleString() : overallTotal.toLocaleString()}
                </span>
                <span className="text-[10px] text-emerald-400 font-mono">
                  {hoveredIdx !== null ? `${arcs[hoveredIdx].percentage.toFixed(1)}%` : '100%'}
                </span>
              </div>
            </div>
          </div>

          {/* Premium styled legends list */}
          <div className="md:col-span-7 space-y-3 max-h-56 overflow-y-auto no-scrollbar pr-1">
            {chartData.map((item, index) => {
              const isHovered = hoveredIdx === index;
              return (
                <div
                  key={item.id}
                  className={`flex items-center justify-between p-2 rounded-xl transition-all duration-200 ${
                    isHovered ? 'bg-gray-800/80 scale-[1.02]' : 'bg-gray-800/20 hover:bg-gray-800/40'
                  }`}
                  onMouseEnter={() => setHoveredIdx(index)}
                  onMouseLeave={() => setHoveredIdx(null)}
                >
                  <div className="flex items-center gap-3">
                    <span className="w-3.5 h-3.5 rounded-full shrink-0" style={{ backgroundColor: item.color }} />
                    <div className="flex flex-col">
                      <span className="text-sm font-medium text-gray-200">
                        {lang === 'bn' ? item.labelBn : item.labelEn}
                      </span>
                      <span className="text-[10px] text-gray-400 font-mono">
                        {item.percentage.toFixed(1)}%
                      </span>
                    </div>
                  </div>
                  <div className="text-right">
                    <span className="text-sm font-semibold text-gray-100 font-mono">
                      ৳{item.amount.toLocaleString()}
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
