import React from 'react';

interface NavigationProps {
  companyName?: string;
  links?: { name: string; href: string }[];
  className?: string;
}

const Navigation: React.FC<NavigationProps> = ({
  companyName = "Your Company",
  links = [
    { name: "Home", href: "#home" },
    { name: "About", href: "#about" },
    { name: "Services", href: "#services" },
    { name: "Contact", href: "#contact" }
  ],
  className = ""
}) => {
  return (
    <nav className={`bg-white shadow-lg ${className}`}>
      <div className="container mx-auto px-4">
        <div className="flex justify-between items-center py-4">
          <div className="text-xl font-bold text-gray-900">
            {companyName}
          </div>
          <ul className="hidden md:flex space-x-8">
            {links.map((link, index) => (
              <li key={index}>
                <a 
                  href={link.href}
                  className="text-gray-700 hover:text-blue-600 transition-colors"
                >
                  {link.name}
                </a>
              </li>
            ))}
          </ul>
          <button className="md:hidden">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
            </svg>
          </button>
        </div>
      </div>
    </nav>
  );
};

export default Navigation; 