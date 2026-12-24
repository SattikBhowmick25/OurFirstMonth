import { motion } from 'framer-motion';

export default function PageTransition({ children }) {
  return (
    <motion.main
      initial={{ opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.45, ease: 'easeOut' }}
      className="min-h-screen pt-24 pb-32 px-5 max-w-5xl mx-auto relative z-10"
    >
      {children}
    </motion.main>
  );
}
