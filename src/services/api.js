import axios from 'axios';

const API_BASE_URL = 'http://localhost:5000/api';

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000, // 30 seconds client-side timeout
  headers: {
    'Content-Type': 'application/json'
  }
});

/**
 * Retries a promise-returning API call function if it fails, using exponential backoff.
 * If the request was aborted by an AbortController, it skips retrying and propagates the cancellation.
 * 
 * @param {Function} apiCallFn - A function returning a Promise.
 * @param {number} retries - Maximum retry attempts (default: 3).
 * @param {number} delay - Base delay in milliseconds between retries (default: 1000).
 * @returns {Promise<any>}
 */
export async function retryRequest(apiCallFn, retries = 3, delay = 1000) {
  try {
    return await apiCallFn();
  } catch (error) {
    // If the request was cancelled/aborted by the AbortController, do NOT retry.
    if (axios.isCancel(error)) {
      throw error;
    }
    
    // If we've run out of retries, propagate the final error
    if (retries <= 1) {
      throw error;
    }

    console.warn(`[API Client] Request failed: "${error.message}". Retrying in ${delay}ms... (${retries - 1} attempts left)`);
    
    // Wait for the specified delay with backoff
    await new Promise(resolve => setTimeout(resolve, delay));
    return retryRequest(apiCallFn, retries - 1, delay * 2);
  }
}

/**
 * Generates study materials by sending notes or topic text to the Express backend.
 * 
 * @param {string} text - The input text or study topic.
 * @param {AbortSignal} [signal] - Optional AbortSignal from AbortController to cancel stale requests.
 * @returns {Promise<object>} The parsed flashcard and quiz JSON.
 */
export function generateStudyContent(text, signal) {
  return apiClient.post('/generate', { text }, { signal })
    .then(response => response.data);
}
