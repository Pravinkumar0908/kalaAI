import React, { useState, useRef, useEffect } from 'react';
import {
  PlusIcon,
  StarIcon,
  TagIcon,
  CurrencyRupeeIcon,
  SparklesIcon,
  BookOpenIcon,
  PencilIcon,
  TrashIcon,
  MagnifyingGlassIcon,
  FunnelIcon,
  ArrowPathIcon,
  EyeIcon,
  ChevronLeftIcon,
  ChevronRightIcon
} from '@heroicons/react/24/outline';

// Firebase imports - FIXED FOR MULTIPLE FIELD STRUCTURES
import {
  getFirestore,
  collection,
  query,
  where,
  getDocs,
  deleteDoc,
  doc,
  onSnapshot
} from 'firebase/firestore';
import { getAuth, onAuthStateChanged } from 'firebase/auth';
import { app } from '../../config/firebase';

// Import ProductPageModal
import ProductPageModal from '../components/modals/AddProductModal';

const ProductsPage = ({ isDarkMode }) => {
  const firestore = getFirestore(app);
  const auth = getAuth(app);

  // States
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [authLoading, setAuthLoading] = useState(true);
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(null);
  const [notifications, setNotifications] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterCategory, setFilterCategory] = useState('');
  const [sortBy, setSortBy] = useState('client');
  const [currentUser, setCurrentUser] = useState(null);
  const [authChecked, setAuthChecked] = useState(false);

  // 📄 Pagination States - FIXED for 2 columns on mobile
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(6); // 2x3 mobile, 3x2 desktop

  const notificationIdRef = useRef(0);
  const unsubscribeProducts = useRef(null);

  // 🔔 Smart Notification System
  const showNotification = (message, type) => {
    const id = `notification_${Date.now()}_${++notificationIdRef.current}`;
    const newNotification = { id, message, type };
    setNotifications(prev => [...prev, newNotification]);

    setTimeout(() => {
      setNotifications(prev => prev.filter(n => n.id !== id));
    }, 4000);
  };

  // 🔥 DYNAMIC PRODUCT NORMALIZER - Handles both structures
  const normalizeProduct = (doc) => {
    const data = doc.data();

    // Handle timestamp
    let createdAtTime = Date.now();
    if (data.createdAt?.seconds) {
      createdAtTime = data.createdAt.seconds * 1000;
    } else if (data.timestamp) {
      createdAtTime = data.timestamp;
    }

    // NORMALIZE DIFFERENT FIELD STRUCTURES
    const normalized = {
      id: doc.id,
      documentId: doc.id,
      createdAtTime: createdAtTime,

      // NAME - Handle both 'name' and 'title' fields
      name: data.name || data.title || 'Untitled Product',

      // DESCRIPTION
      description: data.description || 'No description available',

      // PRICE - Handle both number and string
      price: parseFloat(data.price) || 0,
      originalPrice: parseFloat(data.originalPrice) || null,

      // CATEGORY
      category: data.category || 'Uncategorized',
      subcategory: data.subcategory || '',

      // IMAGES - Handle multiple image field names
      imageUrl: data.imageUrl || data.image || data.images?.[0] || null,

      // STATUS
      status: data.status || (data.isActive ? 'active' : 'draft') || 'active',
      inStock: data.inStock !== undefined ? data.inStock : true,
      featured: data.featured || false,

      // RATING & REVIEWS
      rating: data.rating || 'N/A',
      reviews: data.reviews || 0,

      // ARTISAN INFO - Handle both structures
      artisanId: data.artisanId || data.userId,
      artisanName: data.artisanName || data.userName || 'Unknown Artisan',
      artisanEmail: data.artisanEmail || data.userEmail,

      // USER INFO - For authentication
      userId: data.userId,
      userEmail: data.userEmail,
      userName: data.userName,

      // ADDITIONAL FIELDS
      tags: data.tags || [],
      story: data.story || '',
      material: data.material || data.materials || '',
      craftTime: data.craftTime || '',
      location: data.location || '',
      weight: data.weight || '',
      dimensions: data.dimensions || '',
      colors: data.colors || data.color ? [data.color] : [],
      sizes: data.sizes || [],

      // METADATA
      language: data.language || 'english',
      enhanced: data.enhanced || false,
      aiGenerated: data.aiGenerated || false,
      hasStory: data.hasStory || false,

      // KEEP ORIGINAL DATA
      ...data
    };

    return normalized;
  };

  // 🔥 FETCH USER PRODUCTS - Multiple query support
  const fetchUserProducts = async (user) => {
    if (!user?.uid) {
      console.log('❌ No valid user provided to fetchUserProducts');
      setProducts([]);
      setLoading(false);
      return;
    }

    try {
      setLoading(true);
      console.log('🚀 Fetching products for user:', user.email);

      // MULTIPLE QUERIES TO HANDLE DIFFERENT STRUCTURES
      const queries = [
        // Query 1: Products with userId field
        query(collection(firestore, 'products'), where('userId', '==', user.uid)),

        // Query 2: Products with userEmail field
        query(collection(firestore, 'products'), where('userEmail', '==', user.email)),

        // Query 3: Products with artisanEmail field (if using artisan structure)
        query(collection(firestore, 'products'), where('artisanEmail', '==', user.email))
      ];

      const allProducts = [];
      const seenIds = new Set(); // Prevent duplicates

      // Execute all queries
      for (const q of queries) {
        try {
          const snapshot = await getDocs(q);
          console.log(`📋 Query returned ${snapshot.docs.length} products`);

          snapshot.forEach((doc) => {
            if (!seenIds.has(doc.id)) {
              seenIds.add(doc.id);
              const normalizedProduct = normalizeProduct(doc);
              allProducts.push(normalizedProduct);
            }
          });
        } catch (queryError) {
          console.log('⚠️ Query failed:', queryError.message);
          // Continue with other queries
        }
      }

      console.log(`✅ Total unique products found: ${allProducts.length}`);

      // CLIENT-SIDE SORTING
      allProducts.sort((a, b) => (b.createdAtTime || 0) - (a.createdAtTime || 0));

      setProducts(allProducts);
      setCurrentPage(1);

      if (allProducts.length === 0) {
        showNotification('📦 No products found. Create your first product!', 'info');
      } else {
        showNotification(`✅ Loaded ${allProducts.length} products`, 'success');
      }

    } catch (error) {
      console.error('❌ Error fetching products:', error);
      showNotification(`❌ Error loading products: ${error.message}`, 'error');
      setProducts([]);
    } finally {
      setLoading(false);
    }
  };

  // 🔥 REAL-TIME PRODUCTS LISTENER - Multiple queries
  const setupProductsListener = (user) => {
    if (!user?.uid) {
      console.log('❌ Cannot setup listener - no valid user');
      return;
    }

    try {
      console.log('🎧 Setting up real-time listeners for:', user.email);

      // Cleanup previous listeners
      if (unsubscribeProducts.current) {
        unsubscribeProducts.current();
      }

      const listeners = [];
      const allProductsMap = new Map(); // Use Map to prevent duplicates

      const updateProducts = () => {
        const uniqueProducts = Array.from(allProductsMap.values());
        uniqueProducts.sort((a, b) => (b.createdAtTime || 0) - (a.createdAtTime || 0));
        setProducts(uniqueProducts);
        setLoading(false);
        console.log(`🔄 Real-time update: ${uniqueProducts.length} total products`);
      };

      // Listener 1: userId field
      const unsubscribe1 = onSnapshot(
        query(collection(firestore, 'products'), where('userId', '==', user.uid)),
        (snapshot) => {
          snapshot.forEach((doc) => {
            allProductsMap.set(doc.id, normalizeProduct(doc));
          });
          updateProducts();
        },
        (error) => console.log('Listener 1 error:', error.message)
      );
      listeners.push(unsubscribe1);

      // Listener 2: userEmail field
      const unsubscribe2 = onSnapshot(
        query(collection(firestore, 'products'), where('userEmail', '==', user.email)),
        (snapshot) => {
          snapshot.forEach((doc) => {
            allProductsMap.set(doc.id, normalizeProduct(doc));
          });
          updateProducts();
        },
        (error) => console.log('Listener 2 error:', error.message)
      );
      listeners.push(unsubscribe2);

      // Listener 3: artisanEmail field
      const unsubscribe3 = onSnapshot(
        query(collection(firestore, 'products'), where('artisanEmail', '==', user.email)),
        (snapshot) => {
          snapshot.forEach((doc) => {
            allProductsMap.set(doc.id, normalizeProduct(doc));
          });
          updateProducts();
        },
        (error) => console.log('Listener 3 error:', error.message)
      );
      listeners.push(unsubscribe3);

      // Combined unsubscribe function
      unsubscribeProducts.current = () => {
        listeners.forEach(unsub => unsub());
      };

    } catch (error) {
      console.error('❌ Setup listener error:', error);
      fetchUserProducts(user); // Fallback
    }
  };

  // Delete Product - FIXED
  const handleDeleteProduct = async (productId) => {
    try {
      if (!currentUser) {
        showNotification('❌ Please login first', 'error');
        return;
      }

      const productToDelete = products.find(p => p.id === productId);
      if (!productToDelete) {
        showNotification('❌ Product not found', 'error');
        return;
      }

      // Check ownership - multiple field support
      const isOwner = productToDelete.userId === currentUser.uid ||
        productToDelete.userEmail === currentUser.email ||
        productToDelete.artisanEmail === currentUser.email;

      if (!isOwner) {
        showNotification('❌ You can only delete your own products', 'error');
        return;
      }

      await deleteDoc(doc(firestore, 'products', productId));
      setShowDeleteConfirm(null);
      showNotification('✅ Product deleted successfully!', 'success');

    } catch (error) {
      console.error('❌ Delete error:', error);
      showNotification(`❌ Delete failed: ${error.message}`, 'error');
    }
  };

  // Edit Product - FIXED
  const handleEditProduct = (product) => {
    if (!currentUser) {
      showNotification('❌ Please login first', 'error');
      return;
    }

    const isOwner = product.userId === currentUser.uid ||
      product.userEmail === currentUser.email ||
      product.artisanEmail === currentUser.email;

    if (!isOwner) {
      showNotification('❌ You can only edit your own products', 'error');
      return;
    }

    setEditingProduct(product);
    setShowAddModal(true);
  };

  // Handle Adding/Updating Product from Modal
  const handleAddProduct = (product) => {
    if (editingProduct) {
      showNotification('✅ Product updated successfully!', 'success');
    } else {
      showNotification('✅ Product saved with AI story!', 'success');
    }
    setShowAddModal(false);
    setEditingProduct(null);
  };

  // Filter and search products - DYNAMIC FIELDS
  const filteredProducts = products.filter(product => {
    const searchableText = [
      product.name,
      product.title,
      product.description,
      product.artisanName,
      product.location,
      ...(product.tags || [])
    ].join(' ').toLowerCase();

    const matchesSearch = searchableText.includes(searchTerm.toLowerCase());
    const matchesCategory = !filterCategory || product.category === filterCategory;
    return matchesSearch && matchesCategory;
  });

  // CLIENT-SIDE SORTING
  const sortedProducts = [...filteredProducts].sort((a, b) => {
    switch (sortBy) {
      case 'name':
        return (a.name || '').localeCompare(b.name || '');
      case 'price':
        return (a.price || 0) - (b.price || 0);
      case 'category':
        return (a.category || '').localeCompare(b.category || '');
      case 'client':
      default:
        return (b.createdAtTime || 0) - (a.createdAtTime || 0);
    }
  });

  // Pagination Logic
  const totalPages = Math.ceil(sortedProducts.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const currentProducts = sortedProducts.slice(startIndex, endIndex);

  const goToPage = (page) => {
    if (page >= 1 && page <= totalPages) {
      setCurrentPage(page);
    }
  };

  const goToPrevPage = () => {
    if (currentPage > 1) {
      setCurrentPage(currentPage - 1);
    }
  };

  const goToNextPage = () => {
    if (currentPage < totalPages) {
      setCurrentPage(currentPage + 1);
    }
  };

  // Reset page when search/filter changes
  useEffect(() => {
    setCurrentPage(1);
  }, [searchTerm, filterCategory, sortBy]);

  // Get unique categories for filter - Dynamic
  const categories = [...new Set(products.map(p => p.category))].filter(Boolean);

  // 🔥 FIXED Auth State Management
  useEffect(() => {
    console.log('🚀 Setting up auth state listener...');

    const unsubscribeAuth = onAuthStateChanged(auth, (user) => {
      console.log('🔄 Auth state changed:', user ? `User: ${user.email}` : 'No user');

      setAuthLoading(false);
      setAuthChecked(true);
      setCurrentUser(user);

      if (user?.uid) {
        console.log('✅ User authenticated, setting up products listener...');
        setupProductsListener(user);
        // Alternative: fetchUserProducts(user);
      } else {
        console.log('❌ No authenticated user, clearing products...');
        setProducts([]);
        setLoading(false);

        if (unsubscribeProducts.current) {
          unsubscribeProducts.current();
          unsubscribeProducts.current = null;
        }
      }
    }, (error) => {
      console.error('❌ Auth state change error:', error);
      setAuthLoading(false);
      setAuthChecked(true);
      setCurrentUser(null);
      setProducts([]);
      setLoading(false);
    });

    return () => {
      console.log('🧹 Cleaning up auth listener...');
      unsubscribeAuth();

      if (unsubscribeProducts.current) {
        unsubscribeProducts.current();
        unsubscribeProducts.current = null;
      }
    };
  }, []);

  // 🔔 Notification Component
  const NotificationComponent = () => (
    <div className="fixed top-4 right-4 z-50 space-y-2 max-w-sm">
      {notifications.map((notification) => (
        <div
          key={notification.id}
          className={`px-4 py-3 rounded-lg shadow-lg transition-all duration-300 text-sm font-medium ${notification.type === 'success'
              ? 'bg-green-500 text-white'
              : notification.type === 'error'
                ? 'bg-red-500 text-white'
                : 'bg-blue-500 text-white'
            }`}
        >
          {notification.message}
        </div>
      ))}
    </div>
  );

  // 📄 Pagination Component
  const PaginationComponent = () => {
    if (totalPages <= 1) return null;

    const getPageNumbers = () => {
      const pageNumbers = [];
      const maxVisiblePages = 5;

      if (totalPages <= maxVisiblePages) {
        for (let i = 1; i <= totalPages; i++) {
          pageNumbers.push(i);
        }
      } else {
        if (currentPage <= 3) {
          for (let i = 1; i <= 4; i++) {
            pageNumbers.push(i);
          }
          pageNumbers.push('...');
          pageNumbers.push(totalPages);
        } else if (currentPage >= totalPages - 2) {
          pageNumbers.push(1);
          pageNumbers.push('...');
          for (let i = totalPages - 3; i <= totalPages; i++) {
            pageNumbers.push(i);
          }
        } else {
          pageNumbers.push(1);
          pageNumbers.push('...');
          for (let i = currentPage - 1; i <= currentPage + 1; i++) {
            pageNumbers.push(i);
          }
          pageNumbers.push('...');
          pageNumbers.push(totalPages);
        }
      }

      return pageNumbers;
    };

    return (
      <div className="flex items-center justify-center space-x-2 mt-8 mb-4">
        <button
          onClick={goToPrevPage}
          disabled={currentPage === 1}
          className={`flex items-center space-x-1 px-3 py-2 rounded-lg transition-colors ${currentPage === 1
              ? 'bg-gray-200 text-gray-400 cursor-not-allowed'
              : `${isDarkMode ? 'bg-gray-700 text-white hover:bg-gray-600' : 'bg-white text-gray-700 hover:bg-gray-50'} shadow-sm`
            }`}
        >
          <ChevronLeftIcon className="w-4 h-4" />
          <span className="hidden sm:inline">Previous</span>
        </button>

        <div className="flex items-center space-x-1">
          {getPageNumbers().map((pageNum, index) => (
            <button
              key={index}
              onClick={() => pageNum !== '...' && goToPage(pageNum)}
              disabled={pageNum === '...'}
              className={`px-3 py-2 text-sm font-medium rounded-lg transition-colors ${pageNum === currentPage
                  ? 'bg-blue-500 text-white shadow-sm'
                  : pageNum === '...'
                    ? 'text-gray-400 cursor-default'
                    : `${isDarkMode ? 'bg-gray-700 text-white hover:bg-gray-600' : 'bg-white text-gray-700 hover:bg-gray-50'} shadow-sm`
                }`}
            >
              {pageNum}
            </button>
          ))}
        </div>

        <button
          onClick={goToNextPage}
          disabled={currentPage === totalPages}
          className={`flex items-center space-x-1 px-3 py-2 rounded-lg transition-colors ${currentPage === totalPages
              ? 'bg-gray-200 text-gray-400 cursor-not-allowed'
              : `${isDarkMode ? 'bg-gray-700 text-white hover:bg-gray-600' : 'bg-white text-gray-700 hover:bg-gray-50'} shadow-sm`
            }`}
        >
          <span className="hidden sm:inline">Next</span>
          <ChevronRightIcon className="w-4 h-4" />
        </button>
      </div>
    );
  };

  // 🎨 ENHANCED Product Card Component - FIXED for mobile 2 columns
  const ProductCard = ({ product }) => {
    const getFormattedDate = (timestamp) => {
      if (!timestamp) return 'Unknown';

      if (timestamp.seconds) {
        return new Date(timestamp.seconds * 1000).toLocaleDateString();
      } else if (product.createdAtTime) {
        return new Date(product.createdAtTime).toLocaleDateString();
      }
      return new Date().toLocaleDateString();
    };

    return (
      <div className={`${isDarkMode ? 'bg-gray-800' : 'bg-white'} rounded-2xl h-[320px] flex flex-col p-3 sm:p-4 shadow-lg hover:shadow-xl transition-all duration-300 group`}>
        {/* Image Section - Fixed Height */}
        <div className="relative h-32 sm:h-40 mb-3 flex-shrink-0">
          <img
            src={product.imageUrl || 'https://via.placeholder.com/300x200?text=No+Image'}
            alt={product.name}
            className="w-full h-full object-cover rounded-xl"
            onError={(e) => {
              e.target.src = 'https://via.placeholder.com/300x200?text=No+Image';
            }}
          />

          {/* Action Buttons */}
          <div className="absolute top-2 right-2 flex space-x-1 opacity-0 group-hover:opacity-100 transition-opacity duration-200">
            <button
              onClick={() => handleEditProduct(product)}
              className="p-1.5 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors shadow-lg"
              title="Edit Product"
            >
              <PencilIcon className="w-3 h-3" />
            </button>
            <button
              onClick={() => setShowDeleteConfirm(product.id)}
              className="p-1.5 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors shadow-lg"
              title="Delete Product"
            >
              <TrashIcon className="w-3 h-3" />
            </button>
          </div>

          {/* Language Badge */}
          {product.language === 'hindi' && (
            <span className="absolute top-2 left-2 px-2 py-1 bg-orange-100 text-orange-800 rounded-full text-xs font-medium">
              हिंदी
            </span>
          )}

          {/* Status Badge */}
          <span className={`absolute bottom-2 right-2 px-2 py-1 rounded-full text-xs font-medium ${product.status === 'active' ? 'bg-green-100 text-green-800' : 'bg-gray-100 text-gray-800'
            }`}>
            {product.inStock ? 'In Stock' : 'Out of Stock'}
          </span>
        </div>

        {/* Content Section */}
        <div className="flex-1 flex flex-col space-y-2">
          <div className="flex-shrink-0">
            <h3 className={`font-bold text-xs sm:text-sm ${isDarkMode ? 'text-white' : 'text-gray-900'} truncate`}>
              {product.name}
            </h3>
            <p className="text-gray-500 text-xs line-clamp-2 mt-1">
              {product.description}
            </p>
          </div>


          {/* Price and Rating */}
          <div className="flex items-center justify-between flex-shrink-0">
            <div className="flex items-center space-x-1">
              <span className={`text-sm sm:text-lg font-bold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                ₹{product.price}
              </span>
              {product.originalPrice && (
                <span className="text-gray-400 line-through text-xs">₹{product.originalPrice}</span>
              )}
            </div>
            <div className="flex items-center">
              <StarIcon className="w-3 h-3 text-yellow-400 fill-current" />
              <span className="text-xs text-gray-500 ml-1">{product.rating}</span>
            </div>
          </div>

          {/* Tags */}

          {/* Artisan Info */}
          <div className="text-xs text-gray-500 flex-shrink-0">
            By: {product.artisanName}
          </div>

          {/* Action Buttons */}
          <div className="flex items-center justify-between pt-2 border-t border-gray-100 mt-auto flex-shrink-0">
            <button
              onClick={() => handleEditProduct(product)}
              className="flex items-center space-x-1 px-2 py-1 text-blue-600 hover:text-blue-800 hover:bg-blue-50 rounded-lg transition-colors"
            >
              <PencilIcon className="w-3 h-3" />
              <span className="text-xs">Edit</span>
            </button>
            <button
              onClick={() => setShowDeleteConfirm(product.id)}
              className="flex items-center space-x-1 px-2 py-1 text-red-600 hover:text-red-800 hover:bg-red-50 rounded-lg transition-colors"
            >
              <TrashIcon className="w-3 h-3" />
              <span className="text-xs">Delete</span>
            </button>
            <span className="text-xs text-gray-500">{getFormattedDate(product.createdAt)}</span>
          </div>
        </div>
      </div>
    );
  };

  // Show auth loading
  if (authLoading || !authChecked) {
    return (
      <div className={`${isDarkMode ? 'bg-gray-900' : 'bg-gray-50'} min-h-screen flex items-center justify-center p-6`}>
        <div className="text-center">
          <ArrowPathIcon className="w-12 h-12 text-blue-500 animate-spin mx-auto mb-4" />
          <h2 className={`text-xl font-bold ${isDarkMode ? 'text-white' : 'text-gray-900'} mb-2`}>
            Checking Authentication...
          </h2>
          <p className={`${isDarkMode ? 'text-gray-300' : 'text-gray-600'}`}>
            Please wait while we verify your login status
          </p>
        </div>
      </div>
    );
  }

  // Show login message
  if (!currentUser) {
    return (
      <div className={`${isDarkMode ? 'bg-gray-900' : 'bg-gray-50'} min-h-screen flex items-center justify-center p-6`}>
        <div className="text-center">
          <div className={`${isDarkMode ? 'text-gray-400' : 'text-gray-500'} text-6xl mb-4`}>🔐</div>
          <h2 className={`text-2xl font-bold ${isDarkMode ? 'text-white' : 'text-gray-900'} mb-4`}>
            Please Login First
          </h2>
          <p className={`${isDarkMode ? 'text-gray-300' : 'text-gray-600'} mb-6`}>
            You need to login to manage your products and stories
          </p>
          <p className="text-sm text-blue-600">
            Dynamic fetch supports both English & Hindi products 🌐
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className={`${isDarkMode ? 'bg-gray-900' : 'bg-gray-50'} min-h-screen p-3 sm:p-6`}>
      <NotificationComponent />

      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 sm:mb-8 gap-4">
        <div>
          <h1 className={`text-2xl sm:text-3xl font-bold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
            My Products 🌐
          </h1>
          <p className="text-gray-500 text-sm mt-1">
            {currentUser.email} | Multi-structure support (English + हिंदी)
          </p>
        </div>

        <button
          onClick={() => setShowAddModal(true)}
          className="bg-gradient-to-r from-pink-500 to-violet-600 text-white px-4 sm:px-6 py-2 sm:py-3 rounded-xl font-medium hover:shadow-lg transition-all duration-300 flex items-center space-x-2 text-sm sm:text-base w-full sm:w-auto justify-center"
        >
          <PlusIcon className="w-4 h-4 sm:w-5 sm:h-5" />
          <span>🚀 Add Product</span>
        </button>
      </div>

      {/* Search and Filter Bar */}
      <div className={`${isDarkMode ? 'bg-gray-800' : 'bg-white'} rounded-xl p-4 sm:p-6 shadow-sm mb-6`}>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Search */}
          <div className="relative">
            <MagnifyingGlassIcon className="w-5 h-5 text-gray-400 absolute left-3 top-1/2 transform -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search (English/हिंदी)..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className={`w-full pl-10 pr-4 py-2 rounded-lg border ${isDarkMode
                ? 'bg-gray-700 border-gray-600 text-white placeholder-gray-400'
                : 'bg-white border-gray-300 placeholder-gray-500'
                } focus:border-blue-500 focus:ring-2 focus:ring-blue-200`}
            />
          </div>

          {/* Category Filter */}
          <div className="relative">
            <FunnelIcon className="w-5 h-5 text-gray-400 absolute left-3 top-1/2 transform -translate-y-1/2" />
            <select
              value={filterCategory}
              onChange={(e) => setFilterCategory(e.target.value)}
              className={`w-full pl-10 pr-4 py-2 rounded-lg border ${isDarkMode
                ? 'bg-gray-700 border-gray-600 text-white'
                : 'bg-white border-gray-300'
                } focus:border-blue-500 focus:ring-2 focus:ring-blue-200`}
            >
              <option value="">All Categories</option>
              {categories.map(category => (
                <option key={category} value={category}>{category}</option>
              ))}
            </select>
          </div>

          {/* Sort By */}
          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            className={`w-full px-4 py-2 rounded-lg border ${isDarkMode
              ? 'bg-gray-700 border-gray-600 text-white'
              : 'bg-white border-gray-300'
              } focus:border-blue-500 focus:ring-2 focus:ring-blue-200`}
          >
            <option value="client">Latest First</option>
            <option value="name">Name A-Z</option>
            <option value="price">Price Low to High</option>
            <option value="category">Category</option>
          </select>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-6 mb-6 sm:mb-8">
        <div className={`${isDarkMode ? 'bg-gray-800' : 'bg-white'} rounded-xl p-3 sm:p-6 shadow-lg`}>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-500 text-xs sm:text-sm">Total Products</p>
              <h3 className={`text-lg sm:text-2xl font-bold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                {products.length}
              </h3>
            </div>
            <TagIcon className="w-6 h-6 sm:w-8 sm:h-8 text-blue-500" />
          </div>
        </div>




        <div className={`${isDarkMode ? 'bg-gray-800' : 'bg-white'} rounded-xl p-3 sm:p-6 shadow-lg`}>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-500 text-xs sm:text-sm">Multi-Query</p>
              <h3 className={`text-lg sm:text-2xl font-bold text-green-500`}>
                ✅ Active
              </h3>
            </div>
            <CurrencyRupeeIcon className="w-6 h-6 sm:w-8 sm:h-8 text-green-500" />
          </div>
        </div>
      </div>

      {/* Loading State */}
      {loading && (
        <div className="flex items-center justify-center py-12">
          <div className="text-center">
            <ArrowPathIcon className="w-12 h-12 text-blue-500 animate-spin mx-auto mb-4" />
            <p className={`${isDarkMode ? 'text-white' : 'text-gray-900'} font-medium`}>Loading your products...</p>
            <p className="text-sm text-gray-500 mt-2">
              Multi-structure fetch: userId, userEmail, artisanEmail 🌐
            </p>
          </div>
        </div>
      )}

      {/* Products Grid - FIXED: 2 columns mobile, 3 columns desktop */}
      {!loading && (
        <>
          {sortedProducts.length === 0 ? (
            <div className="text-center py-12">
              <div className="mx-auto w-16 h-16 sm:w-24 sm:h-24 bg-gray-100 rounded-full flex items-center justify-center mb-4">
                <TagIcon className="w-8 h-8 sm:w-12 sm:h-12 text-gray-400" />
              </div>
              <h3 className={`text-lg sm:text-xl font-semibold ${isDarkMode ? 'text-white' : 'text-gray-900'} mb-2`}>
                {searchTerm || filterCategory ? 'No products match your search' : 'No products yet'}
              </h3>
              <p className="text-gray-500 text-sm sm:text-base mb-6">
                {searchTerm || filterCategory
                  ? 'Try adjusting your search or filter criteria'
                  : 'Add your first product with AI story generation'}
              </p>
              {!searchTerm && !filterCategory && (
                <button
                  onClick={() => setShowAddModal(true)}
                  className="bg-gradient-to-r from-pink-500 to-violet-600 text-white px-6 py-3 rounded-xl font-medium hover:shadow-lg transition-all duration-300 inline-flex items-center space-x-2"
                >
                  <PlusIcon className="w-5 h-5" />
                  <span>Add First Product</span>
                </button>
              )}
            </div>
          ) : (
            <>
              {/* FIXED RESPONSIVE GRID: Mobile 2 cols, Desktop 3 cols */}
              <div className="grid grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4 mb-8">
                {currentProducts.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
              </div>

              <PaginationComponent />

              <div className="text-center text-sm text-gray-500 mt-4">
                Showing {startIndex + 1} to {Math.min(endIndex, sortedProducts.length)} of {sortedProducts.length} products
                <br />
                <span className="text-xs text-green-600">
                  🌐 Multi-structure support: English ({products.filter(p => p.language !== 'hindi').length}) + हिंदी ({products.filter(p => p.language === 'hindi').length})
                </span>
              </div>
            </>
          )}
        </>
      )}

      {/* Add/Edit Product Modal */}
      {showAddModal &&
        <ProductPageModal
          isDarkMode={isDarkMode}
          onClose={() => {
            setShowAddModal(false);
            setEditingProduct(null);
          }}
          onSave={handleAddProduct}
          showNotification={showNotification}
          editingProduct={editingProduct}
        />
      }

      {/* Delete Confirmation Modal */}
      {showDeleteConfirm && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className={`${isDarkMode ? 'bg-gray-800' : 'bg-white'} rounded-xl p-6 max-w-md w-full mx-4`}>
            <div className="text-center">
              <TrashIcon className="w-16 h-16 text-red-500 mx-auto mb-4" />
              <h3 className={`text-lg font-semibold ${isDarkMode ? 'text-white' : 'text-gray-900'} mb-2`}>
                Delete Your Product?
              </h3>
              <p className={`${isDarkMode ? 'text-gray-300' : 'text-gray-600'} mb-6`}>
                Are you sure you want to delete this product? This action cannot be undone.
              </p>
              <div className="flex space-x-4">
                <button
                  onClick={() => setShowDeleteConfirm(null)}
                  className="flex-1 px-4 py-2 bg-gray-200 text-gray-800 rounded-lg hover:bg-gray-300 transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={() => handleDeleteProduct(showDeleteConfirm)}
                  className="flex-1 px-4 py-2 bg-red-500 text-white rounded-lg hover:bg-red-600 transition-colors"
                >
                  Delete
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default ProductsPage;
