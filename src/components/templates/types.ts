export interface TemplateComponent {
  id: string;
  name: string;
  category: string;
  description: string;
  preview: string;
  component: React.ComponentType<any>;
  props: Record<string, any>;
  variants: ComponentVariant[];
}

export interface ComponentVariant {
  id: string;
  name: string;
  description: string;
  preview: string;
  props: Record<string, any>;
}

export interface TemplateLayout {
  id: string;
  name: string;
  description: string;
  category: string;
  preview: string;
  sections: string[];
  responsive: boolean;
  seoOptimized: boolean;
}

export interface TemplateSection {
  id: string;
  name: string;
  category: string;
  description: string;
  preview: string;
  component: React.ComponentType<any>;
  props: Record<string, any>;
  variants: ComponentVariant[];
}

export interface WebsiteData {
  id: string;
  name: string;
  type: string;
  description: string;
  layout: TemplateLayout;
  sections: TemplateSection[];
  theme: ThemeConfig;
  seo: SEOConfig;
  createdAt: string;
  updatedAt: string;
}

export interface ThemeConfig {
  colors: ColorPalette;
  typography: TypographyConfig;
  spacing: SpacingConfig;
  animations: AnimationConfig;
}

export interface ColorPalette {
  primary: string;
  secondary: string;
  accent: string;
  background: string;
  surface: string;
  text: string;
  textSecondary: string;
  border: string;
  success: string;
  warning: string;
  error: string;
}

export interface TypographyConfig {
  fontFamily: {
    heading: string;
    body: string;
    accent: string;
  };
  fontSize: {
    xs: string;
    sm: string;
    base: string;
    lg: string;
    xl: string;
    '2xl': string;
    '3xl': string;
    '4xl': string;
    '5xl': string;
  };
  fontWeight: {
    light: number;
    normal: number;
    medium: number;
    semibold: number;
    bold: number;
  };
}

export interface SpacingConfig {
  xs: string;
  sm: string;
  md: string;
  lg: string;
  xl: string;
  '2xl': string;
}

export interface AnimationConfig {
  duration: {
    fast: string;
    normal: string;
    slow: string;
  };
  easing: {
    ease: string;
    easeIn: string;
    easeOut: string;
    easeInOut: string;
  };
}

export interface SEOConfig {
  title: string;
  description: string;
  keywords: string[];
  ogImage: string;
  canonical: string;
  robots: string;
}

export interface TemplateCategory {
  id: string;
  name: string;
  description: string;
  icon: string;
  templates: TemplateLayout[];
}

export interface ComponentLibrary {
  components: TemplateComponent[];
  layouts: TemplateLayout[];
  sections: TemplateSection[];
  categories: TemplateCategory[];
} 