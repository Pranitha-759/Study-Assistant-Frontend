import React, { useState, useRef, useEffect } from 'react';
import axios from 'axios';

// Component Imports
import Navbar from './components/Navbar';
import TextInput from './components/TextInput';
import Loading from './components/Loading';
import ErrorState from './components/ErrorState';
import EmptyState from './components/EmptyState';
import ProgressTracker from './components/ProgressTracker';
import Flashcards from './components/Flashcards';
import Quiz from './components/Quiz';

// Hook & Service Imports
import { useLocalStorage } from './hooks/useLocalStorage';
import { generateStudyContent, retryRequest } from './services/api';

// Icon Imports
import { CreditCard, Award, BarChart3, AlertCircle } from 'lucide-react';

const getInitialTheme = () => {
  if (typeof window !== 'undefined' && window.localStorage) {
    const stored = window.localStorage.getItem('theme');
    if (stored) {
      try {
        return JSON.parse(stored);
      } catch (e) {
        return 'light';
      }
    }
    const userMedia = window.matchMedia('(prefers-color-scheme: dark)');
    if (userMedia.matches) return 'dark';
  }
  return 'light';
};

export default function App() {
  // Theme state
  const [theme, setTheme] = useLocalStorage('theme', getInitialTheme());

  // Core study data states
  const [studyData, setStudyData] = useLocalStorage('study_data', null);
  const [notes, setNotes] = useLocalStorage('study_notes', '');

  // Progress metrics states
  const [knownIndices, setKnownIndices] = useLocalStorage('known_indices', []);
  const [unknownIndices, setUnknownIndices] = useLocalStorage('unknown_indices', []);
  const [quizProgress, setQuizProgress] = useLocalStorage('quiz_progress', {
    score: 0,
    total: 0,
    completed: false
  });

  // UI state
  const [activeTab, setActiveTab] = useState('flashcards');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  // Ref to cancel pending requests on double clicks or consecutive requests
  const abortControllerRef = useRef(null);

  // Cleanup abort controller on unmount
  useEffect(() => {
    return () => {
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
    };
  }, []);

  // Submit trigger to request LLM generation
  const handleGenerate = async (inputText) => {
    // Abort any ongoing request before initiating a new one
    if (abortControllerRef.current) {
      abortControllerRef.current.abort();
    }

    const controller = new AbortController();
    abortControllerRef.current = controller;

    setIsLoading(true);
    setError(null);
    setNotes(inputText);

    try {
      // Use retryRequest helper to handle transient failures or rate-limiting
      const data = await retryRequest(() => generateStudyContent(inputText, controller.signal));
      
      setStudyData(data);
      
      // Reset progress trackers for the new guide
      setKnownIndices([]);
      setUnknownIndices([]);
      setQuizProgress({
        score: 0,
        total: data.quiz?.length || 0,
        completed: false
      });
      
      setActiveTab('flashcards');
    } catch (err) {
      // If error is due to cancellation, ignore it
      if (axios.isCancel(err)) {
        console.log('[App] Request cancelled by user/newer request.');
        return;
      }
      
      console.error('[App] Generation error:', err);
      setError({
        message: err.response?.data?.error || err.message || 'A network error occurred while communicating with the server.',
        details: err.response?.data?.details || err.stack || ''
      });
    } finally {
      // Only set loading to false if this request is indeed the active controller
      if (abortControllerRef.current === controller) {
        setIsLoading(false);
      }
    }
  };

  // Triggers reload of notes if the request fails
  const handleRetry = () => {
    if (notes) {
      handleGenerate(notes);
    }
  };

  // Reset session data back to blank editor
  const handleResetSession = () => {
    if (window.confirm('Are you sure you want to clear this study session and enter new notes? This resets your progress.')) {
      setStudyData(null);
      setNotes('');
      setKnownIndices([]);
      setUnknownIndices([]);
      setQuizProgress({ score: 0, total: 0, completed: false });
      setError(null);
      setActiveTab('flashcards');
    }
  };

  // Handle flashcard markings
  const handleMarkKnown = (index) => {
    if (!knownIndices.includes(index)) {
      setKnownIndices(prev => [...prev, index]);
    }
    // Remove from unknown list if present
    setUnknownIndices(prev => prev.filter(i => i !== index));
  };

  const handleMarkUnknown = (index) => {
    if (!unknownIndices.includes(index)) {
      setUnknownIndices(prev => [...prev, index]);
    }
    // Remove from known list if present
    setKnownIndices(prev => prev.filter(i => i !== index));
  };

  // Handles updating quiz progression stats
  const handleQuizProgress = (stats) => {
    setQuizProgress(stats);
  };

  // Focus utility for empty state card button
  const handleFocusEditor = () => {
    const inputEl = document.getElementById('notes-input');
    if (inputEl) {
      inputEl.scrollIntoView({ behavior: 'smooth' });
      inputEl.focus();
    }
  };

  return (
    <div className="min-h-screen flex flex-col transition-colors duration-300">
      {/* Brand Header & Mode Selector */}
      <Navbar
        hasData={!!studyData}
        onReset={handleResetSession}
        theme={theme}
        setTheme={setTheme}
      />

      <main className="flex-grow max-w-6xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6">
        
        {/* If AI Response generation is active */}
        {isLoading && <Loading />}

        {/* If error state occurs */}
        {!isLoading && error && (
          <ErrorState
            message={error.message}
            details={error.details}
            onRetry={handleRetry}
          />
        )}

        {/* Editor Screen (when no data or during layout input) */}
        {!isLoading && !error && !studyData && (
          <TextInput
            isLoading={isLoading}
            onSubmit={handleGenerate}
          />
        )}

        {/* Study Dashboard Screen (once study data is ready) */}
        {!isLoading && !error && studyData && (
          <div className="space-y-6">
            
            {/* Navigational Tabs Bar */}
            <div className="flex border-b border-slate-200 dark:border-slate-800">
              <button
                onClick={() => setActiveTab('flashcards')}
                className={`flex items-center space-x-2 py-4 px-6 border-b-2 font-heading text-sm font-semibold transition-all duration-200 ${
                  activeTab === 'flashcards'
                    ? 'border-violet-600 text-violet-600 dark:border-violet-400 dark:text-violet-400'
                    : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
                }`}
              >
                <CreditCard className="w-4.5 h-4.5" />
                <span>Flashcards</span>
              </button>

              <button
                onClick={() => setActiveTab('quiz')}
                className={`flex items-center space-x-2 py-4 px-6 border-b-2 font-heading text-sm font-semibold transition-all duration-200 ${
                  activeTab === 'quiz'
                    ? 'border-violet-600 text-violet-600 dark:border-violet-400 dark:text-violet-400'
                    : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
                }`}
              >
                <Award className="w-4.5 h-4.5" />
                <span>Comprehension Quiz</span>
              </button>

              <button
                onClick={() => setActiveTab('progress')}
                className={`flex items-center space-x-2 py-4 px-6 border-b-2 font-heading text-sm font-semibold transition-all duration-200 ${
                  activeTab === 'progress'
                    ? 'border-violet-600 text-violet-600 dark:border-violet-400 dark:text-violet-400'
                    : 'border-transparent text-slate-500 dark:text-slate-400 hover:text-slate-800 dark:hover:text-slate-200'
                }`}
              >
                <BarChart3 className="w-4.5 h-4.5" />
                <span>Study Stats</span>
              </button>
            </div>

            {/* Render selected Dashboard Tab content */}
            {activeTab === 'flashcards' && (
              <div className="space-y-6">
                <Flashcards
                  cards={studyData.flashcards}
                  knownIndices={knownIndices}
                  unknownIndices={unknownIndices}
                  onMarkKnown={handleMarkKnown}
                  onMarkUnknown={handleMarkUnknown}
                />
              </div>
            )}

            {activeTab === 'quiz' && (
              <Quiz
                questions={studyData.quiz}
                onQuizProgressUpdate={handleQuizProgress}
              />
            )}

            {activeTab === 'progress' && (
              <ProgressTracker
                totalCards={studyData.flashcards?.length || 0}
                knownCardsCount={knownIndices.length}
                unknownCardsCount={unknownIndices.length}
                quizScore={quizProgress.score}
                quizTotal={quizProgress.total}
                quizCompleted={quizProgress.completed}
              />
            )}
          </div>
        )}

        {/* Empty state visual fallback */}
        {!isLoading && !error && !studyData && notes && (
          <EmptyState onFocusInput={handleFocusEditor} />
        )}
      </main>

      {/* Footer bar */}
      <footer className="py-6 border-t border-slate-200 dark:border-slate-900 bg-white/50 dark:bg-slate-950/50 transition-colors duration-300">
        <div className="max-w-6xl mx-auto px-4 text-center text-xs text-slate-400 dark:text-slate-600 font-medium">
          StudyFlow AI &copy; {new Date().getFullYear()} - Designed to boost active recall and textbook comprehension.
        </div>
      </footer>
    </div>
  );
}
