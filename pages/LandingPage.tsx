
import React from 'react';
// Fix: Import motion to use motion-compatible intrinsic elements.
import { motion } from 'framer-motion';
import HeroSection from '../components/landing/HeroSection';
import TrustBar from '../components/landing/TrustBar';
import ValuePillars from '../components/landing/ValuePillars';
import HowItWorks from '../components/landing/HowItWorks';
import AiAssistant from '../components/landing/AiAssistant';
import PricingPreview from '../components/landing/PricingPreview';
import FAQ from '../components/landing/FAQ';
import { useAppContext } from '../hooks/useAppContext';

const LandingPage: React.FC = () => {
    const { t } = useAppContext();

    return (
        // Fix: Replaced standard div with motion.div to resolve JSX intrinsic type errors.
        <motion.div className="flex flex-col">
            <HeroSection />
            <TrustBar />
            <ValuePillars />
            <HowItWorks />
            <AiAssistant />
            <PricingPreview />
            <FAQ />
            {/* Fix: Replaced standard footer with motion.footer to resolve JSX intrinsic type errors. */}
            <motion.footer className="w-full border-t border-gray-200/80 py-6 mt-16">
                {/* Fix: Replaced standard div with motion.div to resolve JSX intrinsic type errors. */}
                <motion.div className="container mx-auto px-4 text-center text-sm text-gray-500">
                    {/* Fix: Replaced standard p with motion.p to resolve JSX intrinsic type errors. */}
                    <motion.p>&copy; 2025 {t('nav.logo')}. {t('common.all_rights_reserved')}</motion.p>
                </motion.div>
            </motion.footer>
        </motion.div>
    );
};

export default LandingPage;