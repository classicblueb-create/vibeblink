
import React from 'react';
import { motion } from 'framer-motion';
import { useAppContext } from '../../hooks/useAppContext';

const TrustBar: React.FC = () => {
  const { t } = useAppContext();
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.7, delay: 0.6 }}
      className="container mx-auto px-4 py-8 text-center"
    >
      {/* Fix: Replaced standard p with motion.p to resolve JSX intrinsic type errors. */}
      <motion.p className="text-sm text-gray-500">
        {/* Fix: Replaced standard span with motion.span to resolve JSX intrinsic type errors. */}
        <motion.span className="mr-2">{t('landing.trust.label')}</motion.span>
        {/* Fix: Replaced standard span with motion.span to resolve JSX intrinsic type errors. */}
        <motion.span className="font-semibold tracking-wider">{t('landing.trust.items')}</motion.span>
      </motion.p>
    </motion.div>
  );
};

export default TrustBar;