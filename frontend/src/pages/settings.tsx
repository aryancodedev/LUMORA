import { useState } from 'react';
import { motion } from 'framer-motion';
import { PageHeader } from '@/components/shared/page-header';
import { pageVariants } from '@/animations/page-transitions';
import { Settings, Save, AlertCircle, Eye, EyeOff } from 'lucide-react';
import { useAuthContext } from '@/contexts/auth-context';

export default function SettingsPage() {
  const { user } = useAuthContext();
  const [geminiKey, setGeminiKey] = useState('');
  const [groqKey, setGroqKey] = useState('');
  const [showGemini, setShowGemini] = useState(false);
  const [showGroq, setShowGroq] = useState(false);
  const [isSaved, setIsSaved] = useState(false);

  const handleSave = () => {
    setIsSaved(true);
    setTimeout(() => setIsSaved(false), 2000);
  };

  return (
    <motion.div
      variants={pageVariants}
      initial="initial"
      animate="enter"
      exit="exit"
      className="space-y-4 max-w-3xl"
    >
      <PageHeader
        title="Settings & System Configurations"
        subtitle="Manage ML fusion presets, LLM credentials, and user preferences"
      />

      <div className="surface p-5 space-y-6">
        {/* Core preferences */}
        <div className="space-y-4">
          <h3 className="text-sm font-semibold text-text-primary border-b border-border-primary pb-2">
            ML Configuration Presets
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1">
              <label className="text-[11px] font-medium uppercase tracking-wider text-text-tertiary">
                Default Theme Mode
              </label>
              <select className="w-full h-10 px-3 rounded-md text-[13px] bg-bg-elevated border border-border-primary text-text-primary focus:outline-none focus:border-accent-blue">
                <option value="dark">Dark Theme (Observability Preset)</option>
                <option value="light">Light Theme</option>
                <option value="system">System Default</option>
              </select>
            </div>
            <div className="space-y-1">
              <label className="text-[11px] font-medium uppercase tracking-wider text-text-tertiary">
                HDBSCAN Clustering Min Cohesion size
              </label>
              <input
                type="number"
                defaultValue="3"
                className="w-full h-10 px-3 rounded-md text-[13px] bg-bg-elevated border border-border-primary text-text-primary focus:outline-none focus:border-accent-blue"
              />
            </div>
          </div>
        </div>

        {/* API Credentials */}
        <div className="space-y-4">
          <h3 className="text-sm font-semibold text-text-primary border-b border-border-primary pb-2">
            LLM Integrations & Keys
          </h3>
          <p className="text-[11px] text-text-tertiary">
            Provide credentials for AI pipeline summary generation. Leave blank to fallback to local templates.
          </p>

          <div className="space-y-3">
            <div className="space-y-1">
              <label className="text-[11px] font-medium uppercase tracking-wider text-text-tertiary">
                Google Gemini Flash API Key
              </label>
              <div className="relative">
                <input
                  type={showGemini ? 'text' : 'password'}
                  placeholder="AIStudio key (AIzaSy...)"
                  value={geminiKey}
                  onChange={(e) => setGeminiKey(e.target.value)}
                  className="w-full h-10 px-3 pr-10 rounded-md text-[13px] bg-bg-elevated border border-border-primary text-text-primary placeholder:text-text-tertiary focus:outline-none focus:border-accent-blue"
                />
                <button
                  type="button"
                  onClick={() => setShowGemini(!showGemini)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-text-tertiary hover:text-text-secondary"
                >
                  {showGemini ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <div className="space-y-1">
              <label className="text-[11px] font-medium uppercase tracking-wider text-text-tertiary">
                Groq Llama 3 Backup Key
              </label>
              <div className="relative">
                <input
                  type={showGroq ? 'text' : 'password'}
                  placeholder="Groq key (gsk_...)"
                  value={groqKey}
                  onChange={(e) => setGroqKey(e.target.value)}
                  className="w-full h-10 px-3 pr-10 rounded-md text-[13px] bg-bg-elevated border border-border-primary text-text-primary placeholder:text-text-tertiary focus:outline-none focus:border-accent-blue"
                />
                <button
                  type="button"
                  onClick={() => setShowGroq(!showGroq)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-text-tertiary hover:text-text-secondary"
                >
                  {showGroq ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* User Account */}
        <div className="space-y-2 pt-2 text-[12px] border-t border-border-primary/50 text-text-secondary">
          <p>
            Logged in as <span className="font-semibold text-text-primary">{user?.email}</span> with role:{' '}
            <span className="font-mono text-accent-blue capitalize">{user?.role}</span>.
          </p>
        </div>

        <button
          onClick={handleSave}
          className="h-10 px-5 rounded-md bg-accent-blue hover:bg-accent-blue/90 text-[13px] font-semibold text-white transition-colors flex items-center justify-center gap-2"
        >
          <Save className="w-4 h-4" />
          {isSaved ? 'Settings Saved!' : 'Save System Settings'}
        </button>
      </div>
    </motion.div>
  );
}
