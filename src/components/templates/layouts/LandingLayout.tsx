import React from 'react';

interface LandingLayoutProps {
  children: React.ReactNode;
  className?: string;
}

const LandingLayout: React.FC<LandingLayoutProps> = ({
  children,
  className = ""
}) => {
  return (
    <div className={`min-h-screen ${className}`}>
      <header className="bg-white shadow-sm">
        <nav className="container mx-auto px-4 py-4">
          <div className="flex justify-between items-center">
            <h1 className="text-2xl font-bold text-gray-900">Landing</h1>
            <div className="space-x-6">
              <a href="#home" className="text-gray-600 hover:text-gray-900">Home</a>
              <a href="#features" className="text-gray-600 hover:text-gray-900">Features</a>
              <a href="#pricing" className="text-gray-600 hover:text-gray-900">Pricing</a>
              <a href="#contact" className="text-gray-600 hover:text-gray-900">Contact</a>
            </div>
          </div>
        </nav>
      </header>
      
      <main>
        {children}
      </main>
      
      <footer className="bg-gray-900 text-white py-8">
        <div className="container mx-auto px-4 text-center">
          <p>&copy; 2024 Landing. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
};

export default LandingLayout; 