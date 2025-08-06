import React from 'react';

interface BlogPost {
  title: string;
  excerpt: string;
  date: string;
  author: string;
  image: string;
}

interface BlogSectionProps {
  title?: string;
  posts?: BlogPost[];
  className?: string;
}

const BlogSection: React.FC<BlogSectionProps> = ({
  title = "Latest Blog Posts",
  posts = [
    {
      title: "Getting Started with Web Development",
      excerpt: "Learn the fundamentals of modern web development and best practices.",
      date: "2024-01-15",
      author: "John Doe",
      image: "https://via.placeholder.com/400x250/667eea/ffffff?text=Blog+1"
    },
    {
      title: "Design Trends for 2024",
      excerpt: "Explore the latest design trends that will dominate the industry.",
      date: "2024-01-10",
      author: "Jane Smith",
      image: "https://via.placeholder.com/400x250/667eea/ffffff?text=Blog+2"
    },
    {
      title: "Optimizing Website Performance",
      excerpt: "Tips and tricks to improve your website's loading speed and performance.",
      date: "2024-01-05",
      author: "Mike Johnson",
      image: "https://via.placeholder.com/400x250/667eea/ffffff?text=Blog+3"
    }
  ],
  className = ""
}) => {
  return (
    <section className={`py-16 bg-gray-50 ${className}`}>
      <div className="container mx-auto px-4">
        <h2 className="text-3xl font-bold text-center text-gray-900 mb-12">{title}</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {posts.map((post, index) => (
            <article key={index} className="bg-white rounded-lg shadow-lg overflow-hidden">
              <img 
                src={post.image} 
                alt={post.title}
                className="w-full h-48 object-cover"
              />
              <div className="p-6">
                <h3 className="text-xl font-semibold text-gray-900 mb-2">{post.title}</h3>
                <p className="text-gray-600 mb-4">{post.excerpt}</p>
                <div className="flex justify-between items-center text-sm text-gray-500">
                  <span>{post.author}</span>
                  <span>{new Date(post.date).toLocaleDateString()}</span>
                </div>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
};

export default BlogSection; 