import express from 'express';
import { GoogleGenerativeAI } from '@google/generative-ai';
import { SYSTEM_INSTRUCTION, getPrompt, SCHEMA_DEFINITION } from '../prompts/studyPrompt.js';
import { parseAIResponse } from '../../src/utils/parser.js';

const router = express.Router();

router.post('/', async (req, res, next) => {
  const { text } = req.body;

  if (!text || typeof text !== 'string' || text.trim() === '') {
    return res.status(400).json({ error: 'Please provide study notes or a topic to generate content.' });
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'your_gemini_api_key_here' || apiKey.trim() === '') {
    return res.status(500).json({
      error: 'Gemini API key is not configured on the backend. Please add GEMINI_API_KEY to your backend .env file.'
    });
  }

  try {
    const genAI = new GoogleGenerativeAI(apiKey);
    const model = genAI.getGenerativeModel({
      model: 'gemini-3.5-flash',
      systemInstruction: SYSTEM_INSTRUCTION,
      generationConfig: {
        responseMimeType: 'application/json',
        responseSchema: SCHEMA_DEFINITION,
        temperature: 0.2, // lower temperature ensures more deterministic structure
      }
    });

    const maxRetries = 3;
    let attempt = 0;
    let currentPrompt = getPrompt(text);
    let lastError = null;

    while (attempt < maxRetries) {
      attempt++;
      try {
        console.log(`[API] Generation attempt ${attempt}/${maxRetries} starting...`);

        // Enforce a timeout for the API call to handle slow connection timeouts
        const apiCall = model.generateContent(currentPrompt);
        const timeoutCall = new Promise((_, reject) =>
          setTimeout(() => reject(new Error('AI API request timed out')), 20000)
        );

        const result = await Promise.race([apiCall, timeoutCall]);
        const responseText = result.response.text();

        console.log(`[API] Response received from AI model.`);
        const parsedJSON = parseAIResponse(responseText);

        console.log(`[API] Successfully parsed and validated JSON on attempt ${attempt}`);
        return res.json(parsedJSON);

      } catch (err) {
        lastError = err;
        console.warn(`[API] Attempt ${attempt} failed with error: ${err.message}`);

        if (attempt < maxRetries) {
          // Instruct the model on the error it made to guide the correction on retry
          currentPrompt += `\n\n[Correction Notice] Your previous attempt generated invalid data with the following error: "${err.message}". Please ensure you follow the JSON schema strictly and try again.`;
        }
      }
    }

    // If we exhaust retries, return an error
    console.error(`[API] All ${maxRetries} attempts failed to produce valid study JSON.`);
    return res.status(502).json({
      error: 'The AI model generated content that failed our validation rules after multiple attempts.',
      details: lastError?.message || 'Unknown parsing error'
    });

  } catch (globalError) {
    console.error(`[API] Global exception in generation route:`, globalError);
    return res.status(500).json({
      error: 'An internal error occurred while communicating with the AI service.',
      details: globalError.message
    });
  }
});

export default router;
