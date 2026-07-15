// =============================================================================
// 404 Page — Not Found
// =============================================================================

import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { Home, ArrowLeft } from 'lucide-react';
import { pageVariants } from '@/animations/page-transitions';

export default function NotFoundPage() {
  const navigate = useNavigate();

  return (
    <motion.div
      variants={pageVariants}
      initial="initial"
      animate="enter"
      exit="exit"
      className="flex flex-col items-center justify-center min-h-[60vh] text-center px-4"
    >
      <div className="text-8xl font-bold gradient-text mb-4">404</div>
      <h1 className="text-xl font-semibold text-text-primary mb-2">
        Page Not Found
      </h1>
      <p className="text-[14px] text-text-secondary max-w-md mb-8">
        The page you're looking for doesn't exist or has been moved.
        Check the URL or navigate back to the dashboard.
      </p>
      <div className="flex items-center gap-3">
        <button
          onClick={() => navigate(-1)}
          className="flex items-center gap-2 px-4 py-2 rounded-lg text-[13px] font-medium text-text-secondary bg-bg-elevated border border-border-primary hover:border-border-hover hover:text-text-primary transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          Go Back
        </button>
        <button
          onClick={() => navigate('/')}
          className="flex items-center gap-2 px-4 py-2 rounded-lg text-[13px] font-medium text-white bg-accent-blue hover:bg-accent-blue/90 transition-colors"
        >
          <Home className="w-4 h-4" />
          Dashboard
        </button>
      </div>
    </motion.div>
  );
}
