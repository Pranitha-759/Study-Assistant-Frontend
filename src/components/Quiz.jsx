import React, { useState, useEffect } from 'react';
import { Check, X, RotateCcw, Award, ChevronRight, AlertCircle } from 'lucide-react';

/**
 * Quiz component for validating text comprehension.
 * Supports multiple-choice options, answer validation, score, review, and retesting incorrect items.
 * 
 * @param {object} props
 * @param {Array<{question: string, options: string[], correctAnswer: string}>} props.questions - Original list of questions.
 * @param {Function} props.onQuizProgressUpdate - Callback to update parent state with quiz metrics (for the progress tracker).
 */
export default function Quiz({ questions = [], onQuizProgressUpdate }) {
  const [activeQuestions, setActiveQuestions] = useState(questions);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [selectedOption, setSelectedOption] = useState(null);
  const [isAnswered, setIsAnswered] = useState(false);
  const [history, setHistory] = useState([]); // [{ question, options, correctAnswer, selectedAnswer, isCorrect }]
  const [showResults, setShowResults] = useState(false);

  // Sync active questions if the master questions list changes (e.g. on session reset)
  useEffect(() => {
    setActiveQuestions(questions);
    resetQuiz();
  }, [questions]);

  // Reset the quiz to starting parameters
  const resetQuiz = () => {
    setActiveQuestions(questions);
    setCurrentIndex(0);
    setSelectedOption(null);
    setIsAnswered(false);
    setHistory([]);
    setShowResults(false);
    
    // Notify parent
    if (onQuizProgressUpdate) {
      onQuizProgressUpdate({ score: 0, total: questions.length, completed: false });
    }
  };

  // If there are no questions, return empty state notice
  if (!questions.length) return null;

  const currentQuestion = activeQuestions[currentIndex];

  // Handle selecting an option
  const handleOptionSelect = (option) => {
    if (isAnswered) return; // Prevent double-clicking

    setSelectedOption(option);
    setIsAnswered(true);

    const isCorrect = option === currentQuestion.correctAnswer;
    const newHistoryItem = {
      ...currentQuestion,
      selectedAnswer: option,
      isCorrect
    };

    const updatedHistory = [...history, newHistoryItem];
    setHistory(updatedHistory);

    // Calculate score so far
    const correctCount = updatedHistory.filter(h => h.isCorrect).length;
    
    if (onQuizProgressUpdate) {
      onQuizProgressUpdate({
        score: correctCount,
        total: activeQuestions.length,
        completed: currentIndex === activeQuestions.length - 1
      });
    }
  };

  // Move to next question or show final scores
  const handleNext = () => {
    if (currentIndex < activeQuestions.length - 1) {
      setCurrentIndex(prev => prev + 1);
      setSelectedOption(null);
      setIsAnswered(false);
    } else {
      setShowResults(true);
    }
  };

  // Filter and load ONLY incorrect questions for retest
  const handleRetestIncorrect = () => {
    const incorrectQuestions = history.filter(h => !h.isCorrect).map(h => ({
      question: h.question,
      options: h.options,
      correctAnswer: h.correctAnswer
    }));

    setActiveQuestions(incorrectQuestions);
    setCurrentIndex(0);
    setSelectedOption(null);
    setIsAnswered(false);
    setHistory([]);
    setShowResults(false);

    if (onQuizProgressUpdate) {
      onQuizProgressUpdate({ score: 0, total: incorrectQuestions.length, completed: false });
    }
  };

  // Calculate final score statistics
  const score = history.filter(h => h.isCorrect).length;
  const incorrectCount = activeQuestions.length - score;
  const percentage = Math.round((score / activeQuestions.length) * 100);

  // If we are showing final scorecard results
  if (showResults) {
    return (
      <div className="w-full max-w-2xl mx-auto py-6 px-4 animate-fade-in space-y-6">
        
        {/* Results Card */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 sm:p-8 shadow-sm text-center">
          <div className="w-16 h-16 rounded-2xl bg-indigo-50 dark:bg-indigo-950/30 text-indigo-600 dark:text-indigo-400 flex items-center justify-center mx-auto mb-4">
            <Award className="w-9 h-9" />
          </div>

          <h3 className="font-heading text-2xl font-bold text-slate-900 dark:text-white mb-1">
            Quiz Complete!
          </h3>
          <p className="text-sm text-slate-500 dark:text-slate-400 mb-6">
            Here is how you performed on this quiz segment.
          </p>

          {/* Large score indicator */}
          <div className="inline-block px-8 py-5 rounded-2xl bg-slate-50 dark:bg-slate-950 border border-slate-100 dark:border-slate-900/50 mb-6">
            <span className="block text-4xl font-extrabold text-slate-800 dark:text-white mb-0.5">
              {score} / {activeQuestions.length}
            </span>
            <span className={`text-sm font-bold ${
              percentage >= 80 ? 'text-emerald-500' : percentage >= 50 ? 'text-amber-500' : 'text-red-500'
            }`}>
              {percentage}% Mastery Rate
            </span>
          </div>

          {/* Action buttons */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
            {incorrectCount > 0 && (
              <button
                onClick={handleRetestIncorrect}
                className="w-full sm:w-auto flex items-center justify-center space-x-2 py-2.5 px-6 rounded-xl font-semibold text-white bg-indigo-600 hover:bg-indigo-500 active:scale-95 transition-all duration-200 shadow-sm"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Retest Incorrect ({incorrectCount})</span>
              </button>
            )}

            <button
              onClick={resetQuiz}
              className="w-full sm:w-auto flex items-center justify-center space-x-2 py-2.5 px-6 rounded-xl font-semibold text-slate-700 dark:text-slate-200 bg-slate-100 hover:bg-slate-200 dark:bg-slate-800 dark:hover:bg-slate-700 active:scale-95 transition-all duration-200"
            >
              <RotateCcw className="w-4 h-4" />
              <span>Reset Full Quiz</span>
            </button>
          </div>
        </div>

        {/* Review Wrong Answers Panel */}
        <div className="space-y-4">
          <h4 className="font-heading text-lg font-bold text-slate-800 dark:text-slate-200">
            Review Questions
          </h4>

          <div className="space-y-3">
            {history.map((item, idx) => (
              <div
                key={idx}
                className={`p-5 rounded-2xl border transition-all duration-200 bg-white dark:bg-slate-900 ${
                  item.isCorrect
                    ? 'border-emerald-100 dark:border-emerald-950/20'
                    : 'border-red-100 dark:border-red-950/20'
                }`}
              >
                <div className="flex items-start justify-between space-x-2 mb-3">
                  <span className="font-heading text-sm font-bold text-slate-800 dark:text-slate-200 leading-snug">
                    {idx + 1}. {item.question}
                  </span>
                  
                  {item.isCorrect ? (
                    <span className="inline-flex items-center space-x-0.5 text-xs font-bold text-emerald-600 dark:text-emerald-500 px-2 py-0.5 rounded bg-emerald-50 dark:bg-emerald-950/20">
                      <Check className="w-3.5 h-3.5" />
                      <span>Correct</span>
                    </span>
                  ) : (
                    <span className="inline-flex items-center space-x-0.5 text-xs font-bold text-red-600 dark:text-red-500 px-2 py-0.5 rounded bg-red-50 dark:bg-red-950/20">
                      <X className="w-3.5 h-3.5" />
                      <span>Incorrect</span>
                    </span>
                  )}
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs">
                  <div className="p-2.5 rounded-lg bg-slate-50 dark:bg-slate-950/50 border border-slate-100 dark:border-slate-900/40">
                    <span className="block text-slate-400 dark:text-slate-500 font-bold uppercase tracking-wider mb-0.5">
                      Your Answer
                    </span>
                    <span className={`font-medium ${item.isCorrect ? 'text-emerald-600 dark:text-emerald-400' : 'text-red-600 dark:text-red-400'}`}>
                      {item.selectedAnswer}
                    </span>
                  </div>

                  {!item.isCorrect && (
                    <div className="p-2.5 rounded-lg bg-emerald-50/50 dark:bg-emerald-950/10 border border-emerald-100/50 dark:border-emerald-950/15">
                      <span className="block text-emerald-600/70 dark:text-emerald-500/70 font-bold uppercase tracking-wider mb-0.5">
                        Correct Answer
                      </span>
                      <span className="font-semibold text-emerald-700 dark:text-emerald-400">
                        {item.correctAnswer}
                      </span>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // Active question testing view
  return (
    <div className="w-full max-w-2xl mx-auto py-6 px-4 animate-fade-in flex flex-col">
      {/* Top statistics tracker */}
      <div className="w-full flex items-center justify-between mb-4">
        <span className="text-sm font-semibold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
          Question {currentIndex + 1} of {activeQuestions.length}
        </span>
        <span className="text-sm font-bold text-indigo-600 dark:text-indigo-400">
          Score: {score}
        </span>
      </div>

      {/* Progress Bar */}
      <div className="w-full h-1.5 rounded-full bg-slate-100 dark:bg-slate-800 mb-6 overflow-hidden">
        <div 
          className="h-full bg-gradient-to-r from-violet-600 to-indigo-600 rounded-full transition-all duration-300"
          style={{ width: `${((currentIndex + 1) / activeQuestions.length) * 100}%` }}
        />
      </div>

      {/* Question Card */}
      <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-3xl p-6 sm:p-8 shadow-sm mb-5 transition-colors duration-300">
        <h3 className="font-heading text-lg sm:text-xl font-bold text-slate-800 dark:text-white leading-relaxed mb-6">
          {currentQuestion.question}
        </h3>

        {/* Choice buttons list */}
        <div className="space-y-3">
          {currentQuestion.options.map((option, idx) => {
            const isSelected = selectedOption === option;
            const isCorrectOption = option === currentQuestion.correctAnswer;
            
            let buttonClass = 'border-slate-200 dark:border-slate-800 hover:bg-slate-50 dark:hover:bg-slate-800/50 hover:border-slate-300 dark:hover:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-350';
            let iconMarkup = null;

            if (isAnswered) {
              if (isCorrectOption) {
                // Correct choice gets green highlight
                buttonClass = 'border-emerald-500 bg-emerald-50 dark:bg-emerald-950/20 text-emerald-800 dark:text-emerald-400 font-semibold';
                iconMarkup = <Check className="w-4 h-4 text-emerald-600 dark:text-emerald-400 shrink-0" />;
              } else if (isSelected) {
                // Incorrect selected choice gets red highlight
                buttonClass = 'border-red-500 bg-red-50 dark:bg-red-950/20 text-red-800 dark:text-red-400 font-semibold';
                iconMarkup = <X className="w-4 h-4 text-red-600 dark:text-red-400 shrink-0" />;
              } else {
                // Other options are dimmed
                buttonClass = 'border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-400 dark:text-slate-600 opacity-60';
              }
            }

            return (
              <button
                key={idx}
                type="button"
                onClick={() => handleOptionSelect(option)}
                disabled={isAnswered}
                className={`w-full flex items-center justify-between text-left p-4 rounded-2xl border text-sm sm:text-base transition-all duration-200 ${
                  !isAnswered ? 'active:scale-99' : ''
                } ${buttonClass}`}
              >
                <span className="pr-4">{option}</span>
                {iconMarkup}
              </button>
            );
          })}
        </div>
      </div>

      {/* Next Question action */}
      {isAnswered && (
        <button
          onClick={handleNext}
          className="flex items-center justify-center space-x-1.5 self-end py-2.5 px-6 rounded-xl font-semibold text-white bg-indigo-600 hover:bg-indigo-500 active:scale-95 transition-all duration-200 shadow-md shadow-indigo-500/10 animate-fade-in"
        >
          <span>
            {currentIndex === activeQuestions.length - 1 ? 'Show Results' : 'Next Question'}
          </span>
          <ChevronRight className="w-4 h-4" />
        </button>
      )}
    </div>
  );
}
