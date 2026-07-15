import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import type { Variants } from 'framer-motion';
import { useAuthContext } from '@/contexts/auth-context';
import { ROUTES } from '@/config/routes';
import { Eye, EyeOff, Lock, Mail, AlertCircle } from 'lucide-react';

const formVariants: Variants = {
  initial: {},
  animate: {
    transition: {
      staggerChildren: 0.07,
      delayChildren: 0.2,
    },
  },
};

const itemVariants: Variants = {
  initial: { opacity: 0, y: 12 },
  animate: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.4, ease: [0.16, 1, 0.3, 1] },
  },
};

export function LoginForm() {
  const navigate = useNavigate();
  const { login } = useAuthContext();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      await login({ email, password });
      navigate(ROUTES.DASHBOARD);
    } catch (err: any) {
      setError(err.message || 'Login failed. Verify credentials.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <motion.form
      variants={formVariants}
      initial="initial"
      animate="animate"
      onSubmit={handleSubmit}
      className="space-y-4"
    >
      <AnimatePresence mode="wait">
        {error && (
          <motion.div
            initial={{ opacity: 0, height: 0, scale: 0.95 }}
            animate={{ opacity: 1, height: 'auto', scale: 1 }}
            exit={{ opacity: 0, height: 0, scale: 0.95 }}
            transition={{ duration: 0.25 }}
            className="p-3 bg-red-500/10 border border-red-500/25 text-red-400 text-xs rounded-lg flex items-center gap-2 overflow-hidden"
          >
            <AlertCircle className="w-4 h-4 shrink-0" />
            <span>{error}</span>
          </motion.div>
        )}
      </AnimatePresence>

      <motion.div variants={itemVariants} className="space-y-1.5">
        <label className="text-[11px] font-semibold uppercase tracking-wider text-text-tertiary">
          Email Address
        </label>
        <div className="relative group">
          <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-text-tertiary group-focus-within:text-accent-blue transition-colors duration-200" />
          <input
            type="email"
            required
            placeholder="name@domain.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full h-11 pl-11 pr-3 rounded-lg text-[13px] bg-bg-secondary/60 border border-border-primary text-text-primary placeholder:text-text-tertiary focus:outline-none focus:border-accent-blue focus:ring-2 focus:ring-accent-blue/15 transition-all duration-200"
          />
        </div>
      </motion.div>

      <motion.div variants={itemVariants} className="space-y-1.5">
        <div className="flex justify-between items-center">
          <label className="text-[11px] font-semibold uppercase tracking-wider text-text-tertiary">
            Password
          </label>
          <button
            type="button"
            onClick={() => navigate(ROUTES.FORGOT_PASSWORD)}
            className="text-[11px] text-accent-blue hover:text-accent-cyan font-medium transition-colors"
          >
            Forgot Password?
          </button>
        </div>
        <div className="relative group">
          <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-text-tertiary group-focus-within:text-accent-blue transition-colors duration-200" />
          <input
            type={showPassword ? 'text' : 'password'}
            required
            placeholder="••••••••"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="w-full h-11 pl-11 pr-10 rounded-lg text-[13px] bg-bg-secondary/60 border border-border-primary text-text-primary placeholder:text-text-tertiary focus:outline-none focus:border-accent-blue focus:ring-2 focus:ring-accent-blue/15 transition-all duration-200"
          />
          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-text-tertiary hover:text-text-secondary transition-colors"
          >
            {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
          </button>
        </div>
      </motion.div>

      <motion.div variants={itemVariants} className="pt-2">
        <motion.button
          type="submit"
          disabled={loading}
          whileHover={{ scale: 1.015 }}
          whileTap={{ scale: 0.985 }}
          className="w-full h-11 rounded-lg bg-accent-blue hover:bg-accent-blue/90 disabled:opacity-50 text-[13px] font-semibold text-white transition-colors duration-200 flex items-center justify-center gap-2 shadow-glow-blue glow-blue cursor-pointer"
        >
          {loading ? (
            <div className="w-4 h-4 rounded-full border-2 border-white border-t-transparent animate-spin" />
          ) : (
            'Sign In'
          )}
        </motion.button>
      </motion.div>

      <motion.div 
        variants={itemVariants}
        className="text-center text-[12px] text-text-tertiary mt-4 p-2.5 rounded-lg bg-bg-secondary/30 border border-border-primary/30"
      >
        Tip: login with <code className="text-accent-cyan font-mono bg-bg-surface/50 px-1.5 py-0.5 rounded border border-border-primary/50">admin@lumora.ai</code> & <code className="text-accent-cyan font-mono bg-bg-surface/50 px-1.5 py-0.5 rounded border border-border-primary/50">admin123</code>
      </motion.div>
    </motion.form>
  );
}

