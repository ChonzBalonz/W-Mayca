"use client";

import { useState } from "react";

export default function TestPage() {
    const [count, setCount] = useState(0);
    
    return (
        <div className="min-h-screen bg-background flex items-center justify-center">
            <div className="text-center">
                <h1 className="text-4xl font-bold mb-4">Test Page</h1>
                <p className="text-muted-foreground mb-8">
                    This is a simple test page to check if Next.js is working.
                </p>
                <button 
                    onClick={() => setCount(count + 1)}
                    className="bg-primary text-primary-foreground px-6 py-3 rounded-md hover:bg-primary/90 transition-colors"
                >
                    Count: {count}
                </button>
            </div>
        </div>
    );
} 