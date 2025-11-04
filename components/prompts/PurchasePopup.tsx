
import React from 'react';
import { motion } from 'framer-motion';
import { useAppContext } from '../../hooks/useAppContext';
import { XMarkIcon, CheckCircleIcon } from '@heroicons/react/24/solid';
import { PRICING_PLANS } from '../../constants';
import Card from '../ui/Card';
import Button from '../ui/Button';

// Initialize Stripe outside of the component to avoid re-creating it on every render.
// The Stripe object is loaded from the script tag in index.html.
declare global {
  interface Window {
    Stripe: any;
  }
}

const stripePromise = window.Stripe ? window.Stripe('pk_test_51RsHvJ6lVZ2zoP6YwlBhMaFMmD2Y1ZP3q0YJrMQiUE92WLVjCZ8bZ81vA1Hqk16UytnsoLZUsWHEZc7Bohd5yb8a00MihPBRpF') : null;

// The URL of your Cloud Run/Function endpoint for creating a checkout session
const CREATE_CHECKOUT_SESSION_URL = 'https://vibeblink-12806922141.asia-southeast1.run.app';

const PurchasePopup: React.FC = () => {
    const { t, closePurchaseModal, user } = useAppContext();
    const [isProcessing, setIsProcessing] = React.useState<string | null>(null); // Store plan code being processed
    const [error, setError] = React.useState<string | null>(null);
    
    const purchasePlans = Object.values(PRICING_PLANS).filter(p => p.code !== 'free_explorer');

    const handleUpgradeClick = async (plan: typeof purchasePlans[0]) => {
        setError(null);
        if (!stripePromise) {
            setError("Stripe.js has not loaded. Please check your internet connection and try again.");
            return;
        }
        if (!user) {
            setError("You must be logged in to make a purchase.");
            return;
        }
        
        setIsProcessing(plan.code);

        try {
            // Step 1: Call your backend to create the Checkout Session
            const response = await fetch(CREATE_CHECKOUT_SESSION_URL, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    userId: user.uid,
                    priceId: plan.priceId,
                    planCode: plan.code,
                }),
            });

            if (!response.ok) {
                const errorData = await response.json();
                throw new Error(errorData.error?.message || 'Failed to create checkout session.');
            }

            const session = await response.json();
            
            // Step 2: When the customer clicks on the button, redirect them to Checkout.
            const stripe = await stripePromise;
            const { error } = await stripe.redirectToCheckout({
                sessionId: session.id,
            });

            if (error) {
                setError(error.message || 'An unexpected error occurred during redirect.');
                setIsProcessing(null);
            }
        } catch (err: any) {
            setError(err.message || 'An unexpected error occurred. Please try again.');
            setIsProcessing(null);
        }
    };

    return (
        // Fix: Replaced standard div with motion.div to resolve JSX intrinsic type errors.
        <motion.div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
            <motion.div
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                transition={{ duration: 0.2 }}
                className="bg-background rounded-2xl shadow-2xl w-full max-w-4xl relative"
            >
                <motion.button
                    onClick={closePurchaseModal}
                    className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 transition-colors z-10"
                    aria-label="Close modal"
                >
                    <XMarkIcon className="w-6 h-6" />
                </motion.button>

                <motion.div className="p-8 text-center">
                    <motion.h2 className="text-2xl font-bold mb-2">{t('purchase_popup.title')}</motion.h2>
                    <motion.p className="text-gray-500 mb-8">{t('purchase_popup.subtitle')}</motion.p>
                    {error && <motion.p className="text-red-500 text-sm font-semibold mb-4 bg-red-100 p-3 rounded-md">{error}</motion.p>}

                    <motion.div className="grid md:grid-cols-3 gap-6">
                        {purchasePlans.map(plan => {
                            const isThisProcessing = isProcessing === plan.code;
                            const isEnabled = !!plan.priceId;
                             return (
                             <Card key={plan.code} className={`text-left flex flex-col !p-5 transition-all border-2 ${isEnabled ? 'hover:border-gradient-from' : 'opacity-60'}`}>
                                <motion.h3 className="text-lg font-bold text-gradient-to">{t(`pricing_page.${plan.code}.title`)}</motion.h3>
                                <motion.p className="text-3xl font-bold my-2">
                                    {plan.price_thb} <motion.span className="text-base font-normal">THB</motion.span>
                                </motion.p>
                                <motion.p className="font-semibold text-gray-700 mb-4">{t(`pricing_page.${plan.code}.credits`)}</motion.p>
                                
                                <motion.ul className="space-y-2 flex-grow text-sm">
                                    {plan.features?.map((feature, index) => (
                                         <motion.li key={index} className="flex items-start gap-2">
                                            <CheckCircleIcon className="w-5 h-5 text-green-500 mt-0.5 flex-shrink-0" />
                                            <motion.span>{feature}</motion.span>
                                        </motion.li>
                                    ))}
                                </motion.ul>
    
                                <motion.div className="mt-6">
                                    <Button 
                                        onClick={() => handleUpgradeClick(plan)} 
                                        disabled={isProcessing || !isEnabled}
                                        className="w-full"
                                    >
                                        {isThisProcessing ? t('common.processing') : (isEnabled ? t('purchase_popup.upgrade_button') : 'Coming Soon')}
                                    </Button>
                                </motion.div>
                            </Card>
                        )})}
                    </motion.div>
                </motion.div>
            </motion.div>
        </motion.div>
    );
};

export default PurchasePopup;