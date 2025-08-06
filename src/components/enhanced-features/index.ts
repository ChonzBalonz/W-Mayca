export { default as PerformanceOptimizer } from './PerformanceOptimizer';
export { default as AccessibilityChecker } from './AccessibilityChecker';
export { default as BusinessIntelligence } from './BusinessIntelligence';
export { default as DeveloperExperience } from './DeveloperExperience';
export { default as KeyDifferentiators } from './KeyDifferentiators';

// Enhanced features configuration
export const ENHANCED_FEATURES_CONFIG = {
  performance: {
    targetMetrics: {
      lcp: 2500,
      fid: 100,
      cls: 0.1,
      ttfb: 600
    },
    optimizations: {
      imageOptimization: true,
      codeMinification: true,
      cdnIntegration: true,
      lazyLoading: true,
      criticalCSS: true,
      preloadStrategy: true
    }
  },
  accessibility: {
    wcagLevel: 'AA',
    guidelines: ['2.1', '2.2', '2.3', '2.4', '2.5'],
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
  },
  businessIntelligence: {
    analytics: {
      googleAnalytics: true,
      conversionTracking: true,
      userBehaviorAnalysis: true,
      a_bTesting: true,
      heatmapIntegration: true
    },
    seo: {
      structuredData: true,
      metaTagOptimization: true,
      sitemapGeneration: true,
      robotsTxt: true,
      keywordOptimization: true
    }
  },
  developerExperience: {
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
    }
  }
}; 