import { Server, Cpu } from 'lucide-react';

interface BlastRadiusProps {
  blastRadius: Record<string, string[]>;
}

export function BlastRadius({ blastRadius }: BlastRadiusProps) {
  const rackCount = Object.keys(blastRadius).length;
  const nodesCount = Object.values(blastRadius).flat().length;

  return (
    <div className="surface p-4">
      <div className="flex items-center justify-between mb-4">
        <h4 className="text-[13px] font-medium text-text-primary">
          Physical Blast Radius
        </h4>
        <span className="text-[11px] text-text-tertiary">
          {rackCount} rack{rackCount !== 1 && 's'}, {nodesCount} node card{nodesCount !== 1 && 's'} affected
        </span>
      </div>

      <div className="space-y-3">
        {Object.entries(blastRadius).map(([rack, midplanes]) => (
          <div key={rack} className="border border-border-primary rounded-md p-3 bg-bg-surface/30">
            <div className="flex items-center gap-2 mb-2 text-text-primary text-[12px] font-semibold">
              <Server className="w-4 h-4 text-accent-cyan" />
              <span>Rack {rack}</span>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
              {midplanes.map((loc) => (
                <div
                  key={loc}
                  className="flex items-center gap-1.5 px-2 py-1 bg-bg-elevated border border-border-primary rounded text-[11px] text-text-secondary"
                >
                  <Cpu className="w-3.5 h-3.5 text-text-tertiary" />
                  <span className="font-mono">{loc}</span>
                </div>
              ))}
            </div>
          </div>
        ))}
        {rackCount === 0 && (
          <p className="text-center text-[12px] text-text-tertiary py-4">
            No topological mapping available
          </p>
        )}
      </div>
    </div>
  );
}
