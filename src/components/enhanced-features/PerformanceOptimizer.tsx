import React from 'react';

interface PerformanceMetrics {
  lcp: number;
  fid: number;
  cls: number;
  ttfb: number;
  score: number;
}

interface PerformanceOptimizerProps {
  metrics: PerformanceMetrics;
  optimizations: {
    imageOptimization: boolean;
    codeMinification: boolean;
    cdnIntegration: boolean;
    lazyLoading: boolean;
  };
}

const PerformanceOptimizer: React.FC<PerformanceOptimizerProps> = ({ metrics, optimizations }) => {
  const getScoreColor = (score: number) => {
    if (score >= 90) return 'text-green-600';
    if (score >= 70) return 'text-yellow-600';
    return 'text-red-600';
  };

  const getMetricColor = (value: number, threshold: number) => {
    return value <= threshold ? 'text-green-600' : 'text-red-600';
  };

  return (
    <div className="bg-white rounded-lg shadow-lg p-6">
      <h3 className="text-xl font-semibold mb-4">Performance Optimization</h3>
      
      {/* Performance Score */}
      <div className="mb-6">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm font-medium text-gray-700">Performance Score</span>
          <span className={`text-lg font-bold ${getScoreColor(metrics.score)}`}>
            {metrics.score}/100
          </span>
        </div>
        <div className="w-full bg-gray-200 rounded-full h-2">
          <div 
            className={`h-2 rounded-full ${getScoreColor(metrics.score).replace('text-', 'bg-')}`}
            style={{ width: `${metrics.score}%` }}
          ></div>
        </div>
      </div>

      {/* Core Web Vitals */}
      <div className="grid grid-cols-2 gap-4 mb-6">
        <div className="bg-gray-50 rounded-lg p-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium text-gray-700">LCP</span>
            <span className={`text-sm font-bold ${getMetricColor(metrics.lcp, 2500)}`}>
              {metrics.lcp}ms
            </span>
          </div>
          <div className="text-xs text-gray-500">Target: &lt; 2.5s</div>
        </div>

        <div className="bg-gray-50 rounded-lg p-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium text-gray-700">FID</span>
            <span className={`text-sm font-bold ${getMetricColor(metrics.fid, 100)}`}>
              {metrics.fid}ms
            </span>
          </div>
          <div className="text-xs text-gray-500">Target: &lt; 100ms</div>
        </div>

        <div className="bg-gray-50 rounded-lg p-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium text-gray-700">CLS</span>
            <span className={`text-sm font-bold ${getMetricColor(metrics.cls, 0.1)}`}>
              {metrics.cls.toFixed(3)}
            </span>
          </div>
          <div className="text-xs text-gray-500">Target: &lt; 0.1</div>
        </div>

        <div className="bg-gray-50 rounded-lg p-4">
          <div className="flex items-center justify-between mb-2">
            <span className="text-sm font-medium text-gray-700">TTFB</span>
            <span className={`text-sm font-bold ${getMetricColor(metrics.ttfb, 600)}`}>
              {metrics.ttfb}ms
            </span>
          </div>
          <div className="text-xs text-gray-500">Target: &lt; 600ms</div>
        </div>
      </div>

      {/* Optimizations */}
      <div>
        <h4 className="text-sm font-medium text-gray-700 mb-3">Active Optimizations</h4>
        <div className="space-y-2">
          {Object.entries(optimizations).map(([key, enabled]) => (
            <div key={key} className="flex items-center">
              <div className={`w-3 h-3 rounded-full mr-3 ${enabled ? 'bg-green-500' : 'bg-gray-300'}`}></div>
              <span className="text-sm text-gray-600 capitalize">
                {key.replace(/([A-Z])/g, ' $1').toLowerCase()}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default PerformanceOptimizer; 