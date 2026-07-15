import { useState } from 'react';
import { motion } from 'framer-motion';
import { PageHeader } from '@/components/shared/page-header';
import { pageVariants } from '@/animations/page-transitions';
import { Camera, Upload, AlertCircle, FileText, CheckCircle, HelpCircle } from 'lucide-react';
import { cn } from '@/lib/utils';
import type { ScreenshotAnalysisResponse } from '@/types';

export default function ScreenshotAnalysisPage() {
  const [file, setFile] = useState<File | null>(null);
  const [context, setContext] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<ScreenshotAnalysisResponse | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleUploadClick = () => {
    const input = document.createElement('input');
    input.type = 'file';
    input.accept = 'image/*';
    input.onchange = (e) => {
      const files = (e.target as HTMLInputElement).files;
      if (files && files[0]) {
        setFile(files[0]);
      }
    };
    input.click();
  };

  const handleAnalyze = async () => {
    if (!file) return;
    setIsLoading(true);
    setError(null);
    setResult(null);

    try {
      // Mock result fallback mirroring VisionAnalyzer.py logic
      await new Promise((resolve) => setTimeout(resolve, 2000));
      setResult({
        analysis: {
          error_type: 'Parity Error',
          service: 'KERNEL',
          severity: 'critical',
          analysis: 'The screenshot displays a kernel memory check parity interrupt at address 0x004F32B. This matches the signature of a hardware memory bus failure or uncorrectable ECC error on node board R04-M1-N4.',
          extracted_text: 'kernel: machine check interrupt. address parity error at 0x004F32B\nciod: failed to read message header on control stream',
          recommended_actions: [
            'Isolate compute node board R04-M1-N4 immediately.',
            'Run memory diagnostic loops in the next maintenance window.',
            'Check system cabinet temperature status logs.',
          ],
        },
        correlated_incidents: [
          {
            incident_id: 'INC-001',
            similarity: 0.94,
            summary: 'Critical APP failure cascade on Rack R04 Midplane M1 triggered by a machine check interrupt parity error.',
          },
        ],
      });
    } catch (err: any) {
      setError(err.message || 'Vision analysis failed.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <motion.div
      variants={pageVariants}
      initial="initial"
      animate="enter"
      exit="exit"
      className="space-y-4"
    >
      <PageHeader
        title="Gemini Vision Screenshot correlation"
        subtitle="Upload screenshots of console outputs, crash logs, or alerts to analyze and correlate with incidents"
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Upload Column */}
        <div className="lg:col-span-1 space-y-4">
          <div
            onClick={handleUploadClick}
            className={cn(
              'surface p-8 flex flex-col items-center justify-center border-2 border-dashed text-center cursor-pointer transition-all duration-200 min-h-[180px]',
              file ? 'border-accent-cyan bg-accent-cyan/5' : 'border-border-primary hover:border-border-hover'
            )}
          >
            <div className="w-10 h-10 rounded-full bg-bg-surface flex items-center justify-center mb-3">
              <Camera className="w-5 h-5 text-accent-cyan" />
            </div>
            {file ? (
              <div className="space-y-1">
                <p className="text-[13px] font-medium text-text-primary truncate max-w-xs">{file.name}</p>
                <p className="text-[11px] text-accent-cyan">Image uploaded successfully</p>
              </div>
            ) : (
              <div className="space-y-1">
                <p className="text-[13px] font-medium text-text-primary">Click to upload screenshot</p>
                <p className="text-[11px] text-text-tertiary">PNG, JPG, WEBP formats supported</p>
              </div>
            )}
          </div>

          <div className="space-y-1.5 flex flex-col">
            <label className="text-[11px] font-medium uppercase tracking-wider text-text-tertiary">
              Context Notes (Optional)
            </label>
            <textarea
              placeholder="e.g. Occurred right after running the torque benchmark run on rack R04..."
              value={context}
              onChange={(e) => setContext(e.target.value)}
              className="w-full h-24 p-3 rounded-md text-[13px] bg-bg-elevated border border-border-primary text-text-primary placeholder:text-text-tertiary focus:outline-none focus:border-accent-blue focus:ring-1 focus:ring-accent-blue/30 transition-colors"
            />
          </div>

          <button
            onClick={handleAnalyze}
            disabled={isLoading || !file}
            className="w-full h-10 rounded-md bg-accent-cyan hover:bg-accent-cyan/90 disabled:opacity-50 text-[13px] font-semibold text-text-inverted transition-colors flex items-center justify-center gap-2"
          >
            {isLoading ? (
              <div className="w-4 h-4 rounded-full border border-text-inverted border-t-transparent animate-spin" />
            ) : (
              'Analyze Screenshot'
            )}
          </button>
        </div>

        {/* Results Column */}
        <div className="lg:col-span-2 space-y-4">
          {error && (
            <div className="p-3 bg-red-500/10 border border-red-500/20 text-red-400 text-xs rounded-md flex items-center gap-2">
              <AlertCircle className="w-4 h-4" />
              <span>{error}</span>
            </div>
          )}

          {result ? (
            <div className="space-y-4">
              {/* Core analysis card */}
              <div className="surface p-4 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-border-primary pb-3.5">
                  <div>
                    <span className="text-[10px] font-medium uppercase tracking-wider text-text-tertiary block">
                      Extracted Component Details
                    </span>
                    <h3 className="text-md font-bold text-text-primary">
                      {result.analysis.error_type} · {result.analysis.service}
                    </h3>
                  </div>
                  <span className="text-[11px] font-semibold px-2 py-0.5 rounded uppercase bg-red-500/10 text-red-400">
                    {result.analysis.severity}
                  </span>
                </div>

                <div className="space-y-1">
                  <span className="text-[11px] font-medium text-text-tertiary">Incident analysis description:</span>
                  <p className="text-[13px] text-text-secondary leading-relaxed font-sans">
                    {result.analysis.analysis}
                  </p>
                </div>

                {result.analysis.extracted_text && (
                  <div className="space-y-1">
                    <span className="text-[11px] font-medium text-text-tertiary">OCR Extracted console dump:</span>
                    <pre className="p-3 bg-bg-primary border border-border-primary/50 rounded font-mono text-[11px] text-text-secondary overflow-x-auto">
                      {result.analysis.extracted_text}
                    </pre>
                  </div>
                )}

                {result.analysis.recommended_actions.length > 0 && (
                  <div className="space-y-2">
                    <span className="text-[11px] font-medium text-text-tertiary block">Mitigation recommendations:</span>
                    <ul className="space-y-1 text-[13px] text-text-secondary">
                      {result.analysis.recommended_actions.map((act, idx) => (
                        <li key={idx} className="flex items-start gap-2">
                          <span className="font-semibold text-accent-cyan select-none">{idx + 1}.</span>
                          <span>{act}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>

              {/* Correlated Incidents */}
              {result.correlated_incidents.length > 0 && (
                <div className="surface p-4 space-y-3">
                  <h4 className="text-[13px] font-medium text-text-primary flex items-center gap-2">
                    <CheckCircle className="w-4 h-4 text-success" />
                    Correlated Active Incidents
                  </h4>
                  <p className="text-[11px] text-text-tertiary leading-relaxed">
                    The AI parser correlated the console snapshot logs with these open incidents.
                  </p>

                  <div className="space-y-2">
                    {result.correlated_incidents.map((corr) => (
                      <div
                        key={corr.incident_id}
                        className="p-3 border border-border-primary/80 bg-bg-surface/20 rounded-md text-[12px] flex items-center justify-between gap-4"
                      >
                        <div>
                          <div className="flex items-center gap-2 mb-0.5">
                            <span className="font-semibold text-text-primary">{corr.incident_id}</span>
                            <span className="text-[10px] text-text-tertiary font-mono">
                              Similarity: {(corr.similarity * 100).toFixed(0)}%
                            </span>
                          </div>
                          <p className="text-text-secondary truncate max-w-lg">{corr.summary}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ) : (
            <div className="surface flex items-center justify-center p-8 text-center min-h-[300px]">
              <div className="max-w-sm flex flex-col items-center">
                <HelpCircle className="w-10 h-10 text-text-tertiary mb-3.5" />
                <h4 className="text-[13px] font-semibold text-text-secondary mb-1">
                  Ready for Vision Analysis
                </h4>
                <p className="text-[11px] text-text-tertiary leading-relaxed">
                  Upload an image snapshot file and trigger analysis. Gemini Vision will process and auto-correlate errors to active incidents.
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
}
