
import React from 'react';
import { Navigate, Outlet } from 'react-router-dom';
// Fix: Import motion to use motion-compatible intrinsic elements.
import { motion } from 'framer-motion';
import { useAppContext } from '../../hooks/useAppContext';

const LoadingSpinner: React.FC = () => (
    // Fix: Replaced standard div with motion.div to resolve JSX intrinsic type errors.
    <motion.div className="flex items-center justify-center h-screen w-screen fixed top-0 left-0 bg-background z-50">
      <motion.div className="animate-spin rounded-full h-16 w-16 border-t-2 border-b-2 border-gradient-from"></motion.div>
    </motion.div>
);

const AdminRoute: React.FC = () => {
    const { isAdmin, loading } = useAppContext();

    if (loading) {
        return <LoadingSpinner />;
    }

    return isAdmin ? <Outlet /> : <Navigate to="/" replace />;
};

export default AdminRoute;