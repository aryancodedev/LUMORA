import { motion } from 'framer-motion';
import { PageHeader } from '@/components/shared/page-header';
import { pageVariants } from '@/animations/page-transitions';
import { FileText, Link, HelpCircle } from 'lucide-react';

export default function DocsPage() {
  return (
    <motion.div
      variants={pageVariants}
      initial="initial"
      animate="enter"
      exit="exit"
      className="space-y-4 max-w-4xl"
    >
      <PageHeader
        title="Lumora API Documentation"
        subtitle="Review endpoints, request payload schemas, and standard output formats of the alert correlation engine"
      />

      <div className="surface p-5 space-y-6">
        {/* Core details */}
        <div className="space-y-3">
          <h3 className="text-sm font-semibold text-text-primary flex items-center gap-2 border-b border-border-primary pb-2">
            <FileText className="w-4 h-4 text-accent-blue" />
            Platform Architecture
          </h3>
          <p className="text-[13px] text-text-secondary leading-relaxed font-sans">
            Lumora operates on a 3-tier architecture: the frontend React client communicates with the FastAPI backend, which wraps the AlertCorrelationEngine pipeline. All clustering logic runs locally inside the Python runtime environment.
          </p>
        </div>

        {/* API routes details */}
        <div className="space-y-4">
          <h3 className="text-sm font-semibold text-text-primary flex items-center gap-2 border-b border-border-primary pb-2">
            <Link className="w-4 h-4 text-accent-cyan" />
            Core API Endpoints
          </h3>

          <div className="space-y-4">
            <div className="p-3.5 bg-bg-surface/30 border border-border-primary rounded-md space-y-2">
              <div className="flex items-center gap-2 text-[12px]">
                <span className="font-semibold text-white bg-accent-blue px-2 py-0.5 rounded font-mono">POST</span>
                <span className="font-mono text-text-secondary">/api/alerts/correlate</span>
              </div>
              <p className="text-[12px] text-text-secondary">
                Main correlation endpoint. Ingests raw alerts, deduplicates redundant messages, computes the multi-signal matrix, clusters via HDBSCAN, identifies root causes, and returns incidents.
              </p>
            </div>

            <div className="p-3.5 bg-bg-surface/30 border border-border-primary rounded-md space-y-2">
              <div className="flex items-center gap-2 text-[12px]">
                <span className="font-semibold text-text-inverted bg-accent-cyan px-2 py-0.5 rounded font-mono">POST</span>
                <span className="font-mono text-text-secondary">/api/weights/optimize-fine</span>
              </div>
              <p className="text-[12px] text-text-secondary">
                Fine-grained parameter grid search. Evaluates combination weight accuracies against pseudo-ground truth labels to return best parameters.
              </p>
            </div>

            <div className="p-3.5 bg-bg-surface/30 border border-border-primary rounded-md space-y-2">
              <div className="flex items-center gap-2 text-[12px]">
                <span className="font-semibold text-white bg-accent-purple px-2 py-0.5 rounded font-mono">POST</span>
                <span className="font-mono text-text-secondary">/api/analyze/screenshot</span>
              </div>
              <p className="text-[12px] text-text-secondary">
                Ingests image file uploads, performs OCR/LLM analysis on error prints using Gemini Vision, and links matching active incident instances.
              </p>
            </div>
          </div>
        </div>

        {/* Support */}
        <div className="space-y-2.5">
          <h3 className="text-sm font-semibold text-text-primary flex items-center gap-2 border-b border-border-primary pb-2">
            <HelpCircle className="w-4 h-4 text-success" />
            Support & Troubleshooting
          </h3>
          <p className="text-[13px] text-text-secondary leading-relaxed font-sans">
            Ensure the FastAPI Uvicorn backend is running at <code className="font-mono text-accent-cyan bg-bg-surface px-1.5 py-0.5 rounded border border-border-primary/50">http://localhost:8000</code>. Verify your Gemini API credentials in settings if incident summarization timeouts occur.
          </p>
        </div>
      </div>
    </motion.div>
  );
}
