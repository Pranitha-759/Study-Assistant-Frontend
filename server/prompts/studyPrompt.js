/**
 * Prompts and configuration for the Study Assistant AI generation.
 */

export const SYSTEM_INSTRUCTION = `You are a professional educational assistant. Your task is to analyze the provided notes, text, or study topic, and generate high-quality, comprehensive study materials.

You must generate:
1. A list of exactly 6 to 8 comprehensive flashcards containing key terms, concepts, definitions, or questions.
2. A multiple-choice quiz of exactly 5 to 6 distinct questions testing comprehension of the material.

Guidelines:
- Flashcards should cover critical terms, formulas, dates, or concepts.
- The quiz questions must have exactly four multiple-choice options.
- The 'correctAnswer' must be one of the four options exactly.
- Make the questions challenging but fair, focusing on core understanding.
- Ensure the questions, answers, and choices contain no markdown formatting, backticks, or extra commentary.
- Return only the structured JSON format specified. Do not include markdown blocks like \`\`\`json.`;

export const getPrompt = (inputText) => {
  return `Generate study materials based on the following text or topic:

---
${inputText}
---

Your response must strictly conform to the following JSON structure:
{
  "flashcards": [
    {
      "question": "Question or term here",
      "answer": "Answer or definition here"
    }
  ],
  "quiz": [
    {
      "question": "Comprehension question here",
      "options": ["Option A", "Option B", "Option C", "Option D"],
      "correctAnswer": "Option B"
    }
  ]
}`;
};

export const SCHEMA_DEFINITION = {
  type: "object",
  properties: {
    flashcards: {
      type: "array",
      description: "List of flashcards for active recall study.",
      items: {
        type: "object",
        properties: {
          question: { type: "string", description: "The term, question, or front side of the card." },
          answer: { type: "string", description: "The definition, answer, or back side of the card." }
        },
        required: ["question", "answer"]
      }
    },
    quiz: {
      type: "array",
      description: "List of multiple choice quiz questions.",
      items: {
        type: "object",
        properties: {
          question: { type: "string", description: "The question prompt." },
          options: {
            type: "array",
            description: "Exactly four distinct choice options.",
            items: { type: "string" }
          },
          correctAnswer: { type: "string", description: "The exact matching text of the correct choice from the options array." }
        },
        required: ["question", "options", "correctAnswer"]
      }
    }
  },
  required: ["flashcards", "quiz"]
};
