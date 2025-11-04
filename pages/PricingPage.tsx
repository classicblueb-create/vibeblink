
import React from 'react';
import { useNavigate } from 'react-router-dom';
// Fix: Import motion to use motion-compatible intrinsic elements.
import { motion } from 'framer-motion';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import { useAppContext } from '../hooks/useAppContext';
import { PRICING_PLANS } from '../constants';

const PricingPage: React.FC = () => {
    const { t, login, isAuthenticated } = useAppContext();
    const navigate = useNavigate();
    const plans = Object.values(PRICING_PLANS);

    return (
        // Fix: Replaced standard div with motion.div to resolve JSX intrinsic type errors.
        <motion.div className="py-12 md:py-20">
            {/* Fix: Replaced standard div with motion.div to resolve JSX intrinsic type errors. */}
            <motion.div className="container mx-auto px-4 text-center">
                <motion.h1 className="text-3xl md:text-4xl font-bold mb-2">{t('pricing_page.title')}</motion.h1>
                <motion.p className="text-lg text-gray-600 mb-4">{t('pricing_page.subtitle')}</motion.p>
                <motion.p className="text-sm text-gray-500 mb-12">{t('pricing_page.note')}</motion.p>
                
                {/* Fix: Replaced standard div with motion.div to resolve JSX intrinsic type errors. */}
                <motion.div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
                    {plans.map(plan => {
                        const isFreePlan = plan.code === 'free_explorer';
                        
                        // Determine the correct CTA text key based on the plan and authentication status.
                        const ctaTextKey = isFreePlan 
                            ? (isAuthenticated ? 'common.go_to_studio' : `pricing_page.${plan.code}.cta`)
                            : 'pricing_page.cta';

                        return (
                            <Card key={plan.code} className="text-left flex flex-col">
                                <motion.h2 className="text-xl font-bold mb-2">{t(`pricing_page.${plan.code}.title`)}</motion.h2>
                                <motion.p className="text-3xl font-bold mb-2">
                                    {t(`pricing_page.${plan.code}.price`)}
                                </motion.p>
                                <motion.p className="text-gray-500 mb-4">{t(`pricing_page.${plan.code}.duration`)}</motion.p>
                                
                                <motion.ul className="space-y-2 flex-grow">
                                    <motion.li className="flex items-center">
                                        <motion.svg className="w-5 h-5 text-green-500 mr-2" fill="none" stroke="currentColor" viewBox="0 0 24 24"><motion.path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"></motion.path></motion.svg>
                                        {t(`pricing_page.${plan.code}.credits`)}
                                    </motion.li>
                                </motion.ul>

                                <motion.div className="mt-6">
                                    <Button 
                                        className="w-full"
                                        // Add onClick handler only for the free plan to direct users appropriately.
                                        onClick={isFreePlan ? () => isAuthenticated ? navigate('/studio/select') : login() : undefined}
                                    >
                                        {t(ctaTextKey)}
                                    </Button>
                                </motion.div>
                            </Card>
                        );
                    })}
                </motion.div>
            </motion.div>
        </motion.div>
    );
};

export default PricingPage;