import { useState, useEffect } from 'react';

/**
 * Custom Hook to store and synchronize state with localStorage.
 * 
 * @param {string} key - The key under which state is saved.
 * @param {any} initialValue - Default value if no item exists in localStorage.
 * @returns {[any, Function]} State value and state setter function.
 */
export function useLocalStorage(key, initialValue) {
  // Read value from localStorage, or use initialValue if empty/malformed
  const [storedValue, setStoredValue] = useState(() => {
    try {
      const item = window.localStorage.getItem(key);
      return item ? JSON.parse(item) : initialValue;
    } catch (error) {
      console.error(`[LocalStorage] Error reading key "${key}":`, error);
      return initialValue;
    }
  });

  // Update localStorage when state changes
  useEffect(() => {
    try {
      window.localStorage.setItem(key, JSON.stringify(storedValue));
    } catch (error) {
      console.error(`[LocalStorage] Error writing key "${key}":`, error);
    }
  }, [key, storedValue]);

  return [storedValue, setStoredValue];
}
