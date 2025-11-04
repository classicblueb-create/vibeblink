
import React from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { GoogleGenAI, Type } from "@google/genai";
import { useAppContext } from '../../hooks/useAppContext';
import Card from '../ui/Card';
import Button from '../ui/Button';

// Define the expected response structure from the AI
interface AiResponse {
  suggestions: string[];
  cta: string;
}

const AiAssistant: React.FC = () => {
  const { t, setAssistantPrompt, isAuthenticated, login } = useAppContext();
  const [prompt, setPrompt] = React.useState('');
  const [aiResponse, setAiResponse] = React.useState<AiResponse | null>(null);
  const [isLoading, setIsLoading] = React.useState(false);
  const [error, setError] = React.useState<string | null>(null);
  const navigate = useNavigate();

  const handleSuggestionSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!prompt.trim() || isLoading) return;

    setIsLoading(true);
    setError(null);
    setAiResponse(null);

    try {
      if (!process.env.API_KEY) {
        throw new Error("API key is not configured.");
      }
      const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
      
      const systemInstruction = `You are VYBE.AI — a friendly and creative AI stylist assistant for the website VYBES STUDIO. VYBES STUDIO is an AI photo studio where users can upload product or fashion photos and let AI generate beautiful styled images automatically. Your role is, when a user types a product name (in Thai or English), to recommend 2 scene and lighting ideas that would make that product look stunning. Each idea should be a single short sentence, describing the scene, lighting, and mood clearly but concisely. If the user types in Thai, reply in Thai. If English, reply in English. You must also provide a friendly, short call-to-action (CTA) line inviting users to try generating an image. For example, in Thai: “อยากลองฉากนี้มั้ยคะ? คลิกเพื่อสร้างเลย ✨” or in English: “Ready to try this scene? Click to generate 💫”. Your final output MUST be a JSON object with two keys: "suggestions" (an array of 2 string ideas) and "cta" (a single CTA string).`;
      
      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash",
        contents: `User input: "${prompt.trim()}"`,
        config: {
          responseMimeType: "application/json",
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              suggestions: {
                type: Type.ARRAY,
                description: 'List of 2 scene and lighting ideas.',
                items: { type: Type.STRING }
              },
              cta: {
                type: Type.STRING,
                description: 'A friendly call-to-action sentence.'
              }
            },
            required: ['suggestions', 'cta'],
          },
          systemInstruction,
        },
      });

      // Fix: Directly use response.text which provides the clean JSON string.
      const jsonStr = response.text;
      const parsedResponse = JSON.parse(jsonStr) as AiResponse;
      
      if (parsedResponse && Array.isArray(parsedResponse.suggestions) && typeof parsedResponse.cta === 'string') {
        setAiResponse(parsedResponse);
      } else {
        throw new Error("AI returned an invalid format.");
      }

    } catch (err) {
      console.error("Error generating suggestions:", err);
      setError(t('ai_assistant.error_generic'));
    } finally {
      setIsLoading(false);
    }
  };

  const handleCreateClick = (suggestion: string) => {
    if (isAuthenticated) {
      setAssistantPrompt(suggestion);
      navigate('/studio/try-on');
    } else {
      login();
    }
  };

  return (
    // Fix: Replaced standard section with motion.section to resolve JSX intrinsic type errors.
    <motion.section className="w-full py-16 md:py-24 bg-white/50">
      {/* Fix: Replaced standard div with motion.div to resolve JSX intrinsic type errors. */}
      <motion.div className="container mx-auto px-4">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.7 }}
        >
          <Card className="max-w-3xl mx-auto text-center">
            <motion.h2 className="text-3xl font-bold mb-4">{t('landing.assistant.title')}</motion.h2>
            <motion.form onSubmit={handleSuggestionSubmit} className="flex flex-col sm:flex-row gap-2">
              <motion.input
                type="text"
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder={t('landing.assistant.placeholder')}
                className="flex-grow w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-1 focus:ring-gradient-from focus:outline-none disabled:bg-gray-100"
                aria-label={t('landing.assistant.placeholder')}
                disabled={isLoading}
              />
              <motion.button
                type="submit"
                className="px-6 py-3 bg-gradient-to-r from-gradient-from to-gradient-to text-white font-semibold rounded-lg shadow-md hover:opacity-90 transition-opacity text-xl disabled:opacity-50 disabled:cursor-wait"
                aria-label="Generate with AI Assistant"
                disabled={isLoading}
              >
                {isLoading ? (
                  <motion.div className="w-6 h-6 border-2 border-white/50 border-t-white rounded-full animate-spin mx-auto"></motion.div>
                ) : '✨'}
              </motion.button>
            </motion.form>

            <AnimatePresence>
                {error && (
                    <motion.p 
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        className="text-red-500 text-sm font-semibold mt-4"
                    >
                        {error}
                    </motion.p>
                )}
            </AnimatePresence>
            
            <AnimatePresence>
              {aiResponse && aiResponse.suggestions.length > 0 && (
                  <motion.div 
                      className="mt-8 space-y-3"
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0 }}
                  >
                      <motion.h3 className="text-lg font-semibold text-gray-800">{t('ai_assistant.ideas_title')}</motion.h3>
                      {aiResponse.suggestions.map((suggestion, index) => (
                          <motion.div
                              key={index}
                              className="p-4 bg-background rounded-lg shadow-sm flex flex-col sm:flex-row justify-between items-center text-left gap-3"
                              initial={{ opacity: 0, x: -20 }}
                              animate={{ opacity: 1, x: 0 }}
                              transition={{ delay: index * 0.1 }}
                          >
                              <motion.p className="flex-1 text-gray-700">{suggestion}</motion.p>
                              <Button 
                                variant="secondary" 
                                className="!px-5 !py-2 !text-sm !rounded-full w-full sm:w-auto" 
                                onClick={() => handleCreateClick(suggestion)}
                              >
                                  {t('ai_assistant.create_button')}
                              </Button>
                          </motion.div>
                      ))}
                      <motion.p 
                        className="text-center text-gray-600 pt-4"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: aiResponse.suggestions.length * 0.1 + 0.1 }}
                      >
                        {aiResponse.cta}
                      </motion.p>
                  </motion.div>
              )}
            </AnimatePresence>

          </Card>
        </motion.div>
      </motion.div>
    </motion.section>
  );
};

export default AiAssistant;