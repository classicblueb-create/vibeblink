
import React from 'react';
import { motion } from 'framer-motion';
import { Link, useNavigate } from 'react-router-dom';
import Button from '../ui/Button';
import { useAppContext } from '../../hooks/useAppContext';

const HeroSection: React.FC = () => {
    const { t, isAuthenticated, login } = useAppContext();
    const navigate = useNavigate();

    const handlePrimaryCta = () => {
        if (isAuthenticated) {
            navigate('/studio/select');
        } else {
            login();
        }
    };

    return (
        // Fix: Replaced standard section with motion.section to resolve JSX intrinsic type errors.
        <motion.section className="relative w-full py-20 md:py-32 text-center bg-background overflow-hidden">
             {/* Fix: Replaced standard div with motion.div to resolve JSX intrinsic type errors. */}
             <motion.div className="absolute inset-0 -z-10">
                {/* Fix: Replaced standard div with motion.div to resolve JSX intrinsic type errors. */}
                <motion.div className="absolute top-0 left-0 w-[60rem] h-[60rem] bg-gradient-to-br from-gradient-from/30 via-gradient-mid/20 to-gradient-to/30 rounded-full blur-[150px] -translate-x-1/2 -translate-y-1/3"></motion.div>
                {/* Fix: Replaced standard div with motion.div to resolve JSX intrinsic type errors. */}
                <motion.div className="absolute bottom-0 right-0 w-[55rem] h-[55rem] bg-gradient-to-tl from-gradient-from/10 via-gradient-mid/20 to-gradient-to/20 rounded-full blur-[150px] translate-x-1/2 translate-y-1/2"></motion.div>
            </motion.div>
            <div className="container mx-auto px-4 relative z-10">
                <motion.h1 
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.7 }}
                    className="text-4xl md:text-6xl font-semibold tracking-tight mb-4 font-clash-display"
                >
                    {t('landing.hero.title')}
                </motion.h1>
                <motion.p 
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.7, delay: 0.2 }}
                    className="max-w-2xl mx-auto text-lg md:text-xl text-text/80 mb-6"
                >
                    {t('landing.hero.subtitle')}
                </motion.p>
                 <motion.p
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.7, delay: 0.3 }}
                    className="text-md text-text/60 mb-8 italic"
                >
                    {t('landing.hero.micro_tagline')}
                </motion.p>
                <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.7, delay: 0.4 }}
                    className="flex flex-col sm:flex-row items-center justify-center gap-4"
                >
                    <Button onClick={handlePrimaryCta} className="text-lg w-full sm:w-auto">{t('landing.hero.cta_primary')}</Button>
                    <Link to="/studio/select">
                        <Button variant="secondary" className="text-lg w-full sm:w-auto">{t('landing.hero.cta_secondary')}</Button>
                    </Link>
                </motion.div>
            </div>
        </motion.section>
    );
};

export default HeroSection;