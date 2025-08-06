import React from 'react';

interface AboutSectionProps {
  title?: string;
  content?: string;
  image?: string;
  className?: string;
}

const AboutSection: React.FC<AboutSectionProps> = ({
  title = "About Us",
  content = "We are a professional team dedicated to delivering exceptional results.",
  image = "https://via.placeholder.com/600x400/667eea/ffffff?text=About+Us",
  className = ""
}) => {
  return (
    <section className={`py-16 bg-gray-50 ${className}`}>
      <div className="container mx-auto px-4">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-center">
          <div>
            <h2 className="text-3xl font-bold text-gray-900 mb-6">{title}</h2>
            <p className="text-lg text-gray-600 leading-relaxed">{content}</p>
          </div>
          <div>
            <img 
              src={image} 
              alt={title}
              className="w-full h-auto rounded-lg shadow-lg"
            />
          </div>
        </div>
      </div>
    </section>
  );
};

export default AboutSection; 