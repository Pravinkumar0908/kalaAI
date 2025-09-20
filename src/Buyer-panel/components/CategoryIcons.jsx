import React, { useState, useEffect } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { TranslateText } from './TranslationWrapper';

import { getFirestore, collection, getDocs, query, where, limit } from "firebase/firestore";
import { app } from '../../config/firebase';

const ArtisanCategories = () => {
  const navigate = useNavigate();
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isAutoPlaying, setIsAutoPlaying] = useState(true);
  const [itemsToShow, setItemsToShow] = useState(4);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  const db = getFirestore(app);

  // 🔥 Fetch ALL unique categories with their first product image
  useEffect(() => {
    const fetchCategoriesWithImages = async () => {
      try {
        setLoading(true);
        console.log('🔍 Fetching categories with product images...');
        
        // ✅ Fetch ALL products from ALL artisans
        const productsRef = collection(db, 'products');
        const querySnapshot = await getDocs(productsRef);

        console.log(`📊 Total products found: ${querySnapshot.size}`);

        // ✅ Create category map with first product image
        const categoryMap = new Map();
        
        querySnapshot.forEach(doc => {
          const data = doc.data();
          
          // Only process valid categories
          if (data.category && data.category.trim()) {
            const categoryName = data.category.trim();
            
            // If category not exists or current product has better image
            if (!categoryMap.has(categoryName)) {
              categoryMap.set(categoryName, {
                name: categoryName,
                imageUrl: data.imageUrl || data.images?.[0] || null,
                productName: data.name || data.title || 'Product',
                productId: doc.id
              });
            } else {
              // Update if current product has image and existing doesn't
              const existing = categoryMap.get(categoryName);
              if (!existing.imageUrl && (data.imageUrl || data.images?.[0])) {
                categoryMap.set(categoryName, {
                  name: categoryName,
                  imageUrl: data.imageUrl || data.images?.[0],
                  productName: data.name || data.title || 'Product',
                  productId: doc.id
                });
              }
            }
          }
        });

        console.log('✅ Categories with images:', categoryMap);

        // ✅ Convert Map to Array with UI structure
        const uniqueCategories = Array.from(categoryMap.values()).map((catData, index) => {
          let colorClasses = getColorForCategory(catData.name);
          
          // Use actual product image or fallback
          let imageUrl = catData.imageUrl;
          if (!imageUrl) {
            imageUrl = `https://via.placeholder.com/300x300/${getHexColor(colorClasses)}/ffffff?text=${encodeURIComponent(catData.name)}`;
          }

          return {
            id: `cat-${index}`,
            name: catData.name,
            searchCategory: catData.name,
            color: colorClasses,
            image: imageUrl,
            productName: catData.productName,
            productId: catData.productId
          };
        });

        setCategories(uniqueCategories);
        console.log(`✅ Processed ${uniqueCategories.length} categories with images`);
        
      } catch (error) {
        console.error('❌ Error fetching categories:', error);
        setCategories([]);
      } finally {
        setLoading(false);
      }
    };

    fetchCategoriesWithImages();
  }, [db]);

  // ✅ Smart color mapping function
  const getColorForCategory = (categoryName) => {
    const lowerCatName = categoryName.toLowerCase();
    
    if (lowerCatName.includes('textile') || lowerCatName.includes('fabric') || lowerCatName.includes('cloth')) {
      return 'from-pink-400 to-rose-500';
    } else if (lowerCatName.includes('jewelry') || lowerCatName.includes('ornament') || lowerCatName.includes('jewellery')) {
      return 'from-purple-400 to-pink-500';
    } else if (lowerCatName.includes('pottery') || lowerCatName.includes('ceramic') || lowerCatName.includes('clay')) {
      return 'from-orange-400 to-amber-500';
    } else if (lowerCatName.includes('decor') || lowerCatName.includes('decoration') || lowerCatName.includes('decorative')) {
      return 'from-blue-400 to-indigo-600';
    } else if (lowerCatName.includes('leather')) {
      return 'from-amber-400 to-orange-600';
    } else if (lowerCatName.includes('metal') || lowerCatName.includes('brass') || lowerCatName.includes('copper')) {
      return 'from-yellow-400 to-amber-500';
    } else if (lowerCatName.includes('wood') || lowerCatName.includes('furniture') || lowerCatName.includes('wooden')) {
      return 'from-green-400 to-emerald-600';
    } else if (lowerCatName.includes('painting') || lowerCatName.includes('art') || lowerCatName.includes('paintings')) {
      return 'from-red-400 to-pink-500';
    } else if (lowerCatName.includes('basket') || lowerCatName.includes('bamboo')) {
      return 'from-lime-400 to-green-500';
    } else if (lowerCatName.includes('stone') || lowerCatName.includes('marble')) {
      return 'from-gray-400 to-slate-600';
    } else {
      const colors = [
        'from-violet-400 to-purple-500',
        'from-cyan-400 to-blue-500',
        'from-emerald-400 to-teal-500',
        'from-rose-400 to-red-500',
        'from-indigo-400 to-blue-500',
      ];
      return colors[Math.floor(Math.random() * colors.length)];
    }
  };

  // ✅ Convert gradient class to hex color for placeholder
  const getHexColor = (colorClass) => {
    if (colorClass.includes('pink')) return 'ec4899';
    if (colorClass.includes('purple')) return '8b5cf6';
    if (colorClass.includes('orange')) return 'f59e0b';
    if (colorClass.includes('blue')) return '3b82f6';
    if (colorClass.includes('amber')) return 'f59e0b';
    if (colorClass.includes('yellow')) return 'eab308';
    if (colorClass.includes('green')) return '22c55e';
    if (colorClass.includes('red')) return 'ef4444';
    if (colorClass.includes('lime')) return '84cc16';
    if (colorClass.includes('gray')) return '6b7280';
    return 'f59e0b'; // default orange
  };

  // Responsive items calculation
  useEffect(() => {
    const updateItemsToShow = () => {
      const width = window.innerWidth;
      if (width < 640) setItemsToShow(2);        // Mobile: 2 items
      else if (width < 768) setItemsToShow(3);   // Small tablet: 3 items
      else if (width < 1024) setItemsToShow(4);  // Tablet: 4 items
      else if (width < 1280) setItemsToShow(6);  // Small desktop: 6 items
      else setItemsToShow(8);                    // Large desktop: 8 items
    };

    updateItemsToShow();
    window.addEventListener('resize', updateItemsToShow);
    return () => window.removeEventListener('resize', updateItemsToShow);
  }, []);

  const maxSlides = Math.max(1, categories.length - itemsToShow + 1);

  // Auto-play effect
  useEffect(() => {
    if (isAutoPlaying && maxSlides > 1 && categories.length > itemsToShow) {
      const interval = setInterval(() => {
        setCurrentIndex(prevIndex => (prevIndex >= maxSlides - 1 ? 0 : prevIndex + 1));
      }, 4000);
      return () => clearInterval(interval);
    }
  }, [isAutoPlaying, maxSlides, categories.length, itemsToShow]);

  // Reset current index when items change
  useEffect(() => {
    setCurrentIndex(0);
  }, [itemsToShow]);

  // Navigation functions
  const goToPrev = () => setCurrentIndex(prev => (prev <= 0 ? maxSlides - 1 : prev - 1));
  const goToNext = () => setCurrentIndex(prev => (prev >= maxSlides - 1 ? 0 : prev + 1));
  const goToSlide = (index) => {
    if (index >= 0 && index < maxSlides) {
      setCurrentIndex(index);
    }
  };

  // Handle category click
  const handleCategoryClick = (category) => {
    console.log('🔍 Searching for category:', category.name);
    navigate(`/search-results?category=${encodeURIComponent(category.searchCategory)}&q=${encodeURIComponent(category.name.toLowerCase())}`);
  };

  // Loading state
  if (loading) {
    return (
      <div className="bg-gradient-to-br from-amber-50 via-orange-50 to-red-50 py-8 sm:py-12 lg:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500 mx-auto mb-4"></div>
            <p className="text-gray-600 font-medium">Loading Categories with Product Images...</p>
          </div>
        </div>
      </div>
    );
  }

  // No categories found
  if (!categories.length) {
    return (
      <div className="bg-white py-8 sm:py-12 lg:py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <div className="text-gray-400 text-6xl mb-4">📦</div>
            <h3 className="text-xl font-semibold text-gray-900 mb-2">No Categories Found</h3>
            <p className="text-gray-600">No product categories available in the database.</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white py-2 sm:py-4 lg:py-4">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">

        {/* Title Section */}
        <div className="text-center mb-8 sm:mb-12">
          <h1 className="text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-bold bg-gradient-to-r from-orange-600 via-red-500 to-pink-500 bg-clip-text text-transparent mb-3">
            ✨ <TranslateText>All Artisan Categories</TranslateText> ✨
          </h1>
          <div className="w-16 h-1 bg-gradient-to-r from-orange-400 to-red-500 mx-auto mb-3 rounded-full"></div>
          <p className="text-gray-600 text-sm">
            <TranslateText>Discover authentic products from local artisans</TranslateText>
          </p>
        </div>

        {/* Categories Slider Container */}
        <div className="relative">
          
          {/* Navigation Arrows - Only show if needed */}
          {categories.length > itemsToShow && (
            <>
              <button
                onClick={goToPrev}
                className="absolute left-0 top-1/2 transform -translate-y-1/2 bg-white/90 backdrop-blur-sm p-2 rounded-full shadow-lg z-10 hover:bg-white hover:scale-110 transition-all duration-300"
                aria-label="Previous categories"
              >
                <ChevronLeft size={24} className="text-gray-700" />
              </button>
              
              <button
                onClick={goToNext}
                className="absolute right-0 top-1/2 transform -translate-y-1/2 bg-white/90 backdrop-blur-sm p-2 rounded-full shadow-lg z-10 hover:bg-white hover:scale-110 transition-all duration-300"
                aria-label="Next categories"
              >
                <ChevronRight size={24} className="text-gray-700" />
              </button>
            </>
          )}

          {/* Slider */}
          <div
            className="relative overflow-hidden rounded-2xl"
            onMouseEnter={() => setIsAutoPlaying(false)}
            onMouseLeave={() => setIsAutoPlaying(true)}
          >
            <div
              className="flex transition-transform duration-700 ease-in-out"
              style={{
                transform: `translateX(-${currentIndex * (100 / itemsToShow)}%)`,
              }}
            >
              {categories.map((category, index) => (
                <div
                  key={category.id}
                  className="flex-shrink-0 px-1 sm:px-2"
                  style={{ width: `${100 / itemsToShow}%` }}
                >
                  <div 
                    className="flex flex-col items-center group cursor-pointer p-2 sm:p-3 hover:bg-white/50 rounded-xl transition-all duration-300 transform hover:scale-105"
                    onClick={() => handleCategoryClick(category)}
                  >
                    {/* Circular Image */}
                    <div className="relative mb-3">
                      <div className={`w-16 h-16 sm:w-20 sm:h-20 md:w-24 md:h-24 lg:w-28 lg:h-28 xl:w-32 xl:h-32 rounded-full bg-gradient-to-r ${category.color} p-1 group-hover:scale-110 transition-all duration-300 shadow-lg group-hover:shadow-xl`}>
                        <div className="w-full h-full rounded-full overflow-hidden bg-white p-0.5">
                          <img
                            src={category.image}
                            alt={`${category.name} category - ${category.productName}`}
                            className="w-full h-full object-cover rounded-full transition-transform duration-500 group-hover:scale-110"
                            loading="lazy"
                            onError={(e) => {
                              e.target.onerror = null;
                              const hexColor = getHexColor(category.color);
                              e.target.src = `https://via.placeholder.com/300x300/${hexColor}/ffffff?text=${encodeURIComponent(category.name.charAt(0))}`;
                            }}
                          />
                          <div className="absolute inset-0 rounded-full bg-black bg-opacity-0 group-hover:bg-opacity-20 transition-all duration-300"></div>
                        </div>
                      </div>
                      
                      {/* Sparkle effect */}
                      <div className="absolute -top-1 -right-1 w-4 h-4 sm:w-5 sm:h-5 bg-yellow-400 rounded-full flex items-center justify-center text-white text-xs font-bold shadow-lg opacity-0 group-hover:opacity-100 transition-all duration-300 animate-pulse">
                        ✨
                      </div>
                      
                      {/* Hover ring effect */}
                      <div className="absolute inset-0 rounded-full border-2 border-orange-500 opacity-0 group-hover:opacity-100 transition-all duration-300 animate-ping"></div>
                    </div>
                    
                    {/* Category Name */}
                    <h3 className="text-center text-xs sm:text-sm md:text-base lg:text-base xl:text-lg font-semibold text-gray-800 group-hover:text-orange-600 transition-colors duration-300 leading-tight px-1">
                      <span className="block">
                        <TranslateText>
                          {category.name.length > 12 ? 
                            `${category.name.substring(0, 10)}...` : 
                            category.name
                          }
                        </TranslateText>
                      </span>
                    </h3>
                    
                    {/* Hover underline */}
                    <div className="w-0 group-hover:w-8 sm:group-hover:w-10 h-0.5 bg-orange-500 transition-all duration-300 mt-1 rounded-full"></div>
                    
                    {/* Hover text */}
                    <div className="opacity-0 group-hover:opacity-100 transition-all duration-300 mt-1">
                      <span className="text-xs text-orange-600 font-medium">
                        <TranslateText>Explore products</TranslateText>
                      </span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Navigation Dots - Only show if there are multiple slides */}
        {maxSlides > 1 && categories.length > itemsToShow && (
          <div className="flex items-center justify-center mt-6 sm:mt-8">
            <div className="flex space-x-1 sm:space-x-2">
              {Array.from({ length: maxSlides }, (_, index) => (
                <button
                  key={`dot-${index}`}
                  onClick={() => goToSlide(index)}
                  className={`transition-all duration-300 rounded-full ${
                    index === currentIndex 
                      ? 'w-6 sm:w-8 h-2 bg-gradient-to-r from-orange-500 to-red-500' 
                      : 'w-2 h-2 bg-gray-300 hover:bg-gray-400'
                  }`}
                  aria-label={`Go to slide ${index + 1}`}
                  title={`Slide ${index + 1} of ${maxSlides}`}
                />
              ))}
            </div>
          </div>
        )}

      </div>
    </div>
  );
};

export default ArtisanCategories;
