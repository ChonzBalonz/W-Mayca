"use client";

import { useAuth } from "@clerk/nextjs";
import { useState, useEffect } from "react";
import Link from "next/link";

interface PublishedWebsite {
    id: number;
    websiteName: string;
    websiteType: string;
    description: string;
    features: string[];
    createdAt: string;
    publishedAt: string;
    publishedId: string;
    status: string;
    userId: string;
}

export default function PublishedWebsitesPage() {
    const { isLoaded, userId } = useAuth();
    const [publishedWebsites, setPublishedWebsites] = useState<PublishedWebsite[]>([]);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        if (isLoaded && !userId) {
            window.location.href = "/sign-in";
            return;
        }

        // Load published websites
        const published = JSON.parse(localStorage.getItem('publishedWebsites') || '[]');
        setPublishedWebsites(published);
        setIsLoading(false);
    }, [isLoaded, userId]);

    const handlePreviewWebsite = (website: PublishedWebsite) => {
        // Store the website data for preview
        localStorage.setItem('currentWebsite', JSON.stringify(website));
        // Redirect to preview page
        window.location.href = "/preview";
    };

    const handleUnpublishWebsite = (publishedId: string) => {
        if (confirm("Are you sure you want to unpublish this website? It will be moved back to drafts.")) {
            const website = publishedWebsites.find(w => w.publishedId === publishedId);
            if (website) {
                // Remove from published
                const updatedPublished = publishedWebsites.filter(w => w.publishedId !== publishedId);
                setPublishedWebsites(updatedPublished);
                localStorage.setItem('publishedWebsites', JSON.stringify(updatedPublished));
                
                // Add back to drafts
                const drafts = JSON.parse(localStorage.getItem('websiteDrafts') || '[]');
                const { publishedAt, publishedId, status, ...draftData } = website;
                drafts.push(draftData);
                localStorage.setItem('websiteDrafts', JSON.stringify(drafts));
                
                alert("Website unpublished and moved to drafts!");
            }
        }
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

    return (
        <div className="min-h-screen bg-background">
            <div className="container mx-auto px-4 py-8">
                <div className="max-w-6xl mx-auto">
                    <div className="flex items-center justify-between mb-8">
                        <h1 className="text-4xl font-bold">Published Websites</h1>
                        <Link 
                            href="/dashboard" 
                            className="text-muted-foreground hover:text-foreground transition-colors"
                        >
                            ← Back to Dashboard
                        </Link>
                    </div>
                    
                    {publishedWebsites.length === 0 ? (
                        <div className="bg-card border rounded-lg p-8 text-center">
                            <h2 className="text-2xl font-semibold mb-4">No Published Websites</h2>
                            <p className="text-muted-foreground mb-6">
                                You haven&apos;t published any websites yet. Create and publish your first website!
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
                            {publishedWebsites.map((website) => (
                                <div key={website.publishedId} className="bg-card border rounded-lg p-6">
                                    <div className="flex items-start justify-between mb-4">
                                        <div>
                                            <h3 className="text-xl font-semibold mb-2">{website.websiteName}</h3>
                                            <p className="text-sm text-muted-foreground mb-2">
                                                {getWebsiteTypeDisplay(website.websiteType)}
                                            </p>
                                            <p className="text-xs text-muted-foreground">
                                                Published: {formatDate(website.publishedAt)}
                                            </p>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <span className="bg-green-100 text-green-800 px-2 py-1 rounded text-xs">
                                                Published
                                            </span>
                                        </div>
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
                                            View Live
                                        </button>
                                        <button 
                                            onClick={() => handleUnpublishWebsite(website.publishedId)}
                                            className="bg-yellow-500 text-white px-4 py-2 rounded-md hover:bg-yellow-600 transition-colors text-sm"
                                        >
                                            Unpublish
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