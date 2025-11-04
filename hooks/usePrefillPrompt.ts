import { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';

export const usePrefillPrompt = (): string => {
  const [prompt, setPrompt] = useState('');
  const location = useLocation();

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const prefillData = params.get('prefill');

    if (prefillData) {
      try {
        const decodedPrompt = atob(prefillData);
        setPrompt(decodedPrompt);
      } catch (e) {
        console.error('Failed to decode prefill prompt from URL:', e);
        setPrompt('');
      }
    }
  }, [location.search]);

  return prompt;
};