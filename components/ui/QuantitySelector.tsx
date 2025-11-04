
import React from 'react';
// Fix: Import motion to use motion-compatible intrinsic elements.
import { motion } from 'framer-motion';

interface QuantitySelectorProps {
  quantity: number;
  setQuantity: (quantity: number) => void;
  options?: number[];
}

const QuantitySelector: React.FC<QuantitySelectorProps> = ({ quantity, setQuantity, options = [1, 2, 3, 4] }) => {
  return (
    // Fix: Replaced standard div with motion.div to resolve JSX intrinsic type errors.
    <motion.div className="flex items-center space-x-2 bg-gray-100 rounded-full p-1">
      {options.map((option) => (
        // Fix: Replaced standard button with motion.button to resolve JSX intrinsic type errors.
        <motion.button
          key={option}
          onClick={() => setQuantity(option)}
          className={`w-10 h-10 flex items-center justify-center rounded-full text-sm font-semibold transition-all duration-300 ${
            quantity === option
              ? 'bg-gradient-to-r from-gradient-from to-gradient-to text-white shadow-md'
              : 'bg-transparent text-gray-600 hover:bg-gray-200'
          }`}
        >
          {option}
        </motion.button>
      ))}
    </motion.div>
  );
};

export default QuantitySelector;