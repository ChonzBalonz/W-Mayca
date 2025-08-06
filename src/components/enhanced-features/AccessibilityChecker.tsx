import React from 'react';

interface AccessibilityMetrics {
  wcagLevel: string;
  score: number;
  issues: number;
  warnings: number;
  passed: number;
}

interface AccessibilityFeatures {
  keyboardNavigation: boolean;
  screenReaderSupport: boolean;
  colorContrast: boolean;
  altTextGeneration: boolean;
  focusManagement: boolean;
  semanticHTML: boolean;
  ariaLabels: boolean;
  skipLinks: boolean;
}

interface AccessibilityCheckerProps {
  metrics: AccessibilityMetrics;
  features: AccessibilityFeatures;
}

const AccessibilityChecker: React.FC<AccessibilityCheckerProps> = ({ metrics, features }) => {
  const getScoreColor = (score: number) => {
    if (score >= 95) return 'text-green-600';
    if (score >= 85) return 'text-yellow-600';
    return 'text-red-600';
  };

  const getWCAGBadge = (level: string) => {
    return (
      <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
        WCAG {level}
      </span>
    );
  };

  return (
    <div className="bg-white rounded-lg shadow-lg p-6">
      <div className="flex items-center justify-between mb-4">
        <h3 className="text-xl font-semibold">Accessibility Compliance</h3>
        {getWCAGBadge(metrics.wcagLevel)}
      </div>
      
      {/* Accessibility Score */}
      <div className="mb-6">
        <div className="flex items-center justify-between mb-2">
          <span className="text-sm font-medium text-gray-700">Accessibility Score</span>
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

      {/* Issues Summary */}
      <div className="grid grid-cols-3 gap-4 mb-6">
        <div className="text-center">
          <div className="text-2xl font-bold text-green-600">{metrics.passed}</div>
          <div className="text-xs text-gray-500">Passed</div>
        </div>
        <div className="text-center">
          <div className="text-2xl font-bold text-red-600">{metrics.issues}</div>
          <div className="text-xs text-gray-500">Issues</div>
        </div>
        <div className="text-center">
          <div className="text-2xl font-bold text-yellow-600">{metrics.warnings}</div>
          <div className="text-xs text-gray-500">Warnings</div>
        </div>
      </div>

      {/* Accessibility Features */}
      <div>
        <h4 className="text-sm font-medium text-gray-700 mb-3">WCAG 2.1 AA Features</h4>
        <div className="space-y-2">
          {Object.entries(features).map(([key, enabled]) => (
            <div key={key} className="flex items-center justify-between">
              <span className="text-sm text-gray-600 capitalize">
                {key.replace(/([A-Z])/g, ' $1').toLowerCase()}
              </span>
              <div className="flex items-center">
                {enabled ? (
                  <svg className="w-4 h-4 text-green-500" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                  </svg>
                ) : (
                  <svg className="w-4 h-4 text-red-500" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
                  </svg>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Testing Tools */}
      <div className="mt-6 pt-4 border-t border-gray-200">
        <h4 className="text-sm font-medium text-gray-700 mb-3">Testing Tools</h4>
        <div className="flex flex-wrap gap-2">
          {['axe-core', 'lighthouse', 'wave', 'NVDA', 'JAWS'].map((tool) => (
            <span key={tool} className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
              {tool}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
};

export default AccessibilityChecker; 