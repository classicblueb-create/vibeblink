
import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
// Fix: Import motion to use motion-compatible intrinsic elements.
import { motion } from 'framer-motion';
import { useAppContext } from '../hooks/useAppContext';
import { PRICING_PLANS } from '../constants';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import { CheckCircleIcon, XCircleIcon } from '@heroicons/react/24/solid';

const PaymentStatusPage: React.FC = () => {
    const { t, user, updateUser } = useAppContext();
    const location = useLocation();
    const navigate = useNavigate();
    const [status, setStatus] = React.useState<'processing' | 'success' | 'cancelled' | 'error'>('processing');
    const [errorMessage, setErrorMessage] = React.useState('');

    React.useEffect(() => {
        const handlePaymentResult = () => {
            if (!user) {
                // Wait for user to be loaded
                setTimeout(handlePaymentResult, 200);
                return;
            }

            if (location.pathname.includes('/success')) {
                const params = new URLSearchParams(location.search);
                const planCode = params.get('plan_code');
                
                // TODO: INSECURE - FOR DEMONSTRATION ONLY
                // In a production environment, you MUST NOT grant credits based on a URL parameter.
                // The correct, secure flow is:
                // 1. Get a session_id from the URL.
                // 2. Send this session_id to your backend (e.g., a Firebase Cloud Function `verifyPayment`).
                // 3. The backend function uses the Stripe Secret Key to ask Stripe's API if this session was successfully paid.
                // 4. If Stripe confirms payment, the backend updates the user's credits in a secure database (like Firestore).
                // 5. The client UI should reflect the change from the database, not grant credits itself.
                
                if (planCode && PRICING_PLANS[planCode as keyof typeof PRICING_PLANS]) {
                    const planDetails = PRICING_PLANS[planCode as keyof typeof PRICING_PLANS];
                    const newCredits = user.credits + planDetails.credits;
                    updateUser({
                        credits: newCredits,
                        plan: planDetails.code,
                    });
                    setStatus('success');
                    setTimeout(() => navigate('/studio/select'), 3000); // Redirect after 3 seconds
                } else {
                    setStatus('error');
                    setErrorMessage('Could not verify the purchased plan. Please contact support.');
                }
            } else if (location.pathname.includes('/cancel')) {
                setStatus('cancelled');
            }
        };

        // Delay execution slightly to ensure user context is loaded
        const timer = setTimeout(handlePaymentResult, 100);

        return () => clearTimeout(timer);
    }, [location, user, updateUser, navigate]);

    const renderContent = () => {
        switch (status) {
            case 'success':
                return (
                    <>
                        <CheckCircleIcon className="w-16 h-16 text-green-500 mx-auto mb-4" />
                        <motion.h1 className="text-2xl font-bold">Payment Successful!</motion.h1>
                        <motion.p className="text-gray-600 mt-2">Your credits have been added. Redirecting you to the studio...</motion.p>
                    </>
                );
            case 'cancelled':
                return (
                     <>
                        <XCircleIcon className="w-16 h-16 text-yellow-500 mx-auto mb-4" />
                        <motion.h1 className="text-2xl font-bold">Payment Cancelled</motion.h1>
                        <motion.p className="text-gray-600 mt-2">Your payment process was cancelled. You can choose a plan anytime.</motion.p>
                        <Button onClick={() => navigate('/pricing')} className="mt-6">Back to Pricing</Button>
                    </>
                );
            case 'error':
                 return (
                     <>
                        <XCircleIcon className="w-16 h-16 text-red-500 mx-auto mb-4" />
                        <motion.h1 className="text-2xl font-bold">An Error Occurred</motion.h1>
                        <motion.p className="text-gray-600 mt-2">{errorMessage}</motion.p>
                        <Button onClick={() => navigate('/pricing')} className="mt-6">Back to Pricing</Button>
                    </>
                 );
            default: // processing
                return (
                    <>
                        <motion.div className="animate-spin rounded-full h-16 w-16 border-t-2 border-b-2 border-gradient-from mx-auto mb-4"></motion.div>
                        <motion.h1 className="text-2xl font-bold">Processing Payment...</motion.h1>
                        <motion.p className="text-gray-600 mt-2">Please wait while we confirm your transaction.</motion.p>
                    </>
                );
        }
    }

    return (
        // Fix: Replaced standard div with motion.div to resolve JSX intrinsic type errors.
        <motion.div className="container mx-auto px-4 py-20 flex items-center justify-center min-h-[60vh]">
            <Card className="max-w-md w-full text-center">
                {renderContent()}
            </Card>
        </motion.div>
    );
};

export default PaymentStatusPage;