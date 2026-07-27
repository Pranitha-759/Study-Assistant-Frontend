/**
 * Validates if a string is a valid JSON string.
 * @param {string} str - The string to validate.
 * @returns {boolean} True if the string is valid JSON, false otherwise.
 */
export function validateJSON(str) {
  if (typeof str !== 'string') return false;
  try {
    const parsed = JSON.parse(str);
    return typeof parsed === 'object' && parsed !== null;
  } catch (e) {
    return false;
  }
}

/**
 * Validates the parsed object against the required Study Assistant JSON schema.
 * Checks for:
 * - flashcards is an array
 * - quiz is an array
 * - every flashcard has question and answer (as non-empty strings)
 * - every quiz item has question, options, correctAnswer
 * - options contains exactly four strings
 * - correctAnswer matches one of the options
 * 
 * @param {any} data - The parsed object.
 * @returns {{isValid: boolean, errors: string[]}} Validation result and array of errors if any.
 */
export function validateSchema(data) {
  const errors = [];

  if (!data || typeof data !== 'object') {
    return { isValid: false, errors: ['Response is not an object or is empty'] };
  }

  // 1. Validate flashcards structure
  if (!('flashcards' in data)) {
    errors.push("Missing 'flashcards' key");
  } else if (!Array.isArray(data.flashcards)) {
    errors.push("'flashcards' must be an array");
  } else {
    data.flashcards.forEach((card, index) => {
      if (!card || typeof card !== 'object') {
        errors.push(`Flashcard at index ${index} is not an object`);
        return;
      }
      if (typeof card.question !== 'string' || card.question.trim() === '') {
        errors.push(`Flashcard at index ${index} must have a non-empty string 'question'`);
      }
      if (typeof card.answer !== 'string' || card.answer.trim() === '') {
        errors.push(`Flashcard at index ${index} must have a non-empty string 'answer'`);
      }
    });
  }

  // 2. Validate quiz structure
  if (!('quiz' in data)) {
    errors.push("Missing 'quiz' key");
  } else if (!Array.isArray(data.quiz)) {
    errors.push("'quiz' must be an array");
  } else {
    data.quiz.forEach((item, index) => {
      if (!item || typeof item !== 'object') {
        errors.push(`Quiz item at index ${index} is not an object`);
        return;
      }
      if (typeof item.question !== 'string' || item.question.trim() === '') {
        errors.push(`Quiz item at index ${index} must have a non-empty string 'question'`);
      }
      if (!Array.isArray(item.options)) {
        errors.push(`Quiz item at index ${index} must have an 'options' array`);
      } else if (item.options.length !== 4) {
        errors.push(`Quiz item at index ${index} 'options' must have exactly 4 choices`);
      } else {
        item.options.forEach((opt, optIndex) => {
          if (typeof opt !== 'string' || opt.trim() === '') {
            errors.push(`Quiz item at index ${index}, option ${optIndex} is not a valid non-empty string`);
          }
        });
      }
      if (typeof item.correctAnswer !== 'string' || item.correctAnswer.trim() === '') {
        errors.push(`Quiz item at index ${index} must have a non-empty string 'correctAnswer'`);
      } else if (Array.isArray(item.options) && !item.options.includes(item.correctAnswer)) {
        errors.push(`Quiz item at index ${index} 'correctAnswer' (${item.correctAnswer}) must be one of the listed options`);
      }
    });
  }

  return {
    isValid: errors.length === 0,
    errors
  };
}

/**
 * Parses and validates the AI response text.
 * Trims markdown indicators like ```json or ``` if present.
 * @param {string} text - The raw text from the AI.
 * @returns {object} The parsed and validated JSON object.
 * @throws {Error} If parsing or schema validation fails.
 */
export function parseAIResponse(text) {
  if (!text || typeof text !== 'string') {
    throw new Error('Received empty or invalid response from AI');
  }

  let cleaned = text.trim();
  
  // Strip markdown code fences if present (e.g. ```json ... ```)
  if (cleaned.startsWith('```')) {
    const lines = cleaned.split('\n');
    if (lines[0].startsWith('```')) {
      lines.shift(); // Remove the open fence
    }
    if (lines[lines.length - 1].trim() === '```') {
      lines.pop(); // Remove the close fence
    }
    cleaned = lines.join('\n').trim();
  }

  // Find first '{' and last '}' to strip any external text wrapping
  const firstBrace = cleaned.indexOf('{');
  const lastBrace = cleaned.lastIndexOf('}');
  if (firstBrace === -1 || lastBrace === -1 || lastBrace < firstBrace) {
    throw new Error('AI output does not contain a valid JSON object structure');
  }
  
  cleaned = cleaned.substring(firstBrace, lastBrace + 1);

  let parsed;
  try {
    parsed = JSON.parse(cleaned);
  } catch (err) {
    throw new Error(`JSON parsing failed: ${err.message}. Raw: ${cleaned.substring(0, 100)}...`);
  }

  const validation = validateSchema(parsed);
  if (!validation.isValid) {
    throw new Error(`Schema validation failed:\n- ${validation.errors.join('\n- ')}`);
  }

  return parsed;
}
