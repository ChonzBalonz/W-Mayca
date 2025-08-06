import React from 'react';
import { cn } from '@/lib/utils';

interface Feature {
  title: string;
  description: string;
  icon?: string;
  image?: string;
}

interface FeatureSectionProps {
  title?: string;
  subtitle?: string;
  features: Feature[];
  layout?: 'grid' | 'list' | 'cards' | 'split';
  columns?: 2 | 3 | 4;
  theme?: {
    primaryColor?: string;
    textColor?: string;
    backgroundColor?: string;
  };
  className?: string;
}

const FeatureSection: React.FC<FeatureSectionProps> = ({
  title,
  subtitle,
  features,
  layout = 'grid',
  columns = 3,
  theme = {},
  className
}) => {
  const baseClasses = "py-20 px-4";
  
  const layoutClasses = {
    'grid': `grid grid-cols-1 md:grid-cols-${columns} gap-8`,
    'list': 'space-y-8',
    'cards': `grid grid-cols-1 md:grid-cols-${columns} gap-6`,
    'split': 'grid grid-cols-1 lg:grid-cols-2 gap-12 items-center'
  };

  const containerClasses = cn(
    baseClasses,
    className
  );

  const renderFeature = (feature: Feature, index: number) => {
    const featureClasses = {
      'grid': 'text-center',
      'list': 'flex items-start space-x-4',
      'cards': 'bg-white rounded-lg p-6 shadow-lg hover:shadow-xl transition-shadow',
      'split': 'text-left'
    };

    return (
      <div key={index} className={featureClasses[layout]}>
        {feature.icon && (
          <div 
            className="w-12 h-12 mb-4 mx-auto flex items-center justify-center rounded-lg"
            style={{ backgroundColor: theme.primaryColor || '#3b82f6' }}
          >
            <span className="text-white text-xl">{feature.icon}</span>
          </div>
        )}
        
        {feature.image && (
          <div className="mb-4">
            <img 
              src={feature.image} 
              alt={feature.title}
              className="w-full h-48 object-cover rounded-lg"
            />
          </div>
        )}
        
        <h3 
          className="text-xl font-semibold mb-2"
          style={{ color: theme.textColor }}
        >
          {feature.title}
        </h3>
        
        <p className="text-gray-600 opacity-80">
          {feature.description}
        </p>
      </div>
    );
  };

  return (
    <section 
      className={containerClasses}
      style={{ backgroundColor: theme.backgroundColor }}
    >
      <div className="container mx-auto">
        {(title || subtitle) && (
          <div className="text-center mb-12">
            {title && (
              <h2 
                className="text-3xl md:text-4xl font-bold mb-4"
                style={{ color: theme.textColor }}
              >
                {title}
              </h2>
            )}
            {subtitle && (
              <p className="text-lg text-gray-600 max-w-2xl mx-auto">
                {subtitle}
              </p>
            )}
          </div>
        )}
        
        <div className={layoutClasses[layout]}>
          {features.map(renderFeature)}
        </div>
      </div>
    </section>
  );
};

export default FeatureSection; 