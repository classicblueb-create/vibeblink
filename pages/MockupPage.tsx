
import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Button from '../components/ui/Button';
import Card from '../components/ui/Card';
import { useAppContext } from '../hooks/useAppContext';
import { fileToBase64 } from '../utils/fileUtils';
import { generateImageWithProduct } from '../services/geminiService';
import { CREDIT_COSTS } from '../constants';
import { ArrowUpTrayIcon, PhotoIcon, ArrowDownTrayIcon, XMarkIcon } from '@heroicons/react/24/outline';
import { usePrefillPrompt } from '../hooks/usePrefillPrompt';

// --- Types and Constants defined in the specification ---

type UploadedImage = {
  base64: string;
  mimeType: 'image/jpeg' | 'image/png' | 'image/webp';
};

interface MockupStyle {
    value: string;
    labelKey: string;
    prompt: string;
    negative_prompt?: string;
}

const STATIC_CATEGORY_TEMPLATES: Omit<MockupStyle, 'labelKey'>[] = [
  { value: 'dress', prompt: 'Create a realistic studio photo of a high-fashion, beige fabric mannequin wearing the exact same dress from the reference photo, professionally lit, editorial studio light, 4k, ultra detail, soft shadow. Aspect ratio 4:5.', negative_prompt: 'blur, distortion, incorrect mannequin type, text, low quality, grainy, multiple objects.' },
  { value: 'floating-shirt', prompt: 'Generate a realistic 3D mockup of a shirt floating at the center of the frame. The shirt should be front-facing, fully visible, and softly rendered to showcase the design clearly. Style the shirt with relaxed sleeves and a loose, comfortable silhouette. Color & Texture: Incorporate smooth shadows and natural-looking fabric folds to enhance realism. Ensure the fabric movement looks natural and dynamic. Background: Use a clean gradient or smooth background of the shirt’s color that auto-adjusts to complement the shirt’s dominant color. Lighting: Apply soft, diffused lighting from the front to highlight the fabric’s texture and volume. Add a subtle shadow beneath the shirt to emphasize the floating effect. Aspect Ratio: 4:5', negative_prompt: 'human, hands, person, unrealistic, blur, distortion, low quality, grainy.' },
  { value: 'cap', prompt: 'Create a hyper-realistic, high-resolution floating view of the cap from the reference image against a clean off-white studio background with soft lighting and subtle reflections. Aspect ratio 1:1.', negative_prompt: 'hand, body, blur, distortion, incorrect object type, text, low quality, grainy, busy background.' },
  { value: 'jeans', prompt: 'Generate a realistic studio photo of the jeans from the reference image floating gracefully against a beige background, perfect product shot, natural folds, soft shadows. Aspect ratio 4:5.', negative_prompt: 'person, blur, distortion, incorrect object type, text, low quality, grainy, busy background.' },
];


const buildPrompt = ({ style, customPrompt }: { style: MockupStyle, customPrompt?: string }) => {
  const sharedConstraints = [
    'Keep the original product or garment exactly as in the uploaded image (shape, pattern, logo, label, material, and color) — do not alter or replace.',
    'Preserve brand/logo positioning; avoid warping, stretching, or hallucinating text.',
    'Focus on single product only; clean commercial look; high-resolution output.',
  ];

  const styleDirective = customPrompt || style.prompt;

  const positive = [
    'You are a commercial product photography generator.',
    'Use the provided product photo as the ONLY reference for product identity.',
    styleDirective,
    ...sharedConstraints,
  ].join(' ');

  const sharedNegative = 'no label change, no shape change, no extra text, no watermark, no human hands, no multiple objects, no messy background, no cartoon style, no low quality, no grain';
  
  const negative = [sharedNegative, style.negative_prompt || ''].filter(Boolean).join(', ');

  return { positive, negative };
};


const MockupPage: React.FC = () => {
    const { t, credits, deductCredits, isAuthenticated, login } = useAppContext();
    const [uploadedImage, setUploadedImage] = React.useState<UploadedImage | null>(null);
    const [uploadedImageUrl, setUploadedImageUrl] = React.useState<string | null>(null);
    
    const [isGenerating, setIsGenerating] = React.useState<boolean>(false);
    const [generatedImage, setGeneratedImage] = React.useState<string | null>(null);
    const [error, setError] = React.useState<string | null>(null);
    const [isPreviewOpen, setIsPreviewOpen] = React.useState<boolean>(false);
    
    const prefilledPrompt = usePrefillPrompt();
    const [customPrompt, setCustomPrompt] = React.useState('');

    React.useEffect(() => {
        if (prefilledPrompt) {
            setCustomPrompt(prefilledPrompt);
        }
    }, [prefilledPrompt]);

    const CATEGORY_TEMPLATES: MockupStyle[] = React.useMemo(() => STATIC_CATEGORY_TEMPLATES.map(s => ({
        ...s,
        labelKey: `mockup_page.style_${s.value.replace('-', '_')}`
    })), []);
    
    const [selectedStyle, setSelectedStyle] = React.useState<string>(CATEGORY_TEMPLATES[0].value);


    const CREDITS_PER_GENERATION = CREDIT_COSTS.ai_image;

    const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
        const file = e.target.files?.[0];
        if (!file) return;

        setError(null);

        // Validate file type
        const allowedTypes = ['image/jpeg', 'image/png', 'image/webp'];
        if (!allowedTypes.includes(file.type)) {
            setError(t('mockup_page.error_invalid_file_type'));
            return;
        }

        // Validate file size (5MB limit)
        const maxSize = 5 * 1024 * 1024;
        if (file.size > maxSize) {
            setError(t('mockup_page.error_file_too_large'));
            return;
        }

        try {
            const base64 = await fileToBase64(file);
            setUploadedImage({
                base64,
                mimeType: file.type as UploadedImage['mimeType'],
            });
            setUploadedImageUrl(URL.createObjectURL(file));
            setGeneratedImage(null); // Clear previous result
        } catch (err) {
            setError(t('mockup_page.error_process_file'));
            console.error(err);
        }
    };

    const handleGenerate = async () => {
        if (!isAuthenticated) {
            login();
            return;
        }
        if (!uploadedImage) {
            setError(t('mockup_page.error_upload_required'));
            return;
        }
        if (credits < CREDITS_PER_GENERATION) {
            setError(t('mockup_page.error_no_credits'));
            return;
        }

        if (!deductCredits(CREDITS_PER_GENERATION)) {
            return; // Deduct credits failed (already handled by context)
        }

        setIsGenerating(true);
        setError(null);
        setGeneratedImage(null);

        try {
            const style = CATEGORY_TEMPLATES.find(s => s.value === selectedStyle);
            if (!style) {
                throw new Error('Selected style not found.');
            }

            const { positive, negative } = buildPrompt({ style, customPrompt: customPrompt.trim() });
            const fullPrompt = `${positive}\n\nNegative Prompt: ${negative}`;
            
            const results = await generateImageWithProduct({
                prompt: fullPrompt,
                images: [{ base64: uploadedImage.base64, mimeType: uploadedImage.mimeType }]
            });

            if (results.length > 0) {
                setGeneratedImage(results[0]);
            } else {
                throw new Error('AI failed to generate an image. Your credit has not been restored due to system limitations.');
            }
        } catch (err: any) {
            setError(err.message || t('common.error_unexpected'));
        } finally {
            setIsGenerating(false);
        }
    };

    const canGenerate = React.useMemo(() => {
        return uploadedImage && !isGenerating && credits >= CREDITS_PER_GENERATION;
    }, [uploadedImage, isGenerating, credits]);

    const handleDownload = () => {
        if (!generatedImage) return;
        const link = document.createElement('a');
        link.href = `data:image/png;base64,${generatedImage}`;
        link.download = `vybes-studio-mockup-${selectedStyle}.png`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
    };


    return (
        // Fix: Replaced standard div with motion.div to resolve JSX intrinsic type errors.
        <motion.div className="container mx-auto px-4 py-12">
             <AnimatePresence>
                {isPreviewOpen && generatedImage && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={() => setIsPreviewOpen(false)}
                        className="fixed inset-0 bg-black/70 z-50 flex items-center justify-center p-4"
                    >
                        <motion.div
                            initial={{ scale: 0.9, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 0.9, opacity: 0 }}
                            className="relative bg-white p-2 sm:p-4 rounded-lg shadow-2xl"
                            onClick={e => e.stopPropagation()}
                        >
                            <motion.img src={`data:image/png;base64,${generatedImage}`} alt="Generated mockup preview" className="max-w-[85vw] max-h-[80vh] object-contain rounded-md" />
                            <motion.button onClick={() => setIsPreviewOpen(false)} className="absolute -top-3 -right-3 bg-white rounded-full p-1.5 shadow-lg hover:scale-110 transition-transform">
                                <XMarkIcon className="w-6 h-6 text-gray-800" />
                            </motion.button>
                            <motion.div className="absolute bottom-4 left-1/2 -translate-x-1/2">
                                <Button onClick={handleDownload} className="flex items-center gap-2 !px-6 !py-2.5">
                                    <ArrowDownTrayIcon className="w-5 h-5" />
                                    {t('common.download')}
                                </Button>
                            </motion.div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>

            <motion.div className="max-w-5xl mx-auto grid md:grid-cols-2 gap-8 items-start">
                {/* Left Column */}
                <motion.div className="flex flex-col space-y-6">
                    <Card>
                        <motion.h2 className="text-xl font-bold mb-4">{t('mockup_page.upload_title')}</motion.h2>
                        <motion.div className="space-y-4">
                             <motion.div>
                                <motion.label className="font-semibold block mb-2">{t('mockup_page.upload_label')}</motion.label>
                                <motion.label htmlFor="file-upload" className="relative block w-full border-2 border-dashed border-gray-300 rounded-lg p-6 text-center cursor-pointer hover:border-gradient-from transition-colors">
                                    {uploadedImageUrl ? (
                                        <motion.img src={uploadedImageUrl} alt="Product preview" className="mx-auto h-24 rounded-md object-cover" />
                                    ) : (
                                        <motion.div className="flex flex-col items-center">
                                            <ArrowUpTrayIcon className="w-8 h-8 text-gray-400 mb-2"/>
                                            <motion.span className="font-semibold text-gray-600">{t('mockup_page.upload_placeholder')}</motion.span>
                                            <motion.p className="text-xs text-gray-500">{t('mockup_page.upload_file_types')}</motion.p>
                                        </motion.div>
                                    )}
                                </motion.label>
                                <motion.input type="file" id="file-upload" className="hidden" onChange={handleFileChange} accept="image/png, image/jpeg, image/webp" />
                            </motion.div>
                            <motion.div>
                                <motion.label htmlFor="style-select" className="font-semibold block mb-2">{t('mockup_page.style_label')}</motion.label>
                                <motion.select
                                    id="style-select"
                                    value={selectedStyle}
                                    onChange={(e) => setSelectedStyle(e.target.value)}
                                    className="w-full p-3 border border-gray-300 rounded-lg focus:ring-gradient-from focus:border-gradient-from"
                                >
                                    {CATEGORY_TEMPLATES.map(template => (
                                        <motion.option key={template.value} value={template.value}>{t(template.labelKey)}</motion.option>
                                    ))}
                                </motion.select>
                            </motion.div>
                             <motion.div>
                                <motion.label htmlFor="custom-prompt" className="font-semibold block mb-2">{t('mockup_page.custom_prompt_label')}</motion.label>
                                <motion.textarea
                                    id="custom-prompt"
                                    rows={3}
                                    value={customPrompt}
                                    onChange={(e) => setCustomPrompt(e.target.value)}
                                    placeholder={t('mockup_page.custom_prompt_placeholder')}
                                    className="w-full p-3 border border-gray-300 rounded-lg focus:ring-gradient-from focus:border-gradient-from"
                                />
                            </motion.div>
                        </motion.div>
                    </Card>
                    
                    <motion.div className="pt-2">
                        <Button onClick={handleGenerate} disabled={!canGenerate} className="w-full text-lg">
                            {isGenerating ? t('mockup_page.generating_button') : t('mockup_page.generate_button', { cost: CREDITS_PER_GENERATION })}
                        </Button>
                        {error && <motion.p className="text-red-500 text-sm text-center font-semibold mt-4">{error}</motion.p>}
                        {!error && credits < CREDITS_PER_GENERATION && (
                             <motion.p className="text-red-500 text-sm text-center font-semibold mt-4">{t('mockup_page.error_no_credits')}</motion.p>
                        )}
                    </motion.div>
                </motion.div>

                {/* Right Column */}
                <Card>
                    <motion.h2 className="text-xl font-bold mb-4">{t('mockup_page.results_title')}</motion.h2>
                    <motion.div className="aspect-square bg-gray-100 rounded-lg p-4 flex items-center justify-center">
                        {isGenerating && <motion.div className="w-full h-full bg-gray-200 rounded-md animate-pulse"></motion.div>}
                        {!isGenerating && generatedImage && (
                            <motion.div className="w-full h-full relative group cursor-pointer" onClick={() => setIsPreviewOpen(true)}>
                                <motion.img src={`data:image/png;base64,${generatedImage}`} alt="Generated mockup" className="w-full h-full object-contain rounded-md" />
                                <motion.div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center rounded-md">
                                    <motion.p className="text-white font-semibold">{t('common.preview')}</motion.p>
                                </motion.div>
                            </motion.div>
                        )}
                        {!isGenerating && !generatedImage && (
                            <motion.div className="text-center text-gray-500">
                                <PhotoIcon className="w-12 h-12 mx-auto mb-2 text-gray-400" />
                                <motion.p>{t('mockup_page.results_placeholder')}</motion.p>
                            </motion.div>
                        )}
                    </motion.div>
                </Card>
            </motion.div>
        </motion.div>
    );
};

export default MockupPage;