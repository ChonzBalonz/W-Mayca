import React from 'react';

interface PortfolioItem {
  title: string;
  description: string;
  image: string;
  category?: string;
}

interface PortfolioSectionProps {
  title?: string;
  items?: PortfolioItem[];
  className?: string;
}

const PortfolioSection: React.FC<PortfolioSectionProps> = ({
  title = "Our Portfolio",
  items = [
    {
      title: "Project One",
      description: "Creative project showcase with innovative design",
      image: "https://via.placeholder.com/400x300/667eea/ffffff?text=Project+1",
      category: "Design"
    },
    {
      title: "Project Two",
      description: "Professional work example with modern approach",
      image: "https://via.placeholder.com/400x300/667eea/ffffff?text=Project+2",
      category: "Development"
    },
    {
      title: "Project Three",
      description: "Innovative design solution for complex challenges",
      image: "https://via.placeholder.com/400x300/667eea/ffffff?text=Project+3",
      category: "Branding"
    }
  ],
  className = ""
}) => {
  return (
    <section className={`py-16 bg-white ${className}`}>
      <div className="container mx-auto px-4">
        <h2 className="text-3xl font-bold text-center text-gray-900 mb-12">{title}</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {items.map((item, index) => (
            <div key={index} className="bg-white rounded-lg shadow-lg overflow-hidden">
              <img 
                src={item.image} 
                alt={item.title}
                className="w-full h-48 object-cover"
              />
              <div className="p-6">
                <h3 className="text-xl font-semibold text-gray-900 mb-2">{item.title}</h3>
                <p className="text-gray-600 mb-4">{item.description}</p>
                {item.category && (
                  <span className="inline-block bg-blue-100 text-blue-800 text-sm px-3 py-1 rounded-full">
                    {item.category}
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default PortfolioSection; 