
import React from 'react';
import { motion } from 'framer-motion';
import { useAppContext } from '../../hooks/useAppContext';
import { PromptData } from '../../types';
import Button from '../ui/Button';
import { XMarkIcon } from '@heroicons/react/24/outline';
import { CREDIT_COSTS } from '../../constants';


interface PromptEditDialogProps {
  prompt: PromptData | null;
  onClose: () => void;
  onSave: (prompt: PromptData) => void;
}

const PromptEditDialog: React.FC<PromptEditDialogProps> = ({ prompt, onClose, onSave }) => {
  const { t } = useAppContext();
  const [formData, setFormData] = React.useState<Omit<PromptData, 'id'>>({
    title: '',
    category: 'fashion',
    tags: [],
    imageUrl: '',
    cost: CREDIT_COSTS.quick_copy,
    isPremium: false,
    model: 'Gemini 2.5 Flash',
    prompt: '',
    negativePrompt: '',
  });

  React.useEffect(() => {
    if (prompt) {
      setFormData({
        title: prompt.title,
        category: prompt.category,
        tags: prompt.tags || [],
        imageUrl: prompt.imageUrl,
        cost: prompt.cost,
        isPremium: prompt.isPremium,
        model: prompt.model || 'Gemini 2.5 Flash',
        prompt: prompt.prompt || '',
        negativePrompt: prompt.negativePrompt || '',
      });
    }
  }, [prompt]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
    const { name, value, type } = e.target;

    if (type === 'checkbox') {
        const { checked } = e.target as HTMLInputElement;
        setFormData(prev => ({ ...prev, [name]: checked }));
    } else if (name === 'cost') {
        setFormData(prev => ({ ...prev, [name]: Number(value) }));
    }
    else {
        setFormData(prev => ({ ...prev, [name]: value }));
    }
  };

  const handleTagsChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData(prev => ({ ...prev, tags: e.target.value.split(',').map(tag => tag.trim()) }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const finalPromptData: PromptData = {
        id: prompt?.id || `new_${Date.now()}`,
        ...formData
    };
    onSave(finalPromptData);
  };
  
  const categories = ['fashion', 'product', 'food', 'art', 'lifestyle', 'festival', 'ad', 'mockup', 'apparel', 'clothing', 'tryon'];

  return (
    // Fix: Replaced standard div with motion.div to resolve JSX intrinsic type errors.
    <motion.div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.9 }}
        transition={{ duration: 0.2 }}
        className="bg-background rounded-2xl shadow-2xl w-full max-w-2xl relative"
      >
        <motion.button
          onClick={onClose}
          className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 transition-colors"
        >
          <XMarkIcon className="w-6 h-6" />
        </motion.button>

        <motion.div className="p-8">
          <motion.h2 className="text-2xl font-bold text-center mb-6">
            {prompt ? t('admin_page.edit_prompt_title') : t('admin_page.add_prompt_title')}
          </motion.h2>

          <motion.form onSubmit={handleSubmit} className="space-y-4 max-h-[70vh] overflow-y-auto pr-2">
            <motion.div>
              <motion.label className="block text-sm font-medium text-gray-700">{t('admin_page.form_title')}</motion.label>
              <motion.input type="text" name="title" value={formData.title} onChange={handleChange} required className="mt-1 w-full p-2 border border-gray-300 rounded-md" />
            </motion.div>

            <motion.div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <motion.div>
                <motion.label className="block text-sm font-medium text-gray-700">{t('admin_page.form_category')}</motion.label>
                <motion.select name="category" value={formData.category} onChange={handleChange} className="mt-1 w-full p-2 border border-gray-300 rounded-md capitalize">
                  {categories.map(cat => <motion.option key={cat} value={cat}>{cat}</motion.option>)}
                </motion.select>
              </motion.div>
              <motion.div>
                <motion.label className="block text-sm font-medium text-gray-700">{t('admin_page.form_tags')}</motion.label>
                <motion.input type="text" name="tags" value={formData.tags.join(', ')} onChange={handleTagsChange} className="mt-1 w-full p-2 border border-gray-300 rounded-md" />
              </motion.div>
            </motion.div>

            <motion.div>
              <motion.label className="block text-sm font-medium text-gray-700">{t('admin_page.form_image_url')}</motion.label>
              <motion.input type="url" name="imageUrl" value={formData.imageUrl} onChange={handleChange} required className="mt-1 w-full p-2 border border-gray-300 rounded-md" />
            </motion.div>
            
            <motion.div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <motion.div>
                <motion.label className="block text-sm font-medium text-gray-700">{t('admin_page.form_cost')}</motion.label>
                <motion.input type="number" name="cost" value={formData.cost} onChange={handleChange} required className="mt-1 w-full p-2 border border-gray-300 rounded-md" />
              </motion.div>
              <motion.div>
                <motion.label className="block text-sm font-medium text-gray-700">{t('admin_page.form_model')}</motion.label>
                <motion.input type="text" name="model" value={formData.model} onChange={handleChange} className="mt-1 w-full p-2 border border-gray-300 rounded-md" />
              </motion.div>
            </motion.div>

             <motion.div className="flex items-center">
                <motion.input type="checkbox" name="isPremium" id="isPremium" checked={formData.isPremium} onChange={handleChange} className="h-4 w-4 text-gradient-from border-gray-300 rounded focus:ring-gradient-from" />
                <motion.label htmlFor="isPremium" className="ml-2 block text-sm text-gray-900">{t('admin_page.form_is_premium')}</motion.label>
            </motion.div>

            <motion.div>
              <motion.label className="block text-sm font-medium text-gray-700">{t('admin_page.form_prompt')}</motion.label>
              <motion.textarea name="prompt" value={formData.prompt} onChange={handleChange} rows={4} className="mt-1 w-full p-2 border border-gray-300 rounded-md" />
            </motion.div>

            <motion.div>
              <motion.label className="block text-sm font-medium text-gray-700">{t('admin_page.form_negative_prompt')}</motion.label>
              <motion.textarea name="negativePrompt" value={formData.negativePrompt} onChange={handleChange} rows={2} className="mt-1 w-full p-2 border border-gray-300 rounded-md" />
            </motion.div>

            <motion.div className="pt-4 flex justify-end gap-4">
              <Button type="button" variant="secondary" onClick={onClose}>{t('common.cancel')}</Button>
              <Button type="submit">{t('common.save')}</Button>
            </motion.div>
          </motion.form>
        </motion.div>
      </motion.div>
    </motion.div>
  );
};

export default PromptEditDialog;