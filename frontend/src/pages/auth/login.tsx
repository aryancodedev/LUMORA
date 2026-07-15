import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { LoginForm } from '@/components/auth/login-form';
import { ROUTES } from '@/config/routes';
import { Zap } from 'lucide-react';

export default function LoginPage() {
  return (
    <div className="min-h-screen bg-bg-primary flex items-center justify-center p-4 relative overflow-hidden">
      
      {/* Dynamic Animated Ambient Background Orbs */}
      <div className="absolute inset-0 z-0 overflow-hidden pointer-events-none">
        {/* Blue Orb */}
        <motion.div
          animate={{
            x: [0, 40, -20, 0],
            y: [0, -60, 30, 0],
            scale: [1, 1.15, 0.9, 1],
          }}
          transition={{
            duration: 18,
            repeat: Infinity,
            ease: "easeInOut",
          }}
          className="absolute top-[10%] left-[15%] w-[450px] h-[450px] rounded-full bg-accent-blue/8 blur-[100px]"
        />
        {/* Purple Orb */}
        <motion.div
          animate={{
            x: [0, -50, 30, 0],
            y: [0, 50, -40, 0],
            scale: [1, 0.9, 1.2, 1],
          }}
          transition={{
            duration: 22,
            repeat: Infinity,
            ease: "easeInOut",
          }}
          className="absolute bottom-[10%] right-[15%] w-[500px] h-[500px] rounded-full bg-accent-purple/8 blur-[120px]"
        />
        {/* Cyan Orb */}
        <motion.div
          animate={{
            x: [0, 30, -30, 0],
            y: [0, 30, -30, 0],
            scale: [0.8, 1.1, 0.8, 0.8],
          }}
          transition={{
            duration: 15,
            repeat: Infinity,
            ease: "easeInOut",
          }}
          className="absolute top-[40%] left-[45%] w-[350px] h-[350px] rounded-full bg-accent-cyan/6 blur-[90px]"
        />
      </div>

      {/* Main Glassmorphic Container */}
      <motion.div
        initial={{ opacity: 0, y: 30, scale: 0.97 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        transition={{
          duration: 0.55,
          ease: [0.34, 1.56, 0.64, 1], // Spring response
        }}
        className="w-full max-w-[420px] z-10 glass border border-white/10 rounded-2xl p-6 sm:p-10 shadow-2xl relative"
      >
        {/* Top edge glowing reflection effect */}
        <div className="absolute top-0 left-10 right-10 h-[1px] bg-gradient-to-r from-transparent via-accent-blue/40 to-transparent" />

        <div className="flex flex-col items-center mb-8">
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            transition={{
              type: "spring",
              stiffness: 260,
              damping: 20,
              delay: 0.15,
            }}
            whileHover={{ scale: 1.08, rotate: 5 }}
            className="w-12 h-12 rounded-2xl bg-accent-blue/15 flex items-center justify-center mb-4 shadow-glow-blue glow-blue cursor-pointer border border-accent-blue/20"
          >
            <Zap className="w-6 h-6 text-accent-blue animate-pulse" />
          </motion.div>
          
          <motion.h2 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.25, duration: 0.4 }}
            className="text-2xl font-bold text-text-primary tracking-tight"
          >
            Welcome to <span className="gradient-text">Lumora</span>
          </motion.h2>
          
          <motion.p 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.35, duration: 0.4 }}
            className="text-[13px] text-text-secondary mt-1.5 text-center"
          >
            Sign in to start investigating supercomputer incidents
          </motion.p>
        </div>

        <LoginForm />

        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.55, duration: 0.4 }}
          className="mt-6 pt-5 border-t border-border-primary/40 text-center"
        >
          <p className="text-[13px] text-text-tertiary">
            Don't have an account?{' '}
            <Link
              to={ROUTES.SIGNUP}
              className="text-accent-blue hover:text-accent-cyan font-semibold transition-colors duration-200"
            >
              Sign up
            </Link>
          </p>
        </motion.div>
      </motion.div>
    </div>
  );
}
