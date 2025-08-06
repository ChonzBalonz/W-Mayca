"use client";

import Link from "next/link";
import { useState, useEffect } from "react";
import { useAuth } from "@clerk/nextjs";
import JSZip from "jszip";

interface WebsiteData {
    id: number;
    websiteName: string;
    websiteType: string;
    description: string;
    features: string[];
    createdAt: string;
    userId: string;
    html?: string;
    additionalFiles?: { [key: string]: string };
    generateMultipleFiles?: boolean;
    separateFiles?: string[];
}

export default function PreviewPage() {
    const { isLoaded, userId } = useAuth();
    const [websiteData, setWebsiteData] = useState<WebsiteData | null>(null);
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        if (isLoaded && !userId) {
            window.location.href = "/sign-in";
            return;
        }

        // Get website data from localStorage
        const storedData = localStorage.getItem('currentWebsite');
        if (storedData) {
            setWebsiteData(JSON.parse(storedData));
        }
        setIsLoading(false);
    }, [isLoaded, userId]);

    const handleEditWebsite = () => {
        if (websiteData) {
            // Store the current website data for editing
            localStorage.setItem('editingWebsite', JSON.stringify(websiteData));
            // Redirect to builder with edit mode
            window.location.href = "/builder?mode=edit";
        }
    };

    const handlePublishWebsite = () => {
        if (websiteData) {
            // Save to published websites
            const publishedWebsites = JSON.parse(localStorage.getItem('publishedWebsites') || '[]');
            const publishedWebsite = {
                ...websiteData,
                publishedAt: new Date().toISOString(),
                status: 'published',
                publishedId: `pub_${Date.now()}`
            };
            publishedWebsites.push(publishedWebsite);
            localStorage.setItem('publishedWebsites', JSON.stringify(publishedWebsites));
            
            // Remove from drafts if it exists there
            const drafts = JSON.parse(localStorage.getItem('websiteDrafts') || '[]');
            const updatedDrafts = drafts.filter((draft: any) => draft.id !== websiteData.id);
            localStorage.setItem('websiteDrafts', JSON.stringify(updatedDrafts));
            
            // Clear current website data
            localStorage.removeItem('currentWebsite');
            
            // Show success message and redirect
            alert("Website published successfully! Redirecting to published websites...");
            window.location.href = "/published";
        }
    };

    const handleDownloadWebsite = () => {
        if (websiteData && websiteData.html) {
            const blob = new Blob([websiteData.html], { type: 'text/html' });
            const url = URL.createObjectURL(blob);
            const a = document.createElement('a');
            a.href = url;
            a.download = `${websiteData.websiteName.toLowerCase().replace(/\s+/g, '-')}.html`;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            URL.revokeObjectURL(url);
        }
    };

    const handleDownloadAllFiles = async () => {
        if (websiteData && websiteData.html) {
            try {
                const zip = new JSZip();
                
                // Add main index.html file
                zip.file('index.html', websiteData.html);
                
                // Add additional files if they exist
                if (websiteData.additionalFiles) {
                    Object.entries(websiteData.additionalFiles).forEach(([filename, content]) => {
                        zip.file(filename, content);
                    });
                }
                
                // Generate and download the zip file
                const content = await zip.generateAsync({ type: 'blob' });
                const url = URL.createObjectURL(content);
                const a = document.createElement('a');
                a.href = url;
                a.download = `${websiteData.websiteName.toLowerCase().replace(/\s+/g, '-')}-website.zip`;
                document.body.appendChild(a);
                a.click();
                document.body.removeChild(a);
                URL.revokeObjectURL(url);
            } catch (error) {
                console.error('Error creating zip file:', error);
                alert('Error creating zip file. Please try again.');
            }
        }
    };

    if (!isLoaded || isLoading) {
        return (
            <div className="min-h-screen bg-background flex items-center justify-center">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary mx-auto mb-4"></div>
                    <p className="text-muted-foreground">Loading preview...</p>
                </div>
            </div>
        );
    }

    if (!websiteData) {
        return (
            <div className="min-h-screen bg-background">
                <div className="container mx-auto px-4 py-8">
                    <div className="max-w-4xl mx-auto text-center">
                        <h1 className="text-4xl font-bold mb-4">No Website Found</h1>
                        <p className="text-muted-foreground mb-6">
                            No website data found. Please create a website first.
                        </p>
                        <Link 
                            href="/builder"
                            className="bg-primary text-primary-foreground px-6 py-3 rounded-md hover:bg-primary/90 transition-colors"
                        >
                            Create Website
                        </Link>
                    </div>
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

    return (
        <div className="min-h-screen bg-background">
            <div className="container mx-auto px-4 py-8">
                <div className="max-w-6xl mx-auto">
                    <div className="flex items-center justify-between mb-8">
                        <h1 className="text-4xl font-bold">Website Preview</h1>
                        <Link 
                            href="/dashboard" 
                            className="text-muted-foreground hover:text-foreground transition-colors"
                        >
                            ← Back to Dashboard
                        </Link>
                    </div>
                    
                    <div className="bg-card border rounded-lg p-8">
                        <div className="text-center mb-8">
                            <h2 className="text-2xl font-semibold mb-4">Your AI-Generated Website is Ready!</h2>
                            <p className="text-muted-foreground mb-6">
                                Your {getWebsiteTypeDisplay(websiteData.websiteType)} has been generated successfully. Here&apos;s your live website preview.
                            </p>
                        </div>
                        
                        {/* Website Preview */}
                        <div className="border rounded-lg overflow-hidden mb-8">
                            <div className="bg-gray-100 p-4 border-b">
                                <div className="flex items-center gap-2">
                                    <div className="w-3 h-3 rounded-full bg-red-500"></div>
                                    <div className="w-3 h-3 rounded-full bg-yellow-500"></div>
                                    <div className="w-3 h-3 rounded-full bg-green-500"></div>
                                    <span className="ml-4 text-sm text-gray-600">{websiteData.websiteName.toLowerCase().replace(/\s+/g, '-')}.com</span>
                                </div>
                            </div>
                            <div className="bg-white">
                                {websiteData.html ? (
                                    <iframe
                                        srcDoc={websiteData.html}
                                        className="w-full h-[600px] border-0"
                                        title="Website Preview"
                                        sandbox="allow-scripts allow-same-origin"
                                    />
                                ) : (
                                    <div className="p-8 text-center">
                                        <p className="text-muted-foreground">No HTML content available for preview.</p>
                                    </div>
                                )}
                            </div>
                        </div>
                        
                        {/* Action Buttons */}
                        <div className="flex flex-col sm:flex-row gap-4 justify-center">
                            <button 
                                onClick={handlePublishWebsite}
                                className="bg-primary text-primary-foreground px-6 py-3 rounded-md hover:bg-primary/90 transition-colors"
                            >
                                Publish Website
                            </button>
                            <button 
                                onClick={handleEditWebsite}
                                className="bg-secondary text-secondary-foreground px-6 py-3 rounded-md hover:bg-secondary/90 transition-colors"
                            >
                                Edit Website
                            </button>
                            <button 
                                onClick={handleDownloadWebsite}
                                className="bg-green-600 text-white px-6 py-3 rounded-md hover:bg-green-700 transition-colors"
                            >
                                Download Main HTML
                            </button>
                            {websiteData.generateMultipleFiles && websiteData.additionalFiles && Object.keys(websiteData.additionalFiles).length > 0 && (
                                <button 
                                    onClick={handleDownloadAllFiles}
                                    className="bg-blue-600 text-white px-6 py-3 rounded-md hover:bg-blue-700 transition-colors"
                                >
                                    Download ZIP
                                </button>
                            )}
                            <Link 
                                href="/builder"
                                className="bg-outline text-outline-foreground border border-input px-6 py-3 rounded-md hover:bg-accent hover:text-accent-foreground transition-colors text-center"
                            >
                                Create Another
                            </Link>
                        </div>
                        
                        {/* File Information */}
                        {websiteData.generateMultipleFiles && websiteData.additionalFiles && Object.keys(websiteData.additionalFiles).length > 0 && (
                            <div className="mt-6 p-4 bg-blue-50 border border-blue-200 rounded-lg">
                                <h3 className="text-lg font-semibold text-blue-900 mb-2">Generated Files</h3>
                                <p className="text-blue-700 mb-3">
                                    Your website includes multiple HTML files for different pages:
                                </p>
                                <ul className="text-blue-700 space-y-1">
                                    <li>• <strong>index.html</strong> - Main homepage</li>
                                    {Object.keys(websiteData.additionalFiles).map((filename) => (
                                        <li key={filename}>• <strong>{filename}</strong> - {filename.replace('.html', '').charAt(0).toUpperCase() + filename.replace('.html', '').slice(1)} page</li>
                                    ))}
                                </ul>
                                <p className="text-blue-600 text-sm mt-3">
                                    Use &quot;Download ZIP&quot; to get all HTML files as a single zip archive.
                                </p>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
} 