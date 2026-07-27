import React, { useState, useEffect } from 'react';
import { ChevronLeft, ChevronRight, Check, X, Keyboard, RefreshCw, Star } from 'lucide-react';

/**
 * Flashcards component for active recall training.
 * Supports card flipping, visual known/unknown status indicators, and keyboard shortcuts.
 * 
 * @param {object} props
 * @param {Array<{question: string, answer: string}>} props.cards - The list of flashcards.
 * @param {Array<number>} props.knownIndices - Indices of cards marked as known.
 * @param {Array<number>} props.unknownIndices - Indices of cards marked as unknown.
 * @param {Function} props.onMarkKnown - Callback when a card is marked as known.
 * @param {Function} props.onMarkUnknown - Callback when a card is marked as unknown.
 */
export default function Flashcards({
  cards = [],
  knownIndices = [],
  unknownIndices = [],
  onMarkKnown,
  onMarkUnknown
}) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);
  const [showShortcutsHelp, setShowShortcutsHelp] = useState(false);

  // If cards are empty, return nothing
  if (!cards.length) return null;

  const currentCard = cards[activeIndex];
  const isKnown = knownIndices.includes(activeIndex);
  const isUnknown = unknownIndices.includes(activeIndex);

  // Reset flip status when card index changes
  useEffect(() => {
    setIsFlipped(false);
  }, [activeIndex]);

  const handleNext = () => {
    if (activeIndex < cards.length - 1) {
      setActiveIndex(prev => prev + 1);
    } else {
      // Loop back to beginning
      setActiveIndex(0);
    }
  };

  const handlePrev = () => {
    if (activeIndex > 0) {
      setActiveIndex(prev => prev - 1);
    } else {
      // Loop to end
      setActiveIndex(cards.length - 1);
    }
  };

  const handleMarkKnown = () => {
    onMarkKnown(activeIndex);
    // Auto advance to next card after marking for faster workflow
    setTimeout(() => {
      handleNext();
    }, 200);
  };

  const handleMarkUnknown = () => {
    onMarkUnknown(activeIndex);
    setTimeout(() => {
      handleNext();
    }, 200);
  };

  // Keyboard shortcut listener
  useEffect(() => {
    const handleKeyDown = (e) => {
      // Check if cursor is in an input or textarea
      const target = e.target;
      if (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable) {
        return;
      }

      switch (e.code) {
        case 'Space':
          e.preventDefault();
          setIsFlipped(prev => !prev);
          break;
        case 'ArrowRight':
          e.preventDefault();
          handleNext();
          break;
        case 'ArrowLeft':
          e.preventDefault();
          handlePrev();
          break;
        case 'KeyK':
          e.preventDefault();
          handleMarkKnown();
          break;
        case 'KeyU':
          e.preventDefault();
          handleMarkUnknown();
          break;
        default:
          break;
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeIndex, cards.length, knownIndices, unknownIndices]);

  return (
    <div className="w-full max-w-2xl mx-auto py-6 px-4 animate-fade-in flex flex-col items-center">
      
      {/* Top Meta info */}
      <div className="w-full flex items-center justify-between mb-4">
        <span className="text-sm font-semibold text-slate-500 dark:text-slate-400">
          Card {activeIndex + 1} of {cards.length}
        </span>
        
        {/* Visual State Indicators */}
        <div className="flex items-center space-x-2">
          {isKnown && (
            <span className="inline-flex items-center space-x-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-100 dark:bg-emerald-950/40 text-emerald-700 dark:text-emerald-400 border border-emerald-200 dark:border-emerald-900/30">
              <Check className="w-3.5 h-3.5" />
              <span>Known</span>
            </span>
          )}
          {isUnknown && (
            <span className="inline-flex items-center space-x-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-100 dark:bg-amber-950/40 text-amber-700 dark:text-amber-400 border border-amber-200 dark:border-amber-900/30">
              <X className="w-3.5 h-3.5" />
              <span>Review Needed</span>
            </span>
          )}
          {!isKnown && !isUnknown && (
            <span className="inline-flex items-center space-x-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 border border-slate-200 dark:border-slate-700">
              <span>Unstudied</span>
            </span>
          )}
        </div>
      </div>

      {/* Progress Bar */}
      <div className="w-full h-1.5 rounded-full bg-slate-100 dark:bg-slate-800 mb-6 overflow-hidden">
        <div 
          className="h-full bg-gradient-to-r from-violet-600 to-indigo-600 rounded-full transition-all duration-300"
          style={{ width: `${((activeIndex + 1) / cards.length) * 100}%` }}
        />
      </div>

      {/* Flipping Card Container */}
      <div 
        onClick={() => setIsFlipped(!isFlipped)}
        className="w-full h-80 sm:h-96 perspective-1000 cursor-pointer group mb-6 select-none"
        role="button"
        tabIndex={0}
        aria-label={`Flashcard: ${isFlipped ? 'Answer side' : 'Question side'}. Press Space to flip.`}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            setIsFlipped(!isFlipped);
          }
        }}
      >
        <div className={`relative w-full h-full duration-500 preserve-3d transition-transform ${
          isFlipped ? 'rotate-y-180' : ''
        }`}>
          
          {/* Front Side (Question) */}
          <div className="absolute inset-0 w-full h-full backface-hidden bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl shadow-sm p-8 flex flex-col justify-between transition-colors duration-300">
            <span className="text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
              Question / Concept
            </span>
            <div className="flex-1 flex items-center justify-center py-6">
              <h3 className="font-heading text-lg sm:text-2xl font-bold text-center text-slate-800 dark:text-white leading-relaxed max-h-full overflow-y-auto">
                {currentCard.question}
              </h3>
            </div>
            <div className="flex items-center justify-center space-x-1.5 text-xs text-slate-400 dark:text-slate-600">
              <RefreshCw className="w-3.5 h-3.5 animate-spin-slow" />
              <span>Click card or press Space to reveal answer</span>
            </div>
          </div>

          {/* Back Side (Answer) */}
          <div className="absolute inset-0 w-full h-full backface-hidden rotate-y-180 bg-slate-50 dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-3xl shadow-sm p-8 flex flex-col justify-between transition-colors duration-300">
            <span className="text-xs font-bold text-violet-600 dark:text-violet-400 uppercase tracking-wider flex items-center space-x-1">
              <Star className="w-3.5 h-3.5 fill-violet-600 dark:fill-violet-400" />
              <span>Answer / Explanation</span>
            </span>
            <div className="flex-1 flex items-center justify-center py-6">
              <p className="text-base sm:text-lg text-center text-slate-700 dark:text-slate-200 leading-relaxed max-h-full overflow-y-auto">
                {currentCard.answer}
              </p>
            </div>
            <div className="flex items-center justify-center space-x-1.5 text-xs text-slate-400 dark:text-slate-600">
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Click card or press Space to see question</span>
            </div>
          </div>

        </div>
      </div>

      {/* Known / Unknown Action buttons */}
      <div className="w-full grid grid-cols-2 gap-4 mb-8">
        <button
          onClick={(e) => {
            e.stopPropagation();
            handleMarkUnknown();
          }}
          className={`flex items-center justify-center space-x-2 py-3 px-4 rounded-xl border font-semibold text-sm transition-all duration-200 active:scale-97 ${
            isUnknown
              ? 'bg-amber-600 text-white border-amber-600'
              : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-amber-600 dark:text-amber-400 hover:bg-amber-50 dark:hover:bg-amber-950/20 hover:border-amber-200 dark:hover:border-amber-900/30'
          }`}
        >
          <X className="w-4 h-4 shrink-0" />
          <span>Still Reviewing (U)</span>
        </button>

        <button
          onClick={(e) => {
            e.stopPropagation();
            handleMarkKnown();
          }}
          className={`flex items-center justify-center space-x-2 py-3 px-4 rounded-xl border font-semibold text-sm transition-all duration-200 active:scale-97 ${
            isKnown
              ? 'bg-emerald-600 text-white border-emerald-600'
              : 'bg-white dark:bg-slate-900 border-slate-200 dark:border-slate-800 text-emerald-600 dark:text-emerald-400 hover:bg-emerald-50 dark:hover:bg-emerald-950/20 hover:border-emerald-200 dark:hover:border-emerald-900/30'
          }`}
        >
          <Check className="w-4 h-4 shrink-0" />
          <span>Know Answer (K)</span>
        </button>
      </div>

      {/* Navigation Controls */}
      <div className="flex items-center justify-between w-full border-t border-slate-200 dark:border-slate-800 pt-5">
        <button
          onClick={handlePrev}
          className="flex items-center space-x-1 px-4 py-2 rounded-xl text-sm font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 active:scale-95 transition-all duration-200"
        >
          <ChevronLeft className="w-4 h-4" />
          <span>Prev</span>
        </button>

        {/* Keyboard Shortcuts Prompt */}
        <div>
          <button
            onClick={() => setShowShortcutsHelp(!showShortcutsHelp)}
            className="flex items-center space-x-1.5 px-3 py-1.5 rounded-lg text-xs font-semibold text-slate-400 hover:text-slate-600 dark:hover:text-slate-200"
          >
            <Keyboard className="w-3.5 h-3.5" />
            <span>Keyboard Shortcuts</span>
          </button>
        </div>

        <button
          onClick={handleNext}
          className="flex items-center space-x-1 px-4 py-2 rounded-xl text-sm font-semibold text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 active:scale-95 transition-all duration-200"
        >
          <span>Next</span>
          <ChevronRight className="w-4 h-4" />
        </button>
      </div>

      {/* Keyboard Shortcuts Tray */}
      {showShortcutsHelp && (
        <div className="w-full bg-slate-100 dark:bg-slate-950 border border-slate-200 dark:border-slate-900 rounded-xl p-4 mt-4 text-xs text-slate-500 dark:text-slate-400 space-y-2 animate-slide-up">
          <span className="block font-bold text-slate-600 dark:text-slate-300 uppercase tracking-wider mb-1">
            Keyboard Shortcuts List
          </span>
          <div className="grid grid-cols-2 gap-x-6 gap-y-1.5">
            <div className="flex justify-between">
              <span>Flip Card:</span>
              <kbd className="px-1.5 py-0.5 rounded border border-slate-300 dark:border-slate-800 font-mono bg-white dark:bg-slate-900">Space</kbd>
            </div>
            <div className="flex justify-between">
              <span>Next Card:</span>
              <kbd className="px-1.5 py-0.5 rounded border border-slate-300 dark:border-slate-800 font-mono bg-white dark:bg-slate-900">→</kbd>
            </div>
            <div className="flex justify-between">
              <span>Prev Card:</span>
              <kbd className="px-1.5 py-0.5 rounded border border-slate-300 dark:border-slate-800 font-mono bg-white dark:bg-slate-900">←</kbd>
            </div>
            <div className="flex justify-between">
              <span>Mark Known:</span>
              <kbd className="px-1.5 py-0.5 rounded border border-slate-300 dark:border-slate-800 font-mono bg-white dark:bg-slate-900">K</kbd>
            </div>
            <div className="flex justify-between">
              <span>Mark Review:</span>
              <kbd className="px-1.5 py-0.5 rounded border border-slate-300 dark:border-slate-800 font-mono bg-white dark:bg-slate-900">U</kbd>
            </div>
          </div>
        </div>
      )}
      
    </div>
  );
}
