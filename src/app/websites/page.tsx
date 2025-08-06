"use client";

import { useAuth } from "@clerk/nextjs";
import { useState, useEffect } from "react";
import Link from "next/link";

interface WebsiteData {
    id: number;
    websiteName: string;
    websiteType: string;
    description: string;
    features: string[];
    createdAt: string;
    userId: string;
}

export default function WebsitesPage() {
    const { isLoaded, userId } = useAuth();
    const [websites, setWebsites] = useState<WebsiteData[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        if (isLoaded && !userId) {
            window.location.href = "/sign-in";
            return;
        }

        // Load saved drafts
        const drafts = JSON.parse(localStorage.getItem('websiteDrafts') || '[]');
        setWebsites(drafts);
        setIsLoading(false);
    }, [isLoaded, userId]);

    const handleEditWebsite = (website: WebsiteData) => {
        // Store the website data for editing
        localStorage.setItem('editingWebsite', JSON.stringify(website));
        // Redirect to builder with edit mode
        window.location.href = "/builder?mode=edit";
    };

    const handlePreviewWebsite = (website: WebsiteData) => {
        // Store the website data for preview
        localStorage.setItem('currentWebsite', JSON.stringify(website));
        // Redirect to preview page
        window.location.href = "/preview";
    };

    if (!isLoaded || isLoading) {
        return (
            <div className="min-h-screen bg-background flex items-center justify-center">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
                    <p className="text-muted-foreground">Loading...</p>
                </div>
            </div>
        );
    }

    const getWebsiteTypeDisplay = (type: string) => {
        const typeMap: { [key: string]: string } = {
            business: "Business Website",
            portfolio: "Portfolio",
            blog: "Blog",
            ecommerce: "E-commerce",
            personal: "Personal Website",
            landing: "Landing Page",
            restaurant: "Restaurant",
            agency: "Agency"
        };
        return typeMap[type] || type;
    };

    const formatDate = (dateString: string) => {
        return new Date(dateString).toLocaleDateString();
    };

    const handleDeleteWebsite = (id: number) => {
        if (confirm("Are you sure you want to delete this website?")) {
            const updatedWebsites = websites.filter(website => website.id !== id);
            setWebsites(updatedWebsites);
            localStorage.setItem('websiteDrafts', JSON.stringify(updatedWebsites));
        }
    };

    return (
        <div className="min-h-screen bg-background">
            <div className="container mx-auto px-4 py-8">
                <div className="max-w-6xl mx-auto">
                    <div className="flex items-center justify-between mb-8">
                        <h1 className="text-4xl font-bold">My Websites</h1>
                        <Link 
                            href="/dashboard" 
                            className="text-muted-foreground hover:text-foreground transition-colors"
                        >
                            ← Back to Dashboard
                        </Link>
                    </div>
                    
                    {websites.length === 0 ? (
                        <div className="bg-card border rounded-lg p-8 text-center">
                            <h2 className="text-2xl font-semibold mb-4">No Websites Yet</h2>
                            <p className="text-muted-foreground mb-6">
                                You haven&apos;t created any websites yet. Start building your first website!
                            </p>
                            <Link 
                                href="/builder"
                                className="bg-primary text-primary-foreground px-6 py-3 rounded-md hover:bg-primary/90 transition-colors"
                            >
                                Create Your First Website
                            </Link>
                        </div>
                    ) : (
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                            {websites.map((website) => (
                                <div key={website.id} className="bg-card border rounded-lg p-6">
                                    <div className="flex items-start justify-between mb-4">
                                        <div>
                                            <h3 className="text-xl font-semibold mb-2">{website.websiteName}</h3>
                                            <p className="text-sm text-muted-foreground mb-2">
                                                {getWebsiteTypeDisplay(website.websiteType)}
                                            </p>
                                            <p className="text-xs text-muted-foreground">
                                                Created: {formatDate(website.createdAt)}
                                            </p>
                                        </div>
                                        <button
                                            onClick={() => handleDeleteWebsite(website.id)}
                                            className="text-red-500 hover:text-red-700 transition-colors"
                                        >
                                            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                                                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                                            </svg>
                                        </button>
                                    </div>
                                    
                                    <p className="text-sm text-muted-foreground mb-4 line-clamp-3">
                                        {website.description}
                                    </p>
                                    
                                    {website.features.length > 0 && (
                                        <div className="mb-4">
                                            <p className="text-xs font-medium text-muted-foreground mb-2">Features:</p>
                                            <div className="flex flex-wrap gap-1">
                                                {website.features.slice(0, 3).map((feature, index) => (
                                                    <span key={index} className="bg-blue-100 text-blue-800 px-2 py-1 rounded text-xs">
                                                        {feature}
                                                    </span>
                                                ))}
                                                {website.features.length > 3 && (
                                                    <span className="text-xs text-muted-foreground">
                                                        +{website.features.length - 3} more
                                                    </span>
                                                )}
                                            </div>
                                        </div>
                                    )}
                                    
                                    <div className="flex gap-2">
                                        <button 
                                            onClick={() => handlePreviewWebsite(website)}
                                            className="bg-primary text-primary-foreground px-4 py-2 rounded-md hover:bg-primary/90 transition-colors text-sm"
                                        >
                                            Preview
                                        </button>
                                        <button 
                                            onClick={() => handleEditWebsite(website)}
                                            className="bg-secondary text-secondary-foreground px-4 py-2 rounded-md hover:bg-secondary/90 transition-colors text-sm"
                                        >
                                            Edit
                                        </button>
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </div>
    );
} 