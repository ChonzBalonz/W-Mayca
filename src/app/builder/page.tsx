"use client";

import { useAuth } from "@clerk/nextjs";
import { redirect } from "next/navigation";
import Link from "next/link";
import { useState, useEffect } from "react";
import { useSearchParams } from "next/navigation";

const GEMINI_API_KEY = process.env.NEXT_PUBLIC_GEMINI_API_KEY || "AIzaSyAUDfbBcQq49qesl4yopXa8DM-I3mxbVNY";
const GEMINI_MODELS = [
    "gemini-1.5-flash",
    "gemini-1.5-pro", 
    "gemini-2.0-flash"
];

// Cache for AI responses to avoid duplicate API calls
const aiContentCache = new Map();

// Enhanced prompt templates with better structure
const ENHANCED_PROMPTS = {
    business: {
        system: "You are an expert copywriter specializing in business websites. Create compelling, conversion-focused content that builds trust and drives action.",
        examples: [
            "Transform 'Tech Solutions' into 'Tech Solutions: Empowering Businesses with Cutting-Edge Digital Solutions'",
            "Convert 'Marketing Agency' to 'Marketing Agency: Where Data Meets Creativity for Unstoppable Growth'"
        ]
    },
    portfolio: {
        system: "You are a creative director crafting portfolio content that showcases artistic vision and technical expertise.",
        examples: [
            "Transform 'Design Studio' into 'Design Studio: Crafting Visual Stories That Captivate and Convert'",
            "Convert 'Photographer' to 'Photographer: Capturing Life's Moments in Timeless Visual Narratives'"
        ]
    },
    ecommerce: {
        system: "You are an e-commerce specialist creating content that converts browsers into buyers through compelling product storytelling.",
        examples: [
            "Transform 'Fashion Store' into 'Fashion Store: Curated Style for the Modern Individual'",
            "Convert 'Tech Shop' to 'Tech Shop: Innovation Meets Affordability in Every Product'"
        ]
    }
};

// Performance optimization: Debounced API calls
let generationTimeout: NodeJS.Timeout | null = null;

// Free template sources and their templates
const FREE_TEMPLATES = {
    "business": [
        {
            id: "business-modern",
            name: "Modern Business",
            source: "HTML5 UP",
            url: "https://html5up.net/",
            preview: "https://html5up.net/uploads/demos/forty/",
            description: "Clean, professional business template with modern design",
            category: "business",
            features: ["Responsive", "Contact Form", "Portfolio", "Blog"]
        },
        {
            id: "business-corporate",
            name: "Corporate Professional",
            source: "Bootstrap Made",
            url: "https://bootstrapmade.com/",
            preview: "https://bootstrapmade.com/demo/templates/Arsha/",
            description: "Professional corporate website template",
            category: "business",
            features: ["Responsive", "Services", "Team", "Contact"]
        },
        {
            id: "business-startup",
            name: "Startup Landing",
            source: "HTML5 UP",
            url: "https://html5up.net/",
            preview: "https://html5up.net/uploads/demos/landed/",
            description: "Modern startup landing page template",
            category: "business",
            features: ["Landing Page", "Responsive", "Hero Section", "Features"]
        }
    ],
    "portfolio": [
        {
            id: "portfolio-creative",
            name: "Creative Portfolio",
            source: "HTML5 UP",
            url: "https://html5up.net/",
            preview: "https://html5up.net/uploads/demos/phantom/",
            description: "Creative portfolio template with gallery",
            category: "portfolio",
            features: ["Gallery", "Responsive", "Contact", "About"]
        },
        {
            id: "portfolio-minimal",
            name: "Minimal Portfolio",
            source: "Bootstrap Made",
            url: "https://bootstrapmade.com/",
            preview: "https://bootstrapmade.com/demo/templates/Personal/",
            description: "Minimalist portfolio template",
            category: "portfolio",
            features: ["Minimal", "Responsive", "Projects", "Contact"]
        },
        {
            id: "portfolio-artist",
            name: "Artist Portfolio",
            source: "HTML5 UP",
            url: "https://html5up.net/",
            preview: "https://html5up.net/uploads/demos/spectral/",
            description: "Artistic portfolio template with visual focus",
            category: "portfolio",
            features: ["Visual Gallery", "Responsive", "About", "Contact"]
        }
    ],
    "blog": [
        {
            id: "blog-modern",
            name: "Modern Blog",
            source: "HTML5 UP",
            url: "https://html5up.net/",
            preview: "https://html5up.net/uploads/demos/editorial/",
            description: "Modern blog template with clean typography",
            category: "blog",
            features: ["Blog", "Responsive", "Sidebar", "Comments"]
        },
        {
            id: "blog-minimal",
            name: "Minimal Blog",
            source: "Bootstrap Made",
            url: "https://bootstrapmade.com/",
            preview: "https://bootstrapmade.com/demo/templates/Personal/",
            description: "Minimal blog template",
            category: "blog",
            features: ["Blog", "Minimal", "Responsive", "Search"]
        },
        {
            id: "blog-magazine",
            name: "Magazine Style",
            source: "HTML5 UP",
            url: "https://html5up.net/",
            preview: "https://html5up.net/uploads/demos/editorial/",
            description: "Magazine-style blog template",
            category: "blog",
            features: ["Magazine Layout", "Responsive", "Categories", "Featured"]
        }
    ],
    "ecommerce": [
        {
            id: "ecommerce-shop",
            name: "Modern Shop",
            source: "Bootstrap Made",
            url: "https://bootstrapmade.com/",
            preview: "https://bootstrapmade.com/demo/templates/Arsha/",
            description: "E-commerce template with product grid",
            category: "ecommerce",
            features: ["Product Grid", "Shopping Cart", "Responsive", "Payment"]
        },
        {
            id: "ecommerce-store",
            name: "Online Store",
            source: "HTML5 UP",
            url: "https://html5up.net/",
            preview: "https://html5up.net/uploads/demos/forty/",
            description: "Clean online store template",
            category: "ecommerce",
            features: ["Product Catalog", "Responsive", "Checkout", "Reviews"]
        }
    ],
    "restaurant": [
        {
            id: "restaurant-elegant",
            name: "Elegant Restaurant",
            source: "HTML5 UP",
            url: "https://html5up.net/",
            preview: "https://html5up.net/uploads/demos/forty/",
            description: "Elegant restaurant template with menu",
            category: "restaurant",
            features: ["Menu", "Reservations", "Gallery", "Contact"]
        },
        {
            id: "restaurant-casual",
            name: "Casual Dining",
            source: "Bootstrap Made",
            url: "https://bootstrapmade.com/",
            preview: "https://bootstrapmade.com/demo/templates/Personal/",
            description: "Casual restaurant template",
            category: "restaurant",
            features: ["Menu", "About", "Gallery", "Contact"]
        }
    ],
    "agency": [
        {
            id: "agency-modern",
            name: "Modern Agency",
            source: "Bootstrap Made",
            url: "https://bootstrapmade.com/",
            preview: "https://bootstrapmade.com/demo/templates/Arsha/",
            description: "Modern agency template with services",
            category: "agency",
            features: ["Services", "Team", "Portfolio", "Contact"]
        },
        {
            id: "agency-creative",
            name: "Creative Agency",
            source: "HTML5 UP",
            url: "https://html5up.net/",
            preview: "https://html5up.net/uploads/demos/phantom/",
            description: "Creative agency template",
            category: "agency",
            features: ["Creative Design", "Portfolio", "Services", "Contact"]
        }
    ],
    "personal": [
        {
            id: "personal-minimal",
            name: "Minimal Personal",
            source: "Bootstrap Made",
            url: "https://bootstrapmade.com/",
            preview: "https://bootstrapmade.com/demo/templates/Personal/",
            description: "Minimal personal website template",
            category: "personal",
            features: ["Minimal", "Responsive", "About", "Contact"]
        },
        {
            id: "personal-creative",
            name: "Creative Personal",
            source: "HTML5 UP",
            url: "https://html5up.net/",
            preview: "https://html5up.net/uploads/demos/phantom/",
            description: "Creative personal website template",
            category: "personal",
            features: ["Creative", "Portfolio", "About", "Contact"]
        }
    ],
    "landing": [
        {
            id: "landing-modern",
            name: "Modern Landing",
            source: "HTML5 UP",
            url: "https://html5up.net/",
            preview: "https://html5up.net/uploads/demos/landed/",
            description: "Modern landing page template",
            category: "landing",
            features: ["Landing Page", "Hero Section", "Features", "CTA"]
        },
        {
            id: "landing-simple",
            name: "Simple Landing",
            source: "Bootstrap Made",
            url: "https://bootstrapmade.com/",
            preview: "https://bootstrapmade.com/demo/templates/Personal/",
            description: "Simple landing page template",
            category: "landing",
            features: ["Simple", "Responsive", "Hero", "Contact"]
        }
    ]
};

// Enhanced AI Content Generation with Superior Quality
const SUPERIOR_AI_PROMPTS = {
    business: {
        system: `You are an expert copywriter and conversion specialist specializing in business websites. Create compelling, conversion-focused content that builds trust, drives action, and optimizes for search engines. Focus on:

✅ Conversion optimization with clear CTAs
✅ SEO-optimized content with target keywords
✅ Industry-specific terminology and credibility
✅ Emotional connection with target audience
✅ Accessibility compliance (WCAG 2.1 AA)
✅ Performance-optimized content structure
✅ Business intelligence and analytics integration
✅ Mobile-first content strategy

Generate content that converts visitors into customers while maintaining high accessibility standards.`,
        examples: [
            "Transform 'Tech Solutions' into 'Tech Solutions: Empowering Businesses with Cutting-Edge Digital Solutions That Drive 300% ROI'",
            "Convert 'Marketing Agency' to 'Marketing Agency: Where Data Meets Creativity for Unstoppable Growth - Proven Results, Measurable Impact'"
        ]
    },
    portfolio: {
        system: `You are a creative director and UX specialist crafting portfolio content that showcases artistic vision, technical expertise, and conversion optimization. Focus on:

✅ Visual storytelling and creative narrative
✅ Technical expertise demonstration
✅ Conversion-focused project showcases
✅ Accessibility-first design principles
✅ Performance-optimized content
✅ SEO for creative professionals
✅ Analytics integration for portfolio tracking
✅ Mobile-responsive content strategy

Create content that showcases creative excellence while driving business opportunities.`,
        examples: [
            "Transform 'Design Studio' into 'Design Studio: Crafting Visual Stories That Captivate, Convert, and Drive 200% Client Satisfaction'",
            "Convert 'Photographer' to 'Photographer: Capturing Life's Moments in Timeless Visual Narratives That Connect, Inspire, and Convert'"
        ]
    },
    ecommerce: {
        system: `You are an e-commerce specialist and conversion expert creating content that converts browsers into buyers through compelling product storytelling and trust-building. Focus on:

✅ Product benefit-focused content
✅ Trust signals and social proof
✅ Conversion optimization strategies
✅ Accessibility compliance for all users
✅ Performance-optimized product pages
✅ SEO for e-commerce success
✅ Analytics and conversion tracking
✅ Mobile-first shopping experience

Generate content that drives sales while maintaining accessibility and performance excellence.`,
        examples: [
            "Transform 'Fashion Store' into 'Fashion Store: Curated Style for the Modern Individual - Quality, Trust, and Exceptional Shopping Experience'",
            "Convert 'Tech Shop' to 'Tech Shop: Innovation Meets Affordability in Every Product - Secure Shopping, Fast Delivery, Guaranteed Satisfaction'"
        ]
    }
};

// Performance Optimization System
const PERFORMANCE_OPTIMIZATION = {
    imageOptimization: {
        automaticCompression: true,
        webpConversion: true,
        lazyLoading: true,
        responsiveImages: true,
        cdnIntegration: true
    },
    codeOptimization: {
        minification: true,
        treeShaking: true,
        codeSplitting: true,
        criticalCSS: true,
        preloadStrategy: true
    },
    cachingStrategy: {
        browserCaching: true,
        cdnCaching: true,
        apiResponseCaching: true,
        staticAssetCaching: true
    },
    coreWebVitals: {
        lcpOptimization: true,
        fidOptimization: true,
        clsOptimization: true,
        ttfbOptimization: true
    }
};

// Business Intelligence and Analytics
const BUSINESS_INTELLIGENCE = {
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
    },
    conversion: {
        ctaOptimization: true,
        formOptimization: true,
        leadGeneration: true,
        salesFunnel: true,
        retargeting: true
    },
    performance: {
        coreWebVitals: true,
        pageSpeedOptimization: true,
        mobileOptimization: true,
        accessibilityScore: true
    }
};

// Accessibility Leadership (WCAG 2.1 AA Compliance)
const ACCESSIBILITY_FEATURES = {
    wcagCompliance: {
        level: "AA",
        guidelines: ["2.1", "2.2", "2.3", "2.4", "2.5"],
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
    contentAccessibility: {
        readableFonts: true,
        sufficientContrast: true,
        resizableText: true,
        clearNavigation: true,
        descriptiveLinks: true
    },
    technicalAccessibility: {
        semanticStructure: true,
        keyboardAccessibility: true,
        focusIndicators: true,
        errorHandling: true,
        formLabels: true
    }
};

// Developer Experience Enhancements
const DEVELOPER_EXPERIENCE = {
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

// AI Template Recommendation System
const AI_TEMPLATE_RECOMMENDATION = {
    business: {
        modern: {
            score: 0,
            criteria: ["professional", "clean", "responsive", "conversion-focused"],
            bestFor: ["startups", "tech companies", "consulting firms"],
            features: ["hero section", "services", "contact form", "testimonials"]
        },
        corporate: {
            score: 0,
            criteria: ["formal", "trustworthy", "established", "professional"],
            bestFor: ["large corporations", "financial services", "legal firms"],
            features: ["team section", "about", "services", "contact"]
        },
        startup: {
            score: 0,
            criteria: ["innovative", "modern", "fast-paced", "growth-focused"],
            bestFor: ["startups", "tech companies", "innovative businesses"],
            features: ["landing page", "hero", "features", "cta"]
        }
    },
    portfolio: {
        creative: {
            score: 0,
            criteria: ["artistic", "visual", "creative", "showcase"],
            bestFor: ["designers", "artists", "photographers", "creatives"],
            features: ["gallery", "portfolio", "about", "contact"]
        },
        minimal: {
            score: 0,
            criteria: ["clean", "minimal", "focused", "elegant"],
            bestFor: ["developers", "architects", "consultants"],
            features: ["minimal design", "projects", "contact", "about"]
        },
        artist: {
            score: 0,
            criteria: ["visual", "artistic", "expressive", "gallery-focused"],
            bestFor: ["artists", "photographers", "visual creators"],
            features: ["visual gallery", "about", "contact", "portfolio"]
        }
    },
    ecommerce: {
        shop: {
            score: 0,
            criteria: ["product-focused", "shopping", "conversion", "catalog"],
            bestFor: ["retail stores", "product sellers", "online shops"],
            features: ["product grid", "shopping cart", "payment", "reviews"]
        },
        store: {
            score: 0,
            criteria: ["store", "catalog", "shopping", "ecommerce"],
            bestFor: ["online stores", "product catalogs", "retail"],
            features: ["product catalog", "checkout", "reviews", "responsive"]
        }
    }
};

// Enhanced template recommendation function
const recommendTemplates = async (businessName: string, websiteType: string, description: string, features: string[]) => {
    try {
        // Create a comprehensive prompt for AI template recommendation
        const recommendationPrompt = `You are an expert web designer and business analyst. Analyze the following business details and recommend the best website template.

BUSINESS DETAILS:
- Name: "${businessName}"
- Type: ${websiteType}
- Description: ${description}
- Features: ${features.join(', ')}

AVAILABLE TEMPLATES:
${Object.entries(FREE_TEMPLATES[websiteType as keyof typeof FREE_TEMPLATES] || []).map(([key, template]) => 
    `- ${template.name}: ${template.description} (Features: ${template.features.join(', ')})`
).join('\n')}

ANALYSIS CRITERIA:
1. Business Type Match: How well does the template align with the business type?
2. Feature Requirements: Does the template support the required features?
3. Target Audience: Will the template appeal to the target audience?
4. Conversion Potential: Does the template support business goals?
5. Modern Design: Is the template modern and professional?
6. Mobile Responsiveness: Is the template mobile-friendly?
7. SEO Friendliness: Does the template support SEO best practices?
8. Performance: Will the template load quickly and perform well?

TASK: Analyze the business details and recommend the top 3 templates with scores (0-100) and detailed reasoning.

OUTPUT FORMAT (JSON only):
{
    "recommendations": [
        {
            "templateId": "template-id",
            "templateName": "Template Name",
            "score": 85,
            "reasoning": "Detailed explanation of why this template is recommended",
            "strengths": ["strength1", "strength2"],
            "considerations": ["consideration1", "consideration2"]
        }
    ],
    "analysis": {
        "businessTypeMatch": "High/Medium/Low",
        "targetAudience": "Description of ideal audience",
        "conversionStrategy": "How the template supports business goals",
        "modernDesignScore": 85,
        "mobileOptimization": "Excellent/Good/Fair",
        "seoPotential": "High/Medium/Low"
    }
}`;

        // Make API call to get AI recommendations
        const makeApiCall = async (model: string, retryCount = 0): Promise<any> => {
            try {
                const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${GEMINI_API_KEY}`, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify({
                        contents: [{
                            parts: [{
                                text: recommendationPrompt
                            }]
                        }],
                        generationConfig: {
                            temperature: 0.7,
                            topK: 40,
                            topP: 0.95,
                            maxOutputTokens: 2048,
                        }
                    })
                });

                if (!response.ok) {
                    throw new Error(`API call failed: ${response.status}`);
                }

                const data = await response.json();
                
                if (data.candidates && data.candidates[0] && data.candidates[0].content) {
                    const responseText = data.candidates[0].content.parts[0].text;
                    
                    // Extract JSON from response
                    const jsonMatch = responseText.match(/\{[\s\S]*\}/);
                    if (jsonMatch) {
                        return JSON.parse(jsonMatch[0]);
                    }
                }
                
                throw new Error('Invalid response format');
            } catch (error) {
                console.error(`API call failed with model ${model}:`, error);
                
                if (retryCount < GEMINI_MODELS.length - 1) {
                    console.log(`Retrying with model: ${GEMINI_MODELS[retryCount + 1]}`);
                    return makeApiCall(GEMINI_MODELS[retryCount + 1], retryCount + 1);
                }
                
                // Fallback to default recommendations
                return generateFallbackRecommendations(businessName, websiteType, description, features);
            }
        };

        const recommendations = await makeApiCall(GEMINI_MODELS[0]);
        return recommendations;
    } catch (error) {
        console.error('Error getting AI template recommendations:', error);
        return generateFallbackRecommendations(businessName, websiteType, description, features);
    }
};

// Fallback recommendation system
const generateFallbackRecommendations = (businessName: string, websiteType: string, description: string, features: string[]) => {
    const templates = FREE_TEMPLATES[websiteType as keyof typeof FREE_TEMPLATES] || [];
    
    // Simple scoring based on keyword matching
    const scoredTemplates = templates.map(template => {
        let score = 50; // Base score
        
        // Score based on description keywords
        const descriptionLower = description.toLowerCase();
        const templateDescLower = template.description.toLowerCase();
        
        // Business type keywords
        if (websiteType === 'business') {
            if (templateDescLower.includes('professional') || templateDescLower.includes('corporate')) score += 20;
            if (templateDescLower.includes('modern') || templateDescLower.includes('clean')) score += 15;
            if (templateDescLower.includes('startup') || templateDescLower.includes('landing')) score += 10;
        }
        
        if (websiteType === 'portfolio') {
            if (templateDescLower.includes('creative') || templateDescLower.includes('gallery')) score += 20;
            if (templateDescLower.includes('minimal') || templateDescLower.includes('clean')) score += 15;
            if (templateDescLower.includes('artistic') || templateDescLower.includes('visual')) score += 10;
        }
        
        if (websiteType === 'ecommerce') {
            if (templateDescLower.includes('shop') || templateDescLower.includes('store')) score += 20;
            if (templateDescLower.includes('product') || templateDescLower.includes('catalog')) score += 15;
            if (templateDescLower.includes('responsive') || templateDescLower.includes('modern')) score += 10;
        }
        
        // Feature matching
        features.forEach(feature => {
            if (template.features.some(f => f.toLowerCase().includes(feature.toLowerCase()))) {
                score += 10;
            }
        });
        
        return {
            templateId: template.id,
            templateName: template.name,
            score: Math.min(score, 100),
            reasoning: `Recommended based on ${websiteType} requirements and feature matching`,
            strengths: template.features.slice(0, 3),
            considerations: ['AI analysis unavailable - using fallback scoring']
        };
    });
    
    // Sort by score and return top 3
    return {
        recommendations: scoredTemplates
            .sort((a, b) => b.score - a.score)
            .slice(0, 3),
        analysis: {
            businessTypeMatch: "Medium",
            targetAudience: `${websiteType} businesses and professionals`,
            conversionStrategy: "Template optimized for business goals",
            modernDesignScore: 75,
            mobileOptimization: "Good",
            seoPotential: "Medium"
        }
    };
};

export default function BuilderPage() {
    const { isLoaded, userId } = useAuth();
    const searchParams = useSearchParams();
    const isEditMode = searchParams.get('mode') === 'edit';
    
    const [isGenerating, setIsGenerating] = useState(false);
    const [generationStatus, setGenerationStatus] = useState("");
    const [generationStep, setGenerationStep] = useState(0);
    const [showPreview, setShowPreview] = useState(false);
    const [showTemplateModal, setShowTemplateModal] = useState(false);
    const [selectedTemplate, setSelectedTemplate] = useState<any>(null);
    const [availableTemplates, setAvailableTemplates] = useState<any[]>([]);
    const [isLoadingTemplates, setIsLoadingTemplates] = useState(false);
    
    const [formData, setFormData] = useState({
        websiteName: '',
        websiteType: '',
        description: '',
        features: [] as string[],
        template: '',
        colorScheme: 'blue',
        selectedTemplateId: '',
        isMultiPage: false, // New field for multi-page option
        pages: ['home', 'about', 'services', 'contact'] as string[], // Default pages
        generateMultipleFiles: false, // New field for multiple HTML files option
        separateFiles: [] as string[] // Pages to generate as separate files
    });

    const [aiAnalysis, setAiAnalysis] = useState<any>(null);

    // Redirect if not authenticated
    useEffect(() => {
        if (isLoaded && !userId) {
            redirect("/sign-in");
        }
    }, [isLoaded, userId]);

    // Load existing website data if in edit mode
    useEffect(() => {
        if (isEditMode) {
            const editingWebsite = localStorage.getItem('editingWebsite');
            if (editingWebsite) {
                const websiteData = JSON.parse(editingWebsite);
                setFormData({
                    websiteName: websiteData.websiteName,
                    websiteType: websiteData.websiteType,
                    description: websiteData.description,
                    features: websiteData.features || [],
                    template: websiteData.template || "modern",
                    colorScheme: websiteData.colorScheme || "blue",
                    selectedTemplateId: websiteData.selectedTemplateId || "",
                    isMultiPage: websiteData.isMultiPage || false,
                    pages: websiteData.pages || ['home', 'about', 'services', 'contact'],
                    generateMultipleFiles: websiteData.generateMultipleFiles || false,
                    separateFiles: websiteData.separateFiles || []
                });
            }
        }
    }, [isEditMode]);

    // Load templates when website type changes
    useEffect(() => {
        if (formData.websiteType) {
            loadTemplatesForType(formData.websiteType);
        }
    }, [formData.websiteType]);

    const loadTemplatesForType = async (websiteType: string) => {
        setIsLoadingTemplates(true);
        try {
            // Get templates for the selected website type
            const templates = FREE_TEMPLATES[websiteType as keyof typeof FREE_TEMPLATES] || [];
            
            // Add some generic templates that work for any type
            const genericTemplates = [
                {
                    id: "generic-modern",
                    name: "Modern Generic",
                    source: "HTML5 UP",
                    url: "https://html5up.net/",
                    preview: "https://html5up.net/uploads/demos/forty/",
                    description: "Modern template that works for any website type",
                    category: "generic",
                    features: ["Responsive", "Modern", "Clean", "Flexible"]
                },
                {
                    id: "generic-minimal",
                    name: "Minimal Generic",
                    source: "Bootstrap Made",
                    url: "https://bootstrapmade.com/",
                    preview: "https://bootstrapmade.com/demo/templates/Personal/",
                    description: "Minimal template that works for any website type",
                    category: "generic",
                    features: ["Minimal", "Responsive", "Clean", "Fast"]
                },
                {
                    id: "generic-elegant",
                    name: "Elegant Generic",
                    source: "HTML5 UP",
                    url: "https://html5up.net/",
                    preview: "https://html5up.net/uploads/demos/spectral/",
                    description: "Elegant template that works for any website type",
                    category: "generic",
                    features: ["Elegant", "Responsive", "Sophisticated", "Professional"]
                },
                {
                    id: "generic-creative",
                    name: "Creative Generic",
                    source: "HTML5 UP",
                    url: "https://html5up.net/",
                    preview: "https://html5up.net/uploads/demos/phantom/",
                    description: "Creative template that works for any website type",
                    category: "generic",
                    features: ["Creative", "Responsive", "Unique", "Artistic"]
                }
            ];
            
            const allTemplates = [...templates, ...genericTemplates];
            
            // Get AI recommendations if we have business details
            if (formData.websiteName && formData.description) {
                try {
                    const aiRecommendations = await recommendTemplates(
                        formData.websiteName,
                        websiteType,
                        formData.description,
                        formData.features || []
                    );
                    
                    // Mark recommended templates
                    const recommendedTemplates = allTemplates.map(template => {
                        const recommendation = aiRecommendations.recommendations.find(
                            (rec: any) => rec.templateId === template.id
                        );
                        
                        return {
                            ...template,
                            aiRecommended: !!recommendation,
                            aiScore: recommendation?.score || 0,
                            aiReasoning: recommendation?.reasoning || '',
                            aiStrengths: recommendation?.strengths || [],
                            aiConsiderations: recommendation?.considerations || []
                        };
                    });
                    
                    // Sort by AI recommendation score (highest first)
                    recommendedTemplates.sort((a, b) => (b.aiScore || 0) - (a.aiScore || 0));
                    
                    setAvailableTemplates(recommendedTemplates);
                    setAiAnalysis(aiRecommendations.analysis);
                } catch (error) {
                    console.error('Error getting AI recommendations:', error);
                    setAvailableTemplates(allTemplates);
                }
            } else {
                setAvailableTemplates(allTemplates);
            }
        } catch (error) {
            console.error('Error loading templates:', error);
        } finally {
            setIsLoadingTemplates(false);
        }
    };

    const handleTemplateSelect = (template: any) => {
        setSelectedTemplate(template);
        setFormData(prev => ({
            ...prev,
            selectedTemplateId: template.id
        }));
        setShowTemplateModal(false);
    };

    const fetchTemplateContent = async (template: any) => {
        // Real template structures based on the template type
        const templateStructures = {
            "business-modern": {
                name: "Modern Business",
                structure: `
                <!DOCTYPE html>
                <html lang="en">
                <head>
                    <meta charset="UTF-8">
                    <meta name="viewport" content="width=device-width, initial-scale=1.0">
                    <title>{{BUSINESS_NAME}} - Professional Excellence</title>
                    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&display=swap" rel="stylesheet">
                    <style>
                        :root {
                            --primary-color: {{PRIMARY_COLOR}};
                            --secondary-color: {{SECONDARY_COLOR}};
                            --accent-color: {{ACCENT_COLOR}};
                            --text-color: {{TEXT_COLOR}};
                            --background-color: {{BACKGROUND_COLOR}};
                        }
                        
                        * {
                            margin: 0;
                            padding: 0;
                            box-sizing: border-box;
                        }
                        
                        body {
                            font-family: 'Inter', sans-serif;
                            line-height: 1.6;
                            color: var(--text-color);
                            background-color: var(--background-color);
                        }
                        
                        .container {
                            max-width: 1200px;
                            margin: 0 auto;
                            padding: 0 20px;
                        }
                        
                        /* Header Styles */
                        .header {
                            background: var(--primary-color);
                            color: white;
                            padding: 1rem 0;
                            position: fixed;
                            width: 100%;
                            top: 0;
                            z-index: 1000;
                        }
                        
                        .nav {
                            display: flex;
                            justify-content: space-between;
                            align-items: center;
                        }
                        
                        .nav-links {
                            display: flex;
                            list-style: none;
                            gap: 2rem;
                        }
                        
                        .nav-links a {
                            color: white;
                            text-decoration: none;
                            font-weight: 500;
                            transition: opacity 0.3s;
                        }
                        
                        .nav-links a:hover {
                            opacity: 0.8;
                        }
                        
                        /* Hero Section */
                        .hero {
                            background: var(--gradient);
                            color: white;
                            padding: 120px 0 80px;
                            text-align: center;
                        }
                        
                        .hero h1 {
                            font-size: 3.5rem;
                            font-weight: 700;
                            margin-bottom: 1rem;
                        }
                        
                        .hero p {
                            font-size: 1.2rem;
                            margin-bottom: 2rem;
                            opacity: 0.9;
                        }
                        
                        .cta-button {
                            background: white;
                            color: var(--primary-color);
                            padding: 15px 30px;
                            border: none;
                            border-radius: 5px;
                            font-size: 1.1rem;
                            font-weight: 600;
                            cursor: pointer;
                            transition: transform 0.3s;
                        }
                        
                        .cta-button:hover {
                            transform: translateY(-2px);
                        }
                        
                        /* Services Section */
                        .services {
                            padding: 80px 0;
                            background: white;
                        }
                        
                        .section-title {
                            text-align: center;
                            font-size: 2.5rem;
                            margin-bottom: 3rem;
                            color: var(--primary-color);
                        }
                        
                        .services-grid {
                            display: grid;
                            grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
                            gap: 2rem;
                        }
                        
                        .service-card {
                            background: white;
                            padding: 2rem;
                            border-radius: 10px;
                            box-shadow: 0 5px 15px rgba(0,0,0,0.1);
                            text-align: center;
                            transition: transform 0.3s;
                        }
                        
                        .service-card:hover {
                            transform: translateY(-5px);
                        }
                        
                        .service-icon {
                            font-size: 3rem;
                            margin-bottom: 1rem;
                        }
                        
                        /* About Section */
                        .about {
                            padding: 80px 0;
                            background: #f8f9fa;
                        }
                        
                        .about-content {
                            display: grid;
                            grid-template-columns: 1fr 1fr;
                            gap: 3rem;
                            align-items: center;
                        }
                        
                        /* Contact Section */
                        .contact {
                            padding: 80px 0;
                            background: var(--primary-color);
                            color: white;
                        }
                        
                        .contact-form {
                            max-width: 600px;
                            margin: 0 auto;
                        }
                        
                        .form-group {
                            margin-bottom: 1.5rem;
                        }
                        
                        .form-group input,
                        .form-group textarea {
                            width: 100%;
                            padding: 12px;
                            border: none;
                            border-radius: 5px;
                            font-size: 1rem;
                        }
                        
                        .submit-btn {
                            background: white;
                            color: var(--primary-color);
                            padding: 15px 30px;
                            border: none;
                            border-radius: 5px;
                            font-size: 1.1rem;
                            font-weight: 600;
                            cursor: pointer;
                        }
                        
                        /* Footer */
                        .footer {
                            background: #333;
                            color: white;
                            text-align: center;
                            padding: 2rem 0;
                        }
                        
                        /* Responsive Design */
                        @media (max-width: 768px) {
                            .nav-links {
                                display: none;
                            }
                            
                            .hero h1 {
                                font-size: 2.5rem;
                            }
                            
                            .about-content {
                                grid-template-columns: 1fr;
                            }
                        }
                    </style>
                </head>
                <body>
                    <!-- Header -->
                    <header class="header">
                        <nav class="nav container">
                            <div class="logo">
                                <h2>{{BUSINESS_NAME}}</h2>
                            </div>
                            <ul class="nav-links">
                                <li><a href="#home">Home</a></li>
                                <li><a href="#about">About</a></li>
                                <li><a href="#services">Services</a></li>
                                <li><a href="#contact">Contact</a></li>
                            </ul>
                        </nav>
                    </header>
                    
                    <!-- Hero Section -->
                    <section id="home" class="hero">
                        <div class="container">
                            <h1>{{HERO_TITLE}}</h1>
                            <p>{{HERO_SUBTITLE}}</p>
                            <button class="cta-button">{{CTA_TEXT}}</button>
                        </div>
                    </section>
                    
                    <!-- Services Section -->
                    <section id="services" class="services">
                        <div class="container">
                            <h2 class="section-title">{{SERVICES_TITLE}}</h2>
                            <div class="services-grid">
                                {{SERVICES_CONTENT}}
                            </div>
                        </div>
                    </section>
                    
                    <!-- About Section -->
                    <section id="about" class="about">
                        <div class="container">
                            <div class="about-content">
                                <div>
                                    <h2 class="section-title">{{ABOUT_TITLE}}</h2>
                                    <p>{{ABOUT_CONTENT}}</p>
                                </div>
                                <div>
                                    <img src="{{ABOUT_IMAGE}}" alt="{{BUSINESS_NAME}}" style="width: 100%; border-radius: 10px;">
                                </div>
                            </div>
                        </div>
                    </section>
                    
                    <!-- Contact Section -->
                    <section id="contact" class="contact">
                        <div class="container">
                            <h2 class="section-title">{{CONTACT_TITLE}}</h2>
                            <form class="contact-form">
                                <div class="form-group">
                                    <input type="text" placeholder="Your Name" required>
                                </div>
                                <div class="form-group">
                                    <input type="email" placeholder="Your Email" required>
                                </div>
                                <div class="form-group">
                                    <textarea rows="5" placeholder="Your Message" required></textarea>
                                </div>
                                <button type="submit" class="submit-btn">{{SUBMIT_TEXT}}</button>
                            </form>
                        </div>
                    </section>
                    
                    <!-- Footer -->
                    <footer class="footer">
                        <div class="container">
                            <p>&copy; 2024 {{BUSINESS_NAME}}. All rights reserved.</p>
                        </div>
                    </footer>
                </body>
                </html>
                `,
                placeholders: {
                    "{{BUSINESS_NAME}}": "Business Name",
                    "{{HERO_TITLE}}": "Hero Title",
                    "{{HERO_SUBTITLE}}": "Hero Subtitle",
                    "{{CTA_TEXT}}": "Call to Action",
                    "{{SERVICES_TITLE}}": "Our Services",
                    "{{SERVICES_CONTENT}}": "Services Grid",
                    "{{ABOUT_TITLE}}": "About Us",
                    "{{ABOUT_CONTENT}}": "About Content",
                    "{{ABOUT_IMAGE}}": "About Image URL",
                    "{{CONTACT_TITLE}}": "Contact Us",
                    "{{SUBMIT_TEXT}}": "Send Message",
                    "{{PRIMARY_COLOR}}": "#667eea",
                    "{{SECONDARY_COLOR}}": "#764ba2",
                    "{{ACCENT_COLOR}}": "#4facfe",
                    "{{TEXT_COLOR}}": "#333333",
                    "{{BACKGROUND_COLOR}}": "#ffffff",
                    "{{GRADIENT}}": "linear-gradient(135deg, #667eea 0%, #764ba2 100%)"
                }
            },
            "portfolio-creative": {
                name: "Creative Portfolio",
                structure: `
                <!DOCTYPE html>
                <html lang="en">
                <head>
                    <meta charset="UTF-8">
                    <meta name="viewport" content="width=device-width, initial-scale=1.0">
                    <title>{{BUSINESS_NAME}} - Creative Portfolio</title>
                    <link href="https://fonts.googleapis.com/css2?family=Poppins:wght@300;400;500;600;700&display=swap" rel="stylesheet">
                    <style>
                        :root {
                            --primary-color: {{PRIMARY_COLOR}};
                            --secondary-color: {{SECONDARY_COLOR}};
                            --accent-color: {{ACCENT_COLOR}};
                            --text-color: {{TEXT_COLOR}};
                            --background-color: {{BACKGROUND_COLOR}};
                        }
                        
                        * {
                            margin: 0;
                            padding: 0;
                            box-sizing: border-box;
                        }
                        
                        body {
                            font-family: 'Poppins', sans-serif;
                            line-height: 1.6;
                            color: var(--text-color);
                            background-color: var(--background-color);
                        }
                        
                        .container {
                            max-width: 1200px;
                            margin: 0 auto;
                            padding: 0 20px;
                        }
                        
                        /* Header */
                        .header {
                            background: rgba(255,255,255,0.95);
                            backdrop-filter: blur(10px);
                            padding: 1rem 0;
                            position: fixed;
                            width: 100%;
                            top: 0;
                            z-index: 1000;
                        }
                        
                        .nav {
                            display: flex;
                            justify-content: space-between;
                            align-items: center;
                        }
                        
                        .nav-links {
                            display: flex;
                            list-style: none;
                            gap: 2rem;
                        }
                        
                        .nav-links a {
                            color: var(--text-color);
                            text-decoration: none;
                            font-weight: 500;
                            transition: color 0.3s;
                        }
                        
                        .nav-links a:hover {
                            color: var(--primary-color);
                        }
                        
                        /* Hero Section */
                        .hero {
                            background: var(--gradient);
                            color: white;
                            padding: 150px 0 100px;
                            text-align: center;
                        }
                        
                        .hero h1 {
                            font-size: 4rem;
                            font-weight: 700;
                            margin-bottom: 1rem;
                        }
                        
                        .hero p {
                            font-size: 1.3rem;
                            margin-bottom: 2rem;
                            opacity: 0.9;
                        }
                        
                        /* Portfolio Grid */
                        .portfolio {
                            padding: 80px 0;
                            background: white;
                        }
                        
                        .section-title {
                            text-align: center;
                            font-size: 2.5rem;
                            margin-bottom: 3rem;
                            color: var(--primary-color);
                        }
                        
                        .portfolio-grid {
                            display: grid;
                            grid-template-columns: repeat(auto-fit, minmax(350px, 1fr));
                            gap: 2rem;
                        }
                        
                        .portfolio-item {
                            background: white;
                            border-radius: 15px;
                            overflow: hidden;
                            box-shadow: 0 10px 30px rgba(0,0,0,0.1);
                            transition: transform 0.3s;
                        }
                        
                        .portfolio-item:hover {
                            transform: translateY(-10px);
                        }
                        
                        .portfolio-image {
                            width: 100%;
                            height: 250px;
                            background: var(--gradient);
                            display: flex;
                            align-items: center;
                            justify-content: center;
                            color: white;
                            font-size: 2rem;
                        }
                        
                        .portfolio-content {
                            padding: 1.5rem;
                        }
                        
                        .portfolio-content h3 {
                            font-size: 1.3rem;
                            margin-bottom: 0.5rem;
                            color: var(--primary-color);
                        }
                        
                        /* About Section */
                        .about {
                            padding: 80px 0;
                            background: #f8f9fa;
                        }
                        
                        .about-content {
                            display: grid;
                            grid-template-columns: 1fr 1fr;
                            gap: 3rem;
                            align-items: center;
                        }
                        
                        /* Contact Section */
                        .contact {
                            padding: 80px 0;
                            background: var(--primary-color);
                            color: white;
                        }
                        
                        .contact-form {
                            max-width: 600px;
                            margin: 0 auto;
                        }
                        
                        .form-group {
                            margin-bottom: 1.5rem;
                        }
                        
                        .form-group input,
                        .form-group textarea {
                            width: 100%;
                            padding: 15px;
                            border: none;
                            border-radius: 8px;
                            font-size: 1rem;
                        }
                        
                        .submit-btn {
                            background: white;
                            color: var(--primary-color);
                            padding: 15px 30px;
                            border: none;
                            border-radius: 8px;
                            font-size: 1.1rem;
                            font-weight: 600;
                            cursor: pointer;
                            transition: transform 0.3s;
                        }
                        
                        .submit-btn:hover {
                            transform: translateY(-2px);
                        }
                        
                        /* Footer */
                        .footer {
                            background: #333;
                            color: white;
                            text-align: center;
                            padding: 2rem 0;
                        }
                        
                        /* Responsive Design */
                        @media (max-width: 768px) {
                            .nav-links {
                                display: none;
                            }
                            
                            .hero h1 {
                                font-size: 2.5rem;
                            }
                            
                            .about-content {
                                grid-template-columns: 1fr;
                            }
                        }
                    </style>
                </head>
                <body>
                    <!-- Header -->
                    <header class="header">
                        <nav class="nav container">
                            <div class="logo">
                                <h2>{{BUSINESS_NAME}}</h2>
                            </div>
                            <ul class="nav-links">
                                <li><a href="#home">Home</a></li>
                                <li><a href="#portfolio">Portfolio</a></li>
                                <li><a href="#about">About</a></li>
                                <li><a href="#contact">Contact</a></li>
                            </ul>
                        </nav>
                    </header>
                    
                    <!-- Hero Section -->
                    <section id="home" class="hero">
                        <div class="container">
                            <h1>{{HERO_TITLE}}</h1>
                            <p>{{HERO_SUBTITLE}}</p>
                        </div>
                    </section>
                    
                    <!-- Portfolio Section -->
                    <section id="portfolio" class="portfolio">
                        <div class="container">
                            <h2 class="section-title">{{PORTFOLIO_TITLE}}</h2>
                            <div class="portfolio-grid">
                                {{PORTFOLIO_CONTENT}}
                            </div>
                        </div>
                    </section>
                    
                    <!-- About Section -->
                    <section id="about" class="about">
                        <div class="container">
                            <div class="about-content">
                                <div>
                                    <h2 class="section-title">{{ABOUT_TITLE}}</h2>
                                    <p>{{ABOUT_CONTENT}}</p>
                                </div>
                                <div>
                                    <img src="{{ABOUT_IMAGE}}" alt="{{BUSINESS_NAME}}" style="width: 100%; border-radius: 15px;">
                                </div>
                            </div>
                        </div>
                    </section>
                    
                    <!-- Contact Section -->
                    <section id="contact" class="contact">
                        <div class="container">
                            <h2 class="section-title">{{CONTACT_TITLE}}</h2>
                            <form class="contact-form">
                                <div class="form-group">
                                    <input type="text" placeholder="Your Name" required>
                                </div>
                                <div class="form-group">
                                    <input type="email" placeholder="Your Email" required>
                                </div>
                                <div class="form-group">
                                    <textarea rows="5" placeholder="Your Message" required></textarea>
                                </div>
                                <button type="submit" class="submit-btn">{{SUBMIT_TEXT}}</button>
                            </form>
                        </div>
                    </section>
                    
                    <!-- Footer -->
                    <footer class="footer">
                        <div class="container">
                            <p>&copy; 2024 {{BUSINESS_NAME}}. All rights reserved.</p>
                        </div>
                    </footer>
                </body>
                </html>
                `,
                placeholders: {
                    "{{BUSINESS_NAME}}": "Business Name",
                    "{{HERO_TITLE}}": "Creative Portfolio",
                    "{{HERO_SUBTITLE}}": "Showcasing Creative Excellence",
                    "{{PORTFOLIO_TITLE}}": "My Work",
                    "{{PORTFOLIO_CONTENT}}": "Portfolio Items",
                    "{{ABOUT_TITLE}}": "About Me",
                    "{{ABOUT_CONTENT}}": "About Content",
                    "{{ABOUT_IMAGE}}": "About Image URL",
                    "{{CONTACT_TITLE}}": "Get In Touch",
                    "{{SUBMIT_TEXT}}": "Send Message",
                    "{{PRIMARY_COLOR}}": "#a29bfe",
                    "{{SECONDARY_COLOR}}": "#6c5ce7",
                    "{{ACCENT_COLOR}}": "#fd79a8",
                    "{{TEXT_COLOR}}": "#2d3436",
                    "{{BACKGROUND_COLOR}}": "#ffffff",
                    "{{GRADIENT}}": "linear-gradient(135deg, #a29bfe 0%, #6c5ce7 100%)"
                }
            },
            "ecommerce-shop": {
                name: "Modern Shop",
                structure: `
                <!DOCTYPE html>
                <html lang="en">
                <head>
                    <meta charset="UTF-8">
                    <meta name="viewport" content="width=device-width, initial-scale=1.0">
                    <title>{{BUSINESS_NAME}} - Online Store</title>
                    <link href="https://fonts.googleapis.com/css2?family=Roboto:wght@300;400;500;700&display=swap" rel="stylesheet">
                    <style>
                        :root {
                            --primary-color: {{PRIMARY_COLOR}};
                            --secondary-color: {{SECONDARY_COLOR}};
                            --accent-color: {{ACCENT_COLOR}};
                            --text-color: {{TEXT_COLOR}};
                            --background-color: {{BACKGROUND_COLOR}};
                        }
                        
                        * {
                            margin: 0;
                            padding: 0;
                            box-sizing: border-box;
                        }
                        
                        body {
                            font-family: 'Roboto', sans-serif;
                            line-height: 1.6;
                            color: var(--text-color);
                            background-color: var(--background-color);
                        }
                        
                        .container {
                            max-width: 1200px;
                            margin: 0 auto;
                            padding: 0 20px;
                        }
                        
                        /* Header */
                        .header {
                            background: white;
                            box-shadow: 0 2px 10px rgba(0,0,0,0.1);
                            padding: 1rem 0;
                            position: fixed;
                            width: 100%;
                            top: 0;
                            z-index: 1000;
                        }
                        
                        .nav {
                            display: flex;
                            justify-content: space-between;
                            align-items: center;
                        }
                        
                        .nav-links {
                            display: flex;
                            list-style: none;
                            gap: 2rem;
                        }
                        
                        .nav-links a {
                            color: var(--text-color);
                            text-decoration: none;
                            font-weight: 500;
                            transition: color 0.3s;
                        }
                        
                        .nav-links a:hover {
                            color: var(--primary-color);
                        }
                        
                        .cart-icon {
                            background: var(--primary-color);
                            color: white;
                            padding: 8px 12px;
                            border-radius: 50%;
                            font-size: 0.9rem;
                        }
                        
                        /* Hero Section */
                        .hero {
                            background: var(--gradient);
                            color: white;
                            padding: 120px 0 80px;
                            text-align: center;
                        }
                        
                        .hero h1 {
                            font-size: 3.5rem;
                            font-weight: 700;
                            margin-bottom: 1rem;
                        }
                        
                        .hero p {
                            font-size: 1.2rem;
                            margin-bottom: 2rem;
                            opacity: 0.9;
                        }
                        
                        .shop-now-btn {
                            background: white;
                            color: var(--primary-color);
                            padding: 15px 30px;
                            border: none;
                            border-radius: 5px;
                            font-size: 1.1rem;
                            font-weight: 600;
                            cursor: pointer;
                            transition: transform 0.3s;
                        }
                        
                        .shop-now-btn:hover {
                            transform: translateY(-2px);
                        }
                        
                        /* Products Section */
                        .products {
                            padding: 80px 0;
                            background: white;
                        }
                        
                        .section-title {
                            text-align: center;
                            font-size: 2.5rem;
                            margin-bottom: 3rem;
                            color: var(--primary-color);
                        }
                        
                        .products-grid {
                            display: grid;
                            grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
                            gap: 2rem;
                        }
                        
                        .product-card {
                            background: white;
                            border-radius: 10px;
                            overflow: hidden;
                            box-shadow: 0 5px 15px rgba(0,0,0,0.1);
                            transition: transform 0.3s;
                        }
                        
                        .product-card:hover {
                            transform: translateY(-5px);
                        }
                        
                        .product-image {
                            width: 100%;
                            height: 200px;
                            background: var(--gradient);
                            display: flex;
                            align-items: center;
                            justify-content: center;
                            color: white;
                            font-size: 1.5rem;
                        }
                        
                        .product-content {
                            padding: 1.5rem;
                        }
                        
                        .product-title {
                            font-size: 1.2rem;
                            font-weight: 600;
                            margin-bottom: 0.5rem;
                            color: var(--primary-color);
                        }
                        
                        .product-price {
                            font-size: 1.3rem;
                            font-weight: 700;
                            color: var(--secondary-color);
                            margin-bottom: 1rem;
                        }
                        
                        .add-to-cart {
                            background: var(--primary-color);
                            color: white;
                            padding: 10px 20px;
                            border: none;
                            border-radius: 5px;
                            font-weight: 600;
                            cursor: pointer;
                            width: 100%;
                            transition: background 0.3s;
                        }
                        
                        .add-to-cart:hover {
                            background: var(--secondary-color);
                        }
                        
                        /* About Section */
                        .about {
                            padding: 80px 0;
                            background: #f8f9fa;
                        }
                        
                        .about-content {
                            display: grid;
                            grid-template-columns: 1fr 1fr;
                            gap: 3rem;
                            align-items: center;
                        }
                        
                        /* Contact Section */
                        .contact {
                            padding: 80px 0;
                            background: var(--primary-color);
                            color: white;
                        }
                        
                        .contact-form {
                            max-width: 600px;
                            margin: 0 auto;
                        }
                        
                        .form-group {
                            margin-bottom: 1.5rem;
                        }
                        
                        .form-group input,
                        .form-group textarea {
                            width: 100%;
                            padding: 12px;
                            border: none;
                            border-radius: 5px;
                            font-size: 1rem;
                        }
                        
                        .submit-btn {
                            background: white;
                            color: var(--primary-color);
                            padding: 15px 30px;
                            border: none;
                            border-radius: 5px;
                            font-size: 1.1rem;
                            font-weight: 600;
                            cursor: pointer;
                        }
                        
                        /* Footer */
                        .footer {
                            background: #333;
                            color: white;
                            text-align: center;
                            padding: 2rem 0;
                        }
                        
                        /* Responsive Design */
                        @media (max-width: 768px) {
                            .nav-links {
                                display: none;
                            }
                            
                            .hero h1 {
                                font-size: 2.5rem;
                            }
                            
                            .about-content {
                                grid-template-columns: 1fr;
                            }
                        }
                    </style>
                </head>
                <body>
                    <!-- Header -->
                    <header class="header">
                        <nav class="nav container">
                            <div class="logo">
                                <h2>{{BUSINESS_NAME}}</h2>
                            </div>
                            <ul class="nav-links">
                                <li><a href="#home">Home</a></li>
                                <li><a href="#products">Products</a></li>
                                <li><a href="#about">About</a></li>
                                <li><a href="#contact">Contact</a></li>
                                <li><a href="#cart" class="cart-icon">🛒</a></li>
                            </ul>
                        </nav>
                    </header>
                    
                    <!-- Hero Section -->
                    <section id="home" class="hero">
                        <div class="container">
                            <h1>{{HERO_TITLE}}</h1>
                            <p>{{HERO_SUBTITLE}}</p>
                            <button class="shop-now-btn">{{CTA_TEXT}}</button>
                        </div>
                    </section>
                    
                    <!-- Products Section -->
                    <section id="products" class="products">
                        <div class="container">
                            <h2 class="section-title">{{PRODUCTS_TITLE}}</h2>
                            <div class="products-grid">
                                {{PRODUCTS_CONTENT}}
                            </div>
                        </div>
                    </section>
                    
                    <!-- About Section -->
                    <section id="about" class="about">
                        <div class="container">
                            <div class="about-content">
                                <div>
                                    <h2 class="section-title">{{ABOUT_TITLE}}</h2>
                                    <p>{{ABOUT_CONTENT}}</p>
                                </div>
                                <div>
                                    <img src="{{ABOUT_IMAGE}}" alt="{{BUSINESS_NAME}}" style="width: 100%; border-radius: 10px;">
                                </div>
                            </div>
                        </div>
                    </section>
                    
                    <!-- Contact Section -->
                    <section id="contact" class="contact">
                        <div class="container">
                            <h2 class="section-title">{{CONTACT_TITLE}}</h2>
                            <form class="contact-form">
                                <div class="form-group">
                                    <input type="text" placeholder="Your Name" required>
                                </div>
                                <div class="form-group">
                                    <input type="email" placeholder="Your Email" required>
                                </div>
                                <div class="form-group">
                                    <textarea rows="5" placeholder="Your Message" required></textarea>
                                </div>
                                <button type="submit" class="submit-btn">{{SUBMIT_TEXT}}</button>
                            </form>
                        </div>
                    </section>
                    
                    <!-- Footer -->
                    <footer class="footer">
                        <div class="container">
                            <p>&copy; 2024 {{BUSINESS_NAME}}. All rights reserved.</p>
                        </div>
                    </footer>
                </body>
                </html>
                `,
                placeholders: {
                    "{{BUSINESS_NAME}}": "Business Name",
                    "{{HERO_TITLE}}": "Welcome to Our Store",
                    "{{HERO_SUBTITLE}}": "Discover Amazing Products",
                    "{{CTA_TEXT}}": "Shop Now",
                    "{{PRODUCTS_TITLE}}": "Featured Products",
                    "{{PRODUCTS_CONTENT}}": "Products Grid",
                    "{{ABOUT_TITLE}}": "About Our Store",
                    "{{ABOUT_CONTENT}}": "About Content",
                    "{{ABOUT_IMAGE}}": "About Image URL",
                    "{{CONTACT_TITLE}}": "Contact Us",
                    "{{SUBMIT_TEXT}}": "Send Message",
                    "{{PRIMARY_COLOR}}": "#00b894",
                    "{{SECONDARY_COLOR}}": "#00cec9",
                    "{{ACCENT_COLOR}}": "#fd79a8",
                    "{{TEXT_COLOR}}": "#2d3436",
                    "{{BACKGROUND_COLOR}}": "#ffffff",
                    "{{GRADIENT}}": "linear-gradient(135deg, #00b894 0%, #00cec9 100%)"
                }
            }
        };
        
        // Get the template structure based on template ID
        const templateStructure = templateStructures[template.id as keyof typeof templateStructures] || templateStructures["business-modern"];
        
        return {
            html: templateStructure.structure,
            placeholders: templateStructure.placeholders,
            name: templateStructure.name
        };
    };

    if (!isLoaded) {
        return (
            <div className="min-h-screen bg-background flex items-center justify-center">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
                    <p className="text-muted-foreground">Loading...</p>
                </div>
            </div>
        );
    }

    const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) => {
        const { name, value, type } = e.target;
        
        if (type === 'checkbox') {
            const checkbox = e.target as HTMLInputElement;
            if (checkbox.checked) {
                setFormData(prev => ({
                    ...prev,
                    features: [...prev.features, value]
                }));
            } else {
                setFormData(prev => ({
                    ...prev,
                    features: prev.features.filter(f => f !== value)
                }));
            }
        } else {
            setFormData(prev => ({
                ...prev,
                [name]: value
            }));
        }
    };

    const handleMultiPageToggle = () => {
        setFormData(prev => ({
            ...prev,
            isMultiPage: !prev.isMultiPage
        }));
    };

    const handlePageToggle = (page: string) => {
        setFormData(prev => ({
            ...prev,
            pages: prev.pages.includes(page) 
                ? prev.pages.filter(p => p !== page)
                : [...prev.pages, page]
        }));
    };

    const handleFeatureToggle = (feature: string) => {
        setFormData(prev => ({
            ...prev,
            features: prev.features.includes(feature)
                ? prev.features.filter(f => f !== feature)
                : [...prev.features, feature]
        }));
    };

    // Business Intelligence Helper Functions
    const analyzeTargetAudience = (websiteType: string, description: string) => {
        const audienceMap = {
            business: "B2B professionals, decision-makers, and corporate clients",
            portfolio: "Creative professionals, potential clients, and industry peers",
            ecommerce: "Online shoppers, value-conscious consumers, and mobile users",
            personal: "Professional network, potential collaborators, and industry peers",
            blog: "Industry professionals, thought leaders, and engaged readers",
            landing: "High-intent visitors, decision-makers, and conversion-focused users",
            restaurant: "Food enthusiasts, local customers, and experience-seekers",
            agency: "Business owners, marketing professionals, and growth-focused clients",
            consulting: "C-level executives, business owners, and strategic decision-makers",
            'real-estate': "Property buyers, sellers, and real estate investors",
            healthcare: "Patients, healthcare professionals, and wellness seekers",
            education: "Students, parents, and lifelong learners",
            nonprofit: "Donors, volunteers, and community supporters",
            fitness: "Health-conscious individuals, fitness enthusiasts, and wellness seekers"
        };
        
        return audienceMap[websiteType as keyof typeof audienceMap] || "General audience";
    };

    const analyzeCompetitors = async (businessName: string, websiteType: string) => {
        // This would integrate with competitive analysis APIs
        const competitorInsights = {
            business: ["Focus on ROI and measurable results", "Emphasize expertise and credibility", "Highlight client testimonials"],
            portfolio: ["Showcase creative process", "Highlight unique style", "Demonstrate technical skills"],
            ecommerce: ["Trust signals and security", "Product quality and reviews", "Fast shipping and returns"],
            personal: ["Authentic storytelling", "Professional achievements", "Personal brand development"]
        };
        
        return competitorInsights[websiteType as keyof typeof competitorInsights] || [];
    };

    const getMarketTrends = (websiteType: string) => {
        const trends = {
            business: ["AI integration", "Remote work solutions", "Digital transformation", "Sustainability focus"],
            portfolio: ["Interactive portfolios", "Video content", "Social media integration", "Minimalist design"],
            ecommerce: ["Mobile-first shopping", "Social commerce", "Sustainability", "Personalization"],
            personal: ["Authentic branding", "Video content", "Social proof", "Storytelling"]
        };
        
        return trends[websiteType as keyof typeof trends] || ["Digital innovation", "User experience", "Mobile optimization"];
    };

    const getConversionStrategies = (websiteType: string) => {
        const strategies = {
            business: ["Clear value proposition", "Social proof", "Free consultations", "Case studies"],
            portfolio: ["Portfolio showcases", "Client testimonials", "Process transparency", "Contact forms"],
            ecommerce: ["Product reviews", "Trust badges", "Free shipping", "Easy checkout"],
            personal: ["Personal story", "Professional achievements", "Contact information", "Social links"]
        };
        
        return strategies[websiteType as keyof typeof strategies] || ["Clear CTAs", "Trust signals", "Value demonstration"];
    };

    const generateSuperiorAIContent = async (data: any) => {
        const { websiteName, websiteType, description, features } = data;
        
        // Create cache key for this specific request
        const cacheKey = `${websiteName}-${websiteType}-${description}-${features.join(',')}`;
        
        // Check cache first
        if (aiContentCache.has(cacheKey)) {
            console.log('Using cached AI content');
            return aiContentCache.get(cacheKey);
        }
        
        // Enhanced randomization for more unique content
        const businessName = websiteName.trim();
        const businessWords = businessName.split(' ').filter((word: string) => word.length > 2);
        const businessTheme = businessWords.length > 0 ? businessWords[Math.floor(Math.random() * businessWords.length)] : 'excellence';
        
        const tones = {
            professional: ['sophisticated', 'trustworthy', 'reliable', 'expert', 'premium'],
            casual: ['friendly', 'approachable', 'welcoming', 'easy-going', 'relaxed'],
            luxury: ['premium', 'exclusive', 'sophisticated', 'refined', 'elegant'],
            modern: ['innovative', 'cutting-edge', 'contemporary', 'progressive', 'dynamic'],
            energetic: ['vibrant', 'passionate', 'enthusiastic', 'motivating', 'inspiring'],
            creative: ['artistic', 'imaginative', 'innovative', 'expressive', 'unique'],
            corporate: ['strategic', 'professional', 'structured', 'systematic', 'organized'],
            boutique: ['personalized', 'curated', 'specialized', 'handcrafted', 'unique']
        };
        
        const randomToneCategory = Object.keys(tones)[Math.floor(Math.random() * Object.keys(tones).length)];
        const randomTone = tones[randomToneCategory as keyof typeof tones][Math.floor(Math.random() * 5)];
        
        const styles = {
            minimalist: ['clean', 'simple', 'uncluttered', 'focused', 'essential'],
            bold: ['confident', 'strong', 'assertive', 'powerful', 'impactful'],
            elegant: ['refined', 'graceful', 'sophisticated', 'polished', 'distinguished'],
            creative: ['artistic', 'imaginative', 'expressive', 'innovative', 'original'],
            corporate: ['professional', 'structured', 'systematic', 'organized', 'methodical'],
            artistic: ['expressive', 'creative', 'visual', 'aesthetic', 'beautiful'],
            dynamic: ['energetic', 'vibrant', 'lively', 'active', 'engaging'],
            refined: ['polished', 'sophisticated', 'elegant', 'cultured', 'distinguished']
        };
        
        const randomStyleCategory = Object.keys(styles)[Math.floor(Math.random() * Object.keys(styles).length)];
        const randomStyle = styles[randomStyleCategory as keyof typeof styles][Math.floor(Math.random() * 5)];
        
        // Industry-specific content strategies
        const industryStrategies = {
            business: {
                focus: "B2B solutions and corporate credibility",
                keywords: ["expertise", "reliability", "results", "professional", "solutions"],
                tone: "professional",
                valueProps: ["measurable results", "expert guidance", "proven track record"]
            },
            portfolio: {
                focus: "creative work and artistic vision",
                keywords: ["creativity", "innovation", "artistic", "unique", "vision"],
                tone: "creative",
                valueProps: ["unique style", "creative process", "artistic achievements"]
            },
            blog: {
                focus: "thought leadership and community building",
                keywords: ["insights", "knowledge", "community", "engagement", "stories"],
                tone: "casual",
                valueProps: ["valuable insights", "engaging content", "community building"]
            },
            ecommerce: {
                focus: "shopping experience and customer trust",
                keywords: ["quality", "convenience", "trust", "shopping", "products"],
                tone: "friendly",
                valueProps: ["quality products", "secure shopping", "excellent service"]
            },
            personal: {
                focus: "personal story and authentic connection",
                keywords: ["authentic", "personal", "story", "journey", "experience"],
                tone: "casual",
                valueProps: ["personal story", "authentic connection", "unique journey"]
            },
            landing: {
                focus: "conversion and clear value proposition",
                keywords: ["results", "transformation", "solutions", "action", "impact"],
                tone: "energetic",
                valueProps: ["clear value", "quick results", "transformation"]
            },
            restaurant: {
                focus: "culinary excellence and dining experience",
                keywords: ["taste", "ambiance", "experience", "culinary", "dining"],
                tone: "luxury",
                valueProps: ["culinary excellence", "memorable dining", "fresh ingredients"]
            },
            agency: {
                focus: "creative solutions and client results",
                keywords: ["creative", "solutions", "results", "innovation", "strategy"],
                tone: "creative",
                valueProps: ["creative solutions", "measurable results", "innovative approach"]
            },
            consulting: {
                focus: "strategic expertise and business transformation",
                keywords: ["strategy", "expertise", "transformation", "growth", "consulting"],
                tone: "professional",
                valueProps: ["strategic expertise", "business transformation", "measurable impact"]
            },
            'real-estate': {
                focus: "property expertise and client trust",
                keywords: ["property", "expertise", "trust", "market", "transactions"],
                tone: "professional",
                valueProps: ["property expertise", "client trust", "seamless transactions"]
            },
            healthcare: {
                focus: "patient care and wellness outcomes",
                keywords: ["care", "wellness", "health", "compassionate", "outcomes"],
                tone: "professional",
                valueProps: ["compassionate care", "health improvement", "wellness outcomes"]
            },
            education: {
                focus: "learning excellence and student success",
                keywords: ["learning", "education", "success", "knowledge", "growth"],
                tone: "casual",
                valueProps: ["learning excellence", "student success", "educational innovation"]
            },
            nonprofit: {
                focus: "social impact and community service",
                keywords: ["impact", "community", "service", "change", "mission"],
                tone: "energetic",
                valueProps: ["social impact", "community service", "positive change"]
            },
            fitness: {
                focus: "health transformation and wellness goals",
                keywords: ["fitness", "health", "transformation", "wellness", "goals"],
                tone: "energetic",
                valueProps: ["health transformation", "wellness goals", "fitness motivation"]
            },
            technology: {
                focus: "innovation and technical expertise",
                keywords: ["innovation", "technology", "expertise", "digital", "solutions"],
                tone: "modern",
                valueProps: ["cutting-edge solutions", "technical excellence", "digital innovation"]
            },
            creative: {
                focus: "artistic vision and creative excellence",
                keywords: ["creative", "artistic", "vision", "design", "innovation"],
                tone: "creative",
                valueProps: ["artistic vision", "creative excellence", "unique style"]
            },
            legal: {
                focus: "legal expertise and client advocacy",
                keywords: ["legal", "expertise", "advocacy", "protection", "trust"],
                tone: "professional",
                valueProps: ["legal expertise", "client advocacy", "professional service"]
            },
            finance: {
                focus: "financial planning and wealth management",
                keywords: ["financial", "planning", "wealth", "security", "trust"],
                tone: "professional",
                valueProps: ["financial planning", "wealth management", "financial security"]
            },
            travel: {
                focus: "adventure and travel experiences",
                keywords: ["adventure", "travel", "experiences", "exploration", "discovery"],
                tone: "energetic",
                valueProps: ["amazing destinations", "unforgettable experiences", "travel expertise"]
            }
        };
        
        const strategy = industryStrategies[websiteType as keyof typeof industryStrategies] || industryStrategies.business;
        
        // Create highly specific and personalized prompts
        const personalizedPrompts = {
            business: [
                `Create content for "${businessName}" - a professional ${websiteType} business. Focus on ${strategy.focus}. Use keywords like ${strategy.keywords.join(', ')}. Make it feel like a real, established business with ${randomTone} tone and ${randomStyle} style.`,
                `Generate content for "${businessName}" - a ${websiteType} company that emphasizes ${strategy.valueProps.join(', ')}. Use a ${randomTone} approach with ${randomStyle} presentation.`,
                `Write content for "${businessName}" - a ${websiteType} service provider known for ${strategy.valueProps[0]}. Incorporate ${strategy.keywords[0]} and ${strategy.keywords[1]} naturally.`
            ],
            portfolio: [
                `Create content for "${businessName}" - a creative portfolio showcasing ${strategy.valueProps.join(', ')}. Use ${randomTone} language with ${randomStyle} presentation.`,
                `Generate content for "${businessName}" - an artistic portfolio highlighting ${strategy.focus}. Incorporate ${strategy.keywords.join(', ')} naturally.`,
                `Write content for "${businessName}" - a creative professional's portfolio emphasizing ${strategy.valueProps[0]} and ${strategy.valueProps[1]}.`
            ],
            blog: [
                `Create content for "${businessName}" - a ${websiteType} blog focused on ${strategy.focus}. Use ${randomTone} tone with ${randomStyle} style.`,
                `Generate content for "${businessName}" - a blog that provides ${strategy.valueProps.join(', ')}. Incorporate ${strategy.keywords.join(', ')} naturally.`,
                `Write content for "${businessName}" - a ${websiteType} blog emphasizing ${strategy.valueProps[0]} and community engagement.`
            ],
            ecommerce: [
                `Create content for "${businessName}" - an ${websiteType} store offering ${strategy.valueProps.join(', ')}. Use ${randomTone} tone with ${randomStyle} presentation.`,
                `Generate content for "${businessName}" - a shopping destination focused on ${strategy.focus}. Incorporate ${strategy.keywords.join(', ')} naturally.`,
                `Write content for "${businessName}" - an ${websiteType} platform emphasizing ${strategy.valueProps[0]} and customer satisfaction.`
            ],
            personal: [
                `Create content for "${businessName}" - a personal ${websiteType} website sharing ${strategy.valueProps.join(', ')}. Use ${randomTone} tone with ${randomStyle} style.`,
                `Generate content for "${businessName}" - a personal brand focused on ${strategy.focus}. Incorporate ${strategy.keywords.join(', ')} naturally.`,
                `Write content for "${businessName}" - a personal ${websiteType} site emphasizing ${strategy.valueProps[0]} and authentic connection.`
            ],
            landing: [
                `Create content for "${businessName}" - a ${websiteType} landing page focused on ${strategy.focus}. Use ${randomTone} tone with ${randomStyle} presentation.`,
                `Generate content for "${businessName}" - a conversion-focused ${websiteType} page emphasizing ${strategy.valueProps.join(', ')}.`,
                `Write content for "${businessName}" - a ${websiteType} landing page highlighting ${strategy.valueProps[0]} and clear value proposition.`
            ],
            restaurant: [
                `Create content for "${businessName}" - a ${websiteType} restaurant offering ${strategy.valueProps.join(', ')}. Use ${randomTone} tone with ${randomStyle} style.`,
                `Generate content for "${businessName}" - a dining destination focused on ${strategy.focus}. Incorporate ${strategy.keywords.join(', ')} naturally.`,
                `Write content for "${businessName}" - a ${websiteType} restaurant emphasizing ${strategy.valueProps[0]} and memorable dining experiences.`
            ],
            agency: [
                `Create content for "${businessName}" - a ${websiteType} agency delivering ${strategy.valueProps.join(', ')}. Use ${randomTone} tone with ${randomStyle} presentation.`,
                `Generate content for "${businessName}" - a creative agency focused on ${strategy.focus}. Incorporate ${strategy.keywords.join(', ')} naturally.`,
                `Write content for "${businessName}" - a ${websiteType} agency emphasizing ${strategy.valueProps[0]} and innovative solutions.`
            ],
            consulting: [
                `Create content for "${businessName}" - a ${websiteType} consulting firm providing ${strategy.valueProps.join(', ')}. Use ${randomTone} tone with ${randomStyle} style.`,
                `Generate content for "${businessName}" - a strategic consultancy focused on ${strategy.focus}. Incorporate ${strategy.keywords.join(', ')} naturally.`,
                `Write content for "${businessName}" - a ${websiteType} consulting firm emphasizing ${strategy.valueProps[0]} and business transformation.`
            ],
            'real-estate': [
                `Create content for "${businessName}" - a ${websiteType} real estate service offering ${strategy.valueProps.join(', ')}. Use ${randomTone} tone with ${randomStyle} presentation.`,
                `Generate content for "${businessName}" - a property service focused on ${strategy.focus}. Incorporate ${strategy.keywords.join(', ')} naturally.`,
                `Write content for "${businessName}" - a ${websiteType} real estate firm emphasizing ${strategy.valueProps[0]} and client trust.`
            ],
            healthcare: [
                `Create content for "${businessName}" - a ${websiteType} healthcare provider offering ${strategy.valueProps.join(', ')}. Use ${randomTone} tone with ${randomStyle} style.`,
                `Generate content for "${businessName}" - a healthcare service focused on ${strategy.focus}. Incorporate ${strategy.keywords.join(', ')} naturally.`,
                `Write content for "${businessName}" - a ${websiteType} healthcare provider emphasizing ${strategy.valueProps[0]} and patient care.`
            ],
            education: [
                `Create content for "${businessName}" - an ${websiteType} educational institution providing ${strategy.valueProps.join(', ')}. Use ${randomTone} tone with ${randomStyle} presentation.`,
                `Generate content for "${businessName}" - an education service focused on ${strategy.focus}. Incorporate ${strategy.keywords.join(', ')} naturally.`,
                `Write content for "${businessName}" - an ${websiteType} educational provider emphasizing ${strategy.valueProps[0]} and student success.`
            ],
            nonprofit: [
                `Create content for "${businessName}" - a ${websiteType} nonprofit organization delivering ${strategy.valueProps.join(', ')}. Use ${randomTone} tone with ${randomStyle} style.`,
                `Generate content for "${businessName}" - a community service focused on ${strategy.focus}. Incorporate ${strategy.keywords.join(', ')} naturally.`,
                `Write content for "${businessName}" - a ${websiteType} nonprofit emphasizing ${strategy.valueProps[0]} and social impact.`
            ],
            fitness: [
                `Create content for "${businessName}" - a ${websiteType} fitness service offering ${strategy.valueProps.join(', ')}. Use ${randomTone} tone with ${randomStyle} presentation.`,
                `Generate content for "${businessName}" - a wellness service focused on ${strategy.focus}. Incorporate ${strategy.keywords.join(', ')} naturally.`,
                `Write content for "${businessName}" - a ${websiteType} fitness provider emphasizing ${strategy.valueProps[0]} and health transformation.`
            ],
            technology: [
                `Create content for "${businessName}" - a ${websiteType} technology company delivering ${strategy.valueProps.join(', ')}. Use ${randomTone} tone with ${randomStyle} style.`,
                `Generate content for "${businessName}" - a tech company focused on ${strategy.focus}. Incorporate ${strategy.keywords.join(', ')} naturally.`,
                `Write content for "${businessName}" - a ${websiteType} technology firm emphasizing ${strategy.valueProps[0]} and innovation.`
            ],
            creative: [
                `Create content for "${businessName}" - a ${websiteType} creative studio offering ${strategy.valueProps.join(', ')}. Use ${randomTone} tone with ${randomStyle} presentation.`,
                `Generate content for "${businessName}" - a creative service focused on ${strategy.focus}. Incorporate ${strategy.keywords.join(', ')} naturally.`,
                `Write content for "${businessName}" - a ${websiteType} creative studio emphasizing ${strategy.valueProps[0]} and artistic vision.`
            ],
            legal: [
                `Create content for "${businessName}" - a ${websiteType} legal service providing ${strategy.valueProps.join(', ')}. Use ${randomTone} tone with ${randomStyle} style.`,
                `Generate content for "${businessName}" - a legal service focused on ${strategy.focus}. Incorporate ${strategy.keywords.join(', ')} naturally.`,
                `Write content for "${businessName}" - a ${websiteType} legal firm emphasizing ${strategy.valueProps[0]} and client advocacy.`
            ],
            finance: [
                `Create content for "${businessName}" - a ${websiteType} financial service offering ${strategy.valueProps.join(', ')}. Use ${randomTone} tone with ${randomStyle} style.`,
                `Generate content for "${businessName}" - a financial service focused on ${strategy.focus}. Incorporate ${strategy.keywords.join(', ')} naturally.`,
                `Write content for "${businessName}" - a ${websiteType} financial firm emphasizing ${strategy.valueProps[0]} and wealth management.`
            ],
            travel: [
                `Create content for "${businessName}" - a ${websiteType} travel service offering ${strategy.valueProps.join(', ')}. Use ${randomTone} tone with ${randomStyle} style.`,
                `Generate content for "${businessName}" - a travel service focused on ${strategy.focus}. Incorporate ${strategy.keywords.join(', ')} naturally.`,
                `Write content for "${businessName}" - a ${websiteType} travel provider emphasizing ${strategy.valueProps[0]} and adventure.`
            ]
        };
        
        const specificPrompts = personalizedPrompts[websiteType as keyof typeof personalizedPrompts] || personalizedPrompts.business;
        const selectedPrompt = specificPrompts[Math.floor(Math.random() * specificPrompts.length)];
        
        // Enhanced prompt with better structure and examples
        const enhancedPrompt = ENHANCED_PROMPTS[websiteType as keyof typeof ENHANCED_PROMPTS] || ENHANCED_PROMPTS.business;
        
        const prompt = `You are ${enhancedPrompt.system}

BUSINESS DETAILS:
- Name: "${businessName}"
- Type: ${websiteType}
- Description: ${description}
- Features: ${features.join(', ')}

TONE & STYLE: ${randomTone} tone with ${randomStyle} style

EXAMPLES OF GREAT TITLES:
${enhancedPrompt.examples.join('\n')}

TASK: Create compelling website content for "${businessName}" that feels authentic and conversion-focused.

REQUIREMENTS:
✅ Make content specific to "${businessName}" - avoid generic templates
✅ Use ${randomTone} tone and ${randomStyle} style consistently
✅ Include business name naturally throughout
✅ Focus on conversion and value proposition
✅ Use industry-specific terminology
✅ Create emotional connection with target audience

OUTPUT FORMAT (JSON only):
{
  "heroTitle": "Compelling title with business name",
  "heroSubtitle": "Engaging subtitle that captures essence",
  "heroDescription": "2-3 sentences that feel personal and specific",
  "features": [
    {"title": "Feature 1", "description": "Benefit-focused description"},
    {"title": "Feature 2", "description": "Benefit-focused description"},
    {"title": "Feature 3", "description": "Benefit-focused description"}
  ],
  "ctaText": "Action-oriented call-to-action",
  "tagline": "Professional tagline with business name",
  "metaDescription": "SEO-optimized meta description (150-160 chars)",
  "keywords": "SEO keywords separated by commas"
}

IMPORTANT: Respond with ONLY valid JSON. No additional text or explanations.`;

        // Optimized API call with retry logic and better error handling
        const makeApiCall = async (model: string, retryCount = 0): Promise<any> => {
            try {
                setGenerationStatus(`Generating with ${model}${retryCount > 0 ? ` (attempt ${retryCount + 1})` : ''}...`);
                
                const apiUrl = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent`;
                const response = await fetch(`${apiUrl}?key=${GEMINI_API_KEY}`, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                    },
                    body: JSON.stringify({
                        contents: [{
                            parts: [{
                                text: prompt
                            }]
                        }],
                        generationConfig: {
                            temperature: 0.7,
                            topK: 40,
                            topP: 0.95,
                            maxOutputTokens: 2048,
                        }
                    })
                });

                if (!response.ok) {
                    throw new Error(`API call failed with status ${response.status}`);
                }

                const result = await response.json();
                
                if (result.candidates && result.candidates[0] && result.candidates[0].content) {
                    const aiContent = result.candidates[0].content.parts[0].text;
                    
                    // Clean the response text
                    const cleanedContent = aiContent.replace(/```json\n?|\n?```/g, '').trim();
                    
                    try {
                        const parsedContent = JSON.parse(cleanedContent);
                        
                        // Validate the parsed content
                        if (validateContent(parsedContent)) {
                            console.log('Successfully generated AI content:', parsedContent);
                            setGenerationStatus(`✅ Generated successfully with ${model}!`);
                            
                            // Cache the successful result
                            aiContentCache.set(cacheKey, parsedContent);
                            
                            return parsedContent;
                        } else {
                            throw new Error('Invalid content structure');
                        }
                    } catch (parseError) {
                        console.log("Failed to parse AI response:", cleanedContent);
                        throw new Error('JSON parsing failed');
                    }
                } else {
                    throw new Error('No content in API response');
                }
            } catch (error) {
                console.error(`Error with ${model}:`, error);
                
                // Retry logic for transient errors
                const errorMessage = error instanceof Error ? error.message : String(error);
                if (retryCount < 2 && (errorMessage.includes('rate limit') || errorMessage.includes('timeout'))) {
                    await new Promise(resolve => setTimeout(resolve, 1000 * (retryCount + 1)));
                    return makeApiCall(model, retryCount + 1);
                }
                
                throw error;
            }
        };

        // Try models with optimized strategy
        for (const model of GEMINI_MODELS) {
            try {
                const result = await makeApiCall(model);
                return result;
            } catch (error) {
                console.error(`Model ${model} failed:`, error);
                setGenerationStatus(`${model} failed, trying next...`);
                continue;
            }
        }
        
        // If all models fail, use improved default content with more variety
        console.log('All Gemini models failed, using improved default content');
        setGenerationStatus('All AI models failed, using improved default content');
        
        const fallbackContent = generateImprovedDefaultContent(websiteType, websiteName, description, features, randomTone, randomStyle);
        
        // Cache the fallback content
        aiContentCache.set(cacheKey, fallbackContent);
        
        return fallbackContent;
    };

    // Content quality enhancement function
    const enhanceContentQuality = (content: any, businessName: string, websiteType: string) => {
        // Ensure business name is properly integrated
        if (!content.heroTitle.includes(businessName)) {
            content.heroTitle = `${businessName}: ${content.heroTitle}`;
        }
        
        // Enhance meta description for SEO
        if (content.metaDescription && content.metaDescription.length < 100) {
            content.metaDescription = `${content.metaDescription} ${businessName} provides ${websiteType} services with excellence and innovation.`;
        }
        
        // Ensure features are benefit-focused
        content.features = content.features.map((feature: any) => ({
            ...feature,
            description: feature.description.replace(/^We /, `${businessName} `)
        }));
        
        return content;
    };

    // Content validation function
    const validateContent = (content: any): boolean => {
        const requiredFields = ['heroTitle', 'heroSubtitle', 'heroDescription', 'features', 'ctaText', 'tagline'];
        
        for (const field of requiredFields) {
            if (!content[field]) {
                console.error(`Missing required field: ${field}`);
                return false;
            }
        }
        
        if (!Array.isArray(content.features) || content.features.length < 3) {
            console.error('Invalid features array');
            return false;
        }
        
        for (const feature of content.features) {
            if (!feature.title || !feature.description) {
                console.error('Invalid feature structure');
                return false;
            }
        }
        
        return true;
    };

    const generateImprovedDefaultContent = (type: string, name: string, description: string, features: string[], tone: string, style: string) => {
        const businessName = name.trim();
        const businessWords = businessName.split(' ').filter((word: string) => word.length > 2);
        const primaryWord = businessWords.length > 0 ? businessWords[0] : 'Excellence';
        const secondaryWord = businessWords.length > 1 ? businessWords[1] : 'Solutions';
        
        const industrySpecificContent = {
            business: {
                titles: [
                    `Welcome to ${businessName}`,
                    `${businessName} - Professional Excellence`,
                    `${businessName} - Your Business Partner`,
                    `${businessName} - Strategic Solutions`
                ],
                subtitles: [
                    "Professional Business Solutions",
                    "Strategic Business Excellence",
                    "Your Trusted Business Partner",
                    "Comprehensive Business Solutions"
                ],
                descriptions: [
                    `${businessName} delivers exceptional business solutions tailored to your unique needs. Our expert team combines ${tone} expertise with ${style} innovation to drive your business forward and achieve measurable results.`,
                    `At ${businessName}, we provide comprehensive business services that transform challenges into opportunities. With our ${tone} approach and ${style} methodology, we help businesses like yours thrive in today's competitive market.`,
                    `${businessName} is your dedicated partner for business growth and success. Our ${tone} team brings ${style} solutions to every project, ensuring your business reaches its full potential.`
                ],
                features: [
                    { title: "Strategic Consulting", description: "Expert guidance to align your business goals with actionable strategies and measurable outcomes." },
                    { title: "Professional Services", description: "Comprehensive business solutions delivered with excellence and attention to detail." },
                    { title: "Results-Driven Approach", description: "Proven methodologies that deliver tangible results and drive business growth." }
                ],
                ctaTexts: [
                    `Let's discuss how ${businessName} can transform your business.`,
                    `Ready to partner with ${businessName} for your success?`,
                    `Discover how ${businessName} can drive your business forward.`
                ],
                taglines: [
                    `${businessName} - Your trusted business partner`,
                    `${businessName} - Strategic excellence in business`,
                    `${businessName} - Professional solutions, proven results`
                ]
            },
            portfolio: {
                titles: [
                    `${businessName} - Creative Portfolio`,
                    `${businessName} - Artistic Excellence`,
                    `${businessName} - Creative Showcase`,
                    `${businessName} - Design Portfolio`
                ],
                subtitles: [
                    "Showcasing Creative Excellence",
                    "Artistic Vision & Innovation",
                    "Creative Portfolio & Design",
                    "Artistic Excellence & Innovation"
                ],
                descriptions: [
                    `${businessName} showcases creative excellence through innovative design and artistic vision. Each project reflects our ${tone} approach and ${style} creativity, delivering unique solutions that inspire and engage.`,
                    `Explore ${businessName}'s portfolio of creative work and artistic achievements. Our ${tone} design philosophy and ${style} approach create memorable experiences that stand out in today's visual landscape.`,
                    `${businessName} presents a collection of creative projects that demonstrate artistic excellence and innovative thinking. Our ${tone} style and ${style} methodology produce results that exceed expectations.`
                ],
                features: [
                    { title: "Creative Design", description: "Innovative design solutions that capture your vision and create lasting impressions." },
                    { title: "Artistic Vision", description: "Unique artistic direction that transforms ideas into compelling visual experiences." },
                    { title: "Design Excellence", description: "Exceptional design work that combines creativity with strategic thinking." }
                ],
                ctaTexts: [
                    `Ready to collaborate with ${businessName} on your next creative project?`,
                    `Let's create something extraordinary together with ${businessName}.`,
                    `Start your creative journey with ${businessName} today.`
                ],
                taglines: [
                    `${businessName} - Creative excellence in every project`,
                    `${businessName} - Artistic vision, innovative design`,
                    `${businessName} - Creative solutions that inspire`
                ]
            },
            blog: {
                titles: [
                    `${businessName} - Insights & Stories`,
                    `${businessName} - Thought Leadership`,
                    `${businessName} - Knowledge & Insights`,
                    `${businessName} - Engaging Content`
                ],
                subtitles: [
                    "Insights and Stories That Matter",
                    "Thought Leadership & Community",
                    "Knowledge Sharing & Engagement",
                    "Valuable Insights & Perspectives"
                ],
                descriptions: [
                    `${businessName} delivers thought-provoking content and valuable insights that inspire and inform. Our ${tone} approach and ${style} storytelling create engaging experiences that build meaningful connections with our audience.`,
                    `Discover ${businessName}'s collection of insights, stories, and perspectives that matter. With our ${tone} voice and ${style} presentation, we share knowledge that empowers and enlightens our community.`,
                    `${businessName} provides engaging content that combines expertise with accessibility. Our ${tone} style and ${style} approach make complex topics approachable and valuable for our readers.`
                ],
                features: [
                    { title: "Expert Insights", description: "In-depth analysis and expert perspectives on topics that matter to our community." },
                    { title: "Engaging Stories", description: "Compelling narratives that connect, inspire, and provide valuable takeaways." },
                    { title: "Community Building", description: "Fostering meaningful connections through shared knowledge and experiences." }
                ],
                ctaTexts: [
                    `Join ${businessName}'s community of engaged readers and thinkers.`,
                    `Subscribe to ${businessName} for insights that inspire and inform.`,
                    `Stay connected with ${businessName} for valuable perspectives and stories.`
                ],
                taglines: [
                    `${businessName} - Insights that inspire and inform`,
                    `${businessName} - Thought leadership that matters`,
                    `${businessName} - Knowledge sharing, community building`
                ]
            },
            ecommerce: {
                titles: [
                    `${businessName} - Quality Products`,
                    `${businessName} - Premium Shopping`,
                    `${businessName} - Curated Collection`,
                    `${businessName} - Exceptional Products`
                ],
                subtitles: [
                    "Quality Products, Exceptional Service",
                    "Premium Shopping Experience",
                    "Curated Collection & Service",
                    "Quality Products & Service"
                ],
                descriptions: [
                    `${businessName} offers a carefully curated collection of premium products with exceptional service. Our ${tone} approach and ${style} presentation ensure a shopping experience that exceeds expectations.`,
                    `Discover ${businessName}'s selection of quality products backed by outstanding customer service. With our ${tone} standards and ${style} presentation, we make shopping both enjoyable and rewarding.`,
                    `${businessName} provides a premium shopping experience with products that meet the highest standards. Our ${tone} service and ${style} approach create lasting customer relationships.`
                ],
                features: [
                    { title: "Premium Products", description: "Carefully selected high-quality products that meet our exacting standards." },
                    { title: "Exceptional Service", description: "Outstanding customer support that makes every interaction memorable." },
                    { title: "Secure Shopping", description: "Safe and reliable shopping experience with trusted payment processing." }
                ],
                ctaTexts: [
                    `Start shopping ${businessName}'s premium collection today.`,
                    `Explore ${businessName}'s curated selection of quality products.`,
                    `Experience ${businessName}'s exceptional shopping service.`
                ],
                taglines: [
                    `${businessName} - Quality products, exceptional service`,
                    `${businessName} - Premium shopping experience`,
                    `${businessName} - Curated quality, outstanding service`
                ]
            },
            personal: {
                titles: [
                    `Hi, I'm ${businessName.split(' ')[0]}`,
                    `${businessName} - Personal Portfolio`,
                    `${businessName} - Personal Brand`,
                    `${businessName} - Professional Journey`
                ],
                subtitles: [
                    "Personal Website and Portfolio",
                    "Professional Journey & Achievements",
                    "Personal Brand & Portfolio",
                    "Professional Story & Experience"
                ],
                descriptions: [
                    `Welcome to ${businessName}'s personal space where I share my journey, projects, and experiences. With a ${tone} approach and ${style} presentation, I provide an authentic glimpse into my professional world.`,
                    `${businessName} represents my personal brand and professional journey. Through ${tone} storytelling and ${style} design, I share insights, achievements, and the experiences that shape my work.`,
                    `Explore ${businessName}'s personal portfolio showcasing my skills, projects, and professional growth. My ${tone} style and ${style} approach reflect my commitment to excellence and innovation.`
                ],
                features: [
                    { title: "Professional Journey", description: "My career path, achievements, and the experiences that define my expertise." },
                    { title: "Project Portfolio", description: "A showcase of my best work, creative process, and professional achievements." },
                    { title: "Personal Brand", description: "My unique perspective, values, and the authentic story behind my work." }
                ],
                ctaTexts: [
                    `Let's connect and explore opportunities to work together.`,
                    `Ready to collaborate on something amazing with ${businessName}?`,
                    `Get in touch to discuss how we can create something extraordinary.`
                ],
                taglines: [
                    `${businessName} - Personal brand, professional excellence`,
                    `${businessName} - Authentic storytelling, professional growth`,
                    `${businessName} - Personal journey, professional impact`
                ]
            }
        };
        
        const content = industrySpecificContent[type as keyof typeof industrySpecificContent] || industrySpecificContent.business;
        
        const randomIndex = Math.floor(Math.random() * 3);
        
        return {
            heroTitle: content.titles[randomIndex],
            heroSubtitle: content.subtitles[randomIndex],
            heroDescription: content.descriptions[randomIndex],
            features: content.features,
            ctaText: content.ctaTexts[randomIndex],
            tagline: content.taglines[randomIndex]
        };
    };

    // Enhanced HTML generation with performance optimization, accessibility, and business intelligence
    const generateEnhancedWebsiteHTML = async (data: any) => {
        const { websiteName, websiteType, description, features, template, colorScheme, selectedTemplateId, isMultiPage, pages, generateMultipleFiles, separateFiles } = data;
        
        // Generate superior AI content with business intelligence
        const aiContent = await generateSuperiorAIContent(data);
        
        // Enhance content quality with accessibility and SEO
        const enhancedContent = enhanceContentQuality(aiContent, websiteName, websiteType);
        
        // Generate business intelligence data
        const businessIntelligence = {
            targetAudience: analyzeTargetAudience(websiteType, description),
            marketTrends: getMarketTrends(websiteType),
            conversionStrategies: getConversionStrategies(websiteType),
            performanceMetrics: {
                targetLCP: '< 2.5s',
                targetFID: '< 100ms',
                targetCLS: '< 0.1',
                targetTTFB: '< 600ms'
            }
        };
        
        // Generate accessibility compliance data
        const accessibilityData = {
            wcagLevel: 'AA',
            complianceFeatures: ACCESSIBILITY_FEATURES,
            testingTools: ['axe-core', 'lighthouse', 'wave'],
            accessibilityScore: '95+'
        };
        
        // Performance optimization data
        const performanceData = {
            optimizationLevel: 'high',
            features: PERFORMANCE_OPTIMIZATION,
            cdnIntegration: true,
            imageOptimization: true,
            codeMinification: true
        };
        
        // Get selected template if one is chosen
        let selectedTemplate = null;
        let templateContent = null;
        if (selectedTemplateId) {
            const allTemplates = Object.values(FREE_TEMPLATES).flat();
            selectedTemplate = allTemplates.find(t => t.id === selectedTemplateId);
            
            // Fetch the actual template content
            if (selectedTemplate) {
                templateContent = await fetchTemplateContent(selectedTemplate);
            }
        }
        
        // Function to populate template with AI content
        const populateTemplate = (templateHtml: string, placeholders: any, aiContent: any, colorScheme: string) => {
            let populatedHtml = templateHtml;
            
            // Get color scheme
            const colorSchemes = {
                blue: {
                    gradient: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                    accent: '#667eea',
                    secondary: '#764ba2',
                    text: '#ffffff'
                },
                pink: {
                    gradient: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
                    accent: '#f093fb',
                    secondary: '#f5576c',
                    text: '#ffffff'
                },
                cyan: {
                    gradient: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)',
                    accent: '#4facfe',
                    secondary: '#00f2fe',
                    text: '#ffffff'
                },
                green: {
                    gradient: 'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)',
                    accent: '#43e97b',
                    secondary: '#38f9d7',
                    text: '#ffffff'
                },
                orange: {
                    gradient: 'linear-gradient(135deg, #fa709a 0%, #fee140 100%)',
                    accent: '#fa709a',
                    secondary: '#fee140',
                    text: '#333333'
                },
                purple: {
                    gradient: 'linear-gradient(135deg, #a8edea 0%, #fed6e3 100%)',
                    accent: '#a8edea',
                    secondary: '#fed6e3',
                    text: '#333333'
                },
                red: {
                    gradient: 'linear-gradient(135deg, #ff9a9e 0%, #fecfef 100%)',
                    accent: '#ff9a9e',
                    secondary: '#fecfef',
                    text: '#333333'
                },
                teal: {
                    gradient: 'linear-gradient(135deg, #ffecd2 0%, #fcb69f 100%)',
                    accent: '#ffecd2',
                    secondary: '#fcb69f',
                    text: '#333333'
                },
                midnight: {
                    gradient: 'linear-gradient(135deg, #2c3e50 0%, #34495e 100%)',
                    accent: '#3498db',
                    secondary: '#2980b9',
                    text: '#ffffff'
                },
                sunset: {
                    gradient: 'linear-gradient(135deg, #ff6b6b 0%, #feca57 100%)',
                    accent: '#ff6b6b',
                    secondary: '#feca57',
                    text: '#ffffff'
                },
                ocean: {
                    gradient: 'linear-gradient(135deg, #74b9ff 0%, #0984e3 100%)',
                    accent: '#74b9ff',
                    secondary: '#0984e3',
                    text: '#ffffff'
                },
                forest: {
                    gradient: 'linear-gradient(135deg, #00b894 0%, #00cec9 100%)',
                    accent: '#00b894',
                    secondary: '#00cec9',
                    text: '#ffffff'
                },
                lavender: {
                    gradient: 'linear-gradient(135deg, #a29bfe 0%, #6c5ce7 100%)',
                    accent: '#a29bfe',
                    secondary: '#6c5ce7',
                    text: '#ffffff'
                },
                coral: {
                    gradient: 'linear-gradient(135deg, #fd79a8 0%, #fdcb6e 100%)',
                    accent: '#fd79a8',
                    secondary: '#fdcb6e',
                    text: '#ffffff'
                },
                steel: {
                    gradient: 'linear-gradient(135deg, #636e72 0%, #2d3436 100%)',
                    accent: '#636e72',
                    secondary: '#2d3436',
                    text: '#ffffff'
                },
                gold: {
                    gradient: 'linear-gradient(135deg, #fdcb6e 0%, #e17055 100%)',
                    accent: '#fdcb6e',
                    secondary: '#e17055',
                    text: '#ffffff'
                },
                emerald: {
                    gradient: 'linear-gradient(135deg, #00b894 0%, #00cec9 100%)',
                    accent: '#00b894',
                    secondary: '#00cec9',
                    text: '#ffffff'
                }
            };
            
            const selectedColors = colorSchemes[colorScheme as keyof typeof colorSchemes] || colorSchemes.blue;
            
            // Replace placeholders with AI content and business data
            const replacements = {
                "{{BUSINESS_NAME}}": websiteName,
                "{{HERO_TITLE}}": aiContent.hero?.title || `${websiteName} - Professional Excellence`,
                "{{HERO_SUBTITLE}}": aiContent.hero?.subtitle || enhancedContent.tagline || `Welcome to ${websiteName}`,
                "{{CTA_TEXT}}": aiContent.hero?.cta || "Get Started",
                "{{SERVICES_TITLE}}": aiContent.services?.title || "Our Services",
                "{{SERVICES_CONTENT}}": generateServicesContent(aiContent),
                "{{ABOUT_TITLE}}": aiContent.about?.title || "About Us",
                "{{ABOUT_CONTENT}}": aiContent.about?.content || enhancedContent.description,
                "{{ABOUT_IMAGE}}": "https://via.placeholder.com/600x400/667eea/ffffff?text=About+Us",
                "{{CONTACT_TITLE}}": aiContent.contact?.title || "Contact Us",
                "{{SUBMIT_TEXT}}": "Send Message",
                "{{PRIMARY_COLOR}}": selectedColors.accent,
                "{{SECONDARY_COLOR}}": selectedColors.secondary,
                "{{ACCENT_COLOR}}": selectedColors.accent,
                "{{TEXT_COLOR}}": selectedColors.text,
                "{{BACKGROUND_COLOR}}": "#ffffff",
                "{{GRADIENT}}": selectedColors.gradient,
                "{{PORTFOLIO_TITLE}}": aiContent.portfolio?.title || "My Work",
                "{{PORTFOLIO_CONTENT}}": generatePortfolioContent(aiContent),
                "{{PRODUCTS_TITLE}}": aiContent.products?.title || "Featured Products",
                "{{PRODUCTS_CONTENT}}": generateProductsContent(aiContent)
            };
            
            // Apply all replacements
            Object.entries(replacements).forEach(([placeholder, value]) => {
                populatedHtml = populatedHtml.replace(new RegExp(placeholder, 'g'), value);
            });
            
            return populatedHtml;
        };
        
        // Helper functions to generate content sections
        const generateServicesContent = (aiContent: any) => {
            const services = aiContent.services?.items || [
                { title: "Professional Service", description: "High-quality professional services", icon: "💼" },
                { title: "Expert Consultation", description: "Expert consultation and guidance", icon: "🎯" },
                { title: "Quality Assurance", description: "Quality assurance and support", icon: "✅" }
            ];
            
            return services.map((service: any) => `
                <div class="service-card">
                    <div class="service-icon">${service.icon}</div>
                    <h3>${service.title}</h3>
                    <p>${service.description}</p>
                </div>
            `).join('');
        };
        
        const generatePortfolioContent = (aiContent: any) => {
            const portfolio = aiContent.portfolio?.items || [
                { title: "Project One", description: "Creative project showcase", image: "🎨" },
                { title: "Project Two", description: "Professional work example", image: "💼" },
                { title: "Project Three", description: "Innovative design solution", image: "🚀" }
            ];
            
            return portfolio.map((item: any) => `
                <div class="portfolio-item">
                    <div class="portfolio-image">${item.image}</div>
                    <div class="portfolio-content">
                        <h3>${item.title}</h3>
                        <p>${item.description}</p>
                    </div>
                </div>
            `).join('');
        };
        
        const generateProductsContent = (aiContent: any) => {
            const products = aiContent.products?.items || [
                { title: "Premium Product", price: "$99", description: "High-quality product", image: "🛍️" },
                { title: "Standard Product", price: "$49", description: "Quality standard product", image: "📦" },
                { title: "Basic Product", price: "$29", description: "Essential product", image: "🎯" }
            ];
            
            return products.map((product: any) => `
                <div class="product-card">
                    <div class="product-image">${product.image}</div>
                    <div class="product-content">
                        <h3 class="product-title">${product.title}</h3>
                        <div class="product-price">${product.price}</div>
                        <p>${product.description}</p>
                        <button class="add-to-cart">Add to Cart</button>
                    </div>
                </div>
            `).join('');
        };
        
        // Get color scheme
        const colorSchemes = {
            blue: {
                gradient: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                accent: '#667eea',
                secondary: '#764ba2',
                text: '#ffffff'
            },
            pink: {
                gradient: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
                accent: '#f093fb',
                secondary: '#f5576c',
                text: '#ffffff'
            },
            cyan: {
                gradient: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)',
                accent: '#4facfe',
                secondary: '#00f2fe',
                text: '#ffffff'
            },
            green: {
                gradient: 'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)',
                accent: '#43e97b',
                secondary: '#38f9d7',
                text: '#ffffff'
            },
            orange: {
                gradient: 'linear-gradient(135deg, #fa709a 0%, #fee140 100%)',
                accent: '#fa709a',
                secondary: '#fee140',
                text: '#333333'
            },
            purple: {
                gradient: 'linear-gradient(135deg, #a8edea 0%, #fed6e3 100%)',
                accent: '#a8edea',
                secondary: '#fed6e3',
                text: '#333333'
            },
            red: {
                gradient: 'linear-gradient(135deg, #ff9a9e 0%, #fecfef 100%)',
                accent: '#ff9a9e',
                secondary: '#fecfef',
                text: '#333333'
            },
            teal: {
                gradient: 'linear-gradient(135deg, #ffecd2 0%, #fcb69f 100%)',
                accent: '#ffecd2',
                secondary: '#fcb69f',
                text: '#333333'
            },
            // New modern color schemes
            midnight: {
                gradient: 'linear-gradient(135deg, #2c3e50 0%, #34495e 100%)',
                accent: '#3498db',
                secondary: '#2c3e50',
                text: '#ffffff'
            },
            sunset: {
                gradient: 'linear-gradient(135deg, #ff6b6b 0%, #feca57 100%)',
                accent: '#ff6b6b',
                secondary: '#feca57',
                text: '#ffffff'
            },
            ocean: {
                gradient: 'linear-gradient(135deg, #74b9ff 0%, #0984e3 100%)',
                accent: '#74b9ff',
                secondary: '#0984e3',
                text: '#ffffff'
            },
            forest: {
                gradient: 'linear-gradient(135deg, #00b894 0%, #00cec9 100%)',
                accent: '#00b894',
                secondary: '#00cec9',
                text: '#ffffff'
            },
            lavender: {
                gradient: 'linear-gradient(135deg, #a29bfe 0%, #6c5ce7 100%)',
                accent: '#a29bfe',
                secondary: '#6c5ce7',
                text: '#ffffff'
            },
            steel: {
                gradient: 'linear-gradient(135deg, #636e72 0%, #2d3436 100%)',
                accent: '#636e72',
                secondary: '#2d3436',
                text: '#ffffff'
            },
            gold: {
                gradient: 'linear-gradient(135deg, #fdcb6e 0%, #e17055 100%)',
                accent: '#fdcb6e',
                secondary: '#e17055',
                text: '#ffffff'
            },
            emerald: {
                gradient: 'linear-gradient(135deg, #00b894 0%, #00cec9 100%)',
                accent: '#00b894',
                secondary: '#00cec9',
                text: '#ffffff'
            },
            rose: {
                gradient: 'linear-gradient(135deg, #e84393 0%, #fd79a8 100%)',
                accent: '#e84393',
                secondary: '#fd79a8',
                text: '#ffffff'
            },
            sky: {
                gradient: 'linear-gradient(135deg, #81ecec 0%, #74b9ff 100%)',
                accent: '#81ecec',
                secondary: '#74b9ff',
                text: '#ffffff'
            },
            fire: {
                gradient: 'linear-gradient(135deg, #e17055 0%, #d63031 100%)',
                accent: '#e17055',
                secondary: '#d63031',
                text: '#ffffff'
            },
            mint: {
                gradient: 'linear-gradient(135deg, #00cec9 0%, #55a3ff 100%)',
                accent: '#00cec9',
                secondary: '#55a3ff',
                text: '#ffffff'
            },
            berry: {
                gradient: 'linear-gradient(135deg, #6c5ce7 0%, #a29bfe 100%)',
                accent: '#6c5ce7',
                secondary: '#a29bfe',
                text: '#ffffff'
            },
            copper: {
                gradient: 'linear-gradient(135deg, #fdcb6e 0%, #e17055 100%)',
                accent: '#fdcb6e',
                secondary: '#e17055',
                text: '#ffffff'
            },
            slate: {
                gradient: 'linear-gradient(135deg, #636e72 0%, #2d3436 100%)',
                accent: '#636e72',
                secondary: '#2d3436',
                text: '#ffffff'
            },
            peach: {
                gradient: 'linear-gradient(135deg, #fd79a8 0%, #fdcb6e 100%)',
                accent: '#fd79a8',
                secondary: '#fdcb6e',
                text: '#ffffff'
            },
            azure: {
                gradient: 'linear-gradient(135deg, #74b9ff 0%, #0984e3 100%)',
                accent: '#74b9ff',
                secondary: '#0984e3',
                text: '#ffffff'
            },
            sage: {
                gradient: 'linear-gradient(135deg, #00b894 0%, #00cec9 100%)',
                accent: '#00b894',
                secondary: '#00cec9',
                text: '#ffffff'
            },
            violet: {
                gradient: 'linear-gradient(135deg, #a29bfe 0%, #6c5ce7 100%)',
                accent: '#a29bfe',
                secondary: '#6c5ce7',
                text: '#ffffff'
            },
            amber: {
                gradient: 'linear-gradient(135deg, #fdcb6e 0%, #e17055 100%)',
                accent: '#fdcb6e',
                secondary: '#e17055',
                text: '#ffffff'
            },
            charcoal: {
                gradient: 'linear-gradient(135deg, #2d3436 0%, #636e72 100%)',
                accent: '#636e72',
                secondary: '#2d3436',
                text: '#ffffff'
            },
            jade: {
                gradient: 'linear-gradient(135deg, #00b894 0%, #00cec9 100%)',
                accent: '#00b894',
                secondary: '#00cec9',
                text: '#ffffff'
            },
            ruby: {
                gradient: 'linear-gradient(135deg, #e84393 0%, #fd79a8 100%)',
                accent: '#e84393',
                secondary: '#fd79a8',
                text: '#ffffff'
            },
            sapphire: {
                gradient: 'linear-gradient(135deg, #74b9ff 0%, #0984e3 100%)',
                accent: '#74b9ff',
                secondary: '#0984e3',
                text: '#ffffff'
            }
        };
        
        const selectedColorScheme = colorSchemes[colorScheme as keyof typeof colorSchemes] || colorSchemes.blue;
        const randomGradient = selectedColorScheme.gradient;
        const randomAccentColor = selectedColorScheme.accent;
        
        const randomFont = [
            "'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
            "'Poppins', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
            "'Montserrat', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
            "'Open Sans', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
            "'Roboto', -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif",
            "'Lato', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif",
            "'Playfair Display', serif",
            "'Merriweather', serif"
        ][Math.floor(Math.random() * 8)];
        
        const layoutStyles = [
            { layout: 'centered', alignment: 'center', spacing: '2rem' },
            { layout: 'left-aligned', alignment: 'left', spacing: '1.5rem' },
            { layout: 'asymmetric', alignment: 'left', spacing: '3rem' },
            { layout: 'grid', alignment: 'center', spacing: '2.5rem' }
        ];
        const selectedLayout = layoutStyles[Math.floor(Math.random() * layoutStyles.length)];
        
        const cardStyles = [
            { style: 'rounded', radius: '15px', shadow: '0 4px 6px rgba(0,0,0,0.1)' },
            { style: 'sharp', radius: '5px', shadow: '0 2px 4px rgba(0,0,0,0.1)' },
            { style: 'elegant', radius: '20px', shadow: '0 8px 25px rgba(0,0,0,0.15)' },
            { style: 'minimal', radius: '0px', shadow: '0 1px 3px rgba(0,0,0,0.1)' }
        ];
        const selectedCardStyle = cardStyles[Math.floor(Math.random() * cardStyles.length)];
        
        const animationStyles = [
            { type: 'fade-in', duration: '0.8s', timing: 'ease-in' },
            { type: 'slide-up', duration: '0.8s', timing: 'ease-out' },
            { type: 'scale-in', duration: '0.6s', timing: 'ease-out' },
            { type: 'bounce-in', duration: '1s', timing: 'cubic-bezier(0.68, -0.55, 0.265, 1.55)' }
        ];
        const selectedAnimation = animationStyles[Math.floor(Math.random() * animationStyles.length)];

        // Generate navigation links based on selected pages
        const generateNavigationLinks = () => {
            const pageLabels = {
                home: 'Home',
                about: 'About',
                services: 'Services',
                contact: 'Contact',
                blog: 'Blog',
                portfolio: 'Portfolio',
                team: 'Team',
                pricing: 'Pricing'
            };
            
            return pages.map((page: string) => {
                const label = pageLabels[page as keyof typeof pageLabels] || page;
                return `<a href="#${page}" class="text-gray-700 hover:text-primary-500 transition-colors duration-300">${label}</a>`;
            }).join('');
        };

        const generateMobileNavigationLinks = () => {
            const pageLabels = {
                home: 'Home',
                about: 'About',
                services: 'Services',
                contact: 'Contact',
                blog: 'Blog',
                portfolio: 'Portfolio',
                team: 'Team',
                pricing: 'Pricing'
            };
            
            return pages.map((page: string) => {
                const label = pageLabels[page as keyof typeof pageLabels] || page;
                return `<a href="#${page}" class="block px-3 py-2 text-gray-700 hover:text-primary-500">${label}</a>`;
            }).join('');
        };
        
        // Use template if selected, otherwise generate from scratch
        let html: string;
        
        if (templateContent && templateContent.html) {
            // Use the selected template structure and populate with AI content
            html = populateTemplate(templateContent.html, templateContent.placeholders, aiContent, colorScheme);
        } else {
            // Fallback to generating HTML from scratch (existing logic)
            html = `<!DOCTYPE html>
<html lang="en" class="scroll-smooth">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${websiteName} - ${enhancedContent.tagline || 'Professional Excellence'}</title>
    
    <!-- SEO and Business Intelligence Meta Tags -->
    <meta name="description" content="${enhancedContent.metaDescription || `${websiteName} provides ${websiteType} services with excellence and innovation.`}">
    <meta name="keywords" content="${enhancedContent.keywords || `${websiteType}, ${websiteName}, professional services`}">
    <meta name="author" content="${websiteName}">
    <meta name="robots" content="index, follow">
    
    <!-- Open Graph Meta Tags for Social Media -->
    <meta property="og:title" content="${websiteName}">
    <meta property="og:description" content="${enhancedContent.metaDescription || `${websiteName} provides ${websiteType} services with excellence and innovation.`}">
    <meta property="og:type" content="website">
    <meta property="og:url" content="">
    <meta property="og:image" content="">
    
    <!-- Twitter Card Meta Tags -->
    <meta name="twitter:card" content="summary_large_image">
    <meta name="twitter:title" content="${websiteName}">
    <meta name="twitter:description" content="${enhancedContent.metaDescription || `${websiteName} provides ${websiteType} services with excellence and innovation.`}">
    
    <!-- Structured Data for SEO -->
    <script type="application/ld+json">
    {
        "@context": "https://schema.org",
        "@type": "Organization",
        "name": "${websiteName}",
        "description": "${enhancedContent.metaDescription || `${websiteName} provides ${websiteType} services with excellence and innovation.`}",
        "url": "",
        "logo": "",
        "contactPoint": {
            "@type": "ContactPoint",
            "telephone": "",
            "contactType": "customer service"
        }
    }
    </script>
    
    <!-- Performance Optimization: Preload Critical Resources -->
    <link rel="preload" href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&display=swap" as="style">
    <link rel="preload" href="https://cdn.tailwindcss.com" as="script">
    
    <!-- Tailwind CSS with Performance Optimization -->
    <script src="https://cdn.tailwindcss.com"></script>
    
    <!-- Alpine.js for Enhanced Interactivity -->
    <script defer src="https://unpkg.com/alpinejs@3.x.x/dist/cdn.min.js"></script>
    
    <!-- Google Fonts with Performance Optimization -->
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&family=Poppins:wght@300;400;500;600;700&family=Montserrat:wght@300;400;500;600;700&display=swap" rel="stylesheet">
    
    <!-- Business Intelligence: Google Analytics -->
    <script async src="https://www.googletagmanager.com/gtag/js?id=GA_MEASUREMENT_ID"></script>
    <script>
        window.dataLayer = window.dataLayer || [];
        function gtag(){dataLayer.push(arguments);}
        gtag('js', new Date());
        gtag('config', 'GA_MEASUREMENT_ID');
    </script>
    
    <!-- Performance Monitoring -->
    <script>
        // Core Web Vitals Monitoring
        if ('web-vital' in window) {
            webVitals.getCLS(console.log);
            webVitals.getFID(console.log);
            webVitals.getLCP(console.log);
        }
        
        // Performance API for Business Intelligence
        window.addEventListener('load', function() {
            setTimeout(function() {
                const perfData = performance.getEntriesByType('navigation')[0];
                const loadTime = perfData.loadEventEnd - perfData.loadEventStart;
                console.log('Page Load Time:', loadTime + 'ms');
                
                // Send performance data to analytics
                if (typeof gtag !== 'undefined') {
                    gtag('event', 'performance', {
                        'event_category': 'timing',
                        'value': loadTime
                    });
                }
            }, 0);
        });
    </script>
    
    <script>
        tailwind.config = {
            theme: {
                extend: {
                    fontFamily: {
                        'sans': ['Inter', 'system-ui', 'sans-serif'],
                        'display': ['Poppins', 'system-ui', 'sans-serif'],
                        'heading': ['Montserrat', 'system-ui', 'sans-serif']
                    },
                    colors: {
                        primary: {
                            50: '#eff6ff',
                            100: '#dbeafe',
                            200: '#bfdbfe',
                            300: '#93c5fd',
                            400: '#60a5fa',
                            500: '${randomAccentColor.replace(/'/g, "\\'")}',
                            600: '#2563eb',
                            700: '#1d4ed8',
                            800: '#1e40af',
                            900: '#1e3a8a'
                        }
                    }
                }
            }
        }
    </script>
    
    <style>
        /* Performance Optimization: Critical CSS */
        [x-cloak] { display: none !important; }
        
        /* Accessibility: Focus Management */
        *:focus {
            outline: 2px solid #3b82f6;
            outline-offset: 2px;
        }
        
        /* Accessibility: High Contrast Mode Support */
        @media (prefers-contrast: high) {
            .text-gray-600 { color: #000 !important; }
            .text-gray-700 { color: #000 !important; }
            .bg-gray-100 { background-color: #fff !important; }
        }
        
        /* Accessibility: Reduced Motion Support */
        @media (prefers-reduced-motion: reduce) {
            *, *::before, *::after {
                animation-duration: 0.01ms !important;
                animation-iteration-count: 1 !important;
                transition-duration: 0.01ms !important;
            }
        }
        
        /* Performance Optimization: Hardware Acceleration */
        .transform-gpu {
            transform: translateZ(0);
            backface-visibility: hidden;
            perspective: 1000px;
        }
        
        /* Enhanced Visual Design */
        .gradient-bg {
            background: ${randomGradient.replace(/'/g, "\\'")};
        }
        
        .text-gradient {
            background: ${randomGradient.replace(/'/g, "\\'")};
            -webkit-background-clip: text;
            -webkit-text-fill-color: transparent;
            background-clip: text;
        }
        
        /* Performance Optimized Animations */
        .animate-fade-in {
            animation: fadeIn 0.6s ease-in-out;
            will-change: opacity;
        }
        
        .animate-slide-up {
            animation: slideUp 0.8s ease-out;
            will-change: transform;
        }
        
        /* Accessibility: Skip Links */
        .skip-link {
            position: absolute;
            top: -40px;
            left: 6px;
            background: #3b82f6;
            color: white;
            padding: 8px;
            text-decoration: none;
            border-radius: 4px;
            z-index: 1000;
        }
        
        .skip-link:focus {
            top: 6px;
        }
        
        /* Performance: Lazy Loading Support */
        .lazy-load {
            opacity: 0;
            transition: opacity 0.3s;
        }
        
        .lazy-load.loaded {
            opacity: 1;
        }
        
        /* Business Intelligence: Conversion Tracking */
        .cta-button {
            position: relative;
            overflow: hidden;
        }
        
        .cta-button::before {
            content: '';
            position: absolute;
            top: 0;
            left: -100%;
            width: 100%;
            height: 100%;
            background: linear-gradient(90deg, transparent, rgba(255,255,255,0.2), transparent);
            transition: left 0.5s;
        }
        
        .cta-button:hover::before {
            left: 100%;
        }
        
        @keyframes fadeIn {
            from { opacity: 0; }
            to { opacity: 1; }
        }
        
        @keyframes slideUp {
            from { 
                opacity: 0; 
                transform: translateY(30px); 
            }
            to { 
                opacity: 1; 
                transform: translateY(0); 
            }
        }
        
        .hover-lift {
            transition: transform 0.3s ease, box-shadow 0.3s ease;
        }
        
        .hover-lift:hover {
            transform: translateY(-5px);
            box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04);
        }
    </style>
</head>
<body class="font-sans text-gray-800 bg-gray-50" x-data="websiteData()">
    <!-- Accessibility: Skip Links -->
    <a href="#main-content" class="skip-link">Skip to main content</a>
    <a href="#navigation" class="skip-link">Skip to navigation</a>
    
    <!-- Navigation with Enhanced Accessibility -->
    <nav id="navigation" class="bg-white shadow-lg sticky top-0 z-50" x-data="{ mobileMenuOpen: false }" role="navigation" aria-label="Main navigation">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div class="flex justify-between items-center py-4">
                <div class="flex items-center">
                    <h1 class="text-2xl font-bold text-gradient">${websiteName}</h1>
                </div>
                
                <!-- Desktop Menu -->
                <div class="hidden md:flex space-x-8">
                    ${generateNavigationLinks()}
                </div>
                
                <!-- Mobile menu button -->
                <div class="md:hidden">
                    <button @click="mobileMenuOpen = !mobileMenuOpen" class="text-gray-700 hover:text-primary-500">
                        <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path x-show="!mobileMenuOpen" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 12h16M4 18h16"></path>
                            <path x-show="mobileMenuOpen" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path>
                        </svg>
                    </button>
                </div>
            </div>
            
            <!-- Mobile Menu -->
            <div x-show="mobileMenuOpen" x-cloak class="md:hidden">
                <div class="px-2 pt-2 pb-3 space-y-1 sm:px-3 bg-white border-t">
                    ${generateMobileNavigationLinks()}
                </div>
            </div>
        </div>
    </nav>

    <!-- Main Content Wrapper for Accessibility -->
    <main id="main-content" role="main">
        <!-- Hero Section with Enhanced Accessibility -->
        <section id="home" class="gradient-bg text-white py-20 relative overflow-hidden" aria-labelledby="hero-heading">
            <div class="absolute inset-0 bg-black opacity-20" aria-hidden="true"></div>
            <div class="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
                <div class="animate-fade-in">
                    <h1 id="hero-heading" class="text-5xl md:text-6xl font-bold mb-6 font-heading">${enhancedContent.heroTitle}</h1>
                    <p class="text-xl md:text-2xl mb-8 opacity-90 max-w-3xl mx-auto">${enhancedContent.heroSubtitle}</p>
                    <p class="text-lg mb-10 opacity-80 max-w-4xl mx-auto">${enhancedContent.heroDescription}</p>
                    <div class="flex flex-col sm:flex-row gap-4 justify-center">
                        <a href="#services" class="cta-button bg-white text-primary-600 px-8 py-3 rounded-lg font-semibold hover:bg-gray-100 transition-all duration-300 hover-lift" aria-label="Learn more about our services">
                            Our Services
                        </a>
                        <a href="#contact" class="cta-button border-2 border-white text-white px-8 py-3 rounded-lg font-semibold hover:bg-white hover:text-primary-600 transition-all duration-300" aria-label="Get started with our services">
                            Get Started
                        </a>
                    </div>
                </div>
            </div>
        </section>

    <!-- Features Section -->
    <section id="services" class="py-20 bg-white">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div class="text-center mb-16 animate-slide-up">
                <h2 class="text-4xl font-bold text-gray-900 mb-4 font-heading">Our Services</h2>
                <p class="text-xl text-gray-600 max-w-3xl mx-auto">Discover what makes us unique and how we can help you achieve your goals.</p>
            </div>
            
            <div class="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
                ${enhancedContent.features.map((feature: any, index: number) => `
                    <div class="bg-gray-50 rounded-xl p-8 hover-lift animate-slide-up" style="animation-delay: ${index * 0.1}s;">
                        <div class="w-12 h-12 bg-primary-100 rounded-lg flex items-center justify-center mb-6">
                            <svg class="w-6 h-6 text-primary-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"></path>
                            </svg>
                        </div>
                        <h3 class="text-xl font-semibold text-gray-900 mb-4">${feature.title}</h3>
                        <p class="text-gray-600">${feature.description}</p>
                    </div>
                `).join('')}
            </div>
        </div>
    </section>

    ${features.includes('Contact Form') ? `
    <!-- Contact Section -->
    <section id="contact" class="py-20 bg-gray-50">
        <div class="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <div class="text-center mb-16 animate-slide-up">
                <h2 class="text-4xl font-bold text-gray-900 mb-4 font-heading">Get In Touch</h2>
                <p class="text-xl text-gray-600">Ready to start your project? Let's discuss how we can help you succeed.</p>
            </div>
            
            <div class="bg-white rounded-2xl shadow-xl p-8 md:p-12">
                <form x-data="{ formData: { name: '', email: '', message: '' }, isSubmitting: false }" @submit.prevent="submitForm()">
                    <div class="grid md:grid-cols-2 gap-6 mb-6">
                        <div>
                            <label for="name" class="block text-sm font-medium text-gray-700 mb-2">Name</label>
                            <input 
                                type="text" 
                                id="name" 
                                x-model="formData.name"
                                class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all duration-300"
                                required
                            >
                        </div>
                        <div>
                            <label for="email" class="block text-sm font-medium text-gray-700 mb-2">Email</label>
                            <input 
                                type="email" 
                                id="email" 
                                x-model="formData.email"
                                class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all duration-300"
                                required
                            >
                        </div>
                    </div>
                    <div class="mb-6">
                        <label for="message" class="block text-sm font-medium text-gray-700 mb-2">Message</label>
                        <textarea 
                            id="message" 
                            rows="5"
                            x-model="formData.message"
                            class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all duration-300"
                            required
                        ></textarea>
                    </div>
                    <div class="text-center">
                        <button 
                            type="submit" 
                            :disabled="isSubmitting"
                            class="bg-primary-600 text-white px-8 py-3 rounded-lg font-semibold hover:bg-primary-700 transition-all duration-300 hover-lift disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                            <span x-show="!isSubmitting">Send Message</span>
                            <span x-show="isSubmitting" x-cloak>
                                <svg class="animate-spin -ml-1 mr-3 h-5 w-5 text-white inline" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                    <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                                    <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                </svg>
                                Sending...
                            </span>
                        </button>
                    </div>
                </form>
            </div>
        </div>
    </section>
    ` : ''}

    ${isMultiPage && pages.includes('about') ? `
    <!-- About Section -->
    <section id="about" class="py-20 bg-white">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div class="text-center mb-16 animate-slide-up">
                <h2 class="text-4xl font-bold text-gray-900 mb-4 font-heading">About Us</h2>
                <p class="text-xl text-gray-600 max-w-3xl mx-auto">Learn more about our story, mission, and the team behind ${websiteName}.</p>
            </div>
            
            <div class="grid lg:grid-cols-2 gap-12 items-center">
                <div class="animate-slide-up">
                    <h3 class="text-2xl font-semibold text-gray-900 mb-6">Our Story</h3>
                    <p class="text-gray-600 mb-6">${enhancedContent.aboutStory || 'We are passionate about delivering exceptional value to our clients through innovative solutions and dedicated service.'}</p>
                    <p class="text-gray-600 mb-6">${enhancedContent.aboutMission || 'Our mission is to help businesses grow and succeed by providing cutting-edge solutions tailored to their unique needs.'}</p>
                    
                    <div class="grid grid-cols-2 gap-6 mt-8">
                        <div class="text-center">
                            <div class="text-3xl font-bold text-primary-600 mb-2">5+</div>
                            <div class="text-gray-600">Years Experience</div>
                        </div>
                        <div class="text-center">
                            <div class="text-3xl font-bold text-primary-600 mb-2">100+</div>
                            <div class="text-gray-600">Happy Clients</div>
                        </div>
                    </div>
                </div>
                
                <div class="animate-slide-up" style="animation-delay: 0.2s;">
                    <div class="bg-gradient-to-br from-primary-100 to-primary-200 rounded-2xl p-8">
                        <h4 class="text-xl font-semibold text-gray-900 mb-4">Our Values</h4>
                        <ul class="space-y-3">
                            <li class="flex items-center">
                                <svg class="w-5 h-5 text-primary-600 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"></path>
                                </svg>
                                Innovation & Excellence
                            </li>
                            <li class="flex items-center">
                                <svg class="w-5 h-5 text-primary-600 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"></path>
                                </svg>
                                Customer Focus
                            </li>
                            <li class="flex items-center">
                                <svg class="w-5 h-5 text-primary-600 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"></path>
                                </svg>
                                Integrity & Trust
                            </li>
                        </ul>
                    </div>
                </div>
            </div>
        </div>
    </section>
    ` : ''}

    ${isMultiPage && pages.includes('team') ? `
    <!-- Team Section -->
    <section id="team" class="py-20 bg-gray-50">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div class="text-center mb-16 animate-slide-up">
                <h2 class="text-4xl font-bold text-gray-900 mb-4 font-heading">Meet Our Team</h2>
                <p class="text-xl text-gray-600 max-w-3xl mx-auto">The talented professionals who make ${websiteName} exceptional.</p>
            </div>
            
            <div class="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
                <div class="bg-white rounded-xl p-8 text-center hover-lift animate-slide-up">
                    <div class="w-24 h-24 bg-gradient-to-br from-primary-400 to-primary-600 rounded-full mx-auto mb-6 flex items-center justify-center">
                        <span class="text-2xl font-bold text-white">JD</span>
                    </div>
                    <h3 class="text-xl font-semibold text-gray-900 mb-2">John Doe</h3>
                    <p class="text-primary-600 mb-4">Founder & CEO</p>
                    <p class="text-gray-600">Visionary leader with 10+ years of experience in business development and strategic planning.</p>
                </div>
                
                <div class="bg-white rounded-xl p-8 text-center hover-lift animate-slide-up" style="animation-delay: 0.1s;">
                    <div class="w-24 h-24 bg-gradient-to-br from-primary-400 to-primary-600 rounded-full mx-auto mb-6 flex items-center justify-center">
                        <span class="text-2xl font-bold text-white">JS</span>
                    </div>
                    <h3 class="text-xl font-semibold text-gray-900 mb-2">Jane Smith</h3>
                    <p class="text-primary-600 mb-4">Creative Director</p>
                    <p class="text-gray-600">Award-winning designer with a passion for creating beautiful, functional solutions.</p>
                </div>
                
                <div class="bg-white rounded-xl p-8 text-center hover-lift animate-slide-up" style="animation-delay: 0.2s;">
                    <div class="w-24 h-24 bg-gradient-to-br from-primary-400 to-primary-600 rounded-full mx-auto mb-6 flex items-center justify-center">
                        <span class="text-2xl font-bold text-white">MJ</span>
                    </div>
                    <h3 class="text-xl font-semibold text-gray-900 mb-2">Mike Johnson</h3>
                    <p class="text-primary-600 mb-4">Technical Lead</p>
                    <p class="text-gray-600">Expert developer with deep knowledge of modern technologies and best practices.</p>
                </div>
            </div>
        </div>
    </section>
    ` : ''}

    ${isMultiPage && pages.includes('portfolio') ? `
    <!-- Portfolio Section -->
    <section id="portfolio" class="py-20 bg-white">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div class="text-center mb-16 animate-slide-up">
                <h2 class="text-4xl font-bold text-gray-900 mb-4 font-heading">Our Portfolio</h2>
                <p class="text-xl text-gray-600 max-w-3xl mx-auto">Showcasing our best work and successful projects.</p>
            </div>
            
            <div class="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
                <div class="bg-gray-50 rounded-xl overflow-hidden hover-lift animate-slide-up">
                    <div class="h-48 bg-gradient-to-br from-primary-400 to-primary-600"></div>
                    <div class="p-6">
                        <h3 class="text-xl font-semibold text-gray-900 mb-2">Project Alpha</h3>
                        <p class="text-gray-600 mb-4">A comprehensive business solution that increased client revenue by 300%.</p>
                        <div class="flex flex-wrap gap-2">
                            <span class="px-3 py-1 bg-primary-100 text-primary-600 rounded-full text-sm">Web Design</span>
                            <span class="px-3 py-1 bg-primary-100 text-primary-600 rounded-full text-sm">Development</span>
                        </div>
                    </div>
                </div>
                
                <div class="bg-gray-50 rounded-xl overflow-hidden hover-lift animate-slide-up" style="animation-delay: 0.1s;">
                    <div class="h-48 bg-gradient-to-br from-green-400 to-green-600"></div>
                    <div class="p-6">
                        <h3 class="text-xl font-semibold text-gray-900 mb-2">Project Beta</h3>
                        <p class="text-gray-600 mb-4">E-commerce platform with advanced features and seamless user experience.</p>
                        <div class="flex flex-wrap gap-2">
                            <span class="px-3 py-1 bg-green-100 text-green-600 rounded-full text-sm">E-commerce</span>
                            <span class="px-3 py-1 bg-green-100 text-green-600 rounded-full text-sm">UI/UX</span>
                        </div>
                    </div>
                </div>
                
                <div class="bg-gray-50 rounded-xl overflow-hidden hover-lift animate-slide-up" style="animation-delay: 0.2s;">
                    <div class="h-48 bg-gradient-to-br from-purple-400 to-purple-600"></div>
                    <div class="p-6">
                        <h3 class="text-xl font-semibold text-gray-900 mb-2">Project Gamma</h3>
                        <p class="text-gray-600 mb-4">Mobile app development with cutting-edge technology and intuitive design.</p>
                        <div class="flex flex-wrap gap-2">
                            <span class="px-3 py-1 bg-purple-100 text-purple-600 rounded-full text-sm">Mobile App</span>
                            <span class="px-3 py-1 bg-purple-100 text-purple-600 rounded-full text-sm">React Native</span>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    </section>
    ` : ''}

    ${isMultiPage && pages.includes('blog') ? `
    <!-- Blog Section -->
    <section id="blog" class="py-20 bg-gray-50">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div class="text-center mb-16 animate-slide-up">
                <h2 class="text-4xl font-bold text-gray-900 mb-4 font-heading">Latest Insights</h2>
                <p class="text-xl text-gray-600 max-w-3xl mx-auto">Stay updated with industry trends and expert insights.</p>
            </div>
            
            <div class="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
                <article class="bg-white rounded-xl overflow-hidden hover-lift animate-slide-up">
                    <div class="h-48 bg-gradient-to-br from-blue-400 to-blue-600"></div>
                    <div class="p-6">
                        <div class="text-sm text-gray-500 mb-2">March 15, 2024</div>
                        <h3 class="text-xl font-semibold text-gray-900 mb-3">The Future of Web Design</h3>
                        <p class="text-gray-600 mb-4">Exploring emerging trends and technologies that will shape the future of web design and development.</p>
                        <a href="#" class="text-primary-600 hover:text-primary-700 font-medium">Read More →</a>
                    </div>
                </article>
                
                <article class="bg-white rounded-xl overflow-hidden hover-lift animate-slide-up" style="animation-delay: 0.1s;">
                    <div class="h-48 bg-gradient-to-br from-green-400 to-green-600"></div>
                    <div class="p-6">
                        <div class="text-sm text-gray-500 mb-2">March 10, 2024</div>
                        <h3 class="text-xl font-semibold text-gray-900 mb-3">SEO Best Practices 2024</h3>
                        <p class="text-gray-600 mb-4">Essential SEO strategies to improve your website's visibility and drive organic traffic.</p>
                        <a href="#" class="text-primary-600 hover:text-primary-700 font-medium">Read More →</a>
                    </div>
                </article>
                
                <article class="bg-white rounded-xl overflow-hidden hover-lift animate-slide-up" style="animation-delay: 0.2s;">
                    <div class="h-48 bg-gradient-to-br from-purple-400 to-purple-600"></div>
                    <div class="p-6">
                        <div class="text-sm text-gray-500 mb-2">March 5, 2024</div>
                        <h3 class="text-xl font-semibold text-gray-900 mb-3">User Experience Design</h3>
                        <p class="text-gray-600 mb-4">Creating intuitive and engaging user experiences that convert visitors into customers.</p>
                        <a href="#" class="text-primary-600 hover:text-primary-700 font-medium">Read More →</a>
                    </div>
                </article>
            </div>
        </div>
    </section>
    ` : ''}

    ${isMultiPage && pages.includes('pricing') ? `
    <!-- Pricing Section -->
    <section id="pricing" class="py-20 bg-white">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div class="text-center mb-16 animate-slide-up">
                <h2 class="text-4xl font-bold text-gray-900 mb-4 font-heading">Pricing Plans</h2>
                <p class="text-xl text-gray-600 max-w-3xl mx-auto">Choose the perfect plan for your business needs.</p>
            </div>
            
            <div class="grid md:grid-cols-3 gap-8">
                <div class="bg-gray-50 rounded-xl p-8 text-center hover-lift animate-slide-up">
                    <h3 class="text-2xl font-semibold text-gray-900 mb-4">Starter</h3>
                    <div class="text-4xl font-bold text-primary-600 mb-6">$99<span class="text-lg text-gray-500">/month</span></div>
                    <ul class="space-y-3 mb-8 text-left">
                        <li class="flex items-center">
                            <svg class="w-5 h-5 text-primary-600 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"></path>
                            </svg>
                            Basic Website Design
                        </li>
                        <li class="flex items-center">
                            <svg class="w-5 h-5 text-primary-600 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"></path>
                            </svg>
                            5 Pages Included
                        </li>
                        <li class="flex items-center">
                            <svg class="w-5 h-5 text-primary-600 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"></path>
                            </svg>
                            Mobile Responsive
                        </li>
                    </ul>
                    <a href="#contact" class="bg-primary-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-primary-700 transition-all duration-300 block">Get Started</a>
                </div>
                
                <div class="bg-primary-600 text-white rounded-xl p-8 text-center hover-lift animate-slide-up relative" style="animation-delay: 0.1s;">
                    <div class="absolute -top-4 left-1/2 transform -translate-x-1/2">
                        <span class="bg-yellow-400 text-yellow-900 px-4 py-1 rounded-full text-sm font-semibold">Most Popular</span>
                    </div>
                    <h3 class="text-2xl font-semibold mb-4">Professional</h3>
                    <div class="text-4xl font-bold mb-6">$199<span class="text-lg opacity-80">/month</span></div>
                    <ul class="space-y-3 mb-8 text-left">
                        <li class="flex items-center">
                            <svg class="w-5 h-5 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"></path>
                            </svg>
                            Custom Website Design
                        </li>
                        <li class="flex items-center">
                            <svg class="w-5 h-5 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"></path>
                            </svg>
                            Unlimited Pages
                        </li>
                        <li class="flex items-center">
                            <svg class="w-5 h-5 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"></path>
                            </svg>
                            SEO Optimization
                        </li>
                        <li class="flex items-center">
                            <svg class="w-5 h-5 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"></path>
                            </svg>
                            Analytics Integration
                        </li>
                    </ul>
                    <a href="#contact" class="bg-white text-primary-600 px-6 py-3 rounded-lg font-semibold hover:bg-gray-100 transition-all duration-300 block">Get Started</a>
                </div>
                
                <div class="bg-gray-50 rounded-xl p-8 text-center hover-lift animate-slide-up" style="animation-delay: 0.2s;">
                    <h3 class="text-2xl font-semibold text-gray-900 mb-4">Enterprise</h3>
                    <div class="text-4xl font-bold text-primary-600 mb-6">$399<span class="text-lg text-gray-500">/month</span></div>
                    <ul class="space-y-3 mb-8 text-left">
                        <li class="flex items-center">
                            <svg class="w-5 h-5 text-primary-600 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"></path>
                            </svg>
                            Full Custom Development
                        </li>
                        <li class="flex items-center">
                            <svg class="w-5 h-5 text-primary-600 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"></path>
                            </svg>
                            Advanced Features
                        </li>
                        <li class="flex items-center">
                            <svg class="w-5 h-5 text-primary-600 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"></path>
                            </svg>
                            Priority Support
                        </li>
                        <li class="flex items-center">
                            <svg class="w-5 h-5 text-primary-600 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"></path>
                            </svg>
                            Custom Integrations
                        </li>
                    </ul>
                    <a href="#contact" class="bg-primary-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-primary-700 transition-all duration-300 block">Get Started</a>
                </div>
            </div>
        </div>
    </section>
    ` : ''}

    <!-- CTA Section -->
    <section class="gradient-bg text-white py-20 relative overflow-hidden">
        <div class="absolute inset-0 bg-black opacity-20"></div>
        <div class="relative z-10 max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <div class="animate-fade-in">
                <h2 class="text-4xl md:text-5xl font-bold mb-6 font-heading">Ready to Get Started?</h2>
                <p class="text-xl mb-8 opacity-90">${enhancedContent.ctaText}</p>
                <a href="#contact" class="bg-white text-primary-600 px-8 py-4 rounded-lg font-semibold text-lg hover:bg-gray-100 transition-all duration-300 hover-lift inline-block">
                    Contact Us Today
                </a>
            </div>
        </div>
    </section>

    <!-- Footer -->
    <footer class="bg-gray-900 text-white py-12">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div class="text-center">
                <h3 class="text-2xl font-bold mb-4">${websiteName}</h3>
                <p class="text-gray-400 mb-6">${enhancedContent.tagline}</p>
                <div class="border-t border-gray-800 pt-8">
                    <p class="text-gray-400">&copy; 2024 ${websiteName}. All rights reserved.</p>
                </div>
            </div>
        </div>
    </footer>
    </main>

    <!-- Enhanced Alpine.js Data with Business Intelligence -->
    <script>
        // Enhanced website data with business intelligence and performance monitoring
        function websiteData() {
            return {
                mobileMenuOpen: false,
                formData: {
                    name: '',
                    email: '',
                    message: ''
                },
                isSubmitting: false,
                analytics: {
                    pageViews: 0,
                    conversions: 0,
                    engagement: 0
                },
                
                // Business Intelligence: Form submission with analytics
                submitForm() {
                    this.isSubmitting = true;
                    
                    // Track conversion event
                    this.trackEvent('form_submission', {
                        form_type: 'contact',
                        business_name: '${websiteName}',
                        website_type: '${websiteType}'
                    });
                    
                    // Simulate form submission with enhanced feedback
                    setTimeout(() => {
                        this.showNotification('Thank you for your message! We\\'ll get back to you soon.', 'success');
                        this.formData = { name: '', email: '', message: '' };
                        this.isSubmitting = false;
                        
                        // Track successful submission
                        this.trackEvent('form_success', {
                            form_type: 'contact',
                            business_name: '${websiteName}'
                        });
                    }, 2000);
                },
                
                // Enhanced navigation with analytics
                scrollToSection(sectionId) {
                    const element = document.getElementById(sectionId);
                    if (element) {
                        element.scrollIntoView({ behavior: 'smooth' });
                        
                        // Track navigation event
                        this.trackEvent('navigation', {
                            section: sectionId,
                            business_name: '${websiteName}'
                        });
                    }
                    this.mobileMenuOpen = false;
                },
                
                // Performance monitoring
                trackPerformance() {
                    if ('performance' in window) {
                        const perfData = performance.getEntriesByType('navigation')[0];
                        const loadTime = perfData.loadEventEnd - perfData.loadEventStart;
                        
                        this.trackEvent('performance', {
                            load_time: loadTime,
                            business_name: '${websiteName}'
                        });
                    }
                },
                
                // Business Intelligence: Event tracking
                trackEvent(eventName, data) {
                    // Send to Google Analytics if available
                    if (typeof gtag !== 'undefined') {
                        gtag('event', eventName, data);
                    }
                    
                    // Local analytics tracking
                    this.analytics.pageViews++;
                    if (eventName === 'form_success') {
                        this.analytics.conversions++;
                    }
                    
                    console.log('Event tracked:', eventName, data);
                },
                
                // Enhanced user experience with notifications
                showNotification(message, type = 'info') {
                    // Create notification element
                    const notification = document.createElement('div');
                    let className = 'fixed top-4 right-4 p-4 rounded-lg shadow-lg z-50 ';
                    if (type === 'success') {
                        className += 'bg-green-500 text-white';
                    } else if (type === 'error') {
                        className += 'bg-red-500 text-white';
                    } else {
                        className += 'bg-blue-500 text-white';
                    }
                    notification.className = className;
                    notification.textContent = message;
                    
                    document.body.appendChild(notification);
                    
                    // Remove after 3 seconds
                    setTimeout(() => {
                        notification.remove();
                    }, 3000);
                },
                
                // Accessibility enhancements
                initAccessibility() {
                    // Add keyboard navigation support
                    document.addEventListener('keydown', (e) => {
                        if (e.key === 'Escape') {
                            this.mobileMenuOpen = false;
                        }
                    });
                    
                    // Add focus management
                    const focusableElements = document.querySelectorAll('a, button, input, textarea, select');
                    focusableElements.forEach(el => {
                        el.addEventListener('focus', () => {
                            el.classList.add('ring-2', 'ring-blue-500', 'ring-offset-2');
                        });
                        el.addEventListener('blur', () => {
                            el.classList.remove('ring-2', 'ring-blue-500', 'ring-offset-2');
                        });
                    });
                }
            }
        }
        
        // Initialize enhanced features when DOM is loaded
        document.addEventListener('DOMContentLoaded', function() {
            const app = Alpine.data('websiteData');
            if (app) {
                app.trackPerformance();
                app.initAccessibility();
                    }
    });
</script>
</body>
</html>`;
        }
        
        return html;
    };

    const generateIndividualPageHTML = async (pageName: string, data: any, aiContent: any) => {
        const { websiteName, websiteType, colorScheme } = data;
        
        // Get color scheme
        const colorSchemes = {
            blue: {
                gradient: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                accent: '#667eea',
                secondary: '#764ba2',
                text: '#ffffff'
            },
            pink: {
                gradient: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
                accent: '#f093fb',
                secondary: '#f5576c',
                text: '#ffffff'
            },
            cyan: {
                gradient: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)',
                accent: '#4facfe',
                secondary: '#00f2fe',
                text: '#ffffff'
            },
            green: {
                gradient: 'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)',
                accent: '#43e97b',
                secondary: '#38f9d7',
                text: '#ffffff'
            },
            orange: {
                gradient: 'linear-gradient(135deg, #fa709a 0%, #fee140 100%)',
                accent: '#fa709a',
                secondary: '#fee140',
                text: '#ffffff'
            },
            purple: {
                gradient: 'linear-gradient(135deg, #a8edea 0%, #fed6e3 100%)',
                accent: '#a8edea',
                secondary: '#fed6e3',
                text: '#333333'
            },
            red: {
                gradient: 'linear-gradient(135deg, #ff9a9e 0%, #fecfef 100%)',
                accent: '#ff9a9e',
                secondary: '#fecfef',
                text: '#333333'
            },
            teal: {
                gradient: 'linear-gradient(135deg, #ffecd2 0%, #fcb69f 100%)',
                accent: '#ffecd2',
                secondary: '#fcb69f',
                text: '#333333'
            },
            midnight: {
                gradient: 'linear-gradient(135deg, #2c3e50 0%, #34495e 100%)',
                accent: '#3498db',
                secondary: '#2c3e50',
                text: '#ffffff'
            },
            sunset: {
                gradient: 'linear-gradient(135deg, #ff6b6b 0%, #feca57 100%)',
                accent: '#ff6b6b',
                secondary: '#feca57',
                text: '#ffffff'
            },
            ocean: {
                gradient: 'linear-gradient(135deg, #74b9ff 0%, #0984e3 100%)',
                accent: '#74b9ff',
                secondary: '#0984e3',
                text: '#ffffff'
            },
            forest: {
                gradient: 'linear-gradient(135deg, #00b894 0%, #00cec9 100%)',
                accent: '#00b894',
                secondary: '#00cec9',
                text: '#ffffff'
            },
            lavender: {
                gradient: 'linear-gradient(135deg, #a29bfe 0%, #6c5ce7 100%)',
                accent: '#a29bfe',
                secondary: '#6c5ce7',
                text: '#ffffff'
            },
            steel: {
                gradient: 'linear-gradient(135deg, #636e72 0%, #2d3436 100%)',
                accent: '#636e72',
                secondary: '#2d3436',
                text: '#ffffff'
            },
            gold: {
                gradient: 'linear-gradient(135deg, #fdcb6e 0%, #e17055 100%)',
                accent: '#fdcb6e',
                secondary: '#e17055',
                text: '#ffffff'
            },
            emerald: {
                gradient: 'linear-gradient(135deg, #00b894 0%, #00cec9 100%)',
                accent: '#00b894',
                secondary: '#00cec9',
                text: '#ffffff'
            },
            rose: {
                gradient: 'linear-gradient(135deg, #e84393 0%, #fd79a8 100%)',
                accent: '#e84393',
                secondary: '#fd79a8',
                text: '#ffffff'
            },
            sky: {
                gradient: 'linear-gradient(135deg, #81ecec 0%, #74b9ff 100%)',
                accent: '#81ecec',
                secondary: '#74b9ff',
                text: '#ffffff'
            },
            fire: {
                gradient: 'linear-gradient(135deg, #e17055 0%, #d63031 100%)',
                accent: '#e17055',
                secondary: '#d63031',
                text: '#ffffff'
            },
            mint: {
                gradient: 'linear-gradient(135deg, #00cec9 0%, #55a3ff 100%)',
                accent: '#00cec9',
                secondary: '#55a3ff',
                text: '#ffffff'
            },
            berry: {
                gradient: 'linear-gradient(135deg, #6c5ce7 0%, #a29bfe 100%)',
                accent: '#6c5ce7',
                secondary: '#a29bfe',
                text: '#ffffff'
            },
            copper: {
                gradient: 'linear-gradient(135deg, #fdcb6e 0%, #e17055 100%)',
                accent: '#fdcb6e',
                secondary: '#e17055',
                text: '#ffffff'
            },
            slate: {
                gradient: 'linear-gradient(135deg, #636e72 0%, #2d3436 100%)',
                accent: '#636e72',
                secondary: '#2d3436',
                text: '#ffffff'
            },
            peach: {
                gradient: 'linear-gradient(135deg, #fd79a8 0%, #fdcb6e 100%)',
                accent: '#fd79a8',
                secondary: '#fdcb6e',
                text: '#ffffff'
            },
            azure: {
                gradient: 'linear-gradient(135deg, #74b9ff 0%, #0984e3 100%)',
                accent: '#74b9ff',
                secondary: '#0984e3',
                text: '#ffffff'
            },
            sage: {
                gradient: 'linear-gradient(135deg, #00b894 0%, #00cec9 100%)',
                accent: '#00b894',
                secondary: '#00cec9',
                text: '#ffffff'
            },
            violet: {
                gradient: 'linear-gradient(135deg, #a29bfe 0%, #6c5ce7 100%)',
                accent: '#a29bfe',
                secondary: '#6c5ce7',
                text: '#ffffff'
            },
            amber: {
                gradient: 'linear-gradient(135deg, #fdcb6e 0%, #e17055 100%)',
                accent: '#fdcb6e',
                secondary: '#e17055',
                text: '#ffffff'
            },
            charcoal: {
                gradient: 'linear-gradient(135deg, #2d3436 0%, #636e72 100%)',
                accent: '#636e72',
                secondary: '#2d3436',
                text: '#ffffff'
            },
            jade: {
                gradient: 'linear-gradient(135deg, #00b894 0%, #00cec9 100%)',
                accent: '#00b894',
                secondary: '#00cec9',
                text: '#ffffff'
            },
            ruby: {
                gradient: 'linear-gradient(135deg, #e84393 0%, #fd79a8 100%)',
                accent: '#e84393',
                secondary: '#fd79a8',
                text: '#ffffff'
            },
            sapphire: {
                gradient: 'linear-gradient(135deg, #74b9ff 0%, #0984e3 100%)',
                accent: '#74b9ff',
                secondary: '#0984e3',
                text: '#ffffff'
            }
        };
        
        const selectedColorScheme = colorSchemes[colorScheme as keyof typeof colorSchemes] || colorSchemes.blue;
        const randomGradient = selectedColorScheme.gradient;
        const randomAccentColor = selectedColorScheme.accent;
        
        // Generate page-specific content
        const pageContent = generatePageSpecificContent(pageName, websiteName, websiteType, aiContent);
        
        const html = `<!DOCTYPE html>
<html lang="en" class="scroll-smooth">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>${pageContent.title} - ${websiteName}</title>
    
    <!-- Tailwind CSS -->
    <script src="https://cdn.tailwindcss.com"></script>
    
    <!-- Alpine.js -->
    <script defer src="https://unpkg.com/alpinejs@3.x.x/dist/cdn.min.js"></script>
    
    <!-- Google Fonts -->
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@300;400;500;600;700&family=Poppins:wght@300;400;500;600;700&family=Montserrat:wght@300;400;500;600;700&display=swap" rel="stylesheet">
    
    <script>
        tailwind.config = {
            theme: {
                extend: {
                    fontFamily: {
                        'sans': ['Inter', 'system-ui', 'sans-serif'],
                        'display': ['Poppins', 'system-ui', 'sans-serif'],
                        'heading': ['Montserrat', 'system-ui', 'sans-serif']
                    },
                    colors: {
                        primary: {
                            50: '#eff6ff',
                            100: '#dbeafe',
                            200: '#bfdbfe',
                            300: '#93c5fd',
                            400: '#60a5fa',
                            500: '${randomAccentColor.replace(/'/g, "\\'")}',
                            600: '#2563eb',
                            700: '#1d4ed8',
                            800: '#1e40af',
                            900: '#1e3a8a'
                        }
                    }
                }
            }
        }
    </script>
    
    <style>
        [x-cloak] { display: none !important; }
        
        .gradient-bg {
            background: ${randomGradient.replace(/'/g, "\\'")};
        }
        
        .text-gradient {
            background: ${randomGradient.replace(/'/g, "\\'")};
            -webkit-background-clip: text;
            -webkit-text-fill-color: transparent;
            background-clip: text;
        }
        
        .animate-fade-in {
            animation: fadeIn 0.6s ease-in-out;
        }
        
        .animate-slide-up {
            animation: slideUp 0.8s ease-out;
        }
        
        @keyframes fadeIn {
            from { opacity: 0; }
            to { opacity: 1; }
        }
        
        @keyframes slideUp {
            from { 
                opacity: 0; 
                transform: translateY(30px); 
            }
            to { 
                opacity: 1; 
                transform: translateY(0); 
            }
        }
        
        .hover-lift {
            transition: transform 0.3s ease, box-shadow 0.3s ease;
        }
        
        .hover-lift:hover {
            transform: translateY(-5px);
            box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04);
        }
    </style>
</head>
<body class="font-sans text-gray-800 bg-gray-50" x-data="websiteData()">
    <!-- Navigation -->
    <nav class="bg-white shadow-lg sticky top-0 z-50" x-data="{ mobileMenuOpen: false }">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div class="flex justify-between items-center py-4">
                <div class="flex items-center">
                    <a href="index.html" class="text-2xl font-bold text-gradient">${websiteName}</a>
                </div>
                
                <!-- Desktop Menu -->
                <div class="hidden md:flex space-x-8">
                    <a href="index.html" class="text-gray-700 hover:text-primary-500 transition-colors duration-300">Home</a>
                    <a href="about.html" class="text-gray-700 hover:text-primary-500 transition-colors duration-300">About</a>
                    <a href="services.html" class="text-gray-700 hover:text-primary-500 transition-colors duration-300">Services</a>
                    <a href="contact.html" class="text-gray-700 hover:text-primary-500 transition-colors duration-300">Contact</a>
                </div>
                
                <!-- Mobile menu button -->
                <div class="md:hidden">
                    <button @click="mobileMenuOpen = !mobileMenuOpen" class="text-gray-700 hover:text-primary-500">
                        <svg class="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path x-show="!mobileMenuOpen" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M4 6h16M4 12h16M4 18h16"></path>
                            <path x-show="mobileMenuOpen" stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M6 18L18 6M6 6l12 12"></path>
                        </svg>
                    </button>
                </div>
            </div>
            
            <!-- Mobile Menu -->
            <div x-show="mobileMenuOpen" x-cloak class="md:hidden">
                <div class="px-2 pt-2 pb-3 space-y-1 sm:px-3 bg-white border-t">
                    <a href="index.html" class="block px-3 py-2 text-gray-700 hover:text-primary-500">Home</a>
                    <a href="about.html" class="block px-3 py-2 text-gray-700 hover:text-primary-500">About</a>
                    <a href="services.html" class="block px-3 py-2 text-gray-700 hover:text-primary-500">Services</a>
                    <a href="contact.html" class="block px-3 py-2 text-gray-700 hover:text-primary-500">Contact</a>
                </div>
            </div>
        </div>
    </nav>

    <!-- Page Content -->
    <section class="gradient-bg text-white py-20 relative overflow-hidden">
        <div class="absolute inset-0 bg-black opacity-20"></div>
        <div class="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <div class="animate-fade-in">
                <h1 class="text-5xl md:text-6xl font-bold mb-6 font-heading">${pageContent.title}</h1>
                <p class="text-xl md:text-2xl mb-8 opacity-90 max-w-3xl mx-auto">${pageContent.subtitle}</p>
                <p class="text-lg mb-10 opacity-80 max-w-4xl mx-auto">${pageContent.description}</p>
            </div>
        </div>
    </section>

    <!-- Page Specific Content -->
    <section class="py-20 bg-white">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            ${pageContent.mainContent}
        </div>
    </section>

    <!-- Footer -->
    <footer class="bg-gray-900 text-white py-12">
        <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div class="grid md:grid-cols-3 gap-8">
                <div>
                    <h3 class="text-xl font-bold mb-4">${websiteName}</h3>
                    <p class="text-gray-400">${aiContent.tagline}</p>
                </div>
                <div>
                    <h4 class="text-lg font-semibold mb-4">Quick Links</h4>
                    <ul class="space-y-2">
                        <li><a href="index.html" class="text-gray-400 hover:text-white transition-colors">Home</a></li>
                        <li><a href="about.html" class="text-gray-400 hover:text-white transition-colors">About</a></li>
                        <li><a href="services.html" class="text-gray-400 hover:text-white transition-colors">Services</a></li>
                        <li><a href="contact.html" class="text-gray-400 hover:text-white transition-colors">Contact</a></li>
                    </ul>
                </div>
                <div>
                    <h4 class="text-lg font-semibold mb-4">Contact Info</h4>
                    <p class="text-gray-400">Email: info@${websiteName.toLowerCase().replace(/\s+/g, '')}.com</p>
                    <p class="text-gray-400">Phone: (555) 123-4567</p>
                </div>
            </div>
            <div class="border-t border-gray-800 mt-8 pt-8 text-center">
                <p class="text-gray-400">&copy; 2024 ${websiteName}. All rights reserved.</p>
            </div>
        </div>
    </footer>

    <script>
        function websiteData() {
            return {
                // Add any JavaScript functionality here
            }
        }
    </script>
</body>
</html>`;

        return html;
    };

    const generatePageSpecificContent = (pageName: string, websiteName: string, websiteType: string, aiContent: any) => {
        const pageLabels = {
            home: 'Home',
            about: 'About',
            services: 'Services',
            contact: 'Contact',
            blog: 'Blog',
            portfolio: 'Portfolio',
            team: 'Team',
            pricing: 'Pricing'
        };

        const label = pageLabels[pageName as keyof typeof pageLabels] || pageName;

        switch (pageName) {
            case 'about':
                return {
                    title: `About ${websiteName}`,
                    subtitle: 'Learn more about our story and mission',
                    description: `Discover the story behind ${websiteName} and how we're helping businesses like yours succeed.`,
                    mainContent: `
                        <div class="text-center mb-16 animate-slide-up">
                            <h2 class="text-4xl font-bold text-gray-900 mb-4 font-heading">Our Story</h2>
                            <p class="text-xl text-gray-600 max-w-3xl mx-auto">Learn more about our journey and the team behind ${websiteName}.</p>
                        </div>
                        
                        <div class="grid lg:grid-cols-2 gap-12 items-center">
                            <div class="animate-slide-up">
                                <h3 class="text-2xl font-semibold text-gray-900 mb-6">Our Mission</h3>
                                <p class="text-gray-600 mb-6">At ${websiteName}, we are passionate about delivering exceptional value to our clients through innovative solutions and dedicated service.</p>
                                <p class="text-gray-600 mb-6">Our mission is to help businesses grow and succeed by providing cutting-edge solutions tailored to their unique needs.</p>
                                
                                <div class="grid grid-cols-2 gap-6 mt-8">
                                    <div class="text-center">
                                        <div class="text-3xl font-bold text-primary-600 mb-2">5+</div>
                                        <div class="text-gray-600">Years Experience</div>
                                    </div>
                                    <div class="text-center">
                                        <div class="text-3xl font-bold text-primary-600 mb-2">100+</div>
                                        <div class="text-gray-600">Happy Clients</div>
                                    </div>
                                </div>
                            </div>
                            
                            <div class="animate-slide-up" style="animation-delay: 0.2s;">
                                <div class="bg-gradient-to-br from-primary-100 to-primary-200 rounded-2xl p-8">
                                    <h4 class="text-xl font-semibold text-gray-900 mb-4">Our Values</h4>
                                    <ul class="space-y-3">
                                        <li class="flex items-center">
                                            <svg class="w-5 h-5 text-primary-600 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"></path>
                                            </svg>
                                            Innovation & Excellence
                                        </li>
                                        <li class="flex items-center">
                                            <svg class="w-5 h-5 text-primary-600 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"></path>
                                            </svg>
                                            Customer Focus
                                        </li>
                                        <li class="flex items-center">
                                            <svg class="w-5 h-5 text-primary-600 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M5 13l4 4L19 7"></path>
                                            </svg>
                                            Integrity & Trust
                                        </li>
                                    </ul>
                                </div>
                            </div>
                        </div>
                    `
                };

            case 'services':
                return {
                    title: `Our Services`,
                    subtitle: 'Comprehensive solutions for your business',
                    description: `Explore the range of services ${websiteName} offers to help your business grow and succeed.`,
                    mainContent: `
                        <div class="text-center mb-16 animate-slide-up">
                            <h2 class="text-4xl font-bold text-gray-900 mb-4 font-heading">Our Services</h2>
                            <p class="text-xl text-gray-600 max-w-3xl mx-auto">Discover what makes us unique and how we can help you achieve your goals.</p>
                        </div>
                        
                        <div class="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
                            ${aiContent.features.map((feature: any, index: number) => `
                                <div class="bg-gray-50 rounded-xl p-8 hover-lift animate-slide-up" style="animation-delay: ${index * 0.1}s;">
                                    <div class="w-12 h-12 bg-primary-100 rounded-lg flex items-center justify-center mb-6">
                                        <svg class="w-6 h-6 text-primary-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"></path>
                                        </svg>
                                    </div>
                                    <h3 class="text-xl font-semibold text-gray-900 mb-4">${feature.title}</h3>
                                    <p class="text-gray-600">${feature.description}</p>
                                </div>
                            `).join('')}
                        </div>
                    `
                };

            case 'contact':
                return {
                    title: `Contact Us`,
                    subtitle: 'Get in touch with our team',
                    description: `Ready to start your project? Let's discuss how ${websiteName} can help you succeed.`,
                    mainContent: `
                        <div class="text-center mb-16 animate-slide-up">
                            <h2 class="text-4xl font-bold text-gray-900 mb-4 font-heading">Get In Touch</h2>
                            <p class="text-xl text-gray-600">Ready to start your project? Let's discuss how we can help you succeed.</p>
                        </div>
                        
                        <div class="grid lg:grid-cols-2 gap-12">
                            <div class="animate-slide-up">
                                <h3 class="text-2xl font-semibold text-gray-900 mb-6">Contact Information</h3>
                                <div class="space-y-4">
                                    <div class="flex items-center">
                                        <svg class="w-6 h-6 text-primary-600 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 8l7.89 4.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z"></path>
                                        </svg>
                                        <span class="text-gray-600">info@${websiteName.toLowerCase().replace(/\s+/g, '')}.com</span>
                                    </div>
                                    <div class="flex items-center">
                                        <svg class="w-6 h-6 text-primary-600 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"></path>
                                        </svg>
                                        <span class="text-gray-600">(555) 123-4567</span>
                                    </div>
                                    <div class="flex items-center">
                                        <svg class="w-6 h-6 text-primary-600 mr-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z"></path>
                                            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M15 11a3 3 0 11-6 0 3 3 0 016 0z"></path>
                                        </svg>
                                        <span class="text-gray-600">123 Business St, City, State 12345</span>
                                    </div>
                                </div>
                            </div>
                            
                            <div class="animate-slide-up" style="animation-delay: 0.2s;">
                                <div class="bg-white rounded-2xl shadow-xl p-8">
                                    <form x-data="{ formData: { name: '', email: '', message: '' }, isSubmitting: false }" @submit.prevent="submitForm()">
                                        <div class="grid md:grid-cols-2 gap-6 mb-6">
                                            <div>
                                                <label for="name" class="block text-sm font-medium text-gray-700 mb-2">Name</label>
                                                <input 
                                                    type="text" 
                                                    id="name" 
                                                    x-model="formData.name"
                                                    class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all duration-300"
                                                    required
                                                >
                                            </div>
                                            <div>
                                                <label for="email" class="block text-sm font-medium text-gray-700 mb-2">Email</label>
                                                <input 
                                                    type="email" 
                                                    id="email" 
                                                    x-model="formData.email"
                                                    class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all duration-300"
                                                    required
                                                >
                                            </div>
                                        </div>
                                        <div class="mb-6">
                                            <label for="message" class="block text-sm font-medium text-gray-700 mb-2">Message</label>
                                            <textarea 
                                                id="message" 
                                                rows="5"
                                                x-model="formData.message"
                                                class="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-transparent transition-all duration-300"
                                                required
                                            ></textarea>
                                        </div>
                                        <div class="text-center">
                                            <button 
                                                type="submit" 
                                                :disabled="isSubmitting"
                                                class="bg-primary-600 text-white px-8 py-3 rounded-lg font-semibold hover:bg-primary-700 transition-all duration-300 hover-lift disabled:opacity-50 disabled:cursor-not-allowed"
                                            >
                                                <span x-show="!isSubmitting">Send Message</span>
                                                <span x-show="isSubmitting" x-cloak>
                                                    <svg class="animate-spin -ml-1 mr-3 h-5 w-5 text-white inline" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                                                        <circle class="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" stroke-width="4"></circle>
                                                        <path class="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                                                    </svg>
                                                    Sending...
                                                </span>
                                            </button>
                                        </div>
                                    </form>
                                </div>
                            </div>
                        </div>
                    `
                };

            default:
                return {
                    title: label,
                    subtitle: `${label} - ${websiteName}`,
                    description: `Welcome to the ${label.toLowerCase()} page of ${websiteName}.`,
                    mainContent: `
                        <div class="text-center mb-16 animate-slide-up">
                            <h2 class="text-4xl font-bold text-gray-900 mb-4 font-heading">${label}</h2>
                            <p class="text-xl text-gray-600 max-w-3xl mx-auto">This is the ${label.toLowerCase()} page for ${websiteName}.</p>
                        </div>
                        
                        <div class="prose max-w-none">
                            <p class="text-gray-600 text-lg leading-relaxed">
                                Welcome to the ${label.toLowerCase()} page. This page is currently under development and will be customized with specific content for ${websiteName}.
                            </p>
                        </div>
                    `
                };
        }
    };

    const handleGenerateWebsite = async () => {
        if (!formData.websiteName || !formData.websiteType || !formData.description) {
            alert("Please fill in all required fields");
            return;
        }

        // Clear any existing timeout
        if (generationTimeout) {
            clearTimeout(generationTimeout);
        }

        setIsGenerating(true);
        setGenerationStatus("🚀 Starting AI generation...");
        
        try {
            // Show progress updates
            setGenerationStatus("🤖 Analyzing your requirements...");
            await new Promise(resolve => setTimeout(resolve, 500));
            
            setGenerationStatus("📝 Generating personalized content...");
            const aiContent = await generateSuperiorAIContent(formData);
            
            setGenerationStatus("🌐 Creating main website...");
            const websiteHTML = await generateEnhancedWebsiteHTML(formData);
            
            // Generate individual page files if requested
            let additionalFiles: { [key: string]: string } = {};
            if (formData.generateMultipleFiles && formData.separateFiles.length > 0) {
                setGenerationStatus("📄 Generating individual page files...");
                
                for (const pageName of formData.separateFiles) {
                    const pageHTML = await generateIndividualPageHTML(pageName, formData, aiContent);
                    additionalFiles[`${pageName}.html`] = pageHTML;
                }
            }
            
            setGenerationStatus("💾 Saving your website...");
            
            // Store the website data in localStorage for the preview page
            const websiteData = {
                ...formData,
                id: isEditMode ? Date.now() : Date.now(),
                createdAt: isEditMode ? new Date().toISOString() : new Date().toISOString(),
                userId: userId,
                html: websiteHTML,
                additionalFiles: additionalFiles
            };
            
            localStorage.setItem('currentWebsite', JSON.stringify(websiteData));
            
            // Clear editing data if in edit mode
            if (isEditMode) {
                localStorage.removeItem('editingWebsite');
            }
            
            setGenerationStatus("✅ Website generated successfully!");
            
            // Small delay to show success message
            generationTimeout = setTimeout(() => {
                window.location.href = "/preview";
            }, 1000);
            
        } catch (error) {
            console.error('Error generating website:', error);
            setGenerationStatus("❌ Generation failed. Please try again.");
            
            // Show error for 3 seconds before allowing retry
            setTimeout(() => {
                setGenerationStatus("");
            }, 3000);
        } finally {
            setIsGenerating(false);
        }
    };

    const handleSaveDraft = () => {
        if (!formData.websiteName) {
            alert("Please enter a website name");
            return;
        }
        
        // Save draft to localStorage
        const drafts = JSON.parse(localStorage.getItem('websiteDrafts') || '[]');
        const draft = {
            ...formData,
            id: isEditMode ? Date.now() : Date.now(),
            createdAt: new Date().toISOString(),
            userId: userId
        };
        
        // Remove old draft if editing
        if (isEditMode) {
            const editingWebsite = localStorage.getItem('editingWebsite');
            if (editingWebsite) {
                const oldDraft = JSON.parse(editingWebsite);
                const updatedDrafts = drafts.filter((d: any) => d.id !== oldDraft.id);
                localStorage.setItem('websiteDrafts', JSON.stringify(updatedDrafts));
            }
        }
        
        drafts.push(draft);
        localStorage.setItem('websiteDrafts', JSON.stringify(drafts));
        
        // Clear editing data if in edit mode
        if (isEditMode) {
            localStorage.removeItem('editingWebsite');
        }
        
        alert("Draft saved successfully!");
    };

    const handleCancelEdit = () => {
        if (isEditMode) {
            localStorage.removeItem('editingWebsite');
        }
        window.location.href = "/dashboard";
    };

    const availableFeatures = [
        "Contact Form",
        "Blog Section", 
        "Portfolio Gallery",
        "E-commerce Integration",
        "Social Media Links",
        "Newsletter Signup",
        "Testimonials Section",
        "FAQ Page"
    ];

    return (
        <div className="min-h-screen bg-background">
            <div className="container mx-auto px-4 py-8">
                <div className="max-w-4xl mx-auto">
                    <div className="flex items-center justify-between mb-8">
                        <h1 className="text-4xl font-bold">
                            {isEditMode ? "Edit Website" : "Astra AI Website Builder"}
                        </h1>
                        <Link 
                            href="/dashboard" 
                            className="text-muted-foreground hover:text-foreground transition-colors"
                        >
                            ← Back to Dashboard
                        </Link>
                    </div>
                    
                    <div className="bg-card border rounded-lg p-8">
                        <h2 className="text-2xl font-semibold mb-4">
                            {isEditMode ? "Edit Your Website" : "Create Your Website with AI"}
                        </h2>
                        <p className="text-muted-foreground mb-6">
                            {isEditMode 
                                ? "Make changes to your website and regenerate the preview."
                                : "Tell us about your website and our AI will generate a complete, functional website for you."
                            }
                        </p>
                        
                        <div className="space-y-6">
                            <div>
                                <label htmlFor="website-name" className="block text-sm font-medium mb-2">
                                    Website Name *
                                </label>
                                <input
                                    type="text"
                                    id="website-name"
                                    name="websiteName"
                                    value={formData.websiteName}
                                    onChange={handleInputChange}
                                    placeholder="Enter your website name"
                                    className="w-full px-3 py-2 border border-input rounded-md bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                                    required
                                />
                            </div>
                            
                            <div>
                                <label htmlFor="website-type" className="block text-sm font-medium mb-2">
                                    Website Type *
                                </label>
                                <select
                                    id="website-type"
                                    name="websiteType"
                                    value={formData.websiteType}
                                    onChange={handleInputChange}
                                    className="w-full px-3 py-2 border border-input rounded-md bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                                    required
                                >
                                    <option value="">Select a website type</option>
                                    <option value="business">Business Website</option>
                                    <option value="portfolio">Portfolio</option>
                                    <option value="blog">Blog</option>
                                    <option value="ecommerce">E-commerce</option>
                                    <option value="personal">Personal Website</option>
                                    <option value="landing">Landing Page</option>
                                    <option value="restaurant">Restaurant</option>
                                    <option value="agency">Agency</option>
                                    <option value="consulting">Consulting Firm</option>
                                    <option value="real-estate">Real Estate</option>
                                    <option value="healthcare">Healthcare</option>
                                    <option value="education">Education</option>
                                    <option value="nonprofit">Non-Profit</option>
                                    <option value="fitness">Fitness & Wellness</option>
                                    <option value="technology">Technology</option>
                                    <option value="creative">Creative Studio</option>
                                    <option value="legal">Legal Services</option>
                                    <option value="finance">Financial Services</option>
                                    <option value="travel">Travel & Tourism</option>
                                </select>
                            </div>
                            
                            <div>
                                <label htmlFor="description" className="block text-sm font-medium mb-2">
                                    Description *
                                </label>
                                <textarea
                                    id="description"
                                    name="description"
                                    value={formData.description}
                                    onChange={handleInputChange}
                                    rows={4}
                                    placeholder="Describe what you want your website to do, your target audience, and any specific features you need..."
                                    className="w-full px-3 py-2 border border-input rounded-md bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                                    required
                                />
                            </div>

                            <div>
                                <label className="block text-sm font-medium mb-2">
                                    Website Template
                                </label>
                                <div className="space-y-3">
                                    <div className="flex gap-3">
                                        <button
                                            type="button"
                                            onClick={() => setShowTemplateModal(true)}
                                            className="flex-1 bg-primary text-primary-foreground px-4 py-2 rounded-md hover:bg-primary/90 transition-colors"
                                        >
                                            {isLoadingTemplates ? (
                                                <div className="flex items-center gap-2">
                                                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                                                    Loading Templates...
                                                </div>
                                            ) : (
                                                "Browse Free Templates"
                                            )}
                                        </button>
                                        <button
                                            type="button"
                                            onClick={() => {
                                                setSelectedTemplate(null);
                                                setFormData(prev => ({ ...prev, selectedTemplateId: "" }));
                                            }}
                                            className="bg-secondary text-secondary-foreground px-4 py-2 rounded-md hover:bg-secondary/90 transition-colors"
                                        >
                                            Use AI Generated
                                        </button>
                                    </div>
                                    
                                    {/* AI Recommendation Button */}
                                    {formData.websiteName && formData.description && formData.websiteType && (
                                        <button
                                            type="button"
                                            onClick={async () => {
                                                await loadTemplatesForType(formData.websiteType);
                                                setShowTemplateModal(true);
                                            }}
                                            className="w-full bg-gradient-to-r from-primary to-secondary text-primary-foreground px-4 py-2 rounded-md hover:from-primary/90 hover:to-secondary/90 transition-all duration-300 flex items-center justify-center gap-2"
                                        >
                                            <span>🤖</span>
                                            <span>Get AI Template Recommendations</span>
                                        </button>
                                    )}
                                    
                                    {selectedTemplate && (
                                        <div className="bg-accent p-4 rounded-md">
                                            <div className="flex items-center justify-between">
                                                <div>
                                                    <h4 className="font-medium">{selectedTemplate.name}</h4>
                                                    <p className="text-sm text-muted-foreground">{selectedTemplate.description}</p>
                                                    <p className="text-xs text-muted-foreground">Source: {selectedTemplate.source}</p>
                                                </div>
                                                <button
                                                    type="button"
                                                    onClick={() => window.open(selectedTemplate.preview, '_blank')}
                                                    className="text-primary hover:text-primary/80 text-sm"
                                                >
                                                    Preview
                                                </button>
                                            </div>
                                        </div>
                                    )}
                                    
                                    <div>
                                        <label htmlFor="template" className="block text-sm font-medium mb-2">
                                            AI Template Style
                                        </label>
                                        <select
                                            id="template"
                                            name="template"
                                            value={formData.template}
                                            onChange={handleInputChange}
                                            className="w-full px-3 py-2 border border-input rounded-md bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                                        >
                                            <option value="modern">Modern Minimalist</option>
                                            <option value="bold">Bold & Clean</option>
                                            <option value="elegant">Elegant & Sophisticated</option>
                                            <option value="creative">Creative & Unique</option>
                                            <option value="corporate">Corporate & Professional</option>
                                            <option value="artistic">Artistic & Vibrant</option>
                                        </select>
                                    </div>
                                </div>
                            </div>

                            <div>
                                <label htmlFor="colorScheme" className="block text-sm font-medium mb-2">
                                    Color Scheme
                                </label>
                                <select
                                    id="colorScheme"
                                    name="colorScheme"
                                    value={formData.colorScheme}
                                    onChange={handleInputChange}
                                    className="w-full px-3 py-2 border border-input rounded-md bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-ring"
                                >
                                    <option value="blue">Blue & Purple</option>
                                    <option value="pink">Pink & Red</option>
                                    <option value="cyan">Cyan & Blue</option>
                                    <option value="green">Green & Teal</option>
                                    <option value="orange">Orange & Yellow</option>
                                    <option value="purple">Purple & Pink</option>
                                    <option value="red">Red & Pink</option>
                                    <option value="teal">Teal & Green</option>
                                    <option value="midnight">Midnight Blue</option>
                                    <option value="sunset">Sunset Orange</option>
                                    <option value="ocean">Ocean Blue</option>
                                    <option value="forest">Forest Green</option>
                                    <option value="lavender">Lavender Purple</option>
                                    <option value="coral">Coral Pink</option>
                                    <option value="steel">Steel Gray</option>
                                    <option value="gold">Gold & Orange</option>
                                    <option value="emerald">Emerald Green</option>
                                    <option value="rose">Rose Pink</option>
                                    <option value="sky">Sky Blue</option>
                                    <option value="fire">Fire Red</option>
                                    <option value="mint">Mint Green</option>
                                    <option value="berry">Berry Purple</option>
                                    <option value="copper">Copper Orange</option>
                                    <option value="slate">Slate Gray</option>
                                    <option value="peach">Peach Pink</option>
                                    <option value="azure">Azure Blue</option>
                                    <option value="sage">Sage Green</option>
                                    <option value="violet">Violet Purple</option>
                                    <option value="amber">Amber Gold</option>
                                    <option value="charcoal">Charcoal Gray</option>
                                    <option value="jade">Jade Green</option>
                                    <option value="ruby">Ruby Red</option>
                                    <option value="sapphire">Sapphire Blue</option>
                                </select>
                            </div>

                            <div>
                                <label className="block text-sm font-medium mb-2">
                                    Website Structure
                                </label>
                                <div className="space-y-4">
                                    <label className="flex items-center space-x-2 cursor-pointer">
                                        <input
                                            type="checkbox"
                                            checked={formData.isMultiPage}
                                            onChange={handleMultiPageToggle}
                                            className="rounded border-input"
                                        />
                                        <span className="text-sm font-medium">Multi-Page Website</span>
                                    </label>
                                    
                                    {formData.isMultiPage && (
                                        <div className="ml-6 space-y-3">
                                            <p className="text-sm text-muted-foreground">Select which pages to include:</p>
                                            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                                                {['home', 'about', 'services', 'contact', 'blog', 'portfolio', 'team', 'pricing'].map((page) => (
                                                    <label key={page} className="flex items-center space-x-2 cursor-pointer">
                                                        <input
                                                            type="checkbox"
                                                            checked={formData.pages.includes(page)}
                                                            onChange={() => handlePageToggle(page)}
                                                            className="rounded border-input"
                                                        />
                                                        <span className="text-sm capitalize">{page}</span>
                                                    </label>
                                                ))}
                                            </div>
                                        </div>
                                    )}
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm font-medium mb-2">
                                    File Generation Options
                                </label>
                                <div className="space-y-4">
                                    <label className="flex items-center space-x-2 cursor-pointer">
                                        <input
                                            type="checkbox"
                                            checked={formData.generateMultipleFiles}
                                            onChange={() => setFormData(prev => ({ ...prev, generateMultipleFiles: !prev.generateMultipleFiles }))}
                                            className="rounded border-input"
                                        />
                                        <span className="text-sm font-medium">Generate Separate HTML Files</span>
                                    </label>
                                    
                                    {formData.generateMultipleFiles && (
                                        <div className="ml-6 space-y-3">
                                            <p className="text-sm text-muted-foreground">Select which pages to generate as separate HTML files:</p>
                                            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                                                {['home', 'about', 'services', 'contact', 'blog', 'portfolio', 'team', 'pricing'].map((page) => (
                                                    <label key={page} className="flex items-center space-x-2 cursor-pointer">
                                                        <input
                                                            type="checkbox"
                                                            checked={formData.separateFiles.includes(page)}
                                                            onChange={() => {
                                                                setFormData(prev => ({
                                                                    ...prev,
                                                                    separateFiles: prev.separateFiles.includes(page)
                                                                        ? prev.separateFiles.filter(p => p !== page)
                                                                        : [...prev.separateFiles, page]
                                                                }));
                                                            }}
                                                            className="rounded border-input"
                                                        />
                                                        <span className="text-sm capitalize">{page}</span>
                                                    </label>
                                                ))}
                                            </div>
                                            <p className="text-xs text-muted-foreground">
                                                Selected pages will be generated as individual HTML files (e.g., about.html, services.html) 
                                                in addition to the main index.html file.
                                            </p>
                                        </div>
                                    )}
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm font-medium mb-2">
                                    Additional Features
                                </label>
                                <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                                    {availableFeatures.map((feature) => (
                                        <label key={feature} className="flex items-center space-x-2 cursor-pointer">
                                            <input
                                                type="checkbox"
                                                checked={formData.features.includes(feature)}
                                                onChange={() => handleFeatureToggle(feature)}
                                                className="rounded border-input"
                                            />
                                            <span className="text-sm">{feature}</span>
                                        </label>
                                    ))}
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm font-medium mb-2">
                                    Advanced Features
                                </label>
                                <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
                                    <label className="flex items-center space-x-2 cursor-pointer">
                                        <input
                                            type="checkbox"
                                            checked={formData.features.includes('Google Analytics')}
                                            onChange={() => handleFeatureToggle('Google Analytics')}
                                            className="rounded border-input"
                                        />
                                        <span className="text-sm">Google Analytics</span>
                                    </label>
                                    <label className="flex items-center space-x-2 cursor-pointer">
                                        <input
                                            type="checkbox"
                                            checked={formData.features.includes('SEO Optimization')}
                                            onChange={() => handleFeatureToggle('SEO Optimization')}
                                            className="rounded border-input"
                                        />
                                        <span className="text-sm">SEO Optimization</span>
                                    </label>
                                    <label className="flex items-center space-x-2 cursor-pointer">
                                        <input
                                            type="checkbox"
                                            checked={formData.features.includes('Mobile Responsive')}
                                            onChange={() => handleFeatureToggle('Mobile Responsive')}
                                            className="rounded border-input"
                                        />
                                        <span className="text-sm">Mobile Responsive</span>
                                    </label>
                                    <label className="flex items-center space-x-2 cursor-pointer">
                                        <input
                                            type="checkbox"
                                            checked={formData.features.includes('Social Media Integration')}
                                            onChange={() => handleFeatureToggle('Social Media Integration')}
                                            className="rounded border-input"
                                        />
                                        <span className="text-sm">Social Media Integration</span>
                                    </label>
                                    <label className="flex items-center space-x-2 cursor-pointer">
                                        <input
                                            type="checkbox"
                                            checked={formData.features.includes('Custom Domain')}
                                            onChange={() => handleFeatureToggle('Custom Domain')}
                                            className="rounded border-input"
                                        />
                                        <span className="text-sm">Custom Domain</span>
                                    </label>
                                    <label className="flex items-center space-x-2 cursor-pointer">
                                        <input
                                            type="checkbox"
                                            checked={formData.features.includes('SSL Certificate')}
                                            onChange={() => handleFeatureToggle('SSL Certificate')}
                                            className="rounded border-input"
                                        />
                                        <span className="text-sm">SSL Certificate</span>
                                    </label>
                                </div>
                            </div>
                            
                            <div className="flex gap-4 pt-4">
                                <button 
                                    onClick={handleGenerateWebsite}
                                    disabled={isGenerating}
                                    className="bg-primary text-primary-foreground px-6 py-3 rounded-md hover:bg-primary/90 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2"
                                >
                                    {isGenerating ? (
                                        <>
                                            <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                                            {isEditMode ? "Updating..." : "AI Generating..."}
                                        </>
                                    ) : (
                                        isEditMode ? "Update Website" : "Generate Website with AI"
                                    )}
                                </button>
                                {isGenerating && generationStatus && (
                                    <p className="text-sm text-muted-foreground mt-2">
                                        {generationStatus}
                                    </p>
                                )}
                                
                                {isGenerating && (
                                    <div className="mt-4">
                                        <div className="flex justify-between text-sm text-muted-foreground mb-2">
                                            <span>Generating Website...</span>
                                            <span>{generationStep}/4</span>
                                        </div>
                                        <div className="w-full bg-gray-200 rounded-full h-2">
                                            <div 
                                                className="bg-primary h-2 rounded-full transition-all duration-300"
                                                style={{ width: `${(generationStep / 4) * 100}%` }}
                                            ></div>
                                        </div>
                                        <div className="flex justify-between text-xs text-muted-foreground mt-1">
                                            <span>Analyzing requirements</span>
                                            <span>Generating content</span>
                                            <span>Creating design</span>
                                            <span>Finalizing</span>
                                        </div>
                                    </div>
                                )}
                                <button 
                                    onClick={handleSaveDraft}
                                    className="bg-secondary text-secondary-foreground px-6 py-3 rounded-md hover:bg-secondary/90 transition-colors"
                                >
                                    Save Draft
                                </button>
                                <button 
                                    onClick={() => setShowPreview(!showPreview)}
                                    className="bg-outline text-outline-foreground border border-input px-6 py-3 rounded-md hover:bg-accent hover:text-accent-foreground transition-colors"
                                >
                                    {showPreview ? "Hide Preview" : "Live Preview"}
                                </button>
                                {isEditMode && (
                                    <button 
                                        onClick={handleCancelEdit}
                                        className="bg-outline text-outline-foreground border border-input px-6 py-3 rounded-md hover:bg-accent hover:text-accent-foreground transition-colors"
                                    >
                                        Cancel
                                    </button>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
            
            {/* Template Selection Modal */}
            {showTemplateModal && (
                <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50">
                    <div className="bg-background border rounded-lg p-6 max-w-4xl w-full mx-4 max-h-[80vh] overflow-y-auto">
                        <div className="flex items-center justify-between mb-6">
                            <h2 className="text-2xl font-bold">Select a Free Template</h2>
                            <button
                                onClick={() => setShowTemplateModal(false)}
                                className="text-muted-foreground hover:text-foreground"
                            >
                                ✕
                            </button>
                        </div>
                        
                        {/* AI Recommendations Section */}
                        {aiAnalysis && (
                            <div className="mb-6 p-4 bg-gradient-to-r from-primary/10 to-secondary/10 rounded-lg border border-primary/20">
                                <div className="flex items-center gap-2 mb-3">
                                    <div className="text-primary">🤖</div>
                                    <h3 className="font-semibold text-lg">AI Recommendations</h3>
                                </div>
                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                                    <div>
                                        <p className="font-medium mb-1">Business Type Match: <span className="text-primary">{aiAnalysis.businessTypeMatch}</span></p>
                                        <p className="font-medium mb-1">Target Audience: <span className="text-muted-foreground">{aiAnalysis.targetAudience}</span></p>
                                        <p className="font-medium mb-1">Mobile Optimization: <span className="text-primary">{aiAnalysis.mobileOptimization}</span></p>
                                    </div>
                                    <div>
                                        <p className="font-medium mb-1">Modern Design Score: <span className="text-primary">{aiAnalysis.modernDesignScore}/100</span></p>
                                        <p className="font-medium mb-1">SEO Potential: <span className="text-primary">{aiAnalysis.seoPotential}</span></p>
                                        <p className="font-medium mb-1">Conversion Strategy: <span className="text-muted-foreground">{aiAnalysis.conversionStrategy}</span></p>
                                    </div>
                                </div>
                            </div>
                        )}
                        
                        {isLoadingTemplates ? (
                            <div className="text-center py-8">
                                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
                                <p>Loading templates...</p>
                            </div>
                        ) : (
                            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                                {availableTemplates.map((template) => (
                                    <div
                                        key={template.id}
                                        className={`border rounded-lg p-4 hover:border-primary transition-colors cursor-pointer relative ${
                                            template.aiRecommended ? 'border-primary/50 bg-primary/5' : ''
                                        }`}
                                        onClick={() => handleTemplateSelect(template)}
                                    >
                                        {/* AI Recommendation Badge */}
                                        {template.aiRecommended && (
                                            <div className="absolute top-2 right-2 bg-primary text-primary-foreground px-2 py-1 rounded-full text-xs font-medium flex items-center gap-1">
                                                <span>🤖</span>
                                                <span>AI Recommended</span>
                                            </div>
                                        )}
                                        
                                        <div className="aspect-video bg-gradient-to-br from-primary/20 to-secondary/20 rounded mb-3 flex items-center justify-center">
                                            <div className="text-center">
                                                <div className="text-2xl mb-2">🎨</div>
                                                <div className="text-sm font-medium">{template.name}</div>
                                            </div>
                                        </div>
                                        
                                        <h3 className="font-medium mb-1">{template.name}</h3>
                                        <p className="text-sm text-muted-foreground mb-2">{template.description}</p>
                                        
                                        {/* AI Score */}
                                        {template.aiScore && (
                                            <div className="mb-2">
                                                <div className="flex items-center gap-2 mb-1">
                                                    <span className="text-xs font-medium text-primary">AI Score:</span>
                                                    <span className="text-xs font-bold">{template.aiScore}/100</span>
                                                </div>
                                                <div className="w-full bg-gray-200 rounded-full h-2">
                                                    <div 
                                                        className="bg-primary h-2 rounded-full transition-all duration-300"
                                                        style={{ width: `${template.aiScore}%` }}
                                                    ></div>
                                                </div>
                                            </div>
                                        )}
                                        
                                        <div className="flex flex-wrap gap-1 mb-2">
                                            {template.features.slice(0, 3).map((feature: string) => (
                                                <span
                                                    key={feature}
                                                    className="text-xs bg-accent px-2 py-1 rounded"
                                                >
                                                    {feature}
                                                </span>
                                            ))}
                                        </div>
                                        
                                        {/* AI Reasoning */}
                                        {template.aiReasoning && (
                                            <div className="mb-2 p-2 bg-primary/5 rounded text-xs text-muted-foreground">
                                                <p className="font-medium mb-1">Why AI recommends this:</p>
                                                <p>{template.aiReasoning}</p>
                                            </div>
                                        )}
                                        
                                        <div className="flex items-center justify-between text-xs text-muted-foreground">
                                            <span>Source: {template.source}</span>
                                            <button
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    window.open(template.preview, '_blank');
                                                }}
                                                className="text-primary hover:text-primary/80"
                                            >
                                                Preview
                                            </button>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        )}
                        
                        <div className="mt-6 text-center">
                            <p className="text-sm text-muted-foreground mb-4">
                                These templates are from free sources and will be enhanced with AI-generated content.
                            </p>
                            <button
                                onClick={() => setShowTemplateModal(false)}
                                className="bg-secondary text-secondary-foreground px-4 py-2 rounded-md hover:bg-secondary/90 transition-colors"
                            >
                                Close
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
} 