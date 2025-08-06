import React from 'react';

interface AnalyticsData {
  pageViews: number;
  conversions: number;
  bounceRate: number;
  avgSessionDuration: number;
  topPages: Array<{ page: string; views: number }>;
  conversionFunnel: Array<{ stage: string; rate: number }>;
}

interface SEOData {
  score: number;
  keywords: string[];
  metaTags: boolean;
  structuredData: boolean;
  sitemap: boolean;
  robotsTxt: boolean;
}

interface BusinessIntelligenceProps {
  analytics: AnalyticsData;
  seo: SEOData;
  targetAudience: string;
  marketTrends: string[];
  conversionStrategies: string[];
}

const BusinessIntelligence: React.FC<BusinessIntelligenceProps> = ({ 
  analytics, 
  seo, 
  targetAudience, 
  marketTrends, 
  conversionStrategies 
}) => {
  const getScoreColor = (score: number) => {
    if (score >= 90) return 'text-green-600';
    if (score >= 70) return 'text-yellow-600';
    return 'text-red-600';
  };

  return (
    <div className="space-y-6">
      {/* Analytics Overview */}
      <div className="bg-white rounded-lg shadow-lg p-6">
        <h3 className="text-xl font-semibold mb-4">Analytics & Performance</h3>
        
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          <div className="text-center">
            <div className="text-2xl font-bold text-blue-600">{analytics.pageViews.toLocaleString()}</div>
            <div className="text-xs text-gray-500">Page Views</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-green-600">{analytics.conversions}</div>
            <div className="text-xs text-gray-500">Conversions</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-yellow-600">{analytics.bounceRate}%</div>
            <div className="text-xs text-gray-500">Bounce Rate</div>
          </div>
          <div className="text-center">
            <div className="text-2xl font-bold text-purple-600">{analytics.avgSessionDuration}s</div>
            <div className="text-xs text-gray-500">Avg Session</div>
          </div>
        </div>

        {/* Conversion Funnel */}
        <div>
          <h4 className="text-sm font-medium text-gray-700 mb-3">Conversion Funnel</h4>
          <div className="space-y-2">
            {analytics.conversionFunnel.map((stage, index) => (
              <div key={index} className="flex items-center justify-between">
                <span className="text-sm text-gray-600">{stage.stage}</span>
                <div className="flex items-center">
                  <div className="w-24 bg-gray-200 rounded-full h-2 mr-3">
                    <div 
                      className="bg-blue-600 h-2 rounded-full"
                      style={{ width: `${stage.rate}%` }}
                    ></div>
                  </div>
                  <span className="text-sm font-medium text-gray-700">{stage.rate}%</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* SEO Analysis */}
      <div className="bg-white rounded-lg shadow-lg p-6">
        <div className="flex items-center justify-between mb-4">
          <h3 className="text-xl font-semibold">SEO Optimization</h3>
          <span className={`text-lg font-bold ${getScoreColor(seo.score)}`}>
            {seo.score}/100
          </span>
        </div>

        <div className="grid grid-cols-2 gap-4 mb-4">
          {Object.entries({
            'Meta Tags': seo.metaTags,
            'Structured Data': seo.structuredData,
            'Sitemap': seo.sitemap,
            'Robots.txt': seo.robotsTxt
          }).map(([key, enabled]) => (
            <div key={key} className="flex items-center">
              <div className={`w-3 h-3 rounded-full mr-3 ${enabled ? 'bg-green-500' : 'bg-red-500'}`}></div>
              <span className="text-sm text-gray-600">{key}</span>
            </div>
          ))}
        </div>

        {/* Keywords */}
        <div>
          <h4 className="text-sm font-medium text-gray-700 mb-2">Target Keywords</h4>
          <div className="flex flex-wrap gap-2">
            {seo.keywords.map((keyword, index) => (
              <span key={index} className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">
                {keyword}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Business Intelligence */}
      <div className="bg-white rounded-lg shadow-lg p-6">
        <h3 className="text-xl font-semibold mb-4">Business Intelligence</h3>
        
        <div className="space-y-4">
          <div>
            <h4 className="text-sm font-medium text-gray-700 mb-2">Target Audience</h4>
            <p className="text-sm text-gray-600">{targetAudience}</p>
          </div>

          <div>
            <h4 className="text-sm font-medium text-gray-700 mb-2">Market Trends</h4>
            <div className="flex flex-wrap gap-2">
              {marketTrends.map((trend, index) => (
                <span key={index} className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                  {trend}
                </span>
              ))}
            </div>
          </div>

          <div>
            <h4 className="text-sm font-medium text-gray-700 mb-2">Conversion Strategies</h4>
            <div className="space-y-1">
              {conversionStrategies.map((strategy, index) => (
                <div key={index} className="flex items-center">
                  <svg className="w-4 h-4 text-green-500 mr-2" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                  </svg>
                  <span className="text-sm text-gray-600">{strategy}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default BusinessIntelligence; 