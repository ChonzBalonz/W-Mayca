"use client";

import { SignUp } from "@clerk/nextjs";
import { useEffect, useState } from "react";

const SignUpPage = () => {
    const [isLoading, setIsLoading] = useState(true);

    useEffect(() => {
        // Give Clerk time to load
        const timer = setTimeout(() => {
            setIsLoading(false);
        }, 2000); // Increased to 2 seconds

        return () => clearTimeout(timer);
    }, []);

    return (
        <div className="w-full flex items-center justify-center min-h-screen">
            {isLoading ? (
                <div className="text-center">
                    <h1 className="text-2xl font-bold mb-4">Loading...</h1>
                    <p className="text-muted-foreground">Please wait while we load the sign-up form.</p>
                </div>
            ) : (
                <div className="w-full max-w-md">
                    <SignUp 
                        appearance={{
                            elements: {
                                formButtonPrimary: "bg-primary text-primary-foreground hover:bg-primary/90",
                                card: "bg-card border rounded-lg shadow-lg",
                                headerTitle: "text-2xl font-bold",
                                headerSubtitle: "text-muted-foreground"
                            }
                        }}
                        redirectUrl="/dashboard"
                        signInUrl="/sign-in"
                    />
                </div>
            )}
        </div>
    );
};

export default SignUpPage;
