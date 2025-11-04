
import React from 'react';
import { Link } from 'react-router-dom';
// Fix: Import motion from framer-motion to resolve undefined variable errors.
import { motion } from 'framer-motion';
import LangToggle from '../ui/LangToggle';
import Button from '../ui/Button';
import { useAppContext } from '../../hooks/useAppContext';
import { UserCircleIcon, Cog6ToothIcon, ArrowRightOnRectangleIcon, WrenchScrewdriverIcon } from '@heroicons/react/24/outline';

const UserMenu: React.FC = () => {
    const { t, user, logout, credits, isAdmin } = useAppContext();
    const [isOpen, setIsOpen] = React.useState(false);
    const menuRef = React.useRef<HTMLDivElement>(null);

    React.useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (menuRef.current && !menuRef.current.contains(event.target as Node)) {
                setIsOpen(false);
            }
        };
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    if (!user) return null;

    const getAvatarUrl = () => {
        switch (user.gender) {
            case 'male':
                return `https://avatar.iran.liara.run/public/boy?username=${user.uid}`;
            case 'female':
                return `https://avatar.iran.liara.run/public/girl?username=${user.uid}`;
            default:
                return null;
        }
    };

    const avatarUrl = getAvatarUrl();

    return (
        // Fix: Replaced standard div with motion.div to resolve JSX intrinsic type errors.
        <motion.div className="relative" ref={menuRef}>
            {/* Fix: Replaced standard button with motion.button to resolve JSX intrinsic type errors. */}
            <motion.button onClick={() => setIsOpen(!isOpen)} className="w-10 h-10 rounded-full bg-gray-200 flex items-center justify-center overflow-hidden ring-2 ring-offset-2 ring-gradient-from/50 focus:outline-none focus:ring-gradient-from">
                {avatarUrl ? (
                    // Fix: Replaced standard img with motion.img to resolve JSX intrinsic type errors.
                    <motion.img src={avatarUrl} alt="User avatar" className="w-full h-full object-cover" />
                ) : (
                    <UserCircleIcon className="w-8 h-8 text-gray-500" />
                )}
            </motion.button>

            {isOpen && (
                <motion.div 
                    initial={{ opacity: 0, y: -10, scale: 0.95 }}
                    animate={{ opacity: 1, y: 0, scale: 1 }}
                    exit={{ opacity: 0, y: -10, scale: 0.95 }}
                    transition={{ duration: 0.15 }}
                    className="absolute right-0 mt-2 w-64 bg-white rounded-lg shadow-xl z-20 origin-top-right py-2"
                >
                    {/* Fix: Replaced standard div with motion.div to resolve JSX intrinsic type errors. */}
                    <motion.div className="px-4 py-2 border-b">
                        {/* Fix: Replaced standard p with motion.p to resolve JSX intrinsic type errors. */}
                        <motion.p className="font-semibold text-sm truncate">{user.firstName} {user.lastName}</motion.p>
                        {/* Fix: Replaced standard p with motion.p to resolve JSX intrinsic type errors. */}
                        <motion.p className="text-xs text-gray-500 truncate">{user.email}</motion.p>
                    </motion.div>
                    {/* Fix: Replaced standard div with motion.div to resolve JSX intrinsic type errors. */}
                    <motion.div className="px-4 py-3 border-b">
                        {/* Fix: Replaced standard p with motion.p to resolve JSX intrinsic type errors. */}
                        <motion.p className="font-semibold text-sm">{isAdmin ? t('admin_page.unlimited_credits') : t('common.credits', { count: credits })}</motion.p>
                        {/* Fix: Replaced standard p with motion.p to resolve JSX intrinsic type errors. */}
                        <motion.p className="text-xs text-gray-500 capitalize">{t(`pricing_page.${user.plan}.title`)}</motion.p>
                    </motion.div>
                    {isAdmin && (
                        <Link to="/admin/prompts" onClick={() => setIsOpen(false)} className="w-full flex items-center gap-3 px-4 py-3 text-sm text-gray-700 hover:bg-gray-100 transition-colors">
                            <WrenchScrewdriverIcon className="w-5 h-5" />
                            {t('nav.admin_panel')}
                        </Link>
                    )}
                    <Link to="/settings" onClick={() => setIsOpen(false)} className="w-full flex items-center gap-3 px-4 py-3 text-sm text-gray-700 hover:bg-gray-100 transition-colors">
                        <Cog6ToothIcon className="w-5 h-5" />
                        {t('nav.settings')}
                    </Link>
                    {/* Fix: Replaced standard button with motion.button to resolve JSX intrinsic type errors. */}
                    <motion.button onClick={() => { logout(); setIsOpen(false); }} className="w-full text-left flex items-center gap-3 px-4 py-3 text-sm text-gray-700 hover:bg-gray-100 transition-colors">
                        <ArrowRightOnRectangleIcon className="w-5 h-5" />
                        {t('common.logout')}
                    </motion.button>
                </motion.div>
            )}
        </motion.div>
    );
};


const Navbar: React.FC = () => {
  const { t, isAuthenticated, login, isAdmin } = useAppContext();

  return (
    // Fix: Replaced standard header with motion.header to resolve JSX intrinsic type errors.
    <motion.header className="fixed top-0 left-0 right-0 z-50 bg-background/80 backdrop-blur-lg">
      {/* Fix: Replaced standard nav with motion.nav to resolve JSX intrinsic type errors. */}
      <motion.nav className="container mx-auto px-4 sm:px-6 lg:px-8">
        {/* Fix: Replaced standard div with motion.div to resolve JSX intrinsic type errors. */}
        <motion.div className="flex items-center justify-between h-16">
          {/* Fix: Replaced standard div with motion.div to resolve JSX intrinsic type errors. */}
          <motion.div className="flex items-center gap-4">
            <Link to="/" className="text-2xl font-bold font-clash-display tracking-tight bg-clip-text text-transparent bg-gradient-to-r from-gradient-from via-gradient-mid to-gradient-to">
              {t('nav.logo')}
            </Link>
            {isAdmin && (
                // Fix: Replaced standard span with motion.span to resolve JSX intrinsic type errors.
                <motion.span className="bg-purple-100 text-purple-800 text-xs font-bold px-2 py-0.5 rounded-full border border-purple-300">
                    {t('admin_page.admin_mode')}
                </motion.span>
            )}
          </motion.div>
          {/* Fix: Replaced standard div with motion.div to resolve JSX intrinsic type errors. */}
          <motion.div className="hidden md:flex items-center space-x-8">
            <Link to="/pricing" className="text-text hover:text-gray-600 transition-colors">{t('nav.pricing')}</Link>
            <Link to="/studio/select" className="text-text hover:text-gray-600 transition-colors">{t('common.studio')}</Link>
            <Link to="/studio/prompts" className="text-text hover:text-gray-600 transition-colors">{t('nav.prompt_library')}</Link>
          </motion.div>
          {/* Fix: Replaced standard div with motion.div to resolve JSX intrinsic type errors. */}
          <motion.div className="flex items-center space-x-4">
            <LangToggle />
            {isAuthenticated ? <UserMenu /> : <Button onClick={login}>{t('nav.login')}</Button>}
          </motion.div>
        </motion.div>
      </motion.nav>
    </motion.header>
  );
};

export default Navbar;