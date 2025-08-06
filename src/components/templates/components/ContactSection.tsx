import React, { useState } from 'react';
import { cn } from '@/lib/utils';

interface ContactSectionProps {
  title?: string;
  subtitle?: string;
  contactInfo?: {
    address?: string;
    phone?: string;
    email?: string;
  };
  layout?: 'centered' | 'split' | 'minimal';
  theme?: {
    primaryColor?: string;
    textColor?: string;
    backgroundColor?: string;
  };
  className?: string;
  onSubmit?: (data: any) => void;
}

const ContactSection: React.FC<ContactSectionProps> = ({
  title = "Get in Touch",
  subtitle = "We'd love to hear from you. Send us a message and we'll respond as soon as possible.",
  contactInfo,
  layout = 'centered',
  theme = {},
  className,
  onSubmit
}) => {
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: '',
    message: ''
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (onSubmit) {
      onSubmit(formData);
    }
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const baseClasses = "py-20 px-4";
  
  const layoutClasses = {
    'centered': "max-w-2xl mx-auto text-center",
    'split': "grid grid-cols-1 lg:grid-cols-2 gap-12",
    'minimal': "max-w-lg mx-auto"
  };

  const containerClasses = cn(
    baseClasses,
    className
  );

  return (
    <section 
      className={containerClasses}
      style={{ backgroundColor: theme.backgroundColor }}
    >
      <div className="container mx-auto">
        <div className={layoutClasses[layout]}>
          <div className="mb-8">
            <h2 
              className="text-3xl md:text-4xl font-bold mb-4"
              style={{ color: theme.textColor }}
            >
              {title}
            </h2>
            {subtitle && (
              <p className="text-lg text-gray-600">
                {subtitle}
              </p>
            )}
          </div>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label htmlFor="name" className="block text-sm font-medium mb-2">
                  Name
                </label>
                <input
                  type="text"
                  id="name"
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  required
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
              
              <div>
                <label htmlFor="email" className="block text-sm font-medium mb-2">
                  Email
                </label>
                <input
                  type="email"
                  id="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  required
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
            </div>
            
            <div>
              <label htmlFor="subject" className="block text-sm font-medium mb-2">
                Subject
              </label>
              <input
                type="text"
                id="subject"
                name="subject"
                value={formData.subject}
                onChange={handleChange}
                required
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
            
            <div>
              <label htmlFor="message" className="block text-sm font-medium mb-2">
                Message
              </label>
              <textarea
                id="message"
                name="message"
                value={formData.message}
                onChange={handleChange}
                required
                rows={6}
                className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
            
            <button
              type="submit"
              className="w-full px-8 py-4 text-lg font-semibold rounded-lg transition-all duration-300 hover:scale-105"
              style={{
                backgroundColor: theme.primaryColor || '#3b82f6',
                color: '#ffffff'
              }}
            >
              Send Message
            </button>
          </form>

          {contactInfo && (
            <div className="mt-12 pt-8 border-t border-gray-200">
              <h3 className="text-xl font-semibold mb-4">Contact Information</h3>
              <div className="space-y-2">
                {contactInfo.address && (
                  <p className="flex items-center">
                    <span className="mr-2">📍</span>
                    {contactInfo.address}
                  </p>
                )}
                {contactInfo.phone && (
                  <p className="flex items-center">
                    <span className="mr-2">📞</span>
                    {contactInfo.phone}
                  </p>
                )}
                {contactInfo.email && (
                  <p className="flex items-center">
                    <span className="mr-2">✉️</span>
                    {contactInfo.email}
                  </p>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
};

export default ContactSection; 