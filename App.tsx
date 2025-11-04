
import React from 'react';
import { HashRouter, Routes, Route } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { useAppContext } from './hooks/useAppContext';

import Navbar from './components/layout/Navbar';
import LandingPage from './pages/LandingPage';
import StudioSelectPage from './pages/StudioSelectPage';
import TryOnPage from './pages/TryOnPage';
import MockupPage from './pages/MockupPage';
import PromptLibraryPage from './pages/PromptLibraryPage';
import PromptDetailPage from './pages/PromptDetailPage';
import PricingPage from './pages/PricingPage';
import SettingsPage from './pages/SettingsPage';
import AdminPage from './pages/AdminPage';
import AdminRoute from './components/auth/AdminRoute';
import LoginModal from './components/auth/LoginModal';
import PurchasePopup from './components/prompts/PurchasePopup';
import RequestPromptDialog from './components/prompts/RequestPromptDialog';
import PaymentStatusPage from './pages/PaymentStatusPage';

const PageWrapper: React.FC<{ children: React.ReactNode }> = ({ children }) => (
    <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -20 }}
        transition={{ duration: 0.3 }}
    >
        {children}
    </motion.div>
);

// Fix: Replaced standard div with motion.div to resolve JSX intrinsic type errors.
const LoadingSpinner: React.FC = () => (
    <motion.div className="flex items-center justify-center h-screen w-screen fixed top-0 left-0 bg-background z-50">
      <motion.div className="animate-spin rounded-full h-16 w-16 border-t-2 border-b-2 border-gradient-from"></motion.div>
    </motion.div>
);


function App() {
  const { isLoginModalOpen, loading, isPurchaseModalOpen, isRequestPromptModalOpen } = useAppContext();

  if (loading) {
    return <LoadingSpinner />;
  }

  return (
    <HashRouter>
      {/* Fix: Replaced standard div with motion.div to resolve JSX intrinsic type errors. */}
      <motion.div className="min-h-screen flex flex-col">
        <Navbar />
        {/* Fix: Replaced standard main with motion.main to resolve JSX intrinsic type errors. */}
        <motion.main className="flex-grow pt-16">
          <AnimatePresence mode="wait">
            <Routes>
                <Route path="/" element={<PageWrapper><LandingPage /></PageWrapper>} />
                <Route path="/studio/select" element={<PageWrapper><StudioSelectPage /></PageWrapper>} />
                <Route path="/studio/try-on" element={<PageWrapper><TryOnPage /></PageWrapper>} />
                <Route path="/studio/mockup" element={<PageWrapper><MockupPage /></PageWrapper>} />
                <Route path="/studio/prompts" element={<PageWrapper><PromptLibraryPage /></PageWrapper>} />
                <Route path="/prompt/:id" element={<PageWrapper><PromptDetailPage /></PageWrapper>} />
                <Route path="/pricing" element={<PageWrapper><PricingPage /></PageWrapper>} />
                <Route path="/settings" element={<PageWrapper><SettingsPage /></PageWrapper>} />
                <Route path="/payment/success" element={<PageWrapper><PaymentStatusPage /></PageWrapper>} />
                <Route path="/payment/cancel" element={<PageWrapper><PaymentStatusPage /></PageWrapper>} />
                <Route element={<AdminRoute />}>
                  <Route path="/admin/prompts" element={<PageWrapper><AdminPage /></PageWrapper>} />
                </Route>
            </Routes>
          </AnimatePresence>
          <AnimatePresence>
              {isLoginModalOpen && <LoginModal />}
              {isPurchaseModalOpen && <PurchasePopup />}
              {isRequestPromptModalOpen && <RequestPromptDialog />}
          </AnimatePresence>
        </motion.main>
      </motion.div>
    </HashRouter>
  );
}

export default App;