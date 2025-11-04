
import React from 'react';
import { useParams, Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { useAppContext } from '../hooks/useAppContext';
import { MOCK_PROMPTS } from '../data/prompts';
import { PromptData, PromptTextResult } from '../types';
import { CREDIT_COSTS } from '../constants';
import { translateText } from '../services/geminiService';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import { ArrowDownTrayIcon, ClipboardDocumentCheckIcon, RocketLaunchIcon, LightBulbIcon, HeartIcon } from '@heroicons/react/24/solid';
import { HeartIcon as HeartIconOutline } from '@heroicons/react/24/outline';

const PromptDetailPage: React.FC = () => {
    const { id } = useParams<{ id: string }>();
    const { t, isAuthenticated, login, deductCredits, openPurchaseModal, getPromptText, quickCopyPrompt, favoritePrompts, toggleFavoritePrompt } = useAppContext();

    const [promptData, setPromptData] = React.useState<PromptData | null>(null);
    const [promptText, setPromptText] = React.useState<PromptTextResult>(null);
    const [fullPromptString, setFullPromptString] = React.useState<string>('');
    const [translatedPrompt, setTranslatedPrompt] = React.useState<string | null>(null);
    const [isLoading, setIsLoading] = React.useState(true);
    const [isTranslating, setIsTranslating] = React.useState(false);
    const [isCopying, setIsCopying] = React.useState(false);
    const [copied, setCopied] = React.useState(false);
    const [error, setError] = React.useState<string | null>(null);

    const isFavorite = React.useMemo(() => favoritePrompts.has(id ?? ''), [favoritePrompts, id]);

    React.useEffect(() => {
        const fetchPrompt = async () => {
            if (!id) return;
            const foundPrompt = MOCK_PROMPTS.find(p => p.id === id);
            if (foundPrompt) {
                setPromptData(foundPrompt);
                // All users can now view the prompt text for free.
                const textResult = await getPromptText(id);
                setPromptText(textResult);
                if (textResult) {
                    setFullPromptString(`${textResult.prompt}${textResult.negativePrompt ? ` --no ${textResult.negativePrompt}` : ''}`);
                }
            } else {
                setError("Prompt not found");
            }
            setIsLoading(false);
        };
        fetchPrompt();
    }, [id, getPromptText]);

    const handleCopy = async () => {
        if (isCopying) return;
        setIsCopying(true);
        const success = await quickCopyPrompt(promptData!.id);
        if (success) {
            setCopied(true);
            setTimeout(() => setCopied(false), 2000);
        }
        setIsCopying(false);
    };
    
    const handleDownloadJson = async () => {
        if (!promptData || !promptText) return;
        if (!isAuthenticated) {
            login();
            return;
        }

        if (!deductCredits(CREDIT_COSTS.json_download)) {
            openPurchaseModal();
            return;
        }

        const jsonData = {
             id: promptData.id,
             title: promptData.title,
             model: promptData.model,
             prompt: promptText.prompt,
             negative_prompt: promptText.negativePrompt || "",
             createdAt: new Date().toISOString()
        };
        const blob = new Blob([JSON.stringify(jsonData, null, 2)], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `${promptData.title.replace(/\s/g, '_')}.json`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    };

    const handleTranslate = async () => {
        if (!fullPromptString || isTranslating) return;
        setIsTranslating(true);
        setError(null);
        try {
            const translation = await translateText(fullPromptString, 'Thai');
            setTranslatedPrompt(translation);
        } catch (err: any) {
            setError(err.message || "Translation failed.");
        } finally {
            setIsTranslating(false);
        }
    };

    const getGenerateLink = () => {
        if (!promptData || !promptText?.prompt) return '/studio/select';
        const encodedPrompt = btoa(promptText.prompt);
        const prefill = `?prefill=${encodedPrompt}`;

        const mockupCategories = ["product", "fashion-outfit", "mockup", "apparel", "clothing"];
        if (mockupCategories.includes(promptData.category)) {
            return `/studio/mockup${prefill}`;
        }
        return `/studio/try-on${prefill}`;
    };
    
    if (isLoading) return <motion.div className="text-center py-20">{t('common.processing')}</motion.div>;
    if (!promptData) return <motion.div className="text-center py-20">{error || 'Prompt not found.'}</motion.div>;

    return (
        // Fix: Replaced standard div with motion.div to resolve JSX intrinsic type errors.
        <motion.div className="container mx-auto px-4 py-12">
            <motion.div className="max-w-6xl mx-auto grid lg:grid-cols-2 gap-8 items-start">
                <Card className="!p-2 relative">
                     {promptData.isPremium && (
                        <motion.div className="absolute top-5 left-5 z-10 bg-gradient-to-r from-gradient-from to-gradient-to text-white text-xs font-bold px-2 py-0.5 rounded-full shadow">
                            {t('prompt_library_page.premium_badge')}
                        </motion.div>
                    )}
                    <motion.button
                        onClick={() => id && toggleFavoritePrompt(id)}
                        className="absolute top-5 right-5 z-20 bg-white/80 backdrop-blur-md p-1.5 rounded-full shadow-lg hover:scale-110 transition-transform"
                        aria-label={isFavorite ? 'Remove from favorites' : 'Add to favorites'}
                    >
                        {isFavorite ? <HeartIcon className="w-5 h-5 text-red-500" /> : <HeartIconOutline className="w-5 h-5 text-gray-600" />}
                    </motion.button>
                    <motion.img src={promptData.imageUrl} alt={promptData.title} className="w-full h-full object-cover rounded-xl" />
                </Card>
                <motion.div className="flex flex-col space-y-6">
                    <motion.div className="space-y-2">
                        <motion.h1 className="text-3xl font-bold">{promptData.title}</motion.h1>
                        <motion.div className="flex flex-wrap items-center gap-2">
                            <motion.span className="bg-blue-100 text-blue-800 text-xs font-semibold px-2.5 py-0.5 rounded-full">{promptData.model}</motion.span>
                            {promptData.tags.map(tag => (
                                <motion.span key={tag} className="bg-gray-200/80 text-gray-700 text-xs px-2 py-0.5 rounded-full capitalize">
                                {tag}
                                </motion.span>
                            ))}
                        </motion.div>
                    </motion.div>

                    <motion.div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                        <Button onClick={handleCopy} disabled={isCopying || copied} className="flex items-center justify-center gap-2">
                            <ClipboardDocumentCheckIcon className="w-5 h-5"/>
                            {isCopying ? t('common.processing') : copied ? t('prompt_library_page.copied_toast') : t('prompt_detail_page.copy_action')}
                        </Button>
                        <Button onClick={handleDownloadJson} variant="secondary" className="flex items-center justify-center gap-2">
                             <ArrowDownTrayIcon className="w-5 h-5"/>
                             {t('prompt_detail_page.download_action')}
                        </Button>
                        <Link to={getGenerateLink()}>
                           <Button variant="secondary" className="w-full flex items-center justify-center gap-2">
                                <RocketLaunchIcon className="w-5 h-5"/>
                                {t('prompt_library_page.use_in_studio')}
                           </Button>
                        </Link>
                    </motion.div>
                     <motion.p className="text-center text-xs text-gray-500 -mt-4">
                        {t('prompt_detail_page.copy_action')} ({CREDIT_COSTS.quick_copy} {t('common.credits', {count:''})}), {t('prompt_detail_page.download_action')} ({CREDIT_COSTS.json_download} {t('common.credits', {count:''})})
                    </motion.p>
                    <AnimatePresence>
                        {error && <motion.p initial={{opacity:0}} animate={{opacity:1}} exit={{opacity:0}} className="text-red-600 text-sm font-semibold text-center">{error}</motion.p>}
                    </AnimatePresence>
                    
                    <Card className="bg-gray-50">
                        <motion.div className="flex justify-between items-center mb-2">
                            <motion.h3 className="font-semibold">{t('prompt_detail_page.prompt_details_title')}</motion.h3>
                            {translatedPrompt ? (
                                <motion.button onClick={() => setTranslatedPrompt(null)} className="text-sm font-semibold text-gradient-from hover:underline">
                                    {t('prompt_detail_page.show_original_button')}
                                </motion.button>
                            ) : (
                                <motion.button onClick={handleTranslate} disabled={isTranslating || !fullPromptString} className="text-sm font-semibold text-gradient-from hover:underline disabled:opacity-50">
                                    {isTranslating ? t('prompt_detail_page.translating_button') : t('prompt_detail_page.translate_button')}
                                </motion.button>
                            )}
                        </motion.div>
                         <motion.textarea 
                            readOnly
                            value={translatedPrompt || fullPromptString}
                            placeholder={isLoading ? t('common.processing') : 'Prompt text will appear here.'}
                            className="w-full h-32 p-3 text-sm bg-gray-100 border border-gray-200 rounded-md resize-none focus:outline-none focus:ring-1 focus:ring-gradient-from"
                         />
                    </Card>

                    <Card>
                        <motion.h4 className="font-semibold flex items-center gap-1.5 mb-3"><LightBulbIcon className="w-5 h-5 text-yellow-500"/>{t('prompt_library_page.usage_tips_title')}</motion.h4>
                        <motion.ul className="list-disc list-inside space-y-1 pl-2 text-sm text-gray-700">
                            <motion.li>{t('prompt_library_page.tip1')}</motion.li>
                            <motion.li>{t('prompt_library_page.tip2')}</motion.li>
                            <motion.li>{t('prompt_library_page.tip3')}</motion.li>
                        </motion.ul>
                    </Card>

                </motion.div>
            </motion.div>
        </motion.div>
    );
};

export default PromptDetailPage;