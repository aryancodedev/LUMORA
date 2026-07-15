import { GitBranch } from 'lucide-react';
import type { CrossClusterLink } from '@/types';

interface CrossClusterLinksProps {
  links: CrossClusterLink[];
}

export function CrossClusterLinks({ links }: CrossClusterLinksProps) {
  if (links.length === 0) return null;

  return (
    <div className="surface p-4 space-y-3">
      <h4 className="text-[13px] font-medium text-text-primary flex items-center gap-2">
        <GitBranch className="w-4 h-4 text-accent-purple" />
        Cross-Cluster Upstream Links
      </h4>
      <p className="text-[12px] text-text-tertiary leading-relaxed">
        The explainability engine identified these incidents sharing common upstream failures or topology coordinates.
      </p>

      <div className="space-y-2">
        {links.map((link, idx) => (
          <div
            key={idx}
            className="p-3 border border-border-primary/80 bg-bg-surface/20 rounded-md text-[12px] text-text-secondary leading-relaxed border-l-2 border-l-accent-purple"
          >
            <div className="flex items-center gap-2 mb-1">
              <span className="font-semibold text-text-primary">{link.incident_a}</span>
              <span className="text-text-tertiary">↔</span>
              <span className="font-semibold text-text-primary">{link.incident_b}</span>
              {(link.shared_rack || link.shared_midplane) && (
                <span className="ml-auto text-[10px] text-accent-purple bg-accent-purple/10 px-1.5 py-0.5 rounded font-mono">
                  {link.shared_rack && `Rack: ${link.shared_rack}`}
                  {link.shared_midplane && ` / Midplane: ${link.shared_midplane}`}
                </span>
              )}
            </div>
            <p className="font-sans">{link.explanation}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
