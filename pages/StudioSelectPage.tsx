
import React from 'react';
import { Link } from 'react-router-dom';
// Fix: Import motion to use motion-compatible intrinsic elements.
import { motion } from 'framer-motion';
import Card from '../components/ui/Card';
import { SparklesIcon, ViewfinderCircleIcon, BookOpenIcon } from '@heroicons/react/24/outline';
import { useAppContext } from '../hooks/useAppContext';

const StudioSelectPage: React.FC = () => {
    const { t } = useAppContext();
    return (
        // Fix: Replaced standard div with motion.div to resolve JSX intrinsic type errors.
        <motion.div className="container mx-auto px-4 py-12 text-center">
            {/* Fix: Replaced standard h1 with motion.h1 to resolve JSX intrinsic type errors. */}
            <motion.h1 className="text-3xl md:text-4xl font-bold mb-4">{t('studio_select_page.title')}</motion.h1>
            {/* Fix: Replaced standard p with motion.p to resolve JSX intrinsic type errors. */}
            <motion.p className="text-lg text-gray-600 mb-12">{t('studio_select_page.subtitle')}</motion.p>
            {/* Fix: Replaced standard div with motion.div to resolve JSX intrinsic type errors. */}
            <motion.div className="grid md:grid-cols-3 gap-8 max-w-6xl mx-auto">
                <Link to="/studio/try-on">
                    <Card className="text-left h-full">
                        <SparklesIcon className="w-10 h-10 mb-4 text-gradient-from" />
                        {/* Fix: Replaced standard h2 with motion.h2 to resolve JSX intrinsic type errors. */}
                        <motion.h2 className="text-2xl font-bold mb-2">{t('studio_select_page.try_on_title')}</motion.h2>
                        {/* Fix: Replaced standard p with motion.p to resolve JSX intrinsic type errors. */}
                        <motion.p className="text-gray-600">{t('studio_select_page.try_on_desc')}</motion.p>
                    </Card>
                </Link>
                <Link to="/studio/mockup">
                    <Card className="text-left h-full">
                        <ViewfinderCircleIcon className="w-10 h-10 mb-4 text-gradient-to" />
                        {/* Fix: Replaced standard h2 with motion.h2 to resolve JSX intrinsic type errors. */}
                        <motion.h2 className="text-2xl font-bold mb-2">{t('studio_select_page.mockup_title')}</motion.h2>
                        {/* Fix: Replaced standard p with motion.p to resolve JSX intrinsic type errors. */}
                        <motion.p className="text-gray-600">{t('studio_select_page.mockup_desc')}</motion.p>
                    </Card>
                </Link>
                <Link to="/studio/prompts">
                    <Card className="text-left h-full">
                        <BookOpenIcon className="w-10 h-10 mb-4 text-purple-400" />
                        {/* Fix: Replaced standard h2 with motion.h2 to resolve JSX intrinsic type errors. */}
                        <motion.h2 className="text-2xl font-bold mb-2">{t('studio_select_page.prompt_library_title')}</motion.h2>
                        {/* Fix: Replaced standard p with motion.p to resolve JSX intrinsic type errors. */}
                        <motion.p className="text-gray-600">{t('studio_select_page.prompt_library_desc')}</motion.p>
                    </Card>
                </Link>
            </motion.div>
        </motion.div>
    );
};

export default StudioSelectPage;