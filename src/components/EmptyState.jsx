import React from 'react';
import { FileQuestion, Edit3 } from 'lucide-react';

/**
 * EmptyState component displayed when there is no active content generated.
 * 
 * @param {object} props
 * @param {Function} props.onFocusInput - Callback to focus or scroll to input.
 */
export default function EmptyState({ onFocusInput }) {
  return (
    <div className="w-full max-w-xl mx-auto py-16 px-4 animate-fade-in text-center">
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-8 shadow-sm flex flex-col items-center">
        {/* Placeholder Graphic */}
        <div className="w-16 h-16 rounded-2xl bg-indigo-50 dark:bg-indigo-950/30 text-indigo-600 dark:text-indigo-400 flex items-center justify-center mb-6">
          <FileQuestion className="w-8 h-8" />
        </div>

        {/* Messaging */}
        <h3 className="font-heading text-lg font-bold text-slate-900 dark:text-white mb-2">
          No Study Materials Generated Yet
        </h3>
        <p className="text-sm text-slate-600 dark:text-slate-400 mb-6 max-w-sm">
          Submit some notes, key textbook paragraphs, or select a quick-start template in the editor above to build your active learning guides.
        </p>

        {/* Action Call */}
        <button
          onClick={onFocusInput}
          className="flex items-center space-x-1.5 px-4.5 py-2 rounded-xl text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-500 active:scale-95 transition-all duration-200 shadow-md shadow-indigo-500/10"
        >
          <Edit3 className="w-4 h-4" />
          <span>Write Notes Now</span>
        </button>
      </div>
    </div>
  );
}
