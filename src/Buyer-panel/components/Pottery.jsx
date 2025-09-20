// src/Buyer-panel/pages/PotteryProducts.jsx
import { useState, useEffect, useRef } from 'react';
import { Heart, ShoppingCart, Star, MapPin, User, Calendar, Package, RefreshCw } from 'lucide-react';
import { getFirestore, collection, query, where, getDocs, limit } from "firebase/firestore";
import { app } from '../../config/firebase';
import { useProducts } from '../../context/ProductContext';
import ProductDetailModal from '../models/ProductDetailModal';

const PotteryProducts = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [error, setError] = useState(null);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  
  const sliderRef = useRef(null);
  const db = getFirestore(app);
  const ITEMS_PER_PAGE = 12;

  // 🆕 Use ProductContext for cart, wishlist & modal
  const { addToCart, addToWishlist, openProductView } = useProducts();

  // ✅ SIMPLE FETCH WITHOUT INDEX - Using offset-based pagination
  const fetchPotteryProducts = async (pageNumber = 1, isLoadMore = false) => {
    try {
      if (!isLoadMore) setLoading(true);
      else setLoadingMore(true);

      console.log(`🔍 Fetching pottery products - Page ${pageNumber}...`);

      const productsRef = collection(db, 'products');
      
      // ✅ Simple query WITHOUT orderBy (no index required)
      const q = query(
        productsRef,
        where('category', '==', 'Pottery'),
        where('isActive', '==', true),
        limit(ITEMS_PER_PAGE * pageNumber) // Get all items up to current page
      );

      const querySnapshot = await getDocs(q);
      const allFetchedProducts = [];
      
      querySnapshot.forEach((doc) => {
        const data = doc.data();
        allFetchedProducts.push({
          id: doc.id,
          firestoreId: doc.id,
          ...data,
          name: data.name || data.title || 'Unnamed Pottery Item',
          price: Number(data.price) || 0,
          numericPrice: Number(data.price) || 0,
          originalPrice: Number(data.originalPrice) || 0,
          discount: data.originalPrice ? Math.round(((data.originalPrice - data.price) / data.originalPrice) * 100) : 0,
          image: data.imageUrl || data.image || data.images?.[0] || 'https://via.placeholder.com/400x400/f59e0b/ffffff?text=Pottery',
          images: data.images || [data.imageUrl || data.image] || ['https://via.placeholder.com/400x400/f59e0b/ffffff?text=Pottery'],
          rating: parseFloat(data.rating) || 4.5,
          reviews: Number(data.reviews) || Math.floor(Math.random() * 50) + 1,
          inStock: data.inStock !== false,
          description: data.description || 'Beautiful handcrafted pottery item',
          fullDescription: data.story || data.description || 'Beautiful handcrafted pottery item made with traditional techniques',
          materials: data.materials || 'Natural clay',
          material: data.materials || 'Natural clay',
          craftTime: data.craftTime || '5-7 days',
          productId: data.productId,
          tags: data.tags || ['Handmade', 'Traditional'],
          story: data.story || '',
          aiGenerated: data.aiGenerated || false,
          artisan: data.artisanName || data.artisanEmail?.split('@')[0] || 'Unknown Artisan',
          origin: data.location || '',
          category: 'Pottery',
          quantity: data.quantity || 10,
          freeShipping: (Number(data.price) || 0) >= 1000
        });
      });

      // Sort by timestamp if available, otherwise by name
      allFetchedProducts.sort((a, b) => {
        if (a.timestamp && b.timestamp) {
          return b.timestamp - a.timestamp; // Latest first
        }
        return a.name.localeCompare(b.name);
      });

      // For load more, show only new items
      if (isLoadMore) {
        const startIndex = (pageNumber - 1) * ITEMS_PER_PAGE;
        const newProducts = allFetchedProducts.slice(startIndex);
        setProducts(prevProducts => [...prevProducts, ...newProducts]);
      } else {
        setProducts(allFetchedProducts);
      }

      // Check if there are more products to load
      setHasMore(allFetchedProducts.length === ITEMS_PER_PAGE * pageNumber);

      console.log(`✅ Fetched ${allFetchedProducts.length} pottery products (Page ${pageNumber})`);
      
    } catch (error) {
      console.error('❌ Error fetching pottery products:', error);
      setError(error.message);
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  };

  // Load initial products
  useEffect(() => {
    fetchPotteryProducts(1);
  }, []);

  // Load more products function
  const loadMoreProducts = () => {
    if (hasMore && !loadingMore) {
      const nextPage = page + 1;
      setPage(nextPage);
      fetchPotteryProducts(nextPage, true);
    }
  };

  // Refresh products
  const refreshProducts = () => {
    setPage(1);
    setHasMore(true);
    setError(null);
    fetchPotteryProducts(1);
  };

  // Auto-scroll to show more products
  const handleScrollToEnd = () => {
    if (sliderRef.current) {
      const { scrollLeft, scrollWidth, clientWidth } = sliderRef.current;
      if (scrollLeft + clientWidth >= scrollWidth - 100 && hasMore && !loadingMore) {
        loadMoreProducts();
      }
    }
  };

  // 🆕 Updated functions using ProductContext
  const handleAddToCart = (product) => {
    console.log('🛒 Adding to cart:', product.name);
    addToCart(product.id, 1);
  };

  const handleAddToWishlist = (product) => {
    console.log('❤️ Adding to wishlist:', product.name);
    addToWishlist(product.id);
  };

  // 🆕 Navigate to product details using modal
  const viewProductDetails = (product) => {
    console.log('👁️ Viewing product:', product.name);
    openProductView(product);
  };

  // Calculate statistics
  const inStockCount = products.filter(p => p.inStock).length;
  const avgRating = products.length > 0 ? (products.reduce((acc, p) => acc + p.rating, 0) / products.length).toFixed(1) : 0;
  const minPrice = products.length > 0 ? Math.min(...products.map(p => p.price)) : 0;
  const totalReviews = products.reduce((total, p) => total + p.reviews, 0);

  if (loading && products.length === 0) {
    return (
      <div className="min-h-[480px] bg-gray-50 py-6 overflow-x-hidden">
        <div className="max-w-8xl mx-auto px-8 sm:px-6 lg:px-8">
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-gray-900 mb-2">🏺 Pottery Collection</h1>
            <p className="text-gray-600">Loading beautiful handcrafted pottery items...</p>
          </div>
          
          <div className="flex space-x-4 overflow-x-hidden">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="w-48 md:w-56 h-80 bg-gray-200 rounded-xl animate-pulse">
                <div className="h-48 bg-gray-300 rounded-t-xl mb-3"></div>
                <div className="px-3 space-y-2">
                  <div className="h-4 bg-gray-300 rounded"></div>
                  <div className="h-3 bg-gray-300 rounded w-3/4"></div>
                  <div className="h-3 bg-gray-300 rounded w-1/2"></div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-[480px] bg-gray-50 py-6 flex items-center justify-center">
        <div className="text-center max-w-md mx-auto">
          <div className="text-red-500 text-6xl mb-4">⚠️</div>
          <h3 className="text-xl font-semibold text-gray-900 mb-2">Error Loading Products</h3>
          <p className="text-gray-600 mb-4">{error}</p>
          <button
            onClick={refreshProducts}
            className="bg-blue-500 text-white px-6 py-2 rounded-lg hover:bg-blue-600 transition-colors flex items-center space-x-2 mx-auto"
          >
            <RefreshCw className="w-4 h-4" />
            <span>Try Again</span>
          </button>
        </div>
      </div>
    );
  }

  if (products.length === 0 && !loading) {
    return (
      <div className="min-h-[480px] bg-white py-6 flex items-center justify-center">
        <div className="text-center">
          <div className="text-gray-400 text-6xl mb-4">🏺</div>
          <h3 className="text-xl font-semibold text-gray-900 mb-2">No Pottery Products Found</h3>
          <p className="text-gray-600 mb-4">No pottery items available in this category.</p>
          <button
            onClick={refreshProducts}
            className="bg-blue-500 text-white px-6 py-2 rounded-lg hover:bg-blue-600 transition-colors flex items-center space-x-2 mx-auto"
          >
            <RefreshCw className="w-4 h-4" />
            <span>Refresh</span>
          </button>
        </div>
      </div>
    );
  }

  return (
    <>
      <div className="min-h-[480px] bg-gray-50 py-6 overflow-x-hidden">
        <div className="max-w-8xl mx-auto px-8 sm:px-6 lg:px-8">

          {/* Header */}
          <div className="mb-8">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-3xl font-bold text-gray-900 mb-2">🏺 Pottery Collection</h1>
              </div>
            </div>

          </div>

          <div
            ref={sliderRef}
            className="flex space-x-4 overflow-x-auto overflow-y-hidden scroll-smooth snap-x snap-mandatory hide-scrollbar pb-4"
            style={{ scrollSnapType: 'x mandatory' }}
            onScroll={handleScrollToEnd}
          >
            {products.map((product, index) => (
              <div
                key={`${product.id}-${index}`}
                className="flex-shrink-0 w-48 md:w-56 snap-center bg-white rounded-xl shadow-md cursor-pointer hover:shadow-lg transition-all duration-300 group"
                style={{ scrollSnapAlign: 'center' }}
                onClick={() => viewProductDetails(product)}
              >
                {/* Product Image */}
                <div className="relative aspect-square overflow-hidden rounded-t-xl">
                  <img
                    src={product.image}
                    alt={product.name}
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                    loading="lazy"
                    onError={(e) => {
                      e.target.src = 'https://via.placeholder.com/400x400/f59e0b/ffffff?text=🏺';
                    }}
                  />
                  
                  {/* Discount Badge */}
                  {product.discount > 0 && (
                    <div className="absolute top-2 left-2 bg-red-500 text-white px-2 py-1 rounded-lg text-xs font-bold shadow">
                      -{product.discount}%
                    </div>
                  )}
                  
                  {/* Stock Status */}
                  {!product.inStock && (
                    <div className="absolute top-2 right-2 bg-black/70 text-white px-2 py-1 rounded-lg text-xs font-bold shadow">
                      Sold Out
                    </div>
                  )}

                  {/* Action Buttons - Only show on hover */}
                  <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-all duration-300 flex items-center justify-center opacity-0 group-hover:opacity-100">
                    <div className="flex space-x-2">
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          handleAddToWishlist(product);
                        }}
                        className="p-2 bg-white/90 rounded-full hover:bg-white hover:scale-110 transition-all duration-200"
                        title="Add to Wishlist"
                      >
                        <Heart className="w-4 h-4 text-gray-700 hover:text-red-500" />
                      </button>
                      
                      {product.inStock && (
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleAddToCart(product);
                          }}
                          className="p-2 bg-blue-500 text-white rounded-full hover:bg-blue-600 hover:scale-110 transition-all duration-200"
                          title="Add to Cart"
                        >
                          <ShoppingCart className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </div>
                </div>

                {/* Product Info */}
                <div className="p-3">
                  {/* Product Name */}
                  <h3 className="font-semibold text-gray-900 text-sm md:text-base mb-1 truncate group-hover:text-blue-600 transition-colors">
                    {product.name}
                  </h3>
                  

                  {/* Materials & Craft Time */}
                  <div className="text-xs text-blue-600 mb-1 truncate" title={product.materials}>
                    🧱 {product.materials}
                  </div>
                  
                  <div className="flex items-center text-xs text-green-600 mb-2">
                    <Calendar className="w-3 h-3 mr-1 flex-shrink-0" />
                    <span className="truncate">{product.craftTime}</span>
                  </div>

                  {/* Rating */}
                  <div className="flex items-center space-x-1 mb-2">
                    <div className="flex items-center">
                      <Star className="w-4 h-4 text-yellow-400 fill-current" />
                      <span className="text-sm font-medium text-gray-700 ml-1">{product.rating}</span>
                    </div>
                    <span className="text-xs text-gray-600">({product.reviews})</span>
                  </div>

                  {/* Price */}
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center space-x-2">
                      <span className="text-base md:text-lg font-bold text-gray-900">
                        ₹{product.price.toLocaleString()}
                      </span>
                      {product.originalPrice > 0 && product.originalPrice > product.price && (
                        <span className="text-xs md:text-sm text-gray-500 line-through">
                          ₹{product.originalPrice.toLocaleString()}
                        </span>
                      )}
                    </div>
                  </div>

                  {/* Stock Status */}
                  <div className="flex items-center justify-between">
                    <span className={`text-xs font-medium px-2 py-1 rounded ${
                      product.inStock 
                        ? 'text-green-600 bg-green-50' 
                        : 'text-red-500 bg-red-50'
                    }`}>
                      {product.inStock ? 'In Stock' : 'Out of Stock'}
                    </span>

                    {/* Tags */}
                    {product.tags && product.tags.length > 0 && (
                      <span className="text-xs bg-blue-100 text-blue-800 px-2 py-1 rounded-full truncate max-w-20">
                        {product.tags[0]}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            ))}

            {/* Load More Card */}
            {hasMore && (
              <div 
                className="flex-shrink-0 w-48 md:w-56 snap-center bg-gradient-to-br from-orange-100 to-red-100 rounded-xl shadow-md cursor-pointer flex items-center justify-center flex-col text-gray-700 font-semibold text-lg hover:from-orange-200 hover:to-red-200 transition-all duration-300 border-2 border-dashed border-orange-300" 
                style={{ scrollSnapAlign: 'center' }}
                onClick={loadMoreProducts}
              >
                {loadingMore ? (
                  <>
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500 mb-3"></div>
                    <span className="text-base">Loading...</span>
                    <span className="text-sm font-normal">More Pottery</span>
                  </>
                ) : (
                  <>
                    <svg xmlns="http://www.w3.org/2000/svg" className="h-12 w-12 mb-3 text-orange-500" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                      <path strokeLinecap="round" strokeLinejoin="round" d="M12 4v16m8-8H4" />
                    </svg>
                    <span className="text-base">Load More</span>
                    <span className="text-sm font-normal">Pottery Items</span>
                  </>
                )}
              </div>
            )}

            {/* End Indicator */}
            {!hasMore && products.length > ITEMS_PER_PAGE && (
              <div className="flex-shrink-0 w-48 md:w-56 snap-center bg-gray-100 rounded-xl shadow-md flex items-center justify-center flex-col text-gray-500 font-medium">
                <div className="text-4xl mb-2">🎉</div>
                <span className="text-base">All Products</span>
                <span className="text-sm">Loaded!</span>
              </div>
            )}
          </div>

          {/* Load More Button (Alternative to scroll) */}
          {hasMore && (
            <div className="text-center mt-6">
              <button
                onClick={loadMoreProducts}
                disabled={loadingMore}
                className="bg-blue-500 text-white px-6 py-3 rounded-lg hover:bg-blue-600 transition-colors disabled:opacity-50 disabled:cursor-not-allowed flex items-center space-x-2 mx-auto"
              >
                {loadingMore ? (
                  <>
                    <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                    <span>Loading More...</span>
                  </>
                ) : (
                  <>
                    <Package className="w-4 h-4" />
                    <span>Load More Pottery Items</span>
                  </>
                )}
              </button>
            </div>
          )}
        </div>

        {/* Hide Scrollbar CSS */}
        <style jsx>{`
          .hide-scrollbar::-webkit-scrollbar {
            display: none;
          }
          .hide-scrollbar {
            -ms-overflow-style: none;
            scrollbar-width: none;
          }
        `}</style>
      </div>

      {/* 🆕 Product Detail Modal */}
      <ProductDetailModal />
    </>
  );
};

export default PotteryProducts;
