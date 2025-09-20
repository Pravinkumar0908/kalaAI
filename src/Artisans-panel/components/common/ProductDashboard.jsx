// components/common/ProductDashboard.jsx
import React, { useState, useEffect } from 'react';
import { 
  MagnifyingGlassIcon, 
  FunnelIcon, 
  ListBulletIcon, 
  Squares2X2Icon,
  PlusIcon,
  PencilIcon,
  TrashIcon,
  ArrowPathIcon 
} from '@heroicons/react/24/outline';
import { getFirestore, collection, query, where, getDocs, deleteDoc, doc } from 'firebase/firestore';
import { getAuth } from 'firebase/auth';
import { app } from '../../../config/firebase';
import { TranslateText } from '../../../Buyer-panel/components/TranslationWrapper';

const ProductDashboard = ({ 
  onCreateNew, 
  onEditProduct, 
  showNotification, 
  isDarkMode 
}) => {
  const firestore = getFirestore(app);
  const auth = getAuth(app);
  
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterCategory, setFilterCategory] = useState('');
  const [sortBy, setSortBy] = useState('createdAt');
  const [viewMode, setViewMode] = useState('grid');
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(null);

  // Fetch user products
  const fetchUserProducts = async () => {
    try {
      setLoading(true);
      const currentUser = auth.currentUser;
      
      if (!currentUser) {
        showNotification('❌ Please login first', 'error');
        setProducts([]);
        return;
      }

      const productsQuery = query(
        collection(firestore, 'products'),
        where('artisanId', '==', currentUser.uid)
      );

      const querySnapshot = await getDocs(productsQuery);
      const userProducts = [];

      querySnapshot.forEach((doc) => {
        const data = doc.data();
        userProducts.push({
          id: doc.id,
          documentId: doc.id,
          ...data
        });
      });

      // Sort products
      userProducts.sort((a, b) => {
        switch(sortBy) {
          case 'name':
            return (a.name || '').localeCompare(b.name || '');
          case 'price':
            return (parseInt(a.price) || 0) - (parseInt(b.price) || 0);
          case 'category':
            return (a.category || '').localeCompare(b.category || '');
          case 'createdAt':
          default:
            const aTime = a.timestamp || (a.createdAt ? a.createdAt.seconds * 1000 : 0);
            const bTime = b.timestamp || (b.createdAt ? b.createdAt.seconds * 1000 : 0);
            return bTime - aTime;
        }
      });

      setProducts(userProducts);
      
      if (userProducts.length === 0) {
        showNotification('📦 No products found. Create your first AI-powered product!', 'info');
      } else {
        showNotification(`✅ Loaded ${userProducts.length} products`, 'success');
      }

    } catch (error) {
      console.error('❌ Error fetching products:', error);
      showNotification(`❌ Error fetching products: ${error.message}`, 'error');
      setProducts([]);
    } finally {
      setLoading(false);
    }
  };

  // Delete product
  const handleDeleteProduct = async (productId) => {
    try {
      await deleteDoc(doc(firestore, 'products', productId));
      setProducts(products.filter(p => p.id !== productId));
      setShowDeleteConfirm(null);
      showNotification('✅ Product deleted successfully!', 'success');
    } catch (error) {
      console.error('❌ Delete error:', error);
      showNotification(`❌ Delete failed: ${error.message}`, 'error');
    }
  };

  // Filter and search products
  const filteredProducts = products.filter(product => {
    const matchesSearch = (product.name || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
                          (product.description || '').toLowerCase().includes(searchTerm.toLowerCase());
    const matchesCategory = !filterCategory || product.category === filterCategory;
    return matchesSearch && matchesCategory;
  });

  const categories = [...new Set(products.map(p => p.category))].filter(Boolean);

  // Effects
  useEffect(() => {
    fetchUserProducts();
  }, []);

  useEffect(() => {
    if (products.length > 0) {
      const sortedProducts = [...products].sort((a, b) => {
        switch(sortBy) {
          case 'name':
            return (a.name || '').localeCompare(b.name || '');
          case 'price':
            return (parseInt(a.price) || 0) - (parseInt(b.price) || 0);
          case 'category':
            return (a.category || '').localeCompare(b.category || '');
          case 'createdAt':
          default:
            const aTime = a.timestamp || (a.createdAt ? a.createdAt.seconds * 1000 : 0);
            const bTime = b.timestamp || (b.createdAt ? b.createdAt.seconds * 1000 : 0);
            return bTime - aTime;
        }
      });
      setProducts(sortedProducts);
    }
  }, [sortBy]);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row items-center justify-between">
        <div>
          <h3 className={`text-lg font-semibold ${isDarkMode ? 'text-white' : 'text-gray-900'} mb-2`}>
            <TranslateText>📦 Your AI-Generated Products ({products.length})</TranslateText>
          </h3>
          <p className={`${isDarkMode ? 'text-gray-300' : 'text-gray-600'} text-sm`}>
            <TranslateText>🤖 Vision API + Gemini AI → Fully Dynamic Products</TranslateText>
          </p>
        </div>
        
        <div className="flex items-center space-x-4 mt-4 sm:mt-0">
          <button
            onClick={fetchUserProducts}
            disabled={loading}
            className="flex items-center space-x-2 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors disabled:opacity-50"
          >
            <ArrowPathIcon className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            <TranslateText>Refresh</TranslateText>
          </button>
          
          <button
            onClick={onCreateNew}
            className="flex items-center space-x-2 px-6 py-3 bg-gradient-to-r from-pink-500 to-violet-600 text-white rounded-xl font-medium hover:shadow-lg transition-all duration-300"
          >
            <PlusIcon className="w-5 h-5" />
            <TranslateText>AI Generate Product</TranslateText>
          </button>
        </div>
      </div>

      {/* Search and Filter Bar */}
      <div className={`${isDarkMode ? 'bg-gray-700' : 'bg-white'} rounded-xl p-6 shadow-sm`}>
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
          <div className="relative">
            <MagnifyingGlassIcon className="w-5 h-5 text-gray-400 absolute left-3 top-1/2 transform -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search products..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className={`w-full pl-10 pr-4 py-2 rounded-lg border ${
                isDarkMode 
                  ? 'bg-gray-600 border-gray-500 text-white placeholder-gray-400' 
                  : 'bg-white border-gray-300 placeholder-gray-500'
              } focus:border-blue-500 focus:ring-2 focus:ring-blue-200`}
            />
          </div>

          <div className="relative">
            <FunnelIcon className="w-5 h-5 text-gray-400 absolute left-3 top-1/2 transform -translate-y-1/2" />
            <select
              value={filterCategory}
              onChange={(e) => setFilterCategory(e.target.value)}
              className={`w-full pl-10 pr-4 py-2 rounded-lg border ${
                isDarkMode 
                  ? 'bg-gray-600 border-gray-500 text-white' 
                  : 'bg-white border-gray-300'
              } focus:border-blue-500 focus:ring-2 focus:ring-blue-200`}
            >
              <option value=""><TranslateText>All Categories</TranslateText></option>
              {categories.map(category => (
                <option key={category} value={category}>{category}</option>
              ))}
            </select>
          </div>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className={`w-full px-4 py-2 rounded-lg border ${
              isDarkMode 
                ? 'bg-gray-600 border-gray-500 text-white' 
                : 'bg-white border-gray-300'
            } focus:border-blue-500 focus:ring-2 focus:ring-blue-200`}
          >
            <option value="createdAt"><TranslateText>Latest First</TranslateText></option>
            <option value="name"><TranslateText>Name A-Z</TranslateText></option>
            <option value="price"><TranslateText>Price Low to High</TranslateText></option>
            <option value="category"><TranslateText>Category</TranslateText></option>
          </select>

          <div className="flex rounded-lg overflow-hidden border border-gray-300">
            <button
              onClick={() => setViewMode('grid')}
              className={`flex-1 px-4 py-2 text-sm font-medium transition-colors ${
                viewMode === 'grid' 
                  ? 'bg-blue-500 text-white' 
                  : `${isDarkMode ? 'bg-gray-600 text-gray-300 hover:bg-gray-500' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`
              }`}
            >
              <Squares2X2Icon className="w-4 h-4 mx-auto" />
            </button>
            <button
              onClick={() => setViewMode('list')}
              className={`flex-1 px-4 py-2 text-sm font-medium transition-colors ${
                viewMode === 'list' 
                  ? 'bg-blue-500 text-white' 
                  : `${isDarkMode ? 'bg-gray-600 text-gray-300 hover:bg-gray-500' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'}`
              }`}
            >
              <ListBulletIcon className="w-4 h-4 mx-auto" />
            </button>
          </div>
        </div>
      </div>

      {/* Products Loading State */}
      {loading && (
        <div className="flex items-center justify-center py-12">
          <div className="text-center">
            <ArrowPathIcon className="w-12 h-12 text-blue-500 animate-spin mx-auto mb-4" />
            <p className={`${isDarkMode ? 'text-white' : 'text-gray-900'} font-medium`}>
              <TranslateText>Loading AI-generated products...</TranslateText>
            </p>
          </div>
        </div>
      )}

      {/* Products Grid/List */}
      {!loading && (
        <>
          {filteredProducts.length === 0 ? (
            <div className="text-center py-12">
              <div className={`${isDarkMode ? 'text-gray-400' : 'text-gray-500'} text-6xl mb-4`}>🤖</div>
              <h3 className={`text-xl font-semibold ${isDarkMode ? 'text-white' : 'text-gray-900'} mb-2`}>
                <TranslateText>No AI Products Found</TranslateText>
              </h3>
              <p className={`${isDarkMode ? 'text-gray-300' : 'text-gray-600'} mb-6`}>
                <TranslateText>
                  {searchTerm || filterCategory 
                    ? 'Try adjusting your search or filter criteria' 
                    : 'Upload an image and let AI generate your first product!'}
                </TranslateText>
              </p>
              {!searchTerm && !filterCategory && (
                <button
                  onClick={onCreateNew}
                  className="bg-gradient-to-r from-pink-500 to-violet-600 text-white px-6 py-3 rounded-xl font-medium hover:shadow-lg transition-all duration-300"
                >
                  <TranslateText>🤖 Create AI Product</TranslateText>
                </button>
              )}
            </div>
          ) : (
            <div className={viewMode === 'grid' ? 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6' : 'space-y-4'}>
              {filteredProducts.map((product) => (
                <div
                  key={product.id}
                  className={`${isDarkMode ? 'bg-gray-700' : 'bg-white'} rounded-xl shadow-sm border ${
                    isDarkMode ? 'border-gray-600' : 'border-gray-200'
                  } overflow-hidden hover:shadow-md transition-shadow duration-200 group relative ${
                    viewMode === 'list' ? 'flex items-center space-x-4 p-4' : ''
                  }`}
                >
                  {/* Product Image */}
                  <div className={viewMode === 'list' ? 'flex-shrink-0 w-24 h-24 relative' : 'w-full h-48 relative'}>
                    <img
                      src={product.imageUrl || product.image || 'https://via.placeholder.com/300x200?text=No+Image'}
                      alt={product.name}
                      className="w-full h-full object-cover rounded-lg"
                      onError={(e) => {
                        e.target.src = 'https://via.placeholder.com/300x200?text=AI+Product';
                      }}
                    />
                    
                    {/* AI Badge */}
                    <div className="absolute top-2 left-2 px-2 py-1 bg-gradient-to-r from-blue-500 to-purple-600 text-white text-xs rounded-full">
                      <TranslateText>🤖 AI Generated</TranslateText>
                    </div>
                  </div>

                  {/* Product Info */}
                  <div className={`${viewMode === 'list' ? 'flex-1' : 'p-4'}`}>
                    <div className="flex items-start justify-between mb-2">
                      <h4 className={`font-semibold ${isDarkMode ? 'text-white' : 'text-gray-900'} ${
                        viewMode === 'list' ? 'text-lg' : 'text-base'
                      } line-clamp-1`}>
                        <TranslateText>{product.name}</TranslateText>
                      </h4>
                      <span className={`px-2 py-1 rounded-full text-xs ${
                        product.category === 'Pottery' ? 'bg-orange-100 text-orange-800' :
                        product.category === 'Textiles' ? 'bg-blue-100 text-blue-800' :
                        product.category === 'Jewelry' ? 'bg-purple-100 text-purple-800' :
                        'bg-gray-100 text-gray-800'
                      }`}>
                        <TranslateText>{product.category}</TranslateText>
                      </span>
                    </div>
                    
                    <p className={`text-xs ${isDarkMode ? 'text-gray-400' : 'text-gray-500'} mb-2`}>
                      🆔 ID: {product.productId || product.id}
                    </p>
                    
                    <p className={`${isDarkMode ? 'text-gray-300' : 'text-gray-600'} text-sm mb-3 ${
                      viewMode === 'list' ? 'line-clamp-1' : 'line-clamp-2'
                    }`}>
                      <TranslateText>{product.description}</TranslateText>
                    </p>
                    
                    {/* AI Tags */}
                    {product.tags && product.tags.length > 0 && (
                      <div className="flex flex-wrap gap-1 mb-2">
                        {product.tags.slice(0, 3).map((tag, index) => (
                          <span key={index} className="px-2 py-1 bg-blue-100 text-blue-800 text-xs rounded-full">
                            <TranslateText>{tag}</TranslateText>
                          </span>
                        ))}
                      </div>
                    )}
                    
                    <div className="flex items-center justify-between">
                      <div>
                        <span className={`text-lg font-bold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                          ₹{product.price}
                        </span>
                        {product.originalPrice && (
                          <span className="text-sm text-gray-500 line-through ml-2">
                            ₹{product.originalPrice}
                          </span>
                        )}
                      </div>
                      
                      <div className="flex items-center space-x-2">
                        <button
                          onClick={() => onEditProduct(product)}
                          className="p-2 text-blue-600 hover:text-blue-800 hover:bg-blue-50 rounded-lg transition-colors"
                          title="Edit Product"
                        >
                          <PencilIcon className="w-4 h-4" />
                        </button>
                        
                        <button
                          onClick={() => setShowDeleteConfirm(product.id)}
                          className="p-2 text-red-600 hover:text-red-800 hover:bg-red-50 rounded-lg transition-colors"
                          title="Delete Product"
                        >
                          <TrashIcon className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </>
      )}

      {/* Delete Confirmation Modal */}
      {showDeleteConfirm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className={`${isDarkMode ? 'bg-gray-800' : 'bg-white'} rounded-xl p-6 max-w-md w-full mx-4`}>
            <div className="text-center">
              <TrashIcon className="w-16 h-16 text-red-500 mx-auto mb-4" />
              <h3 className={`text-lg font-semibold ${isDarkMode ? 'text-white' : 'text-gray-900'} mb-2`}>
                <TranslateText>Delete AI Product?</TranslateText>
              </h3>
              <p className={`${isDarkMode ? 'text-gray-300' : 'text-gray-600'} mb-6`}>
                <TranslateText>
                  Are you sure you want to delete this AI-generated product? This action cannot be undone.
                </TranslateText>
              </p>
              <div className="flex space-x-4">
                <button
                  onClick={() => setShowDeleteConfirm(null)}
                  className="flex-1 px-4 py-2 bg-gray-200 text-gray-800 rounded-lg hover:bg-gray-300 transition-colors"
                >
                  <TranslateText>Cancel</TranslateText>
                </button>
                <button
                  onClick={() => handleDeleteProduct(showDeleteConfirm)}
                  className="flex-1 px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors"
                >
                  <TranslateText>Delete</TranslateText>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ProductDashboard;
