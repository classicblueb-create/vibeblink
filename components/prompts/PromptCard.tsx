
import React from 'react';
import { motion } from 'framer-motion';
import { useNavigate, Link } from 'react-router-dom';
import { PromptData } from '../../types';
import { useAppContext } from '../../hooks/useAppContext';
import Button from '../ui/Button';
import { SparklesIcon, ClipboardDocumentCheckIcon, LightBulbIcon, HeartIcon } from '@heroicons/react/24/solid';
import { HeartIcon as HeartIconOutline } from '@heroicons/react/24/outline';


interface PromptCardProps {
  prompt: PromptData;
}

const PromptCard: React.FC<PromptCardProps> = ({ prompt }) => {
  const { t, quickCopyPrompt, favoritePrompts, toggleFavoritePrompt } = useAppContext();
  const navigate = useNavigate();
  const [isCopying, setIsCopying] = React.useState(false);
  const [copied, setCopied] = React.useState(false);

  const isFavorite = favoritePrompts.has(prompt.id);

  const handleQuickCopy = async (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (isCopying) return;

    setIsCopying(true);
    const success = await quickCopyPrompt(prompt.id);
    if (success) {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
    // Error/purchase modal is handled by the context
    setIsCopying(false);
  };

  const handleUseInStudio = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    // This action is now free, but requires the prompt text which isn't available here.
    // We navigate to the detail page first, which will have the full context.
    navigate(`/prompt/${prompt.id}`);
  };
  
  const handleFavoriteToggle = (e: React.MouseEvent) => {
    e.preventDefault();
    e.stopPropagation();
    toggleFavoritePrompt(prompt.id);
  };

  return (
    <Link to={`/prompt/${prompt.id}`} className="block h-full">
      <motion.div
        className="bg-white/70 backdrop-blur-sm rounded-2xl shadow-md overflow-hidden group relative flex flex-col h-full"
        whileHover={{ y: -5, scale: 1.02 }}
      >
        <motion.div className="absolute top-3 right-3 z-20 flex items-center gap-2">
            <motion.button
                onClick={handleFavoriteToggle}
                className="bg-white/80 backdrop-blur-md p-1.5 rounded-full shadow-lg hover:scale-110 transition-transform"
                aria-label={isFavorite ? 'Remove from favorites' : 'Add to favorites'}
            >
                {isFavorite ? <HeartIcon className="w-5 h-5 text-red-500" /> : <HeartIconOutline className="w-5 h-5 text-gray-600" />}
            </motion.button>
          <motion.button
            onClick={handleQuickCopy}
            disabled={isCopying}
            className="bg-white/80 backdrop-blur-md text-xs font-semibold px-3 py-1.5 rounded-full shadow-lg hover:scale-105 transition-transform flex items-center gap-1.5 disabled:opacity-50"
          >
            {copied ? <ClipboardDocumentCheckIcon className="w-4 h-4 text-green-500" /> : <SparklesIcon className="w-4 h-4 text-gradient-to" />}
            {isCopying ? t('common.processing') : copied ? t('prompt_library_page.copied_toast') : t('prompt_library_page.quick_copy_for_credits', { cost: prompt.cost })}
          </motion.button>
        </motion.div>

        {prompt.isPremium && (
          <motion.div className="absolute top-3 left-3 z-10 bg-gradient-to-r from-gradient-from to-gradient-to text-white text-xs font-bold px-2 py-0.5 rounded-full shadow">
            {t('prompt_library_page.premium_badge')}
          </motion.div>
        )}
        
        <motion.img src={prompt.imageUrl} alt={prompt.title} className="w-full h-48 object-cover" />
        <motion.div className="p-4 flex-grow">
          <motion.h3 className="font-bold truncate">{prompt.title}</motion.h3>
          <motion.div className="flex flex-wrap gap-1.5 mt-2">
            {prompt.tags.map(tag => (
              <motion.span key={tag} className="bg-gray-200/80 text-gray-700 text-xs px-2 py-0.5 rounded-full capitalize">
                {tag}
              </motion.span>
            ))}
          </motion.div>
        </motion.div>

        <motion.div
          className="border-t border-gray-200/80 p-4 bg-background/50"
        >
          <Button variant="secondary" className="w-full !text-sm !py-2" onClick={handleUseInStudio}>
            {t('prompt_library_page.use_in_studio')}
          </Button>
          <motion.div className="mt-4 text-xs space-y-2 text-gray-700">
              <motion.h4 className="font-semibold flex items-center gap-1.5"><LightBulbIcon className="w-4 h-4 text-yellow-500"/>{t('prompt_library_page.usage_tips_title')}</motion.h4>
              <motion.ul className="list-disc list-inside space-y-1 pl-2">
                  <motion.li>{t('prompt_library_page.tip1')}</motion.li>
                  <motion.li>{t('prompt_library_page.tip2')}</motion.li>
                  <motion.li>{t('prompt_library_page.tip3')}</motion.li>
              </motion.ul>
          </motion.div>
        </motion.div>
      </motion.div>
    </Link>
  );
};

export default PromptCard;