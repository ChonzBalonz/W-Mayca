import React from 'react';

interface AgencyLayoutProps {
  children: React.ReactNode;
  className?: string;
}

const AgencyLayout: React.FC<AgencyLayoutProps> = ({
  children,
  className = ""
}) => {
  return (
    <div className={`min-h-screen bg-gray-50 ${className}`}>
      <header className="bg-white shadow-sm">
        <nav className="container mx-auto px-4 py-4">
          <div className="flex justify-between items-center">
            <h1 className="text-2xl font-bold text-gray-900">Agency</h1>
            <div className="space-x-6">
              <a href="#home" className="text-gray-600 hover:text-gray-900">Home</a>
              <a href="#services" className="text-gray-600 hover:text-gray-900">Services</a>
              <a href="#portfolio" className="text-gray-600 hover:text-gray-900">Portfolio</a>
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
          <p>&copy; 2024 Agency. All rights reserved.</p>
        </div>
      </footer>
    </div>
  );
};

export default AgencyLayout; 