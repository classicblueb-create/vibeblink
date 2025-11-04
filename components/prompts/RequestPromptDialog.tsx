
import React from 'react';
import { motion } from 'framer-motion';
import { useAppContext } from '../../hooks/useAppContext';
import { XMarkIcon, CheckCircleIcon } from '@heroicons/react/24/solid';
import Button from '../ui/Button';

const RequestPromptDialog: React.FC = () => {
    const { t, closeRequestPromptModal } = useAppContext();
    const [style, setStyle] = React.useState('');
    const [mood, setMood] = React.useState('');
    const [useCase, setUseCase] = React.useState('');
    const [isSubmitting, setIsSubmitting] = React.useState(false);
    const [isSuccess, setIsSuccess] = React.useState(false);

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setIsSubmitting(true);
        // Simulate an API call to a Firebase Function
        await new Promise(resolve => setTimeout(resolve, 1500));
        setIsSubmitting(false);
        setIsSuccess(true);
    };

    return (
        // Fix: Replaced standard div with motion.div to resolve JSX intrinsic type errors.
        <motion.div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
            <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                transition={{ duration: 0.2 }}
                className="bg-background rounded-2xl shadow-2xl w-full max-w-lg relative overflow-hidden"
            >
                <motion.button
                    onClick={closeRequestPromptModal}
                    className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 transition-colors z-10"
                    aria-label="Close modal"
                >
                    <XMarkIcon className="w-6 h-6" />
                </motion.button>
                
                <motion.div className="p-8">
                    {isSuccess ? (
                         <motion.div className="text-center py-12">
                            <CheckCircleIcon className="w-16 h-16 text-green-500 mx-auto mb-4" />
                            <motion.h2 className="text-2xl font-bold mb-2">{t('request_prompt_dialog.title')}</motion.h2>
                            <motion.p className="text-gray-600">{t('request_prompt_dialog.success_message')}</motion.p>
                            <motion.div className="mt-8">
                                <Button onClick={closeRequestPromptModal} variant="secondary">Close</Button>
                            </motion.div>
                         </motion.div>
                    ) : (
                        <>
                            <motion.h2 className="text-2xl font-bold text-center mb-2">{t('request_prompt_dialog.title')}</motion.h2>
                            <motion.p className="text-center text-gray-500 mb-6">{t('request_prompt_dialog.subtitle')}</motion.p>
                            <motion.form onSubmit={handleSubmit} className="space-y-4">
                                <motion.div>
                                    <motion.label className="block text-sm font-medium text-gray-700 mb-1">{t('request_prompt_dialog.style_label')}</motion.label>
                                    <motion.textarea value={style} onChange={e => setStyle(e.target.value)} rows={2} placeholder={t('request_prompt_dialog.style_placeholder')} required className="w-full p-2 border border-gray-300 rounded-lg focus:ring-gradient-from focus:border-gradient-from" />
                                </motion.div>
                                <motion.div>
                                    <motion.label className="block text-sm font-medium text-gray-700 mb-1">{t('request_prompt_dialog.mood_label')}</motion.label>
                                    <motion.textarea value={mood} onChange={e => setMood(e.target.value)} rows={2} placeholder={t('request_prompt_dialog.mood_placeholder')} required className="w-full p-2 border border-gray-300 rounded-lg focus:ring-gradient-from focus:border-gradient-from" />
                                </motion.div>
                                <motion.div>
                                    <motion.label className="block text-sm font-medium text-gray-700 mb-1">{t('request_prompt_dialog.use_case_label')}</motion.label>
                                    <motion.textarea value={useCase} onChange={e => setUseCase(e.target.value)} rows={2} placeholder={t('request_prompt_dialog.use_case_placeholder')} required className="w-full p-2 border border-gray-300 rounded-lg focus:ring-gradient-from focus:border-gradient-from" />
                                </motion.div>
                                <motion.div className="pt-2">
                                    <Button type="submit" disabled={isSubmitting} className="w-full">
                                        {isSubmitting ? t('request_prompt_dialog.submitting_button') : t('request_prompt_dialog.submit_button')}
                                    </Button>
                                </motion.div>
                            </motion.form>
                        </>
                    )}
                </motion.div>
            </motion.div>
        </motion.div>
    );
};

export default RequestPromptDialog;