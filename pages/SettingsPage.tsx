
import React from 'react';
// Fix: Import motion to use motion-compatible intrinsic elements.
import { motion } from 'framer-motion';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import { useAppContext } from '../hooks/useAppContext';
import { User } from '../types';

const SettingsPage: React.FC = () => {
    const { user, t, updateUser } = useAppContext();
    const [formData, setFormData] = React.useState<Partial<User>>({});
    const [isSaving, setIsSaving] = React.useState(false);
    const [saveSuccess, setSaveSuccess] = React.useState(false);

    React.useEffect(() => {
        if (user) {
            setFormData({
                firstName: user.firstName,
                lastName: user.lastName,
                gender: user.gender,
                profession: user.profession,
            });
        }
    }, [user]);

    if (!user) {
        return (
            // Fix: Replaced standard div with motion.div to resolve JSX intrinsic type errors.
            <motion.div className="container mx-auto px-4 py-12 text-center">
                <motion.h1 className="text-2xl font-bold">{t('settings_page.login_prompt')}</motion.h1>
            </motion.div>
        );
    }
    
    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        setIsSaving(true);
        setSaveSuccess(false);
        updateUser(formData);
        setTimeout(() => {
            setIsSaving(false);
            setSaveSuccess(true);
            setTimeout(() => setSaveSuccess(false), 2000);
        }, 500);
    };

    const PROFESSIONS = [ 'Photographer', 'Designer', 'Marketer', 'Student', 'Business Owner', 'Other' ];
    
    return (
        // Fix: Replaced standard div with motion.div to resolve JSX intrinsic type errors.
        <motion.div className="container mx-auto px-4 py-12">
            <motion.h1 className="text-3xl font-bold mb-8 text-center">{t('settings_page.title')}</motion.h1>
            <motion.div className="max-w-2xl mx-auto grid gap-8">
                <Card>
                    <motion.h2 className="text-xl font-bold mb-4">{t('settings_page.profile_title')}</motion.h2>
                    <motion.form className="space-y-4" onSubmit={handleSubmit}>
                        <motion.div className="grid grid-cols-2 gap-4">
                            <motion.div>
                                <motion.label className="block text-sm font-medium text-gray-700">{t('settings_page.first_name')}</motion.label>
                                <motion.input type="text" name="firstName" value={formData.firstName || ''} onChange={handleInputChange} className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-gradient-from focus:border-gradient-from sm:text-sm" />
                            </motion.div>
                            <motion.div>
                                <motion.label className="block text-sm font-medium text-gray-700">{t('settings_page.last_name')}</motion.label>
                                <motion.input type="text" name="lastName" value={formData.lastName || ''} onChange={handleInputChange} className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-gradient-from focus:border-gradient-from sm:text-sm" />
                            </motion.div>
                        </motion.div>
                        <motion.div className="grid grid-cols-2 gap-4">
                             <motion.div>
                                <motion.label className="block text-sm font-medium text-gray-700">{t('settings_page.gender')}</motion.label>
                                <motion.select name="gender" value={formData.gender || 'unspecified'} onChange={handleInputChange} className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-gradient-from focus:border-gradient-from sm:text-sm">
                                    <motion.option value="unspecified">{t('settings_page.unspecified')}</motion.option>
                                    <motion.option value="female">{t('settings_page.female')}</motion.option>
                                    <motion.option value="male">{t('settings_page.male')}</motion.option>
                                </motion.select>
                            </motion.div>
                             <motion.div>
                                <motion.label className="block text-sm font-medium text-gray-700">{t('settings_page.profession')}</motion.label>
                                <motion.input type="text" list="professions" name="profession" value={formData.profession || ''} onChange={handleInputChange} className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-gradient-from focus:border-gradient-from sm:text-sm" />
                                <motion.datalist id="professions">
                                    {PROFESSIONS.map(p => <motion.option key={p} value={p} />)}
                                </motion.datalist>
                            </motion.div>
                        </motion.div>
                        <motion.div>
                            <motion.label className="block text-sm font-medium text-gray-700">{t('settings_page.email')}</motion.label>
                            <motion.input type="email" value={user.email} readOnly className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 bg-gray-100 sm:text-sm" />
                        </motion.div>
                        <motion.div className="text-right flex items-center justify-end gap-4 pt-2">
                            {saveSuccess && <motion.p className="text-green-600 text-sm">{t('settings_page.save_success')}</motion.p>}
                             <Button type="submit" disabled={isSaving}>
                                {isSaving ? t('common.processing') : t('settings_page.save_button')}
                             </Button>
                        </motion.div>
                    </motion.form>
                </Card>
                 <Card>
                    <motion.h2 className="text-xl font-bold mb-4">{t('settings_page.plan_info')}</motion.h2>
                    <motion.div className="space-y-2 text-gray-700">
                        <motion.p>{t('settings_page.current_plan', { plan: t(`pricing_page.${user.plan}.title`) })}</motion.p>
                        <motion.p>{t('settings_page.credits_remaining', { count: user.credits })}</motion.p>
                    </motion.div>
                </Card>
                <Card>
                    <motion.h2 className="text-xl font-bold mb-4">{t('settings_page.billing_title')}</motion.h2>
                    <motion.div className="flex justify-between items-center">
                        <motion.p>{t('settings_page.billing_desc')}</motion.p>
                        <Button variant="secondary" onClick={() => alert('Redirecting to Stripe Billing Portal...')}>
                            {t('settings_page.billing_button')}
                        </Button>
                    </motion.div>
                </Card>
            </motion.div>
        </motion.div>
    );
};

export default SettingsPage;