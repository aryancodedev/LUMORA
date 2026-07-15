import { useState } from 'react';
import type { FusionWeights } from '@/types';

interface WeightControlsProps {
  weights: FusionWeights;
  onChange: (weights: FusionWeights) => void;
}

export function WeightControls({ weights, onChange }: WeightControlsProps) {
  const [temporal, setTemporal] = useState(weights.temporal);
  const [semantic, setSemantic] = useState(weights.semantic);
  const [topological, setTopological] = useState(weights.topological);

  const handleSliderChange = (type: 't' | 's' | 'p', value: number) => {
    let t = temporal;
    let s = semantic;
    let p = topological;

    if (type === 't') t = value;
    else if (type === 's') s = value;
    else p = value;

    setTemporal(t);
    setSemantic(s);
    setTopological(p);

    const sum = t + s + p;
    if (sum > 0) {
      onChange({
        temporal: t / sum,
        semantic: s / sum,
        topological: p / sum,
      });
    }
  };

  const sum = temporal + semantic + topological;
  const nTemporal = sum > 0 ? temporal / sum : 0.33;
  const nSemantic = sum > 0 ? semantic / sum : 0.34;
  const nTopological = sum > 0 ? topological / sum : 0.33;

  return (
    <div className="surface p-4 space-y-4">
      <div>
        <h4 className="text-[13px] font-medium text-text-primary mb-1">
          Fusion Scoring Weights
        </h4>
        <p className="text-[11px] text-text-tertiary">
          Configure how the correlation engine weights each signal before clustering.
        </p>
      </div>

      <div className="space-y-3.5">
        {/* Temporal weight */}
        <div className="space-y-1">
          <div className="flex justify-between text-[12px] font-medium">
            <span className="text-text-secondary">Temporal Alignment</span>
            <span className="text-text-primary font-mono">{nTemporal.toFixed(2)}</span>
          </div>
          <input
            type="range"
            min="0"
            max="1"
            step="0.05"
            value={temporal}
            onChange={(e) => handleSliderChange('t', parseFloat(e.target.value))}
            className="w-full h-1 bg-bg-surface rounded-lg appearance-none cursor-pointer accent-accent-blue"
          />
        </div>

        {/* Semantic weight */}
        <div className="space-y-1">
          <div className="flex justify-between text-[12px] font-medium">
            <span className="text-text-secondary">Semantic Text Similarity</span>
            <span className="text-text-primary font-mono">{nSemantic.toFixed(2)}</span>
          </div>
          <input
            type="range"
            min="0"
            max="1"
            step="0.05"
            value={semantic}
            onChange={(e) => handleSliderChange('s', parseFloat(e.target.value))}
            className="w-full h-1 bg-bg-surface rounded-lg appearance-none cursor-pointer accent-accent-purple"
          />
        </div>

        {/* Topological weight */}
        <div className="space-y-1">
          <div className="flex justify-between text-[12px] font-medium">
            <span className="text-text-secondary">Topological Distance</span>
            <span className="text-text-primary font-mono">{nTopological.toFixed(2)}</span>
          </div>
          <input
            type="range"
            min="0"
            max="1"
            step="0.05"
            value={topological}
            onChange={(e) => handleSliderChange('p', parseFloat(e.target.value))}
            className="w-full h-1 bg-bg-surface rounded-lg appearance-none cursor-pointer accent-accent-cyan"
          />
        </div>
      </div>
    </div>
  );
}
