import React from 'react';
// Fix: Import MotionProps for correct prop typing.
import { motion, type MotionProps } from 'framer-motion';

interface CardProps {
  children: React.ReactNode;
  className?: string;
  // Fix: Use the specific MotionProps['whileHover'] type from framer-motion instead of the deprecated TargetAndTransition.
  whileHover?: MotionProps['whileHover'];
}

const Card: React.FC<CardProps> = ({ children, className = '', whileHover = { y: -5, scale: 1.02 } }) => {
  return (
    <motion.div
      whileHover={whileHover}
      className={`bg-white/70 backdrop-blur-sm p-6 rounded-2xl shadow-md ${className}`}
    >
      {children}
    </motion.div>
  );
};

export default Card;
