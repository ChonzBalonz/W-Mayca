import React from 'react';

interface TeamMember {
  name: string;
  role: string;
  bio: string;
  avatar: string;
}

interface TeamSectionProps {
  title?: string;
  members?: TeamMember[];
  className?: string;
}

const TeamSection: React.FC<TeamSectionProps> = ({
  title = "Our Team",
  members = [
    {
      name: "John Doe",
      role: "CEO & Founder",
      bio: "Passionate about creating innovative solutions",
      avatar: "https://via.placeholder.com/200x200/667eea/ffffff?text=JD"
    },
    {
      name: "Jane Smith",
      role: "Design Director",
      bio: "Creative mind with years of design experience",
      avatar: "https://via.placeholder.com/200x200/667eea/ffffff?text=JS"
    },
    {
      name: "Mike Johnson",
      role: "Lead Developer",
      bio: "Expert in modern web technologies",
      avatar: "https://via.placeholder.com/200x200/667eea/ffffff?text=MJ"
    }
  ],
  className = ""
}) => {
  return (
    <section className={`py-16 bg-gray-50 ${className}`}>
      <div className="container mx-auto px-4">
        <h2 className="text-3xl font-bold text-center text-gray-900 mb-12">{title}</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {members.map((member, index) => (
            <div key={index} className="bg-white rounded-lg shadow-lg p-6 text-center">
              <img 
                src={member.avatar} 
                alt={member.name}
                className="w-32 h-32 rounded-full mx-auto mb-4"
              />
              <h3 className="text-xl font-semibold text-gray-900 mb-2">{member.name}</h3>
              <p className="text-blue-600 font-medium mb-4">{member.role}</p>
              <p className="text-gray-600">{member.bio}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};

export default TeamSection; 