
import React from 'react';
// Fix: Import motion from framer-motion. The 'Variants' type is often inferred.
import { motion } from 'framer-motion';
import { useAppContext } from '../../hooks/useAppContext';

// Fix: Removed explicit `Variants` type annotation as it's not exported.
const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.3,
      delayChildren: 0.2,
    },
  },
};

// Fix: Removed explicit `Variants` type annotation.
const itemVariants = {
  hidden: { x: -20, opacity: 0 },
  visible: { x: 0, opacity: 1, transition: { type: 'spring', stiffness: 100 } },
};

const HowItWorks: React.FC = () => {
  const { t } = useAppContext();
  const steps = t('landing.how.steps');

  return (
    // Fix: Replaced standard section with motion.section to resolve JSX intrinsic type errors.
    <motion.section className="w-full py-16 md:py-24">
      {/* Fix: Replaced standard div with motion.div to resolve JSX intrinsic type errors. */}
      <motion.div className="container mx-auto px-4 text-center">
        <motion.h2
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="text-3xl md:text-4xl font-bold mb-12"
        >
          {t('landing.how.title')}
        </motion.h2>
        <motion.div
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.3 }}
          className="flex flex-col md:flex-row justify-center items-center gap-8 md:gap-16"
        >
          {Array.isArray(steps) && steps.map((step, index) => (
            <React.Fragment key={index}>
              <motion.div variants={itemVariants} className="flex items-center space-x-4 max-w-xs">
                {/* Fix: Replaced standard div with motion.div to resolve JSX intrinsic type errors. */}
                <motion.div className="flex-shrink-0 w-12 h-12 flex items-center justify-center rounded-full bg-gradient-to-br from-gradient-from to-gradient-to text-white font-bold text-xl shadow-lg">
                  {index + 1}
                </motion.div>
                {/* Fix: Replaced standard p with motion.p to resolve JSX intrinsic type errors. */}
                <motion.p className="text-lg text-left">{step}</motion.p>
              </motion.div>
              {index < steps.length - 1 && (
                <motion.div
                  initial={{ opacity: 0 }}
                  whileInView={{ opacity: 0.2 }}
                  viewport={{ once: true }}
                  className="hidden md:block border-t-2 border-dashed border-gray-300 w-24"
                ></motion.div>
              )}
            </React.Fragment>
          ))}
        </motion.div>
      </motion.div>
    </motion.section>
  );
};

export default HowItWorks;