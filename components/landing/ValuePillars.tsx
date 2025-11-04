
import React from 'react';
import { motion } from 'framer-motion';
import { useAppContext } from '../../hooks/useAppContext';
import Card from '../ui/Card';
import { ArrowUpTrayIcon, SparklesIcon, Square3Stack3DIcon } from '@heroicons/react/24/outline';

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.2,
    },
  },
};

const itemVariants = {
  hidden: { y: 20, opacity: 0 },
  visible: { y: 0, opacity: 1 },
};

const ValuePillars: React.FC = () => {
  const { t } = useAppContext();

  const pillars = [
    {
      icon: <ArrowUpTrayIcon className="w-8 h-8 text-gradient-from" />,
      key: 'upload',
    },
    {
      icon: <SparklesIcon className="w-8 h-8 text-gradient-from" />,
      key: 'ai',
    },
    {
      icon: <Square3Stack3DIcon className="w-8 h-8 text-gradient-from" />,
      key: 'variants',
    },
  ];

  return (
    // Fix: Replaced standard section with motion.section to resolve JSX intrinsic type errors.
    <motion.section className="w-full py-16 md:py-24 bg-white/50">
      {/* Fix: Replaced standard div with motion.div to resolve JSX intrinsic type errors. */}
      <motion.div className="container mx-auto px-4">
        <motion.div
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.5 }}
          className="grid md:grid-cols-3 gap-8"
        >
          {pillars.map((pillar) => (
            <motion.div key={pillar.key} variants={itemVariants}>
              <Card className="text-center h-full">
                {/* Fix: Replaced standard div with motion.div to resolve JSX intrinsic type errors. */}
                <motion.div className="flex justify-center mb-4">{pillar.icon}</motion.div>
                {/* Fix: Replaced standard h3 with motion.h3 to resolve JSX intrinsic type errors. */}
                <motion.h3 className="text-xl font-bold mb-2">{t(`landing.values.${pillar.key}.title`)}</motion.h3>
                {/* Fix: Replaced standard p with motion.p to resolve JSX intrinsic type errors. */}
                <motion.p className="text-gray-600">{t(`landing.values.${pillar.key}.desc`)}</motion.p>
              </Card>
            </motion.div>
          ))}
        </motion.div>
      </motion.div>
    </motion.section>
  );
};

export default ValuePillars;