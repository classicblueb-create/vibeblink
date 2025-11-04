
import React from 'react';
import { motion } from 'framer-motion';
import firebase, { auth } from '../../firebase';
import { useAppContext } from '../../hooks/useAppContext';
import { XMarkIcon } from '@heroicons/react/24/solid';

// Fix: Replaced standard svg and path with motion.svg and motion.path to resolve JSX intrinsic type errors.
const GoogleIcon: React.FC = () => (
    <motion.svg className="w-5 h-5" viewBox="0 0 48 48">
        <motion.path fill="#FFC107" d="M43.611,20.083H42V20H24v8h11.303c-1.649,4.657-6.08,8-11.303,8c-6.627,0-12-5.373-12-12s5.373-12,12-12c3.059,0,5.842,1.154,7.961,3.039l5.657-5.657C34.046,6.053,29.268,4,24,4C12.955,4,4,12.955,4,24s8.955,20,20,20s20-8.955,20-20C44,22.659,43.862,21.35,43.611,20.083z"></motion.path>
        <motion.path fill="#FF3D00" d="M6.306,14.691l6.571,4.819C14.655,15.108,18.961,12,24,12c3.059,0,5.842,1.154,7.961,3.039l5.657-5.657C34.046,6.053,29.268,4,24,4C16.318,4,9.656,8.337,6.306,14.691z"></motion.path>
        <motion.path fill="#4CAF50" d="M24,44c5.166,0,9.86-1.977,13.409-5.192l-6.19-5.238C29.211,35.091,26.715,36,24,36c-5.202,0-9.619-3.317-11.283-7.946l-6.522,5.025C9.505,39.556,16.227,44,24,44z"></motion.path>
        <motion.path fill="#1976D2" d="M43.611,20.083H42V20H24v8h11.303c-0.792,2.237-2.231,4.166-4.087,5.574l6.19,5.238C42.022,35.132,44,30.025,44,24C44,22.659,43.862,21.35,43.611,20.083z"></motion.path>
    </motion.svg>
);


const LoginModal: React.FC = () => {
    const { closeLoginModal, t } = useAppContext();
    const [isLoginView, setIsLoginView] = React.useState(true);
    const [email, setEmail] = React.useState('');
    const [password, setPassword] = React.useState('');
    const [firstName, setFirstName] = React.useState('');
    const [lastName, setLastName] = React.useState('');
    const [error, setError] = React.useState<string | null>(null);
    const [loading, setLoading] = React.useState(false);

    const handleAuthError = (err: any) => {
        setLoading(false);
        if (err && 'code' in err) {
            switch (err.code) {
                case 'auth/user-not-found':
                    setError('login_modal.error_user_not_found');
                    break;
                case 'auth/wrong-password':
                    setError('login_modal.error_wrong_password');
                    break;
                case 'auth/email-already-in-use':
                    setError('login_modal.error_email_in_use');
                    break;
                case 'auth/weak-password':
                    setError('login_modal.error_weak_password');
                    break;
                case 'auth/popup-closed-by-user':
                case 'auth/cancelled-popup-request':
                    setError(null); // User intentionally closed popup, not an error
                    break;
                default:
                    setError(err.message || 'common.error_unexpected');
            }
        } else {
            setError('common.error_unexpected');
        }
    };
    
    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault();
        setLoading(true);
        setError(null);
        try {
            if (isLoginView) {
                await auth.signInWithEmailAndPassword(email, password);
            } else {
                if (!firstName || !lastName) {
                    setError("login_modal.error_full_name");
                    setLoading(false);
                    return;
                }
                const userCredential = await auth.createUserWithEmailAndPassword(email, password);
                await userCredential.user?.updateProfile({
                    displayName: `${firstName} ${lastName}`
                });
            }
            // On success, onAuthStateChanged in AppContext will handle closing the modal
        } catch (err) {
            handleAuthError(err);
        }
    };

    const handleGoogleSignIn = async () => {
        setLoading(true);
        setError(null);
        const provider = new firebase.auth.GoogleAuthProvider();
        try {
            await auth.signInWithRedirect(provider);
             // On success, onAuthStateChanged in AppContext will handle the redirect result
        } catch (err) {
            handleAuthError(err);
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
                className="bg-background rounded-2xl shadow-2xl w-full max-w-md relative"
            >
                <motion.button
                    onClick={closeLoginModal}
                    className="absolute top-4 right-4 text-gray-400 hover:text-gray-600 transition-colors"
                    aria-label="Close modal"
                >
                    <XMarkIcon className="w-6 h-6" />
                </motion.button>

                <motion.div className="p-8">
                    <motion.h2 className="text-2xl font-bold text-center mb-2">{isLoginView ? t('login_modal.welcome_title') : t('login_modal.signup_title')}</motion.h2>
                    <motion.p className="text-center text-gray-500 mb-6">{isLoginView ? t('login_modal.welcome_subtitle') : t('login_modal.signup_subtitle')}</motion.p>
                    
                    <motion.div className="flex border-b mb-6">
                        <motion.button
                            onClick={() => setIsLoginView(true)}
                            className={`w-1/2 py-3 text-sm font-semibold transition-colors ${isLoginView ? 'text-text border-b-2 border-gradient-from' : 'text-gray-400'}`}
                        >
                            {t('login_modal.login_tab')}
                        </motion.button>
                        <motion.button
                            onClick={() => setIsLoginView(false)}
                            className={`w-1/2 py-3 text-sm font-semibold transition-colors ${!isLoginView ? 'text-text border-b-2 border-gradient-from' : 'text-gray-400'}`}
                        >
                            {t('login_modal.signup_tab')}
                        </motion.button>
                    </motion.div>

                    <motion.form onSubmit={handleSubmit} className="space-y-4">
                        {!isLoginView && (
                            <motion.div className="flex gap-4">
                                <motion.input type="text" placeholder={t('login_modal.first_name_placeholder')} value={firstName} onChange={e => setFirstName(e.target.value)} required className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-1 focus:ring-gradient-from focus:outline-none" />
                                <motion.input type="text" placeholder={t('login_modal.last_name_placeholder')} value={lastName} onChange={e => setLastName(e.target.value)} required className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-1 focus:ring-gradient-from focus:outline-none" />
                            </motion.div>
                        )}
                        <motion.input type="email" placeholder={t('login_modal.email_placeholder')} value={email} onChange={e => setEmail(e.target.value)} required className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-1 focus:ring-gradient-from focus:outline-none" />
                        <motion.input type="password" placeholder={t('login_modal.password_placeholder')} value={password} onChange={e => setPassword(e.target.value)} required className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-1 focus:ring-gradient-from focus:outline-none" />
                        
                        {error && <motion.p className="text-red-500 text-sm text-center">{t(error)}</motion.p>}

                        <motion.button type="submit" disabled={loading} className="w-full bg-gradient-to-r from-gradient-from to-gradient-to text-white font-semibold py-3 rounded-lg shadow-md hover:opacity-90 transition-opacity disabled:opacity-50 disabled:cursor-not-allowed">
                            {loading ? t('common.processing') : (isLoginView ? t('login_modal.login_button') : t('login_modal.signup_button'))}
                        </motion.button>
                    </motion.form>
                    
                    <motion.div className="flex items-center my-6">
                        <motion.hr className="flex-grow border-gray-300" />
                        <motion.span className="mx-4 text-gray-400 text-sm">{t('login_modal.or')}</motion.span>
                        <motion.hr className="flex-grow border-gray-300" />
                    </motion.div>

                    <motion.button onClick={handleGoogleSignIn} disabled={loading} className="w-full flex items-center justify-center gap-3 bg-white border border-gray-300 font-semibold py-3 rounded-lg hover:bg-gray-50 transition-colors disabled:opacity-50">
                        <GoogleIcon />
                        {t('login_modal.google_button')}
                    </motion.button>
                </motion.div>
            </motion.div>
        </motion.div>
    );
};

export default LoginModal;