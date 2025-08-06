"use client";

import { useAuth, useUser } from "@clerk/nextjs";
import { useState, useEffect } from "react";
import Link from "next/link";

export default function SettingsPage() {
    const { isLoaded, userId } = useAuth();
    const { user } = useUser();
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        if (isLoaded && !userId) {
            window.location.href = "/sign-in";
            return;
        }
        setIsLoading(false);
    }, [isLoaded, userId]);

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

    return (
        <div className="min-h-screen bg-background">
            <div className="container mx-auto px-4 py-8">
                <div className="max-w-4xl mx-auto">
                    <div className="flex items-center justify-between mb-8">
                        <h1 className="text-4xl font-bold">Account Settings</h1>
                        <Link 
                            href="/dashboard" 
                            className="text-muted-foreground hover:text-foreground transition-colors"
                        >
                            ← Back to Dashboard
                        </Link>
                    </div>
                    
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        {/* Profile Information */}
                        <div className="bg-card border rounded-lg p-6">
                            <h2 className="text-xl font-semibold mb-4">Profile Information</h2>
                            <div className="space-y-4">
                                <div>
                                    <label className="block text-sm font-medium mb-2">Email</label>
                                    <p className="text-muted-foreground">{user?.emailAddresses[0]?.emailAddress}</p>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium mb-2">Name</label>
                                    <p className="text-muted-foreground">{user?.fullName || 'Not set'}</p>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium mb-2">User ID</label>
                                    <p className="text-muted-foreground font-mono text-sm">{userId}</p>
                                </div>
                            </div>
                        </div>

                        {/* Account Statistics */}
                        <div className="bg-card border rounded-lg p-6">
                            <h2 className="text-xl font-semibold mb-4">Account Statistics</h2>
                            <div className="space-y-4">
                                <div>
                                    <label className="block text-sm font-medium mb-2">Websites Created</label>
                                    <p className="text-2xl font-bold text-primary">
                                        {JSON.parse(localStorage.getItem('websiteDrafts') || '[]').length}
                                    </p>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium mb-2">Member Since</label>
                                    <p className="text-muted-foreground">
                                        {user?.createdAt ? new Date(user.createdAt).toLocaleDateString() : 'Unknown'}
                                    </p>
                                </div>
                            </div>
                        </div>

                        {/* Preferences */}
                        <div className="bg-card border rounded-lg p-6">
                            <h2 className="text-xl font-semibold mb-4">Preferences</h2>
                            <div className="space-y-4">
                                <div>
                                    <label className="block text-sm font-medium mb-2">Theme</label>
                                    <select className="w-full px-3 py-2 border border-input rounded-md bg-background text-foreground focus:outline-none focus:ring-2 focus:ring-ring">
                                        <option value="system">System</option>
                                        <option value="light">Light</option>
                                        <option value="dark">Dark</option>
                                    </select>
                                </div>
                                <div>
                                    <label className="block text-sm font-medium mb-2">Notifications</label>
                                    <div className="space-y-2">
                                        <label className="flex items-center space-x-2">
                                            <input type="checkbox" className="rounded border-input" defaultChecked />
                                            <span className="text-sm">Email notifications</span>
                                        </label>
                                        <label className="flex items-center space-x-2">
                                            <input type="checkbox" className="rounded border-input" defaultChecked />
                                            <span className="text-sm">Website updates</span>
                                        </label>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Actions */}
                        <div className="bg-card border rounded-lg p-6">
                            <h2 className="text-xl font-semibold mb-4">Actions</h2>
                            <div className="space-y-3">
                                <button className="w-full bg-primary text-primary-foreground px-4 py-2 rounded-md hover:bg-primary/90 transition-colors">
                                    Export My Data
                                </button>
                                <button className="w-full bg-secondary text-secondary-foreground px-4 py-2 rounded-md hover:bg-secondary/90 transition-colors">
                                    Clear All Drafts
                                </button>
                                <button className="w-full bg-red-500 text-white px-4 py-2 rounded-md hover:bg-red-600 transition-colors">
                                    Delete Account
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
} 