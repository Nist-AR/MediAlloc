import Navbar from './Navbar';
import { motion } from 'framer-motion';

export default function PageLayout({ children, title, subtitle }) {
  return (
    <div className="min-h-screen bg-transparent">
      <Navbar />
      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8">
        {(title || subtitle) && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
            className="mb-8"
          >
            {title && <h1 className="text-2xl font-bold" style={{color:'#0f172a'}}>{title}</h1>}
            {subtitle && <p className="mt-1 text-sm" style={{color:'#4b5563'}}>{subtitle}</p>}
          </motion.div>
        )}
        {children}
      </main>
    </div>
  );
}
