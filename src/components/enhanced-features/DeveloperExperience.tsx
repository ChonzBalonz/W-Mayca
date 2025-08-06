import React from 'react';

interface APIFeatures extends Record<string, boolean> {
  restfulAPI: boolean;
  graphqlSupport: boolean;
  webhookIntegration: boolean;
  sdkLibraries: boolean;
  documentation: boolean;
}

interface CustomizationFeatures extends Record<string, boolean> {
  themeSystem: boolean;
  componentLibrary: boolean;
  pluginArchitecture: boolean;
  customCSS: boolean;
  javascriptInjection: boolean;
}

interface DeploymentFeatures extends Record<string, boolean> {
  cdnIntegration: boolean;
  hostingOptions: boolean;
  domainManagement: boolean;
  sslCertificates: boolean;
  backupSystems: boolean;
}

interface MonitoringFeatures extends Record<string, boolean> {
  errorTracking: boolean;
  performanceMonitoring: boolean;
  uptimeMonitoring: boolean;
  securityScanning: boolean;
  seoMonitoring: boolean;
}

interface DeveloperExperienceProps {
  apiFeatures: APIFeatures;
  customization: CustomizationFeatures;
  deployment: DeploymentFeatures;
  monitoring: MonitoringFeatures;
}

const DeveloperExperience: React.FC<DeveloperExperienceProps> = ({ 
  apiFeatures, 
  customization, 
  deployment, 
  monitoring 
}) => {
  const FeatureSection = ({ title, features }: { title: string; features: Record<string, boolean> }) => (
    <div className="bg-white rounded-lg shadow-lg p-6">
      <h3 className="text-xl font-semibold mb-4">{title}</h3>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {Object.entries(features).map(([key, enabled]) => (
          <div key={key} className="flex items-center">
            <div className={`w-3 h-3 rounded-full mr-3 ${enabled ? 'bg-green-500' : 'bg-gray-300'}`}></div>
            <span className="text-sm text-gray-600 capitalize">
              {key.replace(/([A-Z])/g, ' $1').toLowerCase()}
            </span>
          </div>
        ))}
      </div>
    </div>
  );

  return (
    <div className="space-y-6">
      <FeatureSection title="API & Integration" features={apiFeatures} />
      <FeatureSection title="Customization" features={customization} />
      <FeatureSection title="Deployment" features={deployment} />
      <FeatureSection title="Monitoring" features={monitoring} />

      {/* Code Examples */}
      <div className="bg-white rounded-lg shadow-lg p-6">
        <h3 className="text-xl font-semibold mb-4">Developer Resources</h3>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* API Example */}
          <div>
            <h4 className="text-sm font-medium text-gray-700 mb-2">REST API Example</h4>
            <div className="bg-gray-900 rounded-lg p-4 text-sm text-gray-300">
              <div className="text-green-400">POST /api/websites</div>
              <div className="text-blue-400">{'{'}</div>
              <div className="ml-4">
                <div className="text-yellow-400">&quot;name&quot;</div>
                <div className="text-gray-300">: &quot;My Website&quot;,</div>
                <div className="text-yellow-400">&quot;type&quot;</div>
                <div className="text-gray-300">: &quot;business&quot;,</div>
                <div className="text-yellow-400">&quot;theme&quot;</div>
                <div className="text-gray-300">: &quot;modern&quot;</div>
              </div>
              <div className="text-blue-400">{'}'}</div>
            </div>
          </div>

          {/* SDK Example */}
          <div>
            <h4 className="text-sm font-medium text-gray-700 mb-2">SDK Usage</h4>
            <div className="bg-gray-900 rounded-lg p-4 text-sm text-gray-300">
              <div className="text-purple-400">import</div>
              <div className="text-gray-300"> { '{' } WebsiteBuilder { '}' } </div>
              <div className="text-purple-400">from</div>
              <div className="text-gray-300"> &apos;@astra/sdk&apos;;</div>
              <br />
              <div className="text-blue-400">const</div>
              <div className="text-gray-300"> builder = </div>
              <div className="text-green-400">new</div>
              <div className="text-gray-300"> WebsiteBuilder();</div>
              <br />
              <div className="text-blue-400">const</div>
              <div className="text-gray-300"> website = </div>
              <div className="text-purple-400">await</div>
              <div className="text-gray-300"> builder.create({ '{' }</div>
              <div className="ml-4">
                <div className="text-yellow-400">name</div>
                <div className="text-gray-300">: &apos;My Website&apos;</div>
              </div>
              <div className="text-gray-300">{ '}' });</div>
            </div>
          </div>
        </div>

        {/* Documentation Links */}
        <div className="mt-6 pt-4 border-t border-gray-200">
          <h4 className="text-sm font-medium text-gray-700 mb-3">Documentation</h4>
          <div className="flex flex-wrap gap-2">
            {[
              'API Reference',
              'SDK Documentation', 
              'Component Library',
              'Theme System',
              'Deployment Guide',
              'Performance Guide'
            ].map((doc) => (
              <a 
                key={doc}
                href="#" 
                className="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium bg-blue-100 text-blue-800 hover:bg-blue-200 transition-colors"
              >
                {doc}
              </a>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

export default DeveloperExperience; 