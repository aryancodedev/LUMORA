import { useState } from 'react';
import { motion } from 'framer-motion';
import { PageHeader } from '@/components/shared/page-header';
import { pageVariants } from '@/animations/page-transitions';
import { SlidersHorizontal, AlertCircle, Play, Target, Compass, Sparkles } from 'lucide-react';
import { ResponsiveContainer, ScatterChart, Scatter, XAxis, YAxis, ZAxis, Tooltip, Legend, CartesianGrid } from 'recharts';
import type { FusionWeights, FineOptimizationResult } from '@/types';

// Mock data
import { MOCK_ALERTS } from '@/mock/alerts';

export default function WeightOptimizationPage() {
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<FineOptimizationResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleOptimize = async () => {
    setIsLoading(true);
    setError(null);
    setResult(null);

    try {
      // Mock optimization response mirroring optimizer.py logic
      await new Promise((resolve) => setTimeout(resolve, 2500));
      setResult({
        best_weights: {
          temporal: 0.35,
          semantic: 0.45,
          topological: 0.2,
        },
        best_metrics: {
          nmi: 0.812,
          ari: 0.725,
          silhouette: 0.448,
        },
        heatmap_data: [
          { temporal: 0.1, semantic: 0.8, topological: 0.1, nmi: 0.65 },
          { temporal: 0.2, semantic: 0.6, topological: 0.2, nmi: 0.72 },
          { temporal: 0.3, semantic: 0.5, topological: 0.2, nmi: 0.78 },
          { temporal: 0.35, semantic: 0.45, topological: 0.2, nmi: 0.812 },
          { temporal: 0.4, semantic: 0.4, topological: 0.2, nmi: 0.76 },
          { temporal: 0.5, semantic: 0.3, topological: 0.2, nmi: 0.69 },
          { temporal: 0.6, semantic: 0.2, topological: 0.2, nmi: 0.58 },
        ],
        candidates_evaluated: 66,
      });
    } catch (err: any) {
      setError(err.message || 'Optimization failed.');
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
        title="Fusion Weight Optimization Lab"
        subtitle="Evaluate fusion weights against pseudo-ground truth. Run grid searches to find optimal clustering parameters."
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Run Controls */}
        <div className="lg:col-span-1 surface p-4 flex flex-col gap-4">
          <div>
            <h4 className="text-[13px] font-semibold text-text-primary mb-1">
              Optimization Parameters
            </h4>
            <p className="text-[11px] text-text-tertiary">
              Run a grid search across all combinations of temporal, semantic, and topological weights.
            </p>
          </div>

          <div className="p-3 bg-bg-surface/30 border border-border-primary rounded-md space-y-1">
            <span className="text-[10px] uppercase font-bold text-text-tertiary">Evaluation Dataset</span>
            <p className="text-[13px] text-text-primary font-medium">BGL log subset (200 alerts)</p>
          </div>

          <button
            onClick={handleOptimize}
            disabled={isLoading}
            className="w-full h-10 rounded-md bg-accent-blue hover:bg-accent-blue/90 disabled:opacity-50 text-[13px] font-semibold text-white transition-colors flex items-center justify-center gap-2 shadow-glow-blue glow-blue"
          >
            {isLoading ? (
              <div className="w-4 h-4 rounded-full border border-white border-t-transparent animate-spin" />
            ) : (
              <>
                <Play className="w-4 h-4 fill-white" />
                <span>Run Optimization</span>
              </>
            )}
          </button>

          {result && (
            <div className="space-y-3 pt-3 border-t border-border-primary">
              <h5 className="text-[12px] font-semibold text-text-primary">Optimized Parameters Found</h5>
              <div className="grid grid-cols-3 gap-2 text-center">
                <div className="p-2.5 bg-bg-surface border border-border-primary rounded">
                  <span className="text-[9px] text-text-tertiary uppercase block">Temporal</span>
                  <span className="text-md font-bold text-accent-blue tabular-nums">
                    {result.best_weights.temporal.toFixed(2)}
                  </span>
                </div>
                <div className="p-2.5 bg-bg-surface border border-border-primary rounded">
                  <span className="text-[9px] text-text-tertiary uppercase block">Semantic</span>
                  <span className="text-md font-bold text-accent-purple tabular-nums">
                    {result.best_weights.semantic.toFixed(2)}
                  </span>
                </div>
                <div className="p-2.5 bg-bg-surface border border-border-primary rounded">
                  <span className="text-[9px] text-text-tertiary uppercase block">Topological</span>
                  <span className="text-md font-bold text-accent-cyan tabular-nums">
                    {result.best_weights.topological.toFixed(2)}
                  </span>
                </div>
              </div>

              <div className="pt-2 text-[12px] space-y-1.5 border-t border-border-primary/50 text-text-secondary">
                <div className="flex justify-between">
                  <span>Normalized Mutual Info (NMI):</span>
                  <span className="font-bold text-text-primary tabular-nums">{(result.best_metrics.nmi * 100).toFixed(1)}%</span>
                </div>
                <div className="flex justify-between">
                  <span>Adjusted Rand Index (ARI):</span>
                  <span className="font-bold text-text-primary tabular-nums">{(result.best_metrics.ari * 100).toFixed(1)}%</span>
                </div>
                <div className="flex justify-between">
                  <span>Silhouette Score:</span>
                  <span className="font-bold text-text-primary tabular-nums">{result.best_metrics.silhouette.toFixed(3)}</span>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Heatmap visualization */}
        <div className="lg:col-span-2 surface p-4 flex flex-col justify-between">
          <h4 className="text-[13px] font-medium text-text-primary mb-3">
            Clustering Accuracy (NMI) over Weight Space
          </h4>

          {result ? (
            <ResponsiveContainer width="100%" height={240}>
              <ScatterChart margin={{ top: 20, right: 20, bottom: 0, left: -20 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="hsl(220, 15%, 15%)" />
                <XAxis type="number" dataKey="temporal" name="Temporal Weight" unit="" stroke="hsl(215, 15%, 45%)" />
                <YAxis type="number" dataKey="nmi" name="NMI Accuracy" unit="" stroke="hsl(215, 15%, 45%)" />
                <ZAxis type="number" dataKey="semantic" range={[40, 400]} name="Semantic Weight" />
                <Tooltip cursor={{ strokeDasharray: '3 3' }} />
                <Scatter name="Fusion Candidates" data={result.heatmap_data} fill="hsl(217, 91%, 60%)" />
              </ScatterChart>
            </ResponsiveContainer>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center p-8 text-center min-h-[220px]">
              <Target className="w-8 h-8 text-text-tertiary mb-2" />
              <p className="text-[12px] text-text-tertiary">
                Run optimization to visualize the accuracy heatmap.
              </p>
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
}
