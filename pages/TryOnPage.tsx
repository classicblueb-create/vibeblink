
import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import Button from '../components/ui/Button';
import QuantitySelector from '../components/ui/QuantitySelector';
import Card from '../components/ui/Card';
import { useAppContext } from '../hooks/useAppContext';
import { fileToBase64 } from '../utils/fileUtils';
import { generateImageWithProduct } from '../services/geminiService';
import { CREDIT_COSTS } from '../constants';
import { ArrowUpTrayIcon, ArrowDownTrayIcon, XMarkIcon } from '@heroicons/react/24/outline';

// State interfaces for clarity
interface TryOnOptions {
    gender: 'female' | 'male' | 'neutral';
    skintone: 'light' | 'medium' | 'dark';
    body_type: 'slim' | 'normal' | 'curvy' | 'athletic';
    pose: string;
    expression: string;
    auto_pose: boolean;
}

// Helper components for better organization and styling
// Fix: Replaced standard JSX intrinsics with motion.* counterparts
const SwitchToggle: React.FC<{ checked: boolean; onChange: (checked: boolean) => void; label: string; }> = ({ checked, onChange, label }) => (
    <motion.label className="flex items-center justify-between cursor-pointer p-3 bg-gray-50 rounded-lg hover:bg-gray-100">
        <motion.span className="font-semibold text-gray-700">{label}</motion.span>
        <motion.div className="relative">
            <motion.input type="checkbox" className="sr-only" checked={checked} onChange={e => onChange(e.target.checked)} />
            <motion.div className={`block w-14 h-8 rounded-full transition ${checked ? 'bg-gradient-to-r from-gradient-from to-gradient-to' : 'bg-gray-200'}`}></motion.div>
            <motion.div className={`dot absolute left-1 top-1 bg-white w-6 h-6 rounded-full transition-transform ${checked ? 'transform translate-x-6' : ''}`}></motion.div>
        </motion.div>
    </motion.label>
);

// Fix: Replaced standard JSX intrinsics with motion.* counterparts
const FormSection: React.FC<{ title: string; children: React.ReactNode; }> = ({ title, children }) => (
    <motion.div>
        <motion.h3 className="font-semibold block mb-3 text-gray-800 text-lg">{title}</motion.h3>
        <motion.div className="space-y-4">{children}</motion.div>
    </motion.div>
);

// Fix: Replaced standard JSX intrinsics with motion.* counterparts
const SelectInput: React.FC<{ label: string; value: string; onChange: (e: React.ChangeEvent<HTMLSelectElement>) => void; options: {value: string; label: string}[] }> = ({ label, value, onChange, options }) => (
    <motion.div>
        <motion.label className="block text-sm font-medium text-gray-700 mb-1">{label}</motion.label>
        <motion.select value={value} onChange={onChange} className="w-full p-2 border border-gray-300 rounded-lg focus:ring-gradient-from focus:border-gradient-from">
            {options.map(opt => <motion.option key={opt.value} value={opt.value}>{opt.label}</motion.option>)}
        </motion.select>
    </motion.div>
);

// Fix: Replaced standard JSX intrinsics with motion.* counterparts
const TextInput: React.FC<{ label: string; placeholder: string; value: string; onChange: (e: React.ChangeEvent<HTMLInputElement>) => void; }> = ({ label, placeholder, value, onChange }) => (
    <motion.div>
        <motion.label className="block text-sm font-medium text-gray-700 mb-1">{label}</motion.label>
        <motion.input type="text" placeholder={placeholder} value={value} onChange={onChange} className="w-full p-2 border border-gray-300 rounded-lg focus:ring-gradient-from focus:border-gradient-from" />
    </motion.div>
);

// Fix: Replaced standard JSX intrinsics with motion.* counterparts
const FileInput: React.FC<{ id: string; onChange: (e: React.ChangeEvent<HTMLInputElement>) => void; fileUrl: string | null; label: string; description: string; required?: boolean; hasError?: boolean }> = ({ id, onChange, fileUrl, label, description, required, hasError }) => (
     <motion.div className={`p-4 border-2 ${hasError ? 'border-red-400 bg-red-50' : 'border-dashed border-gray-300'} rounded-lg text-center transition-colors`}>
        <motion.label htmlFor={id} className="cursor-pointer flex flex-col items-center">
            <ArrowUpTrayIcon className="w-8 h-8 text-gray-400 mb-2"/>
            <motion.span className="font-semibold text-gradient-from">{label} {required && <motion.span className="text-red-500">*</motion.span>}</motion.span>
            <motion.p className="text-xs text-gray-500">{description}</motion.p>
        </motion.label>
        <motion.input type="file" id={id} className="hidden" onChange={onChange} accept="image/png, image/jpeg, image/webp" />
        {fileUrl && <motion.img src={fileUrl} alt="Preview" className="mt-4 mx-auto w-20 h-20 rounded-md object-cover shadow-sm" />}
    </motion.div>
);


const TryOnPage: React.FC = () => {
    const { t, credits, deductCredits, isAuthenticated, assistantPrompt, setAssistantPrompt } = useAppContext();
    
    // State for uploads
    const [userFace, setUserFace] = React.useState<File | null>(null);
    const [userFaceUrl, setUserFaceUrl] = React.useState<string | null>(null);
    const [userOutfit, setUserOutfit] = React.useState<File | null>(null);
    const [userOutfitUrl, setUserOutfitUrl] = React.useState<string | null>(null);

    // State for form options
    const [useAiModel, setUseAiModel] = React.useState(true);
    const [options, setOptions] = React.useState<TryOnOptions>({
        gender: 'female',
        skintone: 'light',
        body_type: 'normal',
        pose: '',
        expression: '',
        auto_pose: true,
    });

    // State for generation
    const [quantity, setQuantity] = React.useState<number>(1);
    const [isLoading, setIsLoading] = React.useState<boolean>(false);
    const [isVideoLoading, setIsVideoLoading] = React.useState<boolean>(false);
    const [generatedImages, setGeneratedImages] = React.useState<string[]>([]);
    const [generatedVideoUrl, setGeneratedVideoUrl] = React.useState<string | null>(null);
    const [error, setError] = React.useState<string | null>(null);
    const [validationErrors, setValidationErrors] = React.useState<{face?: boolean; outfit?: boolean}>({});
    const [selectedImage, setSelectedImage] = React.useState<{ data: string; index: number } | null>(null);
    const [isVideoPreviewOpen, setIsVideoPreviewOpen] = React.useState<boolean>(false);

    React.useEffect(() => {
        if (assistantPrompt) {
            setOptions(prev => ({ ...prev, pose: assistantPrompt }));
            setAssistantPrompt('');
        }
    }, [assistantPrompt, setAssistantPrompt]);
    
    const IMAGE_CREDIT_COST = CREDIT_COSTS.ai_image;
    const VIDEO_CREDIT_COST = CREDIT_COSTS.ai_video;
    const imageCreditsNeeded = quantity * IMAGE_CREDIT_COST;

    const handleFileChange = (setter: React.Dispatch<React.SetStateAction<File | null>>, urlSetter: React.Dispatch<React.SetStateAction<string | null>>) => (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            const file = e.target.files[0];
            setter(file);
            urlSetter(URL.createObjectURL(file));
        }
    };
    
    const handleOptionChange = (field: keyof TryOnOptions) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        setOptions(prev => ({ ...prev, [field]: e.target.value }));
    };

    const buildPrompt = React.useCallback(() => {
        let promptParts: string[] = [];

        promptParts.push("strictly avoid any distortion or warping of brand logos / fabric texture");
        
        if (useAiModel) {
            promptParts.push("apply the clothing from the uploaded outfit file exactly — match original shape, fabric, pattern, logo");
            promptParts.push(`generate photo-realistic AI model based on selected gender: ${options.gender}, skintone: ${options.skintone}, and body type: ${options.body_type}`);
        } else {
            promptParts.push("Use the first uploaded image as the reference for the person's face and preserve it exactly (100% face preservation). Use the second uploaded image for the clothing. Superimpose the clothing onto the person from the first image, creating a realistic try-on photo.");
        }
        
        if(options.pose) promptParts.push(`Pose: ${options.pose}.`);
        if(options.expression) promptParts.push(`Facial expression: ${options.expression}.`);
        if(options.auto_pose) promptParts.push("AI should choose a suitable, dynamic pose automatically.");

        return promptParts.join('. ');
    }, [useAiModel, options]);

    const validateInputs = () => {
        const errors: {face?: boolean; outfit?: boolean} = {};
        if (!userOutfit) errors.outfit = true;
        if (!useAiModel && !userFace) errors.face = true;
        setValidationErrors(errors);
        return Object.keys(errors).length === 0;
    }

    const downloadFile = (dataUrl: string, filename: string) => {
      const link = document.createElement('a');
      link.href = dataUrl;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
    };

    const handleDownloadImage = (base64Data: string, index: number) => {
      downloadFile(`data:image/png;base64,${base64Data}`, `vybes-studio-try-on-${index + 1}.png`);
    };

    const handleDownloadVideo = async (videoUrl: string) => {
        try {
            const response = await fetch(videoUrl);
            const blob = await response.blob();
            const url = window.URL.createObjectURL(blob);
            downloadFile(url, 'vybes-studio-video.mp4');
            window.URL.revokeObjectURL(url);
        } catch (downloadError) {
            console.error("Video download failed:", downloadError);
            setError(t('try_on_page.error_video_download'));
        }
    };


    const handleGenerateImages = async () => {
        if (!validateInputs()) {
            setError(t('try_on_page.error_validation'));
            return;
        }
        if (!isAuthenticated) {
            setError(t('try_on_page.error_login_required'));
            return;
        }
        if (!deductCredits(imageCreditsNeeded)) return;

        setIsLoading(true);
        setError(null);
        setGeneratedImages([]);

        try {
            const base64Outfit = await fileToBase64(userOutfit!);
            const imagesToProcess = [];

            if (!useAiModel && userFace) {
                const base64Face = await fileToBase64(userFace);
                imagesToProcess.push({ base64: base64Face, mimeType: userFace.type });
            }

            imagesToProcess.push({ base64: base64Outfit, mimeType: userOutfit!.type });
            
            const fullPrompt = buildPrompt();
            
            const results = [];
            for (let i = 0; i < quantity; i++) {
                const generated = await generateImageWithProduct({
                    prompt: fullPrompt,
                    images: imagesToProcess
                });
                results.push(...generated);
            }
            setGeneratedImages(results.slice(0, quantity));
        } catch (err: any) {
            setError(err.message || t('common.error_unexpected'));
        } finally {
            setIsLoading(false);
        }
    };
    
    const handleGenerateVideo = async () => {
        if (!validateInputs()) {
            setError(t('try_on_page.error_video_upload_required'));
            return;
        }
        if (!isAuthenticated) {
            setError(t('try_on_page.error_video_login_required'));
            return;
        }
        if (!deductCredits(VIDEO_CREDIT_COST)) return;

        setIsVideoLoading(true);
        setError(null);
        setGeneratedVideoUrl(null);
        
        try {
            const fullPrompt = buildPrompt();
            console.log("Generating video with prompt:", fullPrompt);
            await new Promise(resolve => setTimeout(resolve, 5000));
            setGeneratedVideoUrl("https://storage.googleapis.com/gtv-videos-bucket/sample/ForBiggerFun.mp4");
        } catch (err: any) {
            setError(err.message || t('common.error_unexpected'));
        } finally {
            setIsVideoLoading(false);
        }
    };

    const GENDER_OPTIONS = [
        { value: 'female', label: t('try_on_page.gender_female') },
        { value: 'male', label: t('try_on_page.gender_male') },
        { value: 'neutral', label: t('try_on_page.gender_neutral') },
    ];
    const SKINTONE_OPTIONS = [
        { value: 'light', label: t('try_on_page.skintone_light') },
        { value: 'medium', label: t('try_on_page.skintone_medium') },
        { value: 'dark', label: t('try_on_page.skintone_dark') },
    ];
    const BODY_TYPE_OPTIONS = [
        { value: 'slim', label: t('try_on_page.body_type_slim') },
        { value: 'normal', label: t('try_on_page.body_type_normal') },
        { value: 'curvy', label: t('try_on_page.body_type_curvy') },
        { value: 'athletic', label: t('try_on_page.body_type_athletic') },
    ];

    return (
        <motion.div className="container mx-auto px-4 py-12">
            <AnimatePresence>
                {selectedImage && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={() => setSelectedImage(null)}
                        className="fixed inset-0 bg-black/70 z-50 flex items-center justify-center p-4"
                    >
                        <motion.div
                            initial={{ scale: 0.9, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 0.9, opacity: 0 }}
                            className="relative bg-white p-2 sm:p-4 rounded-lg shadow-2xl"
                            onClick={e => e.stopPropagation()}
                        >
                            <motion.img src={`data:image/png;base64,${selectedImage.data}`} alt="Selected preview" className="max-w-[85vw] max-h-[80vh] object-contain rounded-md" />
                            <motion.button onClick={() => setSelectedImage(null)} className="absolute -top-3 -right-3 bg-white rounded-full p-1.5 shadow-lg hover:scale-110 transition-transform">
                                <XMarkIcon className="w-6 h-6 text-gray-800" />
                            </motion.button>
                            <motion.div className="absolute bottom-4 left-1/2 -translate-x-1/2">
                                <Button onClick={() => handleDownloadImage(selectedImage.data, selectedImage.index)} className="flex items-center gap-2 !px-6 !py-2.5">
                                    <ArrowDownTrayIcon className="w-5 h-5" />
                                    {t('common.download')}
                                </Button>
                            </motion.div>
                        </motion.div>
                    </motion.div>
                )}
                {isVideoPreviewOpen && generatedVideoUrl && (
                    <motion.div
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        onClick={() => setIsVideoPreviewOpen(false)}
                        className="fixed inset-0 bg-black/70 z-50 flex items-center justify-center p-4"
                    >
                        <motion.div
                            initial={{ scale: 0.9, opacity: 0 }}
                            animate={{ scale: 1, opacity: 1 }}
                            exit={{ scale: 0.9, opacity: 0 }}
                            className="relative bg-white p-2 sm:p-4 rounded-lg shadow-2xl"
                            onClick={e => e.stopPropagation()}
                        >
                            <motion.video src={generatedVideoUrl} controls autoPlay loop className="max-w-[85vw] max-h-[80vh] object-contain rounded-md"></motion.video>
                            <motion.button onClick={() => setIsVideoPreviewOpen(false)} className="absolute -top-3 -right-3 bg-white rounded-full p-1.5 shadow-lg hover:scale-110 transition-transform">
                                <XMarkIcon className="w-6 h-6 text-gray-800" />
                            </motion.button>
                            <motion.div className="absolute bottom-4 left-1/2 -translate-x-1/2">
                                <Button onClick={() => handleDownloadVideo(generatedVideoUrl)} className="flex items-center gap-2 !px-6 !py-2.5">
                                    <ArrowDownTrayIcon className="w-5 h-5" />
                                    {t('common.download')}
                                </Button>
                            </motion.div>
                        </motion.div>
                    </motion.div>
                )}
            </AnimatePresence>

            <motion.div className="max-w-6xl mx-auto grid lg:grid-cols-2 gap-8 items-start">
                <Card className="flex flex-col space-y-6">
                    <motion.h1 className="text-2xl font-bold">{t('try_on_page.title')}</motion.h1>

                    <FormSection title={t('try_on_page.upload_title')}>
                        <SwitchToggle
                            label={t('try_on_page.use_ai_model_toggle')}
                            checked={useAiModel}
                            onChange={setUseAiModel}
                        />
                         <motion.div className={`grid gap-4 transition-all duration-300 ${useAiModel ? 'grid-cols-1' : 'grid-cols-2'}`}>
                             {!useAiModel && (
                                <motion.div initial={{opacity: 0, scale: 0.9}} animate={{opacity: 1, scale: 1}} transition={{duration: 0.3}}>
                                    <FileInput id="face-upload" onChange={handleFileChange(setUserFace, setUserFaceUrl)} fileUrl={userFaceUrl} label={t('try_on_page.upload_face_label')} description={t('try_on_page.file_types')} required hasError={validationErrors.face}/>
                                </motion.div>
                            )}
                            <motion.div className={!useAiModel ? '' : 'col-span-1'}>
                                <FileInput id="outfit-upload" onChange={handleFileChange(setUserOutfit, setUserOutfitUrl)} fileUrl={userOutfitUrl} label={t('try_on_page.upload_outfit_label')} description={t('try_on_page.file_types')} required hasError={validationErrors.outfit}/>
                            </motion.div>
                        </motion.div>
                    </FormSection>
                    
                    {useAiModel && (
                        <motion.div initial={{opacity: 0, height: 0}} animate={{opacity: 1, height: 'auto'}} transition={{duration: 0.4}}>
                        <FormSection title={t('try_on_page.model_options_title')}>
                           <motion.div className="grid md:grid-cols-3 gap-4">
                                <SelectInput label={t('try_on_page.gender_label')} value={options.gender} onChange={handleOptionChange('gender')} options={GENDER_OPTIONS} />
                                <SelectInput label={t('try_on_page.skintone_label')} value={options.skintone} onChange={handleOptionChange('skintone')} options={SKINTONE_OPTIONS} />
                                <SelectInput label={t('try_on_page.body_type_label')} value={options.body_type} onChange={handleOptionChange('body_type')} options={BODY_TYPE_OPTIONS} />
                           </motion.div>
                        </FormSection>
                        </motion.div>
                    )}

                    <FormSection title={useAiModel ? t('try_on_page.scene_pose_title_ai') : t('try_on_page.scene_pose_title_user')}>
                        <motion.div className="grid md:grid-cols-2 gap-4">
                            <TextInput label={t('try_on_page.pose_label')} placeholder={t('try_on_page.pose_placeholder')} value={options.pose} onChange={handleOptionChange('pose')} />
                            <TextInput label={t('try_on_page.expression_label')} placeholder={t('try_on_page.expression_placeholder')} value={options.expression} onChange={handleOptionChange('expression')} />
                        </motion.div>
                        <SwitchToggle label={t('try_on_page.auto_pose_toggle')} checked={options.auto_pose} onChange={v => setOptions(o => ({...o, auto_pose: v}))} />
                    </FormSection>
                    
                    <FormSection title={t('try_on_page.processing_rules_title')}>
                        <motion.div className="text-xs text-gray-600 bg-gray-50 p-3 rounded-lg space-y-1">
                            <motion.p>{t('try_on_page.rule_face', { face_rule: useAiModel ? t('try_on_page.rule_face_ai') : t('try_on_page.rule_face_user') })}</motion.p>
                            <motion.p>{t('try_on_page.rule_outfit')}</motion.p>
                            <motion.p>{t('try_on_page.rule_logo')}</motion.p>
                        </motion.div>
                    </FormSection>

                    <motion.div className="border-t pt-6 space-y-6">
                        <motion.div>
                             <motion.div className="flex justify-between items-center mb-4">
                                <motion.label className="font-semibold">{t('try_on_page.generate_image_title')}</motion.label>
                                <QuantitySelector quantity={quantity} setQuantity={setQuantity} options={[1, 2, 3, 4]} />
                            </motion.div>
                            <Button onClick={handleGenerateImages} disabled={isLoading || isVideoLoading} className="w-full text-lg">
                                {isLoading ? t('try_on_page.generating_image_button') : t('try_on_page.generate_image_button', { quantity: quantity })}
                            </Button>
                            <motion.p className="text-center text-sm text-gray-500 mt-2">
                                {t('credit_preview.text', { credits: imageCreditsNeeded })} {t('try_on_page.image_credit_cost_note', { cost: IMAGE_CREDIT_COST })}
                                <br/>
                                <motion.span className="text-xs">{t('try_on_page.credit_deduction_note')}</motion.span>
                            </motion.p>
                        </motion.div>
                        
                        <motion.div>
                             <Button onClick={handleGenerateVideo} disabled={isLoading || isVideoLoading || !userOutfit || (!useAiModel && !userFace)} variant="secondary" className="w-full text-lg">
                                {isVideoLoading ? t('try_on_page.generating_video_button') : t('try_on_page.generate_video_button')}
                            </Button>
                             <motion.p className="text-center text-sm text-gray-500 mt-2">
                                {t('try_on_page.video_credit_cost_note', { cost: VIDEO_CREDIT_COST })}
                            </motion.p>
                        </motion.div>
                        {error && <motion.p className="text-red-500 text-sm text-center font-semibold mt-4">{error}</motion.p>}
                    </motion.div>
                </Card>

                <Card className="space-y-6">
                    <motion.div>
                        <motion.h2 className="text-xl font-bold mb-4">{t('try_on_page.results_image_title')}</motion.h2>
                        <motion.div className="grid grid-cols-2 gap-4 min-h-[300px] bg-gray-100 rounded-lg p-4">
                            {isLoading && Array.from({ length: quantity }).map((_, i) => (
                                <motion.div key={i} className="aspect-square bg-gray-200 rounded-md animate-pulse"></motion.div>
                            ))}
                            {!isLoading && generatedImages.map((imgData, i) => (
                                <motion.div key={i} className="relative group aspect-square cursor-pointer" onClick={() => setSelectedImage({ data: imgData, index: i })}>
                                    <motion.img 
                                        src={`data:image/png;base64,${imgData}`} 
                                        alt={`Generated image ${i+1}`} 
                                        className="w-full h-full object-cover rounded-md shadow"
                                    />
                                    <motion.div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center rounded-md">
                                        <motion.p className="text-white font-semibold">{t('common.preview')}</motion.p>
                                    </motion.div>
                                </motion.div>
                            ))}
                            {!isLoading && generatedImages.length === 0 && (
                                <motion.div className="col-span-2 flex items-center justify-center text-gray-500">{t('try_on_page.results_image_placeholder')}</motion.div>
                            )}
                        </motion.div>
                    </motion.div>
                     <motion.div>
                        <motion.h2 className="text-xl font-bold mb-4">{t('try_on_page.results_video_title')}</motion.h2>
                        <motion.div className="aspect-video bg-gray-100 rounded-lg p-4 flex items-center justify-center">
                            {isVideoLoading && <motion.div className="w-full h-full bg-gray-200 rounded-md animate-pulse"></motion.div>}
                            {!isVideoLoading && generatedVideoUrl && (
                                <motion.div className="w-full h-full relative group cursor-pointer" onClick={() => setIsVideoPreviewOpen(true)}>
                                    <motion.video src={generatedVideoUrl} controls={false} autoPlay loop muted className="w-full h-full object-contain rounded-md"></motion.video>
                                    <motion.div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center rounded-md">
                                        <motion.p className="text-white font-semibold">{t('common.preview')}</motion.p>
                                    </motion.div>
                                </motion.div>
                            )}
                            {!isVideoLoading && !generatedVideoUrl && <motion.div className="text-gray-500">{t('try_on_page.results_video_placeholder')}</motion.div>}
                        </motion.div>
                    </motion.div>
                </Card>
            </motion.div>
        </motion.div>
    );
};

export default TryOnPage;