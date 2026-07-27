import React, { useState } from 'react';
import { AlertTriangle, ChevronDown, ChevronUp, RefreshCw } from 'lucide-react';

/**
 * ErrorState component displaying descriptive error messages and retrying action.
 * 
 * @param {object} props
 * @param {string} props.message - User-friendly primary error message.
 * @param {string} [props.details] - Technical debugging details.
 * @param {Function} props.onRetry - Callback to retry the failed action.
 */
export default function ErrorState({ message, details, onRetry }) {
  const [showDetails, setShowDetails] = useState(false);

  return (
    <div className="w-full max-w-2xl mx-auto py-12 px-4 animate-fade-in">
      <div className="bg-red-50/50 dark:bg-red-950/10 border border-red-200 dark:border-red-900/30 rounded-2xl p-6 md:p-8 shadow-sm flex flex-col items-center text-center">
        {/* Error Icon */}
        <div className="w-14 h-14 rounded-2xl bg-red-100 dark:bg-red-950/50 text-red-600 dark:text-red-400 flex items-center justify-center mb-5">
          <AlertTriangle className="w-7 h-7" />
        </div>

        {/* Primary Message */}
        <h3 className="font-heading text-lg font-bold text-slate-900 dark:text-white mb-2">
          Unable to Generate Study Guide
        </h3>
        <p className="text-sm text-slate-600 dark:text-slate-400 mb-6 max-w-md">
          {message || 'An error occurred during communication with the AI server. Please check your internet connection and try again.'}
        </p>

        {/* Retry Button */}
        <button
          onClick={onRetry}
          className="flex items-center justify-center space-x-2 px-5 py-2.5 rounded-xl font-semibold text-white bg-red-600 hover:bg-red-500 active:scale-95 transition-all duration-250 mb-6 shadow-sm shadow-red-500/10"
        >
          <RefreshCw className="w-4 h-4" />
          <span>Try Again</span>
        </button>

        {/* Technical Details Toggle */}
        {details && (
          <div className="w-full border-t border-slate-200/60 dark:border-slate-800/60 pt-4 text-left">
            <button
              onClick={() => setShowDetails(!showDetails)}
              className="flex items-center space-x-1 text-xs font-semibold text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200 mx-auto"
            >
              <span>{showDetails ? 'Hide' : 'Show'} Technical Details</span>
              {showDetails ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
            </button>

            {showDetails && (
              <pre className="mt-3 p-4 rounded-xl bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-900 text-xs font-mono text-slate-600 dark:text-slate-400 overflow-x-auto whitespace-pre-wrap leading-relaxed">
                {details}
              </pre>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
