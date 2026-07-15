import { motion } from 'framer-motion';
import { PageHeader } from '@/components/shared/page-header';
import { MetricsChart } from '@/components/analytics/metrics-chart';
import { NoiseAnalysis } from '@/components/analytics/noise-analysis';
import { CostSavings } from '@/components/analytics/cost-savings';
import { pageVariants } from '@/animations/page-transitions';

export default function AnalyticsPage() {
  return (
    <motion.div
      variants={pageVariants}
      initial="initial"
      animate="enter"
      exit="exit"
      className="space-y-4"
    >
      <PageHeader
        title="Analytics & Algorithm Benchmarks"
        subtitle="Track cluster accuracy (NMI/ARI), alert compression ratios, and financial savings"
      />

      {/* Main performance chart */}
      <MetricsChart />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Compression / Noise analysis */}
        <NoiseAnalysis clusteredCount={412} noiseCount={15} />

        {/* Financial savings */}
        <CostSavings hoursSaved={12.4} />
      </div>
    </motion.div>
  );
}
