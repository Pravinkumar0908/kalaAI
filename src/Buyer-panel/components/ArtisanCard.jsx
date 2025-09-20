import React from 'react';

const ArtisanCard = ({ artisan, onViewProfile, viewMode }) => {
  if (viewMode === 'list') {
    return (
      <div className="bg-white border border-gray-200 rounded-lg p-6 hover:shadow-md transition-shadow duration-300">
        <div className="flex items-center space-x-6">
          <div className="relative">
            <img 
              src={artisan.image} 
              alt={artisan.name}
              className="w-20 h-20 rounded-full object-cover"
            />
            {artisan.verified && (
              <div className="absolute -top-1 -right-1 bg-blue-600 text-white rounded-full p-1">
                <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
                  <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
                </svg>
              </div>
            )}
          </div>

          <div className="flex-1">
            <div className="flex items-start justify-between">
              <div>
                <h3 className="text-lg font-bold text-gray-900">{artisan.name}</h3>
                <p className="text-blue-600 font-medium">{artisan.shopName}</p>
                <p className="text-gray-500 text-sm">{artisan.location}</p>
              </div>
              
              <div className="text-right">
                <div className="flex items-center">
                  <span className="text-yellow-400 mr-1">★</span>
                  <span className="font-semibold">{artisan.rating}</span>
                  <span className="text-gray-500 text-sm ml-1">({artisan.reviews})</span>
                </div>
                <p className="text-sm text-gray-600">{artisan.experience}</p>
              </div>
            </div>

            <div className="mt-3 flex items-center justify-between">
              <div className="flex flex-wrap gap-2">
                {artisan.specialties.slice(0, 2).map((specialty, index) => (
                  <span key={index} className="px-2 py-1 bg-gray-100 text-gray-700 text-xs rounded-full">
                    {specialty}
                  </span>
                ))}
              </div>
              
              <button 
                onClick={() => onViewProfile(artisan)}
                className="bg-blue-600 text-white px-4 py-2 rounded-lg text-sm font-medium hover:bg-blue-700 transition-colors"
              >
                View Profile
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white border border-gray-200 rounded-lg overflow-hidden hover:shadow-lg transition-all duration-300 hover:-translate-y-1">
      <div className="relative">
        <img 
          src={artisan.image} 
          alt={artisan.name}
          className="w-full h-48 object-cover"
        />
        <div className="absolute top-3 right-3">
          <div className="bg-white/95 backdrop-blur-sm px-2 py-1 rounded-full flex items-center">
            <span className="text-yellow-400 text-sm mr-1">★</span>
            <span className="text-sm font-semibold text-gray-800">{artisan.rating}</span>
          </div>
        </div>
        <div className="absolute top-3 left-3">
          <span className="bg-blue-600 text-white px-3 py-1 rounded-full text-xs font-medium">
            {artisan.category}
          </span>
        </div>
        {artisan.verified && (
          <div className="absolute bottom-3 right-3 bg-green-600 text-white p-1.5 rounded-full">
            <svg className="w-3 h-3" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" />
            </svg>
          </div>
        )}
      </div>

      <div className="p-5">
        <div className="mb-3">
          <h3 className="text-lg font-bold text-gray-900 mb-1">{artisan.name}</h3>
          <p className="text-blue-600 font-medium text-sm mb-2">{artisan.shopName}</p>
          
          <div className="flex items-center text-gray-600 text-sm mb-2">
            <svg className="w-4 h-4 mr-1 text-red-500" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M5.05 4.05a7 7 0 119.9 9.9L10 18.9l-4.95-4.95a7 7 0 010-9.9zM10 11a2 2 0 100-4 2 2 0 000 4z" clipRule="evenodd" />
            </svg>
            {artisan.location}
          </div>

          <div className="text-sm text-gray-600">
            {artisan.reviews} reviews • {artisan.experience}
          </div>
        </div>

        <div className="mb-4">
          <div className="flex flex-wrap gap-1 mb-2">
            {artisan.specialties.slice(0, 2).map((specialty, index) => (
              <span key={index} className="px-2 py-1 bg-gray-100 text-gray-700 text-xs rounded-full">
                {specialty}
              </span>
            ))}
          </div>
          <p className="text-sm text-gray-600">{artisan.priceRange}</p>
        </div>

        <div className="flex items-center justify-between mb-4 p-3 bg-gray-50 rounded-lg">
          <div className="text-center">
            <div className="text-lg font-bold text-blue-600">{artisan.products}</div>
            <div className="text-xs text-gray-600">Products</div>
          </div>
          <div className="text-center">
            <div className="text-lg font-bold text-green-600">{artisan.deliveryTime}</div>
            <div className="text-xs text-gray-600">Delivery</div>
          </div>
        </div>

        <button 
          onClick={() => onViewProfile(artisan)}
          className="w-full bg-blue-600 hover:bg-blue-700 text-white font-medium py-3 px-6 rounded-lg transition-colors duration-300 flex items-center justify-center space-x-2"
        >
          <span>View Profile</span>
          <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7" />
          </svg>
        </button>
      </div>
    </div>
  );
};

export default ArtisanCard;
