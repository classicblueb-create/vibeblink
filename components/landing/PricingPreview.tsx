
import React from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { useAppContext } from '../../hooks/useAppContext';
import Card from '../ui/Card';
import Button from '../ui/Button';
import { Plan } from '../../types';

const PricingPreview: React.FC = () => {
  const { t } = useAppContext();
  // Fix: Updated plan keys to match the new structure in constants.ts
  const plans: Plan[] = ['free_explorer', 'creator_plan', 'pro_studio'];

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
          className="text-3xl md:text-4xl font-bold mb-4"
        >
          {t('landing.pricing.title')}
        </motion.h2>
         <motion.p
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="text-lg text-gray-600 mb-12"
        >
          {t('landing.pricing.subtitle')}
        </motion.p>
        <motion.div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto mb-6">
          {plans.map((plan) => (
            <Card key={plan} className="text-left flex flex-col items-start">
              <motion.h3 className="text-xl font-bold">{t(`pricing_page.${plan}.title`)}</motion.h3>
              <motion.p className="text-2xl font-bold my-2">
                {t(`pricing_page.${plan}.price`)}
                <motion.span className="text-base font-normal text-gray-500 ml-1">{t(`pricing_page.${plan}.duration`)}</motion.span>
              </motion.p>
              <motion.p className="text-gray-600">{t(`pricing_page.${plan}.credits`)}</motion.p>
            </Card>
          ))}
        </motion.div>
        <motion.div className="flex flex-col items-center gap-4">
            <Link to="/pricing">
                <Button>{t('landing.pricing.cta')}</Button>
            </Link>
            <motion.p className="text-sm text-gray-500">{t('landing.pricing.note')}</motion.p>
        </motion.div>
      </motion.div>
    </motion.section>
  );
};

export default PricingPreview;