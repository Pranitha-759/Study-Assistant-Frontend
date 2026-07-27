import React, { useState } from 'react';
import { Sparkles, FileText, Compass, AlertCircle } from 'lucide-react';

const PRESETS = [
  {
    title: 'Cell Biology',
    topic: 'Photosynthesis & Cellular Respiration',
    text: 'Photosynthesis occurs in chloroplasts, where chlorophyll captures light energy to convert carbon dioxide and water into glucose and oxygen. The process has two phases: Light-dependent reactions (occurring in thylakoid membranes, generating ATP and NADPH) and the Calvin Cycle (occurring in the stroma, using ATP/NADPH to fix carbon into glucose). Cellular respiration occurs in mitochondria, where glucose is broken down to release ATP, water, and carbon dioxide. Its stages are glycolysis (cytoplasm), Krebs cycle (mitochondrial matrix), and electron transport chain (inner membrane).'
  },
  {
    title: 'JavaScript Dev',
    topic: 'JavaScript Promises and Async/Await',
    text: 'A Promise in JavaScript represents the eventual completion or failure of an asynchronous operation. It has three states: Pending, Fulfilled (resolved with a value), and Rejected (failed with an error). Promises solve the callback hell issue. Async/await is syntactic sugar built on top of Promises. An async function always returns a Promise, and the await keyword pauses function execution until the awaited Promise resolves or rejects, making asynchronous code look and behave more like synchronous code.'
  },
  {
    title: 'World History',
    topic: 'The Fall of the Roman Empire',
    text: 'The Fall of the Western Roman Empire occurred in 476 AD when the last Roman emperor, Romulus Augustulus, was deposed by Odoacer, a Germanic chieftain. Key factors contributing to the decline included: military overreach and high defense costs, internal political instability and corruption, severe inflation and economic inequality, barbarian invasions (Vandals, Goths, Huns), and the division of the empire into Western and Eastern halves. The Eastern half survived as the Byzantine Empire for another thousand years, falling in 1453.'
  }
];

/**
 * TextInput component for pasting study material or choosing template topics.
 * 
 * @param {object} props
 * @param {boolean} props.isLoading - Current loading state.
 * @param {Function} props.onSubmit - Function that handles submitting the study notes.
 */
export default function TextInput({ isLoading, onSubmit }) {
  const [text, setText] = useState('');
  const [topic, setTopic] = useState('');
  const [validationError, setValidationError] = useState('');

  // Handle template selection
  const handlePresetSelect = (preset) => {
    setText(preset.text);
    setTopic(preset.topic);
    setValidationError('');
  };

  // Submit handler with basic local validation
  const handleSubmit = (e) => {
    e.preventDefault();
    const combinedInput = topic.trim() 
      ? `Study Topic: ${topic.trim()}\n\nStudy Material:\n${text.trim()}`
      : text.trim();

    if (!combinedInput) {
      setValidationError('Please enter some study material, notes, or select a preset template to begin.');
      return;
    }

    if (combinedInput.length < 20) {
      setValidationError('Your notes or topic must be at least 20 characters long to generate useful study guides.');
      return;
    }

    setValidationError('');
    onSubmit(combinedInput);
  };

  return (
    <div className="w-full max-w-4xl mx-auto py-8 px-4 animate-fade-in">
      {/* Landing/Hero Section */}
      <div className="text-center mb-10">
        <h1 className="font-heading text-4xl sm:text-5xl font-extrabold text-slate-900 dark:text-white tracking-tight mb-4">
          Master Any Topic with <span className="bg-gradient-to-r from-violet-600 to-indigo-600 dark:from-violet-400 dark:to-indigo-400 bg-clip-text text-transparent">AI Learning Aids</span>
        </h1>
        <p className="max-w-2xl mx-auto text-base sm:text-lg text-slate-600 dark:text-slate-400">
          Paste your class notes, book chapters, or enter a study topic below. StudyFlow AI will analyze your content and instantly build interactive flashcards and a comprehension quiz.
        </p>
      </div>

      {/* Preset Suggestions */}
      <div className="mb-8">
        <div className="flex items-center space-x-2 text-xs font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-3">
          <Compass className="w-4 h-4" />
          <span>Quick Start Preset Templates</span>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
          {PRESETS.map((preset, idx) => (
            <button
              key={idx}
              type="button"
              onClick={() => handlePresetSelect(preset)}
              className="flex flex-col text-left p-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white/50 dark:bg-slate-900/40 hover:bg-violet-50/50 dark:hover:bg-violet-950/20 hover:border-violet-300 dark:hover:border-violet-900/50 hover:shadow-sm transition-all duration-200"
            >
              <span className="font-heading text-xs font-bold text-violet-600 dark:text-violet-400 mb-1">
                {preset.title}
              </span>
              <span className="text-sm font-semibold text-slate-800 dark:text-slate-200 line-clamp-1">
                {preset.topic}
              </span>
              <span className="text-xs text-slate-500 dark:text-slate-400 line-clamp-2 mt-1">
                {preset.text}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Input Form */}
      <form onSubmit={handleSubmit} className="space-y-5 bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-6 shadow-sm">
        {/* Topic Input */}
        <div>
          <label htmlFor="topic-input" className="block text-sm font-bold text-slate-700 dark:text-slate-300 mb-1.5">
            Study Topic <span className="text-slate-400 font-normal">(Optional)</span>
          </label>
          <input
            id="topic-input"
            type="text"
            placeholder="e.g. Cellular Respiration, JavaScript Promises"
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            disabled={isLoading}
            className="w-full px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/50 text-slate-800 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-600 focus:outline-none focus:ring-2 focus:ring-violet-500/20 focus:border-violet-500 transition-all duration-200"
          />
        </div>

        {/* Text Input */}
        <div>
          <div className="flex justify-between items-center mb-1.5">
            <label htmlFor="notes-input" className="block text-sm font-bold text-slate-700 dark:text-slate-300">
              Study Notes or Raw Text
            </label>
            <span className="text-xs text-slate-400 dark:text-slate-500">
              {text.length} characters
            </span>
          </div>
          <div className="relative">
            <textarea
              id="notes-input"
              rows={8}
              placeholder="Paste your textbooks chapters, study summaries, lecture notes, or general information here..."
              value={text}
              onChange={(e) => {
                setText(e.target.value);
                if (validationError) setValidationError('');
              }}
              disabled={isLoading}
              className="w-full px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-950/50 text-slate-800 dark:text-slate-100 placeholder-slate-400 dark:placeholder-slate-600 focus:outline-none focus:ring-2 focus:ring-violet-500/20 focus:border-violet-500 transition-all duration-200 resize-y"
            />
            {text.length === 0 && (
              <div className="absolute right-4 bottom-4 pointer-events-none flex items-center space-x-1.5 text-xs text-slate-400 dark:text-slate-600">
                <FileText className="w-3.5 h-3.5" />
                <span>Supports plain text copy-paste</span>
              </div>
            )}
          </div>
        </div>

        {/* Validation Feedback */}
        {validationError && (
          <div className="flex items-start space-x-2 text-sm text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-900/30 rounded-xl p-3">
            <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
            <span>{validationError}</span>
          </div>
        )}

        {/* Action Button */}
        <div className="pt-2">
          <button
            type="submit"
            disabled={isLoading || (!text.trim() && !topic.trim())}
            className={`w-full flex items-center justify-center space-x-2 py-3 px-6 rounded-xl font-semibold text-white bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-500 hover:to-indigo-500 shadow-md shadow-violet-500/10 active:scale-99 transition-all duration-200 ${
              (isLoading || (!text.trim() && !topic.trim())) ? 'opacity-50 cursor-not-allowed' : ''
            }`}
          >
            <Sparkles className="w-5 h-5" />
            <span>{isLoading ? 'Creating Study Guide...' : 'Generate Interactive Guide'}</span>
          </button>
        </div>
      </form>
    </div>
  );
}
