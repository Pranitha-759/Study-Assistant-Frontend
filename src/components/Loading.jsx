import React, { useState, useEffect } from 'react';
import { Sparkles, Brain, BookOpen, HelpCircle } from 'lucide-react';

const TIPS = [
  {
    icon: Brain,
    title: 'Active Recall',
    desc: 'Testing yourself with flashcards is 150% more effective for long-term memory retention than passive re-reading.'
  },
  {
    icon: BookOpen,
    title: 'Spaced Repetition',
    desc: 'Reviewing this material again in 24 hours, then in 3 days, and then 7 days later will help build permanent neural connections.'
  },
  {
    icon: HelpCircle,
    title: 'Feynman Technique',
    desc: 'Try explaining the answers to these flashcards to a friend (or out loud to yourself) in simple terms to spot gaps in your knowledge.'
  },
  {
    icon: Sparkles,
    title: 'AI Structuring',
    desc: 'Our AI model is currently parsing your text, identifying key concepts, and formatting options for your custom quiz.'
  }
];

export default function Loading() {
  const [tipIndex, setTipIndex] = useState(0);

  // Rotate educational study tips every 4.5 seconds
  useEffect(() => {
    const interval = setInterval(() => {
      setTipIndex(prev => (prev + 1) % TIPS.length);
    }, 4500);

    return () => clearInterval(interval);
  }, []);

  const ActiveIcon = TIPS[tipIndex].icon;

  return (
    <div className="w-full max-w-2xl mx-auto py-12 px-4 flex flex-col items-center justify-center min-h-[400px] animate-fade-in">
      {/* Visual Loader Graphics */}
      <div className="relative mb-8">
        {/* Outer glowing pulsing aura */}
        <div className="absolute inset-0 rounded-full bg-violet-500/20 blur-xl animate-pulse" />
        
        {/* Inner rotating frame */}
        <div className="relative w-20 h-20 rounded-full border-4 border-slate-100 dark:border-slate-800 border-t-violet-600 dark:border-t-violet-400 animate-spin" />
        
        {/* Fixed center icon */}
        <div className="absolute inset-0 flex items-center justify-center">
          <Brain className="w-7 h-7 text-violet-600 dark:text-violet-400 animate-pulse-subtle" />
        </div>
      </div>

      {/* Main Status Text */}
      <h3 className="font-heading text-xl font-bold text-slate-800 dark:text-slate-100 mb-2">
        Analyzing and Structuring Material
      </h3>
      <p className="text-sm text-slate-500 dark:text-slate-400 mb-8 animate-pulse text-center max-w-sm">
        Prompting AI to generate flashcards and quizzes. This usually takes between 3 to 10 seconds...
      </p>

      {/* Glassmorphic Tip Card */}
      <div className="w-full bg-white/40 dark:bg-slate-900/40 backdrop-blur-md border border-slate-200/60 dark:border-slate-800/60 rounded-2xl p-5 shadow-sm transition-all duration-300">
        <div className="flex items-start space-x-3.5">
          <div className="p-2.5 rounded-xl bg-violet-100/50 dark:bg-violet-950/30 text-violet-600 dark:text-violet-400 shrink-0">
            <ActiveIcon className="w-5.5 h-5.5 animate-bounce" />
          </div>
          <div>
            <span className="block text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-0.5">
              Study Strategy: {TIPS[tipIndex].title}
            </span>
            <p className="text-sm font-medium text-slate-700 dark:text-slate-300 leading-relaxed">
              {TIPS[tipIndex].desc}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
