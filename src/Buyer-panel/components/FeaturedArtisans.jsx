import React, { useState } from 'react';
import { Star, MapPin, Package, Heart, Eye, Award, Verified } from 'lucide-react';

const FeaturedArtisans = () => {
  const [likedArtisans, setLikedArtisans] = useState(new Set());

  const artisans = [
    {
      id: 1,
      name: 'Ravi Kumar',
      location: 'Jaipur, Rajasthan',
      tagline: 'Master of Blue Pottery',
      image: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400&h=400&fit=crop&crop=face',
      color: 'from-blue-400 to-blue-600',
      rating: 4.9,
      orders: 127,
      badge: 'Expert',
      verified: true
    },
    {
      id: 2,
      name: 'Meera Devi',
      location: 'Jodhpur, Rajasthan',
      tagline: 'Traditional Textile Weaver',
      image: 'https://images.unsplash.com/photo-1494790108755-2616c669e494?w=400&h=400&fit=crop&crop=face',
      color: 'from-purple-400 to-pink-600',
      rating: 4.8,
      orders: 89,
      badge: 'Master',
      verified: true
    },
    {
      id: 3,
      name: 'Arjun Singh',
      location: 'Udaipur, Rajasthan',
      tagline: 'Miniature Painting Artist',
      image: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=400&h=400&fit=crop&crop=face',
      color: 'from-orange-400 to-red-600',
      rating: 4.9,
      orders: 156,
      badge: 'Artist',
      verified: true
    },
    {
      id: 4,
      name: 'Kamala Bai',
      location: 'Bikaner, Rajasthan',
      tagline: 'Leather Craft Specialist',
      image: 'https://images.unsplash.com/photo-1438761681033-6461ffad8d80?w=400&h=400&fit=crop&crop=face',
      color: 'from-emerald-400 to-teal-600',
      rating: 4.7,
      orders: 73,
      badge: 'Artisan',
      verified: true
    },
  ];

  const toggleLike = (artisanId) => {
    setLikedArtisans(prev => {
      const newLiked = new Set(prev);
      if (newLiked.has(artisanId)) {
        newLiked.delete(artisanId);
      } else {
        newLiked.add(artisanId);
      }
      return newLiked;
    });
  };

  return (
    <div className="bg-gradient-to-br from-orange-50 via-pink-50 to-purple-50 py-8 sm:py-12 lg:py-16 relative overflow-hidden">
      {/* Decorative Background Elements */}
      <div className="absolute inset-0 opacity-5">
        <div className="absolute top-20 left-10 w-32 h-32 bg-orange-300 rounded-full blur-3xl"></div>
        <div className="absolute top-40 right-20 w-24 h-24 bg-pink-300 rounded-full blur-2xl"></div>
        <div className="absolute bottom-20 left-1/3 w-40 h-40 bg-purple-300 rounded-full blur-3xl"></div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10">
        
        {/* Enhanced Title Section */}
        <div className="text-center mb-8 sm:mb-12 lg:mb-16">
          <div className="inline-flex items-center justify-center w-12 h-12 sm:w-16 sm:h-16 bg-gradient-to-r from-orange-500 to-pink-500 rounded-full mb-4 sm:mb-6 shadow-lg">
            <Award className="w-6 h-6 sm:w-8 sm:h-8 text-white" />
          </div>
          <h2 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-bold bg-gradient-to-r from-orange-600 via-pink-500 to-purple-600 bg-clip-text text-transparent mb-3 sm:mb-4">
            ✨ Featured Artisans ✨
          </h2>
          <div className="w-16 sm:w-24 h-1 bg-gradient-to-r from-orange-400 to-pink-500 mx-auto mb-4 sm:mb-6 rounded-full"></div>
          <p className="text-base sm:text-lg md:text-xl text-gray-700 font-medium mb-2 px-4">
            Discover talented craftspeople from Rajasthan
          </p>
          <p className="text-sm sm:text-base text-gray-600 px-4">
            🎨 Handpicked masters preserving traditional arts
          </p>
        </div>
        
        {/* Responsive Cards Grid */}
        <div className="grid grid-cols-2 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3 sm:gap-4 md:gap-6 lg:gap-8">
          {artisans.map((artisan) => (
            <div
              key={artisan.id}
              className="relative bg-white rounded-xl sm:rounded-2xl shadow-lg hover:shadow-2xl transition-all duration-500 overflow-hidden group transform hover:-translate-y-1 sm:hover:-translate-y-2"
            >
              {/* Badge */}
              <div className="absolute top-2 sm:top-4 left-2 sm:left-4 z-20">
                <div className={`bg-gradient-to-r ${artisan.color} text-white px-2 sm:px-3 py-1 rounded-full text-xs font-bold shadow-lg flex items-center space-x-1`}>
                  <Award className="w-2 h-2 sm:w-3 sm:h-3" />
                  <span className="hidden xs:inline">{artisan.badge}</span>
                </div>
              </div>

              {/* Like Button */}
              <button
                onClick={() => toggleLike(artisan.id)}
                className="absolute top-2 sm:top-4 right-2 sm:right-4 z-20 w-8 h-8 sm:w-10 sm:h-10 bg-white/90 backdrop-blur-sm rounded-full flex items-center justify-center shadow-lg hover:bg-white transition-all duration-300 group-hover:scale-110"
              >
                <Heart 
                  className={`w-4 h-4 sm:w-5 sm:h-5 transition-colors duration-300 ${
                    likedArtisans.has(artisan.id) 
                      ? 'text-red-500 fill-red-500' 
                      : 'text-gray-400 hover:text-red-400'
                  }`} 
                />
              </button>

              {/* Image Section */}
              <div className="relative h-32 xs:h-40 sm:h-48 md:h-56 lg:h-64 overflow-hidden">
                <img
                  src={artisan.image}
                  alt={artisan.name}
                  className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/30 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                
                {/* Floating Rating */}
                <div className="absolute bottom-2 sm:bottom-4 left-2 sm:left-4">
                  <div className="bg-white/95 backdrop-blur-sm rounded-lg px-2 py-1 sm:px-3 sm:py-2 shadow-lg">
                    <div className="flex items-center space-x-1">
                      <Star className="w-3 h-3 sm:w-4 sm:h-4 text-yellow-500 fill-yellow-500" />
                      <span className="text-xs sm:text-sm font-bold text-gray-900">{artisan.rating}</span>
                      <span className="text-xs text-gray-600 hidden sm:inline">({artisan.orders})</span>
                    </div>
                  </div>
                </div>
              </div>
              
              {/* Content Section */}
              <div className="p-3 sm:p-4 md:p-6">
                {/* Name and Verification */}
                <div className="flex items-start justify-between mb-1 sm:mb-2">
                  <h3 className="text-sm sm:text-lg md:text-xl font-bold text-gray-900 truncate pr-2 leading-tight">
                    {artisan.name}
                  </h3>
                  {artisan.verified && (
                    <div className="flex items-center space-x-1 bg-green-100 px-1 sm:px-2 py-0.5 sm:py-1 rounded-full flex-shrink-0">
                      <Verified className="w-2 h-2 sm:w-3 sm:h-3 text-green-600" />
                      <span className="text-xs text-green-700 font-medium hidden sm:inline">Verified</span>
                    </div>
                  )}
                </div>

                {/* Location */}
                <div className="flex items-center text-gray-600 text-xs sm:text-sm mb-2 sm:mb-3">
                  <MapPin className="w-3 h-3 sm:w-4 sm:h-4 mr-1 flex-shrink-0" />
                  <span className="truncate">{artisan.location}</span>
                </div>

                {/* Tagline/Specialty */}
                <p className={`text-transparent bg-gradient-to-r ${artisan.color} bg-clip-text font-semibold mb-2 sm:mb-3 text-xs sm:text-sm truncate`}>
                  {artisan.tagline}
                </p>
                
                {/* Stats Row - Mobile Optimized */}
                <div className="flex items-center justify-between mb-3 sm:mb-4">
                  <div className="flex items-center space-x-2 sm:space-x-3">
                    <div className="flex items-center space-x-1">
                      <Package className="w-3 h-3 sm:w-4 sm:h-4 text-gray-500" />
                      <span className="text-xs sm:text-sm text-gray-600 font-medium">{artisan.orders}</span>
                    </div>
                    <div className="flex items-center space-x-1">
                      <Eye className="w-3 h-3 sm:w-4 sm:h-4 text-gray-500" />
                      <span className="text-xs sm:text-sm text-gray-600">{Math.floor(artisan.orders * 8.5)}k</span>
                    </div>
                  </div>
                </div>
                
                {/* Action Buttons */}
                <div className="flex space-x-2">
                  <button className={`flex-1 bg-gradient-to-r ${artisan.color} hover:shadow-lg text-white py-2 sm:py-3 px-3 sm:px-4 rounded-lg sm:rounded-xl font-semibold text-xs sm:text-sm transition-all duration-300 transform hover:scale-105`}>
                    <span className="hidden sm:inline">View Shop</span>
                    <span className="sm:hidden">Shop</span>
                  </button>
                  <button className="w-8 h-8 sm:w-12 sm:h-12 bg-gray-100 hover:bg-gray-200 rounded-lg sm:rounded-xl flex items-center justify-center transition-colors duration-300">
                    <Heart className="w-3 h-3 sm:w-5 sm:h-5 text-gray-600" />
                  </button>
                </div>
              </div>

              {/* Hover Overlay Effect */}
              <div className="absolute inset-0 bg-gradient-to-t from-transparent via-transparent to-white/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none"></div>
            </div>
          ))}
        </div>

        {/* View More Button */}
        <div className="text-center mt-8 sm:mt-12">
          <button className="bg-gradient-to-r from-orange-500 to-pink-500 hover:from-orange-600 hover:to-pink-600 text-white font-bold py-3 sm:py-4 px-6 sm:px-8 rounded-xl sm:rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-105">
            <span className="flex items-center space-x-2">
              <Eye className="w-4 h-4 sm:w-5 sm:h-5" />
              <span className="text-sm sm:text-base">View All Artisans</span>
            </span>
          </button>
        </div>
      </div>
    </div>
  );
};

export default FeaturedArtisans;
