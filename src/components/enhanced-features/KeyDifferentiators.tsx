import React from 'react';
import PerformanceOptimizer from './PerformanceOptimizer';
import AccessibilityChecker from './AccessibilityChecker';
import BusinessIntelligence from './BusinessIntelligence';
import DeveloperExperience from './DeveloperExperience';

interface KeyDifferentiatorsProps {
  websiteName: string;
  websiteType: string;
}

const KeyDifferentiators: React.FC<KeyDifferentiatorsProps> = ({ websiteName, websiteType }) => {
  // Sample data for demonstration
  const performanceData = {
    metrics: {
      lcp: 1800,
      fid: 45,
      cls: 0.05,
      ttfb: 350,
      score: 95
    },
    optimizations: {
      imageOptimization: true,
      codeMinification: true,
      cdnIntegration: true,
      lazyLoading: true
    }
  };

  const accessibilityData = {
    metrics: {
      wcagLevel: 'AA',
      score: 98,
      issues: 0,
      warnings: 2,
      passed: 45
    },
    features: {
      keyboardNavigation: true,
      screenReaderSupport: true,
      colorContrast: true,
      altTextGeneration: true,
      focusManagement: true,
      semanticHTML: true,
      ariaLabels: true,
      skipLinks: true
    }
  };

  const businessIntelligenceData = {
    analytics: {
      pageViews: 15420,
      conversions: 342,
      bounceRate: 28,
      avgSessionDuration: 145,
      topPages: [
        { page: 'Home', views: 5200 },
        { page: 'Services', views: 3800 },
        { page: 'Contact', views: 2100 }
      ],
      conversionFunnel: [
        { stage: 'Landing', rate: 100 },
        { stage: 'Services', rate: 68 },
        { stage: 'Contact', rate: 42 },
        { stage: 'Conversion', rate: 15 }
      ]
    },
    seo: {
      score: 92,
      keywords: ['business solutions', 'professional services', 'digital transformation', 'consulting'],
      metaTags: true,
      structuredData: true,
      sitemap: true,
      robotsTxt: true
    },
    targetAudience: 'B2B professionals, decision-makers, and corporate clients',
    marketTrends: ['AI integration', 'Remote work solutions', 'Digital transformation', 'Sustainability focus'],
    conversionStrategies: ['Clear value proposition', 'Social proof', 'Free consultations', 'Case studies']
  };

  const developerExperienceData = {
    apiFeatures: {
      restfulAPI: true,
      graphqlSupport: true,
      webhookIntegration: true,
      sdkLibraries: true,
      documentation: true
    },
    customization: {
      themeSystem: true,
      componentLibrary: true,
      pluginArchitecture: true,
      customCSS: true,
      javascriptInjection: true
    },
    deployment: {
      cdnIntegration: true,
      hostingOptions: true,
      domainManagement: true,
      sslCertificates: true,
      backupSystems: true
    },
    monitoring: {
      errorTracking: true,
      performanceMonitoring: true,
      uptimeMonitoring: true,
      securityScanning: true,
      seoMonitoring: true
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-4xl font-bold text-gray-900 mb-4">
            Enhanced AI Website Generator
          </h1>
          <p className="text-xl text-gray-600 max-w-3xl mx-auto">
            Superior AI content quality, performance excellence, business intelligence, 
            accessibility leadership, and developer experience - all in one platform.
          </p>
        </div>

        {/* Key Differentiators Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-12">
          {/* Performance Excellence */}
          <div>
            <PerformanceOptimizer 
              metrics={performanceData.metrics}
              optimizations={performanceData.optimizations}
            />
          </div>

          {/* Accessibility Leadership */}
          <div>
            <AccessibilityChecker 
              metrics={accessibilityData.metrics}
              features={accessibilityData.features}
            />
          </div>
        </div>

        {/* Business Intelligence */}
        <div className="mb-12">
          <BusinessIntelligence 
            analytics={businessIntelligenceData.analytics}
            seo={businessIntelligenceData.seo}
            targetAudience={businessIntelligenceData.targetAudience}
            marketTrends={businessIntelligenceData.marketTrends}
            conversionStrategies={businessIntelligenceData.conversionStrategies}
          />
        </div>

        {/* Developer Experience */}
        <div className="mb-12">
          <DeveloperExperience 
            apiFeatures={developerExperienceData.apiFeatures}
            customization={developerExperienceData.customization}
            deployment={developerExperienceData.deployment}
            monitoring={developerExperienceData.monitoring}
          />
        </div>

        {/* Summary */}
        <div className="bg-white rounded-lg shadow-lg p-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-6 text-center">
            Why Choose Our Enhanced AI Website Generator?
          </h2>
          
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-6">
            <div className="text-center">
              <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mx-auto mb-3">
                <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 10V3L4 14h7v7l9-11h-7z" />
                </svg>
              </div>
              <h3 className="font-semibold text-gray-900 mb-2">Performance</h3>
              <p className="text-sm text-gray-600">Core Web Vitals optimization with 95+ scores</p>
            </div>

            <div className="text-center">
              <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center mx-auto mb-3">
                <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
                </svg>
              </div>
              <h3 className="font-semibold text-gray-900 mb-2">Accessibility</h3>
              <p className="text-sm text-gray-600">WCAG 2.1 AA compliance with 98+ scores</p>
            </div>

            <div className="text-center">
              <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center mx-auto mb-3">
                <svg className="w-6 h-6 text-purple-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" />
                </svg>
              </div>
              <h3 className="font-semibold text-gray-900 mb-2">Analytics</h3>
              <p className="text-sm text-gray-600">Business intelligence and conversion tracking</p>
            </div>

            <div className="text-center">
              <div className="w-12 h-12 bg-yellow-100 rounded-lg flex items-center justify-center mx-auto mb-3">
                <svg className="w-6 h-6 text-yellow-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 20l4-16m4 4l4 4-4 4M6 16l-4-4 4-4" />
                </svg>
              </div>
              <h3 className="font-semibold text-gray-900 mb-2">Developer</h3>
              <p className="text-sm text-gray-600">Comprehensive APIs and SDK libraries</p>
            </div>

            <div className="text-center">
              <div className="w-12 h-12 bg-red-100 rounded-lg flex items-center justify-center mx-auto mb-3">
                <svg className="w-6 h-6 text-red-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9.663 17h4.673M12 3v1m6.364 1.636l-.707.707M21 12h-1M4 12H3m3.343-5.657l-.707-.707m2.828 9.9a5 5 0 117.072 0l-.548.547A3.374 3.374 0 0014 18.469V19a2 2 0 11-4 0v-.531c0-.895-.356-1.754-.988-2.386l-.548-.547z" />
                </svg>
              </div>
              <h3 className="font-semibold text-gray-900 mb-2">AI Quality</h3>
              <p className="text-sm text-gray-600">Superior content generation and optimization</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default KeyDifferentiators; 