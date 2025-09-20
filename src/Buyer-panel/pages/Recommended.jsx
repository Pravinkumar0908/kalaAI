// src/Buyer-panel/pages/OakWood.jsx (Updated Recommended Component)
import { useState, useEffect, useRef } from 'react';
import { useOrders } from '../../context/OrderContext';
import { useProducts } from '../../context/ProductContext';

const Recommended = () => {
  const [recommendedProducts, setRecommendedProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const sliderRef = useRef(null);
  
  const { orders, user } = useOrders();
  const { products, getProductById } = useProducts();

  // Smart recommendation algorithm
  const generateRecommendations = () => {
    console.log('🎯 Generating smart recommendations...');
    
    if (!user) {
      // If no user, show popular/featured products
      const popularProducts = products.filter(p => p.featured || p.bestSeller).slice(0, 8);
      return popularProducts.length > 0 ? popularProducts : products.slice(0, 8);
    }

    // Get user's purchase history
    const purchasedItems = [];
    orders.forEach(order => {
      if (order.items && Array.isArray(order.items)) {
        order.items.forEach(item => {
          purchasedItems.push({
            productId: item.id,
            name: item.name,
            category: item.category,
            price: item.price,
            seller: item.seller
          });
        });
      }
    });

    console.log('📊 User purchase history:', purchasedItems.length, 'items');

    if (purchasedItems.length === 0) {
      // No purchase history - show trending/popular products
      const trendingProducts = products
        .filter(p => p.featured || p.bestSeller || parseFloat(p.rating) > 4.5)
        .slice(0, 8);
      return trendingProducts.length > 0 ? trendingProducts : products.slice(0, 8);
    }

    // Extract user preferences
    const categoryPreferences = {};
    const priceRanges = [];
    const artisanPreferences = {};

    purchasedItems.forEach(item => {
      // Category analysis
      const category = item.category || 'Handmade Crafts';
      categoryPreferences[category] = (categoryPreferences[category] || 0) + 1;
      
      // Price analysis
      priceRanges.push(item.price || 0);
      
      // Artisan analysis
      const artisan = item.seller || 'Unknown';
      artisanPreferences[artisan] = (artisanPreferences[artisan] || 0) + 1;
    });

    // Calculate preferred price range
    const avgPrice = priceRanges.reduce((a, b) => a + b, 0) / priceRanges.length;
    const minPrice = Math.max(0, avgPrice * 0.5);
    const maxPrice = avgPrice * 2;

    console.log('🎯 User preferences:', {
      topCategory: Object.keys(categoryPreferences)[0],
      priceRange: `₹${minPrice.toFixed(0)} - ₹${maxPrice.toFixed(0)}`,
      totalCategories: Object.keys(categoryPreferences).length
    });

    // Get already purchased product IDs
    const purchasedProductIds = purchasedItems.map(item => item.productId.toString());

    // Score products based on user preferences
    const scoredProducts = products
      .filter(product => {
        // Exclude already purchased products
        return !purchasedProductIds.includes(product.id.toString()) && product.inStock;
      })
      .map(product => {
        let score = 0;
        
        // Category matching (40% weightage)
        const productCategory = product.category || 'Handmade Crafts';
        if (categoryPreferences[productCategory]) {
          score += categoryPreferences[productCategory] * 40;
        }
        
        // Price similarity (25% weightage)
        const productPrice = product.numericPrice || 0;
        if (productPrice >= minPrice && productPrice <= maxPrice) {
          score += 25;
        }
        
        // Artisan preference (20% weightage)
        const productArtisan = product.artisan || 'Unknown';
        if (artisanPreferences[productArtisan]) {
          score += artisanPreferences[productArtisan] * 20;
        }
        
        // Rating bonus (10% weightage)
        const rating = parseFloat(product.rating) || 0;
        score += rating * 2;
        
        // Popular product bonus (5% weightage)
        if (product.featured || product.bestSeller) {
          score += 5;
        }
        
        return {
          ...product,
          recommendationScore: score
        };
      })
      .sort((a, b) => b.recommendationScore - a.recommendationScore)
      .slice(0, 12); // Get top 12 recommendations

    console.log('✅ Generated recommendations:', scoredProducts.length);
    return scoredProducts;
  };

  useEffect(() => {
    const timer = setTimeout(() => {
      if (products.length > 0) {
        const recommendations = generateRecommendations();
        setRecommendedProducts(recommendations);
      }
      setLoading(false);
    }, 500);

    return () => clearTimeout(timer);
  }, [products, orders, user]);

  return (
    <div className="min-h-[480px] bg-white py-6 overflow-x-hidden">
      <div className="max-w-8xl mx-auto px-8 sm:px-6 lg:px-8">
        
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">
            {user ? 'Recommended For You' : 'Popular Products'}
          </h1>
          <p className="text-gray-600 text-sm">
            {user ? 
              'Based on your purchase history and preferences' : 
              'Trending handcrafted items from skilled artisans'
            }
          </p>
        </div>

        {/* Horizontal Scrollable Slider */}
        {loading ? (
          <div className="flex space-x-4 overflow-x-hidden overflow-y-hidden">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="w-48 h-64 bg-gray-200 rounded-xl animate-pulse"></div>
            ))}
          </div>
        ) : (
          <div
            ref={sliderRef}
            className="flex space-x-4 overflow-x-auto overflow-y-hidden scroll-smooth snap-x snap-mandatory hide-scrollbar"
            style={{ scrollSnapType: 'x mandatory' }}
          >
            {recommendedProducts.map(product => (
              <div
                key={product.id}
                className="flex-shrink-0 w-48 md:w-56 snap-center bg-white rounded-xl shadow-md cursor-pointer hover:shadow-lg transition-shadow duration-300"
                style={{ scrollSnapAlign: 'center' }}
              >
                <div className="relative aspect-square overflow-hidden rounded-t-xl">
                  <img
                    src={product.image || product.images?.[0]}
                    alt={product.name}
                    className="w-full h-full object-cover transition-transform duration-500 hover:scale-110"
                  />
                  {product.discount && (
                    <div className="absolute top-2 left-2 bg-red-500 text-white px-2 py-1 rounded-lg text-xs font-bold shadow">
                      {product.discount}
                    </div>
                  )}
                  {!product.inStock && (
                    <div className="absolute top-2 right-2 bg-black/70 text-white px-2 py-1 rounded-lg text-xs font-bold shadow">
                      Sold Out
                    </div>
                  )}
                  {product.recommendationScore > 50 && (
                    <div className="absolute top-2 right-2 bg-green-500 text-white px-2 py-1 rounded-lg text-xs font-bold shadow">
                      Perfect Match
                    </div>
                  )}
                </div>
                
                <div className="p-3">
                  <h3 className="font-semibold text-gray-900 text-sm md:text-base mb-1 truncate">
                    {product.name}
                  </h3>
                  <div className="text-xs text-gray-700 mb-1 truncate">
                    {product.artisan}
                  </div>
                  <div className="text-xs text-gray-500 mb-1 truncate">
                    {product.origin || product.location}
                  </div>
                  
                  <div className="flex items-center space-x-1 mb-2">
                    <span className="text-yellow-400 font-bold text-sm">
                      {product.rating}★
                    </span>
                    <span className="text-xs text-gray-600">
                      ({product.reviews})
                    </span>
                  </div>
                  
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-2">
                      <span className="text-base md:text-lg font-bold text-gray-900">
                        ₹{product.numericPrice?.toLocaleString()}
                      </span>
                      {product.originalPrice && (
                        <span className="text-xs md:text-sm text-gray-500 line-through">
                          {product.originalPrice}
                        </span>
                      )}
                    </div>
                    <span className={`text-xs font-medium ${
                      product.inStock ? 'text-green-600' : 'text-red-400'
                    }`}>
                      {product.inStock ? 'In Stock' : 'Out'}
                    </span>
                  </div>
                </div>
              </div>
            ))}

            {/* See More Card */}
            <div className="flex-shrink-0 w-48 md:w-56 snap-center bg-gradient-to-br from-orange-100 to-orange-200 rounded-xl shadow-md cursor-pointer flex items-center justify-center flex-col text-orange-700 font-semibold text-lg hover:from-orange-200 hover:to-orange-300 transition-all duration-300" 
                 style={{ scrollSnapAlign: 'center' }}>
              <svg xmlns="http://www.w3.org/2000/svg" className="h-12 w-12 mb-3 text-orange-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
              </svg>
              <span className="text-center">
                Explore More<br/>
                <span className="text-sm font-normal">Recommendations</span>
              </span>
            </div>
          </div>
        )}
      </div>

      {/* Hide Scrollbar CSS */}
      <style jsx>{`
        .hide-scrollbar::-webkit-scrollbar {
          display: none;
        }
        .hide-scrollbar {
          -ms-overflow-style: none;  /* IE and Edge */
          scrollbar-width: none;  /* Firefox */
        }
      `}</style>
    </div>
  );
};

export default Recommended;
