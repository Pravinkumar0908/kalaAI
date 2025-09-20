// src/Buyer-panel/pages/DecorativeProducts.jsx
import { useState, useEffect, useRef } from 'react';
import { Heart, ShoppingCart, Star, MapPin, User, Calendar, Package, RefreshCw } from 'lucide-react';
import { getFirestore, collection, query, where, getDocs } from "firebase/firestore";
import { app } from '../../config/firebase';
import { useProducts } from '../../context/ProductContext';
import ProductDetailModal from '../models/ProductDetailModal';

const DecorativeProducts = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const sliderRef = useRef(null);

  // 🆕 Use ProductContext for cart, wishlist & modal
  const { addToCart, addToWishlist, openProductView } = useProducts();

  // 🔥 Fetch DECORATIVE category products from Firestore
  useEffect(() => {
    const fetchDecorativeProducts = async () => {
      try {
        setLoading(true);
        console.log('🔍 Fetching Decorative products from Firestore...');
        
        const db = getFirestore(app);
        const productsRef = collection(db, 'products');
        
        // ✅ Query for DECORATIVE category only
        const q = query(
          productsRef,
          where('category', '==', 'Decorative'),
          where('isActive', '==', true)
        );

        const querySnapshot = await getDocs(q);
        const decorativeItems = [];
        
        querySnapshot.forEach((doc) => {
          const data = doc.data();
          decorativeItems.push({
            id: doc.id,
            firestoreId: doc.id,
            ...data,
            // ✅ Format data to match UI requirements
            name: data.name || data.title || 'Decorative Item',
            price: Number(data.price) || 0,
            numericPrice: Number(data.price) || 0,
            originalPrice: Number(data.originalPrice) || 0,
            discount: data.originalPrice ? Math.round(((data.originalPrice - data.price) / data.originalPrice) * 100) : 0,
            image: data.imageUrl || data.image || data.images?.[0] || 'https://via.placeholder.com/500?text=🎨+Decorative',
            images: data.images || [data.imageUrl || data.image] || ['https://via.placeholder.com/500?text=🎨+Decorative'],
            artisan: data.artisanName || data.artisanEmail?.split('@')[0] || 'Unknown Artisan',
            location: data.location || '',
            origin: data.location || '',
            rating: parseFloat(data.rating) || (4.0 + Math.random() * 1.0).toFixed(1),
            reviews: Number(data.reviews) || Math.floor(Math.random() * 50) + 5,
            inStock: data.inStock !== false && (data.quantity || 0) > 0,
            description: data.description || 'Beautiful handcrafted decorative item',
            fullDescription: data.story || data.description || 'Beautiful handcrafted decorative item made with traditional techniques',
            materials: data.materials || 'Various materials',
            material: data.materials || 'Various materials',
            craftTime: data.craftTime || '3-5 days',
            productId: data.productId,
            tags: data.tags || ['Handmade', 'Decorative'],
            story: data.story || '',
            aiGenerated: data.aiGenerated || false,
            category: 'Decorative',
            quantity: data.quantity || 10,
            freeShipping: (Number(data.price) || 0) >= 1000
          });
        });

        // Sort by timestamp if available, otherwise by name
        decorativeItems.sort((a, b) => {
          if (a.timestamp && b.timestamp) {
            return b.timestamp - a.timestamp; // Latest first
          }
          return a.name.localeCompare(b.name);
        });

        console.log(`✅ Fetched ${decorativeItems.length} decorative products`);
        setProducts(decorativeItems);
        
      } catch (err) {
        console.error('❌ Error fetching decorative products:', err);
        setError(err.message || 'Failed to load decorative products');
      } finally {
        setLoading(false);
      }
    };

    fetchDecorativeProducts();
  }, []);

  // Refresh products
  const refreshProducts = () => {
    setError(null);
    setProducts([]);
    setLoading(true);
    // Re-run the fetch
    const fetchAgain = async () => {
      try {
        const db = getFirestore(app);
        const productsRef = collection(db, 'products');
        const q = query(
          productsRef,
          where('category', '==', 'Decorative'),
          where('isActive', '==', true)
        );
        const querySnapshot = await getDocs(q);
        const decorativeItems = [];
        
        querySnapshot.forEach((doc) => {
          const data = doc.data();
          decorativeItems.push({
            id: doc.id,
            firestoreId: doc.id,
            ...data,
            name: data.name || data.title || 'Decorative Item',
            price: Number(data.price) || 0,
            numericPrice: Number(data.price) || 0,
            originalPrice: Number(data.originalPrice) || 0,
            discount: data.originalPrice ? Math.round(((data.originalPrice - data.price) / data.originalPrice) * 100) : 0,
            image: data.imageUrl || data.image || data.images?.[0] || 'https://via.placeholder.com/500?text=🎨+Decorative',
            images: data.images || [data.imageUrl || data.image] || ['https://via.placeholder.com/500?text=🎨+Decorative'],
            artisan: data.artisanName || data.artisanEmail?.split('@')[0] || 'Unknown Artisan',
            location: data.location || '',
            origin: data.location || '',
            rating: parseFloat(data.rating) || (4.0 + Math.random() * 1.0).toFixed(1),
            reviews: Number(data.reviews) || Math.floor(Math.random() * 50) + 5,
            inStock: data.inStock !== false && (data.quantity || 0) > 0,
            description: data.description || 'Beautiful handcrafted decorative item',
            fullDescription: data.story || data.description || 'Beautiful handcrafted decorative item made with traditional techniques',
            materials: data.materials || 'Various materials',
            material: data.materials || 'Various materials',
            craftTime: data.craftTime || '3-5 days',
            category: 'Decorative',
            tags: data.tags || ['Handmade', 'Decorative'],
            quantity: data.quantity || 10,
            freeShipping: (Number(data.price) || 0) >= 1000
          });
        });

        // Sort by timestamp if available, otherwise by name
        decorativeItems.sort((a, b) => {
          if (a.timestamp && b.timestamp) {
            return b.timestamp - a.timestamp;
          }
          return a.name.localeCompare(b.name);
        });

        setProducts(decorativeItems);
      } catch (err) {
        console.error('❌ Error refreshing decorative products:', err);
        setError(err.message || 'Failed to refresh decorative products');
      } finally {
        setLoading(false);
      }
    };
    fetchAgain();
  };

  // 🆕 Handle product interactions using ProductContext
  const handleProductClick = (product) => {
    console.log('🔍 Viewing product:', product.name);
    openProductView(product);
  };

  const handleAddToCart = (product, e) => {
    e.stopPropagation();
    console.log('🛒 Adding to cart:', product.name);
    addToCart(product.id, 1);
  };

  const handleAddToWishlist = (product, e) => {
    e.stopPropagation();
    console.log('❤️ Adding to wishlist:', product.name);
    addToWishlist(product.id);
  };

  return (
    <>
      <div className="min-h-[480px] bg-white py-6 overflow-x-hidden">
        <div className="max-w-8xl mx-auto px-8 sm:px-6 lg:px-8">

          {/* Header */}
          <div className="mb-8">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-2xl font-bold text-gray-900 mb-2">🎨 Decorative Collection</h1>
              </div>
            </div>
          </div>

          {/* Loading State */}
          {loading ? (
            <div className="flex space-x-4 overflow-x-hidden overflow-y-hidden">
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
          ) : error ? (
            // Error State
            <div className="text-center py-12">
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
          ) : products.length === 0 ? (
            // No Products Found
            <div className="text-center py-12">
              <div className="text-gray-400 text-6xl mb-4">🎨</div>
              <h3 className="text-xl font-semibold text-gray-900 mb-2">No Decorative Products Found</h3>
              <p className="text-gray-600 mb-4">No decorative items available at the moment.</p>
              <button
                onClick={refreshProducts}
                className="bg-blue-500 text-white px-6 py-2 rounded-lg hover:bg-blue-600 transition-colors flex items-center space-x-2 mx-auto"
              >
                <RefreshCw className="w-4 h-4" />
                <span>Refresh</span>
              </button>
            </div>
          ) : (
            // Products Slider
            <div
              ref={sliderRef}
              className="flex space-x-4 overflow-x-auto overflow-y-hidden scroll-smooth snap-x snap-mandatory hide-scrollbar pb-4"
              style={{ scrollSnapType: 'x mandatory' }}
            >
              {products.map(product => (
                <div
                  key={product.id}
                  className="flex-shrink-0 w-48 md:w-56 snap-center bg-white rounded-xl shadow-md cursor-pointer hover:shadow-lg transition-all duration-300 group"
                  style={{ scrollSnapAlign: 'center' }}
                  onClick={() => handleProductClick(product)}
                >
                  {/* Product Image */}
                  <div className="relative aspect-square overflow-hidden rounded-t-xl">
                    <img
                      src={product.image}
                      alt={product.name}
                      className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                      loading="lazy"
                      onError={(e) => {
                        e.target.src = 'https://via.placeholder.com/400x400/f59e0b/ffffff?text=🎨';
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

                    {/* AI Generated Badge */}
                    {product.aiGenerated && (
                      <div className="absolute bottom-2 left-2 bg-gradient-to-r from-blue-500 to-purple-600 text-white px-2 py-1 rounded-lg text-xs font-bold shadow">
                        🤖 AI
                      </div>
                    )}

                    {/* Action Buttons - Show on hover */}
                    <div className="absolute inset-0 bg-black/0 group-hover:bg-black/10 transition-all duration-300 flex items-center justify-center opacity-0 group-hover:opacity-100">
                      <div className="flex space-x-2">
                        <button
                          onClick={(e) => handleAddToWishlist(product, e)}
                          className="p-2 bg-white/90 rounded-full hover:bg-white hover:scale-110 transition-all duration-200"
                          title="Add to Wishlist"
                        >
                          <Heart className="w-4 h-4 text-gray-700 hover:text-red-500" />
                        </button>
                        
                        {product.inStock && (
                          <button
                            onClick={(e) => handleAddToCart(product, e)}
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
                    <h3 className="font-semibold text-gray-900 text-sm md:text-base mb-1 truncate group-hover:text-blue-600 transition-colors">
                      {product.name}
                    </h3>
                    
                    {/* Materials & Craft Time */}
                    {product.materials && (
                      <div className="text-xs text-blue-600 mb-1 truncate" title={product.materials}>
                        🧱 {product.materials}
                      </div>
                    )}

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

                    {/* Stock Status & Tags */}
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

              {/* End of Collection Indicator */}
              {products.length > 0 && (
                <div className="flex-shrink-0 w-48 md:w-56 snap-center bg-gradient-to-br from-pink-100 to-purple-100 rounded-xl shadow-md flex items-center justify-center flex-col text-gray-700 font-semibold text-lg border-2 border-dashed border-pink-300">
                  <div className="text-4xl mb-2">🎨</div>
                  <span className="text-base">End of</span>
                  <span className="text-sm font-normal">Collection</span>
                </div>
              )}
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

      {/* 🆕 Product Detail Modal */}
      <ProductDetailModal />
    </>
  );
};

export default DecorativeProducts;
