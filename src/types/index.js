/**
 * @typedef {Object} Flashcard
 * @property {string} question - The query, concept, or term printed on the front.
 * @property {string} answer - The explanation, definition, or solution printed on the back.
 */

/**
 * @typedef {Object} QuizQuestion
 * @property {string} question - The conceptual question being tested.
 * @property {string[]} options - Exactly 4 distinct multiple-choice answer strings.
 * @property {string} correctAnswer - The exact matching string from options that represents the correct answer.
 */

/**
 * @typedef {Object} StudyGuideData
 * @property {Flashcard[]} flashcards - List of flashcard active learning pairs.
 * @property {QuizQuestion[]} quiz - List of multiple-choice comprehension questions.
 */

/**
 * @typedef {Object} QuizProgress
 * @property {number} score - Count of correct answers selected so far.
 * @property {number} total - Total questions currently loaded in the quiz.
 * @property {boolean} completed - True if the user completed the final question.
 */

export {};
