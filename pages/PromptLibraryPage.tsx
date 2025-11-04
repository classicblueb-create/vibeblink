
import React from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { useAppContext } from '../hooks/useAppContext';
import PromptCard from '../components/prompts/PromptCard';
import Button from '../components/ui/Button';
import { MOCK_PROMPTS } from '../data/prompts';

const PromptLibraryPage: React.FC = () => {
  const { t, user, openRequestPromptModal, favoritePrompts } = useAppContext();
  
  const isProOrElite = user?.plan === 'pro_studio' || user?.plan === 'elite_studio_plus';

  const categories = React.useMemo(() => ['all', 'favorites', ...Array.from(new Set(MOCK_PROMPTS.map(p => p.category)))], []);
  const [activeCategory, setActiveCategory] = React.useState('all');

  const filteredPrompts = React.useMemo(() => {
    if (activeCategory === 'all') {
        return MOCK_PROMPTS;
    }
    if (activeCategory === 'favorites') {
        return MOCK_PROMPTS.filter(p => favoritePrompts.has(p.id));
    }
    return MOCK_PROMPTS.filter(p => p.category === activeCategory);
  }, [activeCategory, favoritePrompts]);
  

  return (
    // Fix: Replaced standard div with motion.div to resolve JSX intrinsic type errors.
    <motion.div className="container mx-auto px-4 py-12">
      <motion.div className="text-center mb-8">
        <motion.h1 className="text-3xl md:text-4xl font-bold mb-4">{t('prompt_library_page.title')}</motion.h1>
        <motion.p className="text-lg text-gray-600 max-w-2xl mx-auto">{t('prompt_library_page.subtitle')}</motion.p>
      </motion.div>

      <motion.div className="flex flex-col sm:flex-row items-center justify-between mb-8 gap-4">
        <motion.div className="flex items-center space-x-1 bg-white/50 rounded-full p-1 text-sm font-medium overflow-x-auto">
            {categories.map(category => (
                <motion.button
                    key={category}
                    onClick={() => setActiveCategory(category)}
                    className={`px-4 py-2 rounded-full transition-colors duration-300 capitalize flex-shrink-0 ${activeCategory === category ? 'bg-white shadow' : 'text-gray-500 hover:bg-white/70'}`}
                >
                    {category === 'favorites' ? t('prompt_library_page.favorites_category') : category}
                </motion.button>
            ))}
        </motion.div>
        {isProOrElite && (
            <Button onClick={openRequestPromptModal} variant="secondary" className="!text-sm !py-2.5">
                {t('prompt_library_page.request_prompt_button')}
            </Button>
        )}
      </motion.div>

      <motion.div className="grid sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {filteredPrompts.map(prompt => (
          <PromptCard
            key={prompt.id}
            prompt={prompt}
          />
        ))}
      </motion.div>
    </motion.div>
  );
};

export default PromptLibraryPage;