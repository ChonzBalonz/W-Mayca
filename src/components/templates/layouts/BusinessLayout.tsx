import React from 'react';
import { WebsiteData, ThemeConfig } from '../types';
import HeroSection from '../components/HeroSection';
import FeatureSection from '../components/FeatureSection';
import ContactSection from '../components/ContactSection';

interface BusinessLayoutProps {
  data: WebsiteData;
  theme: ThemeConfig;
  className?: string;
}

const BusinessLayout: React.FC<BusinessLayoutProps> = ({
  data,
  theme,
  className
}) => {
  const heroData = {
    title: data.name,
    subtitle: "Professional Business Solutions",
    description: data.description,
    ctaText: "Get Started",
    ctaLink: "#contact",
    variant: 'centered' as const,
    theme: {
      primaryColor: theme.colors.primary,
      textColor: theme.colors.text,
      backgroundColor: theme.colors.background
    }
  };

  const featuresData = {
    title: "Our Services",
    subtitle: "Comprehensive solutions for your business needs",
    features: [
      {
        title: "Strategic Consulting",
        description: "Expert guidance to help your business grow and succeed in today's competitive market.",
        icon: "📊"
      },
      {
        title: "Digital Solutions",
        description: "Modern technology solutions to streamline your operations and improve efficiency.",
        icon: "💻"
      },
      {
        title: "Growth Marketing",
        description: "Data-driven marketing strategies to expand your reach and increase revenue.",
        icon: "📈"
      }
    ],
    layout: 'grid' as const,
    columns: 3 as const,
    theme: {
      primaryColor: theme.colors.primary,
      textColor: theme.colors.text,
      backgroundColor: theme.colors.surface
    }
  };

  const contactData = {
    title: "Contact Us",
    subtitle: "Ready to take your business to the next level? Let's talk.",
    layout: 'centered' as const,
    theme: {
      primaryColor: theme.colors.primary,
      textColor: theme.colors.text,
      backgroundColor: theme.colors.background
    }
  };

  return (
    <div className={className}>
      <HeroSection {...heroData} />
      <FeatureSection {...featuresData} />
      <ContactSection {...contactData} />
    </div>
  );
};

export default BusinessLayout; 