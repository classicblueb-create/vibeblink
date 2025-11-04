
import React from 'react';
// Fix: Import motion to use motion-compatible intrinsic elements.
import { AnimatePresence, motion } from 'framer-motion';
import { useAppContext } from '../hooks/useAppContext';
import { MOCK_PROMPTS } from '../data/prompts';
import { PromptData } from '../types';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import PromptEditDialog from '../components/admin/PromptEditDialog';
import { PencilSquareIcon, TrashIcon, PlusIcon } from '@heroicons/react/24/outline';

const AdminPage: React.FC = () => {
    const { t } = useAppContext();
    const [prompts, setPrompts] = React.useState<PromptData[]>([]);
    const [isModalOpen, setIsModalOpen] = React.useState(false);
    const [editingPrompt, setEditingPrompt] = React.useState<PromptData | null>(null);
    const [promptToDelete, setPromptToDelete] = React.useState<PromptData | null>(null);

    // Load initial prompts into state
    React.useEffect(() => {
        setPrompts(MOCK_PROMPTS);
    }, []);

    const handleOpenModal = (prompt: PromptData | null) => {
        setEditingPrompt(prompt);
        setIsModalOpen(true);
    };

    const handleCloseModal = () => {
        setIsModalOpen(false);
        setEditingPrompt(null);
    };

    const handleSavePrompt = (savedPrompt: PromptData) => {
        // This simulates a call to a 'createPrompt' or 'updatePrompt' cloud function
        console.log("Simulating save to backend:", savedPrompt);
        setPrompts(prev => {
            if (editingPrompt) {
                // Update existing
                return prev.map(p => p.id === savedPrompt.id ? savedPrompt : p);
            } else {
                // Add new
                const newPrompt = { ...savedPrompt, id: `new_prompt_${Date.now()}` };
                return [...prev, newPrompt];
            }
        });
        handleCloseModal();
    };

    const handleDeleteClick = (prompt: PromptData) => {
        setPromptToDelete(prompt);
    };

    const confirmDelete = () => {
        if (!promptToDelete) return;
        // This simulates a call to a 'deletePrompt' cloud function
        console.log("Simulating delete from backend:", promptToDelete.id);
        setPrompts(prev => prev.filter(p => p.id !== promptToDelete.id));
        setPromptToDelete(null);
    };


    return (
        // Fix: Replaced standard div with motion.div to resolve JSX intrinsic type errors.
        <motion.div className="container mx-auto px-4 py-12">
            <AnimatePresence>
                {isModalOpen && (
                    <PromptEditDialog
                        prompt={editingPrompt}
                        onClose={handleCloseModal}
                        onSave={handleSavePrompt}
                    />
                )}
                 {promptToDelete && (
                    <motion.div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
                        <Card className="max-w-md w-full">
                            <motion.h2 className="text-xl font-bold mb-4">{t('admin_page.delete_confirm_title')}</motion.h2>
                            <motion.p className="text-gray-600 mb-6">{t('admin_page.delete_confirm_text')}</motion.p>
                            <motion.div className="flex justify-end gap-4">
                                <Button variant="secondary" onClick={() => setPromptToDelete(null)}>{t('common.cancel')}</Button>
                                <Button onClick={confirmDelete} className="!bg-red-600">{t('common.delete')}</Button>
                            </motion.div>
                        </Card>
                    </motion.div>
                )}
            </AnimatePresence>
            
            <motion.div className="flex justify-between items-center mb-8">
                <motion.h1 className="text-3xl font-bold">{t('admin_page.title')}</motion.h1>
                <Button onClick={() => handleOpenModal(null)} className="flex items-center gap-2">
                    <PlusIcon className="w-5 h-5" />
                    {t('admin_page.create_button')}
                </Button>
            </motion.div>

            <Card className="!p-0">
                <motion.div className="overflow-x-auto">
                    <motion.table className="w-full text-left">
                        <motion.thead className="bg-gray-50">
                            <motion.tr>
                                <motion.th className="p-4 font-semibold">{t('admin_page.table_image')}</motion.th>
                                <motion.th className="p-4 font-semibold">{t('admin_page.table_title')}</motion.th>
                                <motion.th className="p-4 font-semibold">{t('admin_page.table_category')}</motion.th>
                                <motion.th className="p-4 font-semibold">{t('admin_page.table_cost')}</motion.th>
                                <motion.th className="p-4 font-semibold">{t('admin_page.table_premium')}</motion.th>
                                <motion.th className="p-4 font-semibold">{t('admin_page.table_actions')}</motion.th>
                            </motion.tr>
                        </motion.thead>
                        <motion.tbody>
                            {prompts.map((prompt) => (
                                <motion.tr key={prompt.id} className="border-b last:border-b-0 hover:bg-gray-50/50">
                                    <motion.td className="p-4">
                                        <motion.img src={prompt.imageUrl} alt={prompt.title} className="w-16 h-12 object-cover rounded-md" />
                                    </motion.td>
                                    <motion.td className="p-4 font-medium">{prompt.title}</motion.td>
                                    <motion.td className="p-4 capitalize">{prompt.category}</motion.td>
                                    <motion.td className="p-4">{prompt.cost}</motion.td>
                                    <motion.td className="p-4">
                                        <motion.span className={`px-2 py-0.5 text-xs rounded-full ${prompt.isPremium ? 'bg-purple-100 text-purple-800' : 'bg-green-100 text-green-800'}`}>
                                            {prompt.isPremium ? t('admin_page.yes') : t('admin_page.no')}
                                        </motion.span>
                                    </motion.td>
                                    <motion.td className="p-4">
                                        <motion.div className="flex items-center gap-2">
                                            <motion.button onClick={() => handleOpenModal(prompt)} className="p-1.5 text-gray-500 hover:text-blue-600 rounded-full hover:bg-blue-100 transition-colors">
                                                <PencilSquareIcon className="w-5 h-5" />
                                            </motion.button>
                                            <motion.button onClick={() => handleDeleteClick(prompt)} className="p-1.5 text-gray-500 hover:text-red-600 rounded-full hover:bg-red-100 transition-colors">
                                                <TrashIcon className="w-5 h-5" />
                                            </motion.button>
                                        </motion.div>
                                    </motion.td>
                                </motion.tr>
                            ))}
                        </motion.tbody>
                    </motion.table>
                </motion.div>
            </Card>
        </motion.div>
    );
};

export default AdminPage;