
import React from 'react';
import { motion } from 'framer-motion';
import { useAppContext } from '../../hooks/useAppContext';
import { ChevronDownIcon } from '@heroicons/react/24/solid';

const FAQ: React.FC = () => {
  const { t } = useAppContext();
  const faqs = [
    { q: 'q1', a: 'a1' },
    { q: 'q2', a: 'a2' },
    { q: 'q3', a: 'a3' },
  ];

  return (
    // Fix: Replaced standard section with motion.section to resolve JSX intrinsic type errors.
    <motion.section className="w-full py-16 md:py-24 bg-white/50">
      {/* Fix: Replaced standard div with motion.div to resolve JSX intrinsic type errors. */}
      <motion.div className="container mx-auto px-4">
        <motion.h2
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
          className="text-3xl md:text-4xl font-bold mb-12 text-center"
        >
          {t('landing.faq.title')}
        </motion.h2>
        <motion.div className="max-w-3xl mx-auto space-y-4">
          {faqs.map((faq, index) => (
            <motion.div
              key={index}
              initial={{ opacity: 0, x: -20 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5, delay: index * 0.1 }}
            >
              <motion.details className="group bg-background p-6 rounded-lg shadow-sm cursor-pointer">
                <motion.summary className="flex justify-between items-center font-semibold list-none">
                  {t(`landing.faq.${faq.q}`)}
                  <ChevronDownIcon className="w-5 h-5 transition-transform duration-300 group-open:rotate-180" />
                </motion.summary>
                <motion.p className="text-gray-600 mt-4">
                  {t(`landing.faq.${faq.a}`)}
                </motion.p>
              </motion.details>
            </motion.div>
          ))}
        </motion.div>
      </motion.div>
    </motion.section>
  );
};

export default FAQ;