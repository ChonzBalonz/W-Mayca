import React from 'react';
import { cn } from '@/lib/utils';

interface HeroSectionProps {
  title: string;
  subtitle?: string;
  description?: string;
  ctaText?: string;
  ctaLink?: string;
  backgroundImage?: string;
  variant?: 'centered' | 'left-aligned' | 'split' | 'minimal' | 'gradient';
  theme?: {
    primaryColor?: string;
    textColor?: string;
    backgroundColor?: string;
  };
  className?: string;
}

const HeroSection: React.FC<HeroSectionProps> = ({
  title,
  subtitle,
  description,
  ctaText,
  ctaLink,
  backgroundImage,
  variant = 'centered',
  theme = {},
  className
}) => {
  const baseClasses = "min-h-screen flex items-center justify-center relative overflow-hidden";
  
  const variantClasses = {
    'centered': "text-center",
    'left-aligned': "text-left",
    'split': "grid grid-cols-1 lg:grid-cols-2 gap-8 items-center",
    'minimal': "text-center py-20",
    'gradient': "text-center bg-gradient-to-r from-blue-600 to-purple-600"
  };

  const containerClasses = cn(
    baseClasses,
    variantClasses[variant],
    className
  );

  return (
    <section 
      className={containerClasses}
      style={{
        backgroundColor: theme.backgroundColor,
        color: theme.textColor
      }}
    >
      {backgroundImage && (
        <div 
          className="absolute inset-0 bg-cover bg-center bg-no-repeat"
          style={{ backgroundImage: `url(${backgroundImage})` }}
        >
          <div className="absolute inset-0 bg-black/50" />
        </div>
      )}
      
      <div className="relative z-10 container mx-auto px-4">
        <div className="max-w-4xl mx-auto">
          {subtitle && (
            <p className="text-lg md:text-xl mb-4 opacity-90">
              {subtitle}
            </p>
          )}
          
          <h1 
            className="text-4xl md:text-6xl lg:text-7xl font-bold mb-6 leading-tight"
            style={{ color: theme.textColor }}
          >
            {title}
          </h1>
          
          {description && (
            <p className="text-lg md:text-xl mb-8 max-w-2xl mx-auto opacity-80">
              {description}
            </p>
          )}
          
          {ctaText && ctaLink && (
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <a
                href={ctaLink}
                className="inline-flex items-center px-8 py-4 text-lg font-semibold rounded-lg transition-all duration-300 hover:scale-105"
                style={{
                  backgroundColor: theme.primaryColor || '#3b82f6',
                  color: '#ffffff'
                }}
              >
                {ctaText}
              </a>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};

export default HeroSection; 