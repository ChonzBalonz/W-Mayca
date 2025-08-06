import React from 'react';

interface Testimonial {
  name: string;
  role: string;
  content: string;
  avatar?: string;
}

interface TestimonialSectionProps {
  title?: string;
  testimonials?: Testimonial[];
  className?: string;
}

const TestimonialSection: React.FC<TestimonialSectionProps> = ({
  title = "What Our Clients Say",
  testimonials = [
    {
      name: "John Doe",
      role: "CEO, Tech Company",
      content: "Exceptional service and outstanding results. Highly recommended!",
      avatar: "https://via.placeholder.com/60x60/667eea/ffffff?text=JD"
    },
    {
      name: "Jane Smith",
      role: "Marketing Director",
      content: "Professional, reliable, and delivers on time. Great experience!",
      avatar: "https://via.placeholder.com/60x60/667eea/ffffff?text=JS"
    },
    {
      name: "Mike Johnson",
      role: "Startup Founder",
      content: "Transformed our business with innovative solutions. Amazing work!",
      avatar: "https://via.placeholder.com/60x60/667eea/ffffff?text=MJ"
    }
  ],
  className = ""
}) => {
  return (
    <section className={`py-16 bg-white ${className}`}>
      <div className="container mx-auto px-4">
        <h2 className="text-3xl font-bold text-center text-gray-900 mb-12">{title}</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {testimonials.map((testimonial, index) => (
            <div key={index} className="bg-gray-50 p-6 rounded-lg">
              <div className="flex items-center mb-4">
                <img 
                  src={testimonial.avatar} 
                  alt={testimonial.name}
                  className="w-12 h-12 rounded-full mr-4"
                />
                <div>
                  <h3 className="font-semibold text-gray-900">{testimonial.name}</h3>
                  <p className="text-sm text-gray-600">{testimonial.role}</p>
                </div>
              </div>
              <p className="text-gray-700 italic">&ldquo;{testimonial.content}&rdquo;</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default TestimonialSection; 