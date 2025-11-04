
import React from 'react';
// Fix: Import motion to use motion-compatible intrinsic elements.
import { motion } from 'framer-motion';
import { useAppContext } from '../../hooks/useAppContext';
import { Lang } from '../../types';

const LangToggle: React.FC = () => {
  const { lang, setLang } = useAppContext();

  const toggleLang = (newLang: Lang) => {
    if (lang !== newLang) {
      setLang(newLang);
    }
  };

  return (
    // Fix: Replaced standard div with motion.div to resolve JSX intrinsic type errors.
    <motion.div className="flex items-center space-x-1 bg-white/50 rounded-full p-1 text-sm font-medium">
      {/* Fix: Replaced standard button with motion.button to resolve JSX intrinsic type errors. */}
      <motion.button
        onClick={() => toggleLang('en')}
        className={`px-3 py-1 rounded-full transition-colors duration-300 ${lang === 'en' ? 'bg-white shadow' : 'text-gray-500'}`}
      >
        EN
      </motion.button>
      {/* Fix: Replaced standard button with motion.button to resolve JSX intrinsic type errors. */}
      <motion.button
        onClick={() => toggleLang('th')}
        className={`px-3 py-1 rounded-full transition-colors duration-300 ${lang === 'th' ? 'bg-white shadow' : 'text-gray-500'}`}
      >
        TH
      </motion.button>
    </motion.div>
  );
};

export default LangToggle;