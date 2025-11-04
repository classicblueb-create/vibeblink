
import React from 'react';
// Fix: Import HTMLMotionProps for correct prop typing with framer-motion.
import { motion, HTMLMotionProps } from 'framer-motion';

// Fix: Extend HTMLMotionProps<'button'> to ensure compatibility with motion.button props.
// This resolves type conflicts for properties like onAnimationStart.
// We also make `children` required as it was in the original component definition.
interface ButtonProps extends HTMLMotionProps<'button'> {
  children: React.ReactNode;
  variant?: 'primary' | 'secondary';
}

const Button: React.FC<ButtonProps> = ({ children, variant = 'primary', className = '', ...props }) => {
  const baseClasses = "relative group px-8 py-3 rounded-cta font-semibold overflow-hidden transition-all duration-300 ease-in-out focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-gradient-from";

  const variantClasses = {
    primary: "text-white shadow-lg",
    secondary: "bg-white text-text border border-gray-300 hover:bg-gray-50",
  };

  return (
    <motion.button
      whileTap={{ scale: 0.95 }}
      className={`${baseClasses} ${variantClasses[variant]} ${className}`}
      {...props}
    >
      {variant === 'primary' && (
        // Fix: Replaced standard span with motion.span to resolve JSX intrinsic type errors.
        <motion.span className="absolute inset-0 bg-gradient-to-r from-gradient-from to-gradient-to opacity-90 group-hover:opacity-100 transition-opacity duration-300"></motion.span>
      )}
      {variant === 'primary' && (
        // Fix: Replaced standard span with motion.span to resolve JSX intrinsic type errors.
         <motion.span className="absolute inset-0 bg-gradient-to-r from-gradient-to via-gradient-from to-gradient-to opacity-0 group-hover:opacity-50 transition-opacity duration-500 blur-2xl"></motion.span>
      )}
      {/* Fix: Replaced standard span with motion.span to resolve JSX intrinsic type errors. */}
      <motion.span className="relative z-10">{children}</motion.span>
    </motion.button>
  );
};

export default Button;