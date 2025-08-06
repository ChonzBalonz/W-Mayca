import { auth } from "@clerk/nextjs/server";
import { redirect } from "next/navigation";
import Link from "next/link";

export default async function DashboardPage() {
    const { userId } = await auth();
    
    if (!userId) {
        redirect("/sign-in");
    }

    return (
        <div className="min-h-screen bg-background">
            <div className="container mx-auto px-4 py-8">
                <div className="max-w-4xl mx-auto">
                    <h1 className="text-4xl font-bold mb-8">Welcome to Astra Dashboard</h1>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                        <div className="bg-card border rounded-lg p-6">
                            <h2 className="text-xl font-semibold mb-4">Create Website</h2>
                            <p className="text-muted-foreground mb-4">
                                Start building your dream website with AI assistance.
                            </p>
                            <Link 
                                href="/builder" 
                                className="inline-block bg-primary text-primary-foreground px-4 py-2 rounded-md hover:bg-primary/90 transition-colors"
                            >
                                Get Started
                            </Link>
                        </div>
                        
                        <div className="bg-card border rounded-lg p-6">
                            <h2 className="text-xl font-semibold mb-4">My Websites</h2>
                            <p className="text-muted-foreground mb-4">
                                View and manage your existing websites and drafts.
                            </p>
                            <Link 
                                href="/websites" 
                                className="inline-block bg-primary text-primary-foreground px-4 py-2 rounded-md hover:bg-primary/90 transition-colors"
                            >
                                View All
                            </Link>
                        </div>
                        
                        <div className="bg-card border rounded-lg p-6">
                            <h2 className="text-xl font-semibold mb-4">Published Websites</h2>
                            <p className="text-muted-foreground mb-4">
                                View your live published websites.
                            </p>
                            <Link 
                                href="/published" 
                                className="inline-block bg-primary text-primary-foreground px-4 py-2 rounded-md hover:bg-primary/90 transition-colors"
                            >
                                View Published
                            </Link>
                        </div>
                        
                        <div className="bg-card border rounded-lg p-6">
                            <h2 className="text-xl font-semibold mb-4">Account Settings</h2>
                            <p className="text-muted-foreground mb-4">
                                Manage your account and preferences.
                            </p>
                            <Link 
                                href="/settings" 
                                className="inline-block bg-primary text-primary-foreground px-4 py-2 rounded-md hover:bg-primary/90 transition-colors"
                            >
                                Settings
                            </Link>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
} 