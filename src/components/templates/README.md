# Advanced Template System

This directory contains the advanced template system with a comprehensive component library for building professional websites.

## 🏗️ Architecture

### Core Components

- **Types** (`types.ts`): Comprehensive TypeScript interfaces for all template-related data structures
- **Components** (`components/`): Reusable UI components with multiple variants and customization options
- **Layouts** (`layouts/`): Complete website layouts for different business types
- **Utils** (`utils/`): Helper functions for theme generation, template management, and SEO optimization
- **TemplateBuilder** (`TemplateBuilder.tsx`): Visual builder interface with live preview
- **TemplateLibrary** (`TemplateLibrary.tsx`): Template browsing and selection interface

## 🎨 Component Library

### Available Components

1. **HeroSection** - Multiple variants (centered, left-aligned, split, minimal, gradient)
2. **FeatureSection** - Grid, list, cards, and split layouts
3. **ContactSection** - Form handling with multiple layouts
4. **AboutSection** - Company information display
5. **TestimonialSection** - Customer reviews and testimonials
6. **PortfolioSection** - Project showcase and gallery
7. **BlogSection** - Content management and display
8. **PricingSection** - Service pricing tables
9. **TeamSection** - Team member profiles
10. **FooterSection** - Site footer with links and information

### Component Features

- **Responsive Design**: All components are mobile-first and responsive
- **Theme Customization**: Full color, typography, and spacing customization
- **Multiple Variants**: Each component has multiple layout and style variants
- **Accessibility**: WCAG compliant with proper ARIA labels and keyboard navigation
- **SEO Optimized**: Built-in SEO features and meta tag generation

## 🎯 Template Categories

### Business Templates
- Modern Business
- Corporate Professional
- Startup Landing
- Consulting Services

### Portfolio Templates
- Creative Portfolio
- Minimal Portfolio
- Artist Portfolio
- Photographer Portfolio

### Blog Templates
- Modern Blog
- Minimal Blog
- Magazine Style
- Personal Blog

### Landing Page Templates
- Sales Landing
- Product Launch
- Event Registration
- Lead Generation

## 🛠️ Usage

### Basic Component Usage

```tsx
import HeroSection from '@/components/templates/components/HeroSection';

<HeroSection
  title="Welcome to Our Company"
  subtitle="Professional Business Solutions"
  description="We help businesses grow and succeed"
  ctaText="Get Started"
  ctaLink="#contact"
  variant="centered"
  theme={{
    primaryColor: '#3b82f6',
    textColor: '#1e293b',
    backgroundColor: '#ffffff'
  }}
/>
```

### Template Builder Usage

```tsx
import TemplateBuilder from '@/components/templates/TemplateBuilder';

<TemplateBuilder
  initialData={{
    name: 'My Website',
    type: 'business',
    description: 'A professional business website'
  }}
  onSave={(template) => console.log('Template saved:', template)}
  onPreview={(template) => console.log('Preview template:', template)}
/>
```

### Template Library Usage

```tsx
import TemplateLibrary from '@/components/templates/TemplateLibrary';

<TemplateLibrary
  onSelectTemplate={(template) => {
    console.log('Selected template:', template);
    // Handle template selection
  }}
/>
```

## 🎨 Theme System

### Color Palette
- Primary colors with automatic contrast calculation
- Secondary and accent colors
- Background and surface colors
- Text colors with proper contrast ratios
- Success, warning, and error states

### Typography
- Multiple font families (Inter, Poppins, Montserrat)
- Responsive font sizes
- Font weight variations
- Line height optimization

### Spacing
- Consistent spacing scale
- Responsive spacing adjustments
- Component-specific spacing

### Animations
- Smooth transitions and hover effects
- Loading animations
- Scroll-triggered animations
- Performance-optimized animations

## 📱 Responsive Design

All components are built with a mobile-first approach:

- **Mobile**: Optimized for touch interactions and small screens
- **Tablet**: Adaptive layouts for medium screens
- **Desktop**: Full-featured layouts for large screens
- **Large Desktop**: Enhanced layouts for extra-large screens

## ♿ Accessibility Features

- **Keyboard Navigation**: Full keyboard support for all interactive elements
- **Screen Reader Support**: Proper ARIA labels and semantic HTML
- **Color Contrast**: WCAG AA compliant color combinations
- **Focus Management**: Clear focus indicators and logical tab order
- **Alternative Text**: Descriptive alt text for images and icons

## 🔍 SEO Optimization

### Built-in SEO Features
- Meta tag generation
- Open Graph tags
- Twitter Card support
- Structured data markup
- Canonical URLs
- Robots.txt directives

### Performance Optimization
- Lazy loading for images
- Code splitting for components
- Optimized bundle sizes
- Critical CSS inlining
- Image optimization

## 🚀 Advanced Features

### Component Variants
Each component supports multiple variants for different use cases:

```tsx
// Hero Section Variants
<HeroSection variant="centered" />
<HeroSection variant="left-aligned" />
<HeroSection variant="split" />
<HeroSection variant="minimal" />
<HeroSection variant="gradient" />

// Feature Section Layouts
<FeatureSection layout="grid" columns={3} />
<FeatureSection layout="list" />
<FeatureSection layout="cards" />
<FeatureSection layout="split" />
```

### Theme Customization
Full theme customization with CSS custom properties:

```tsx
const theme = {
  colors: {
    primary: '#3b82f6',
    secondary: '#64748b',
    accent: '#f59e0b',
    background: '#ffffff',
    surface: '#f8fafc',
    text: '#1e293b',
    textSecondary: '#64748b'
  },
  typography: {
    fontFamily: {
      heading: "'Inter', sans-serif",
      body: "'Inter', sans-serif",
      accent: "'Poppins', sans-serif"
    }
  },
  spacing: {
    xs: '0.5rem',
    sm: '1rem',
    md: '1.5rem',
    lg: '2rem',
    xl: '3rem'
  }
};
```

### Template Management
Comprehensive template management utilities:

```tsx
import { createTemplate, updateTemplate, exportTemplate, importTemplate } from './utils';

// Create a new template
const template = createTemplate({
  name: 'My Website',
  type: 'business',
  description: 'A professional business website'
});

// Update template
const updatedTemplate = updateTemplate(template, {
  name: 'Updated Website Name'
});

// Export template
const templateJSON = exportTemplate(template);

// Import template
const importedTemplate = importTemplate(templateJSON);
```

## 📋 Development Guidelines

### Adding New Components

1. Create the component in `components/` directory
2. Add TypeScript interfaces in `types.ts`
3. Export from `components/index.ts`
4. Add to the template builder
5. Create documentation and examples

### Adding New Templates

1. Create layout component in `layouts/` directory
2. Add template data to `TemplateLibrary.tsx`
3. Create preview images
4. Add SEO optimization
5. Test responsive design

### Best Practices

- **Component Composition**: Build complex layouts from simple components
- **Theme Consistency**: Use the theme system for all styling
- **Performance**: Optimize for bundle size and loading speed
- **Accessibility**: Test with screen readers and keyboard navigation
- **Responsive Design**: Test on multiple screen sizes
- **SEO**: Include proper meta tags and structured data

## 🔧 Configuration

### Environment Variables

```env
NEXT_PUBLIC_TEMPLATE_API_URL=your-api-url
NEXT_PUBLIC_ANALYTICS_ID=your-analytics-id
```

### Build Configuration

The template system is optimized for:
- **Next.js 14+**: App Router and Server Components
- **TypeScript**: Full type safety
- **Tailwind CSS**: Utility-first styling
- **React 18+**: Latest React features

## 📈 Performance Metrics

- **First Contentful Paint**: < 1.5s
- **Largest Contentful Paint**: < 2.5s
- **Cumulative Layout Shift**: < 0.1
- **First Input Delay**: < 100ms

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch
3. Add your changes
4. Write tests
5. Submit a pull request

## 📄 License

This template system is licensed under the MIT License. 