import React from 'react';
import { Award, CheckCircle, HelpCircle, XCircle } from 'lucide-react';

/**
 * ProgressTracker component showing metrics of flashcards studied and quiz scores.
 * 
 * @param {object} props
 * @param {number} props.totalCards - Total number of flashcards.
 * @param {number} props.knownCardsCount - Number of flashcards marked "known".
 * @param {number} props.unknownCardsCount - Number of flashcards marked "unknown".
 * @param {number} props.quizScore - Score achieved in the quiz.
 * @param {number} props.quizTotal - Total questions in the quiz.
 * @param {boolean} props.quizCompleted - Whether the quiz has been completed.
 */
export default function ProgressTracker({
  totalCards,
  knownCardsCount,
  unknownCardsCount,
  quizScore,
  quizTotal,
  quizCompleted
}) {
  const cardsReviewed = knownCardsCount + unknownCardsCount;
  const cardsPercent = totalCards > 0 ? Math.round((cardsReviewed / totalCards) * 100) : 0;
  const masteryPercent = totalCards > 0 ? Math.round((knownCardsCount / totalCards) * 100) : 0;
  
  const quizPercent = quizCompleted && quizTotal > 0 ? Math.round((quizScore / quizTotal) * 100) : 0;

  return (
    <div className="w-full max-w-4xl mx-auto py-6 px-4 animate-fade-in">
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        
        {/* Flashcard Progress Section */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm">
          <h4 className="font-heading text-base font-bold text-slate-800 dark:text-slate-200 mb-4 flex items-center space-x-2">
            <CheckCircle className="w-5 h-5 text-emerald-500" />
            <span>Flashcards Study Progress</span>
          </h4>
          
          {/* Progress Indicators */}
          <div className="space-y-4">
            <div>
              <div className="flex justify-between text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1">
                <span>Cards Reviewed</span>
                <span>{cardsReviewed} / {totalCards} ({cardsPercent}%)</span>
              </div>
              <div className="w-full h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                <div 
                  className="h-full bg-indigo-600 rounded-full transition-all duration-500"
                  style={{ width: `${cardsPercent}%` }}
                />
              </div>
            </div>

            <div>
              <div className="flex justify-between text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1">
                <span>Mastery Rate (Known)</span>
                <span>{knownCardsCount} / {totalCards} ({masteryPercent}%)</span>
              </div>
              <div className="w-full h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                <div 
                  className="h-full bg-emerald-500 rounded-full transition-all duration-500"
                  style={{ width: `${masteryPercent}%` }}
                />
              </div>
            </div>

            {/* Micro Cards Grid */}
            <div className="grid grid-cols-3 gap-2.5 pt-2">
              <div className="bg-slate-50 dark:bg-slate-950 p-2.5 rounded-xl border border-slate-100 dark:border-slate-900/50 text-center">
                <span className="block text-xs font-semibold text-slate-400 dark:text-slate-500">Unstudied</span>
                <span className="text-sm font-bold text-slate-700 dark:text-slate-300">
                  {totalCards - cardsReviewed}
                </span>
              </div>
              <div className="bg-emerald-50/40 dark:bg-emerald-950/10 p-2.5 rounded-xl border border-emerald-100/50 dark:border-emerald-900/10 text-center">
                <span className="block text-xs font-semibold text-emerald-600 dark:text-emerald-500">Known</span>
                <span className="text-sm font-bold text-emerald-700 dark:text-emerald-400">
                  {knownCardsCount}
                </span>
              </div>
              <div className="bg-amber-50/40 dark:bg-amber-950/10 p-2.5 rounded-xl border border-amber-100/50 dark:border-amber-900/10 text-center">
                <span className="block text-xs font-semibold text-amber-600 dark:text-amber-500">Unknown</span>
                <span className="text-sm font-bold text-amber-700 dark:text-amber-400">
                  {unknownCardsCount}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Quiz Progress Section */}
        <div className="bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 rounded-2xl p-5 shadow-sm">
          <h4 className="font-heading text-base font-bold text-slate-800 dark:text-slate-200 mb-4 flex items-center space-x-2">
            <Award className="w-5 h-5 text-indigo-500" />
            <span>Quiz Performance</span>
          </h4>

          {quizCompleted ? (
            <div className="space-y-4">
              <div>
                <div className="flex justify-between text-xs font-semibold text-slate-500 dark:text-slate-400 mb-1">
                  <span>Correct Answers</span>
                  <span>{quizScore} / {quizTotal} ({quizPercent}%)</span>
                </div>
                <div className="w-full h-2 rounded-full bg-slate-100 dark:bg-slate-800 overflow-hidden">
                  <div 
                    className={`h-full rounded-full transition-all duration-500 ${
                      quizPercent >= 80 ? 'bg-emerald-500' : quizPercent >= 50 ? 'bg-amber-500' : 'bg-red-500'
                    }`}
                    style={{ width: `${quizPercent}%` }}
                  />
                </div>
              </div>

              {/* Quiz Summary Stats Card */}
              <div className="flex items-center space-x-4 bg-slate-50 dark:bg-slate-950 border border-slate-100 dark:border-slate-900/50 p-4.5 rounded-xl">
                <div className={`w-12 h-12 rounded-xl flex items-center justify-center shrink-0 ${
                  quizPercent >= 80 
                    ? 'bg-emerald-100/60 dark:bg-emerald-950/20 text-emerald-600 dark:text-emerald-400' 
                    : quizPercent >= 50 
                      ? 'bg-amber-100/60 dark:bg-amber-950/20 text-amber-600 dark:text-amber-400' 
                      : 'bg-red-100/60 dark:bg-red-950/20 text-red-600 dark:text-red-400'
                }`}>
                  <Award className="w-6.5 h-6.5" />
                </div>
                <div>
                  <span className="block text-xs font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider">
                    Performance Tier
                  </span>
                  <span className="text-sm font-bold text-slate-800 dark:text-slate-200">
                    {quizPercent === 100 
                      ? 'Perfect Score! 🌟' 
                      : quizPercent >= 80 
                        ? 'Excellent Work! 🚀' 
                        : quizPercent >= 50 
                          ? 'Getting There! 👍' 
                          : 'Needs Review 📚'}
                  </span>
                </div>
              </div>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center py-6 text-center">
              <HelpCircle className="w-10 h-10 text-slate-300 dark:text-slate-700 mb-2.5 animate-pulse" />
              <p className="text-sm text-slate-500 dark:text-slate-400 max-w-[240px]">
                Complete the quiz questions below to review your conceptual comprehension metrics.
              </p>
            </div>
          )}
        </div>

      </div>
    </div>
  );
}
