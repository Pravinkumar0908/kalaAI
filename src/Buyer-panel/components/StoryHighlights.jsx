import React from 'react';

const StoryHighlights = () => {
  const stories = [
    {
      id: 1,
      artisan: 'Ravi Kumar',
      image: '/api/placeholder/400/300',
      title: 'The Art of Blue Pottery',
      preview: 'Discover how Ravi creates stunning blue pottery using traditional techniques passed down through generations...',
      readTime: '3 min read'
    },
    {
      id: 2,
      artisan: 'Meera Devi',
      image: '/api/placeholder/400/300',
      title: 'Weaving Dreams into Reality',
      preview: 'Follow Meera\'s journey as she transforms simple threads into beautiful textiles that tell stories...',
      readTime: '4 min read'
    },
    {
      id: 3,
      artisan: 'Arjun Singh',
      image: '/api/placeholder/400/300',
      title: 'Miniature Worlds',
      preview: 'Step into Arjun\'s workshop where he creates intricate miniature paintings with incredible detail...',
      readTime: '5 min read'
    }
  ];

  return (
    <div className="bg-gray-50 py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-10">
          <h2 className="text-3xl font-bold text-gray-900 mb-4">Artisan Stories</h2>
          <p className="text-gray-600">Get inspired by the craftspeople behind your favorite products</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {stories.map((story) => (
            <div
              key={story.id}
              className="bg-white rounded-lg shadow-md hover:shadow-xl transition-shadow duration-300 overflow-hidden group"
            >
              <div className="relative">
                <img
                  src={story.image}
                  alt={story.title}
                  className="w-full h-48 object-cover group-hover:scale-105 transition-transform duration-300"
                />
                <div className="absolute bottom-4 left-4 bg-black bg-opacity-70 text-white px-3 py-1 rounded-full text-sm">
                  {story.readTime}
                </div>
              </div>
              
              <div className="p-6">
                <div className="text-sm text-orange-600 font-semibold mb-2">by {story.artisan}</div>
                <h3 className="text-xl font-bold text-gray-900 mb-3">{story.title}</h3>
                <p className="text-gray-600 mb-4 line-clamp-3">{story.preview}</p>
                
                <button className="text-orange-600 hover:text-orange-700 font-semibold inline-flex items-center transition-colors">
                  Read More 
                  <svg className="w-4 h-4 ml-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                  </svg>
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default StoryHighlights;
