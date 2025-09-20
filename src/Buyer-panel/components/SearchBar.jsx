// src/components/SearchBar.jsx
import { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { MagnifyingGlassIcon, ChevronDownIcon, XMarkIcon, ClockIcon } from '@heroicons/react/24/outline';
import { getFirestore, collection, query, where, getDocs, addDoc, deleteDoc, doc, orderBy, limit, onSnapshot } from 'firebase/firestore';
import { useProducts } from '../../context/ProductContext';
import { app } from '../../config/firebase';

const SearchBar = () => {
  const [isCategoriesOpen, setIsCategoriesOpen] = useState(false);
  const [isSearchFocused, setIsSearchFocused] = useState(false);
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState('All Categories');
  const [searchQuery, setSearchQuery] = useState('');
  const [searchHistory, setSearchHistory] = useState([]);
  const [dynamicCategories, setDynamicCategories] = useState(['All Categories']);

  const categoriesRef = useRef(null);
  const historyRef = useRef(null);
  const navigate = useNavigate();
  const { user, products } = useProducts();
  const db = getFirestore(app);

  // Default fallback categories
  const fallbackCategories = [
    'All Categories',
    'Traditional Jewelry',
    'Handmade Crafts',
    'Textiles & Clothing',
    'Home Décor',
    'Festive Items',
    'Blue Pottery',
    'Miniature Paintings',
    'Leather Goods',
    'Metal Works',
    'Pottery',
    'Decorative'
  ];

  // 🔥 Fetch Dynamic Categories from Database
  useEffect(() => {
    const fetchCategories = async () => {
      try {
        console.log('🔍 Fetching categories from database...');
        
        const productsRef = collection(db, 'products');
        const q = query(productsRef, where('isActive', '==', true));
        const querySnapshot = await getDocs(q);
        
        const categoriesSet = new Set(['All Categories']);
        querySnapshot.forEach((doc) => {
          const data = doc.data();
          if (data.category) {
            categoriesSet.add(data.category);
          }
        });
        
        const categoriesArray = Array.from(categoriesSet).sort();
        console.log(`✅ Found ${categoriesArray.length} categories:`, categoriesArray);
        setDynamicCategories(categoriesArray);
        
      } catch (error) {
        console.error('❌ Error fetching categories:', error);
        setDynamicCategories(fallbackCategories);
      }
    };

    fetchCategories();
  }, [db]);

  // 🕒 Fetch Search History for Logged-in User
  useEffect(() => {
    if (!user) {
      setSearchHistory([]);
      return;
    }

    const fetchSearchHistory = () => {
      try {
        console.log('🕒 Fetching search history for user:', user.uid);
        
        const historyRef = collection(db, 'searchHistory');
        const q = query(
          historyRef,
          where('userId', '==', user.uid),
          orderBy('timestamp', 'desc'),
          limit(10)
        );

        const unsubscribe = onSnapshot(q, (querySnapshot) => {
          const history = [];
          querySnapshot.forEach((doc) => {
            history.push({
              id: doc.id,
              ...doc.data()
            });
          });
          
          console.log(`✅ Loaded ${history.length} search history items`);
          setSearchHistory(history);
        });

        return unsubscribe;

      } catch (error) {
        console.error('❌ Error fetching search history:', error);
        setSearchHistory([]);
      }
    };

    const unsubscribe = fetchSearchHistory();
    return () => {
      if (unsubscribe) unsubscribe();
    };
  }, [user, db]);

  // Close dropdowns when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (categoriesRef.current && !categoriesRef.current.contains(event.target)) {
        setIsCategoriesOpen(false);
      }
      if (historyRef.current && !historyRef.current.contains(event.target)) {
        setIsHistoryOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // 💾 Save Search to History
  const saveSearchToHistory = async (searchTerm, category) => {
    if (!user || !searchTerm.trim()) return;

    try {
      console.log('💾 Saving search to history:', { searchTerm, category, userId: user.uid });

      // Check if this exact search already exists
      const historyRef = collection(db, 'searchHistory');
      const existingQuery = query(
        historyRef,
        where('userId', '==', user.uid),
        where('searchTerm', '==', searchTerm.trim()),
        where('category', '==', category)
      );

      const existingSnapshot = await getDocs(existingQuery);
      
      if (!existingSnapshot.empty) {
        console.log('🔄 Search already exists in history, not adding duplicate');
        return;
      }

      await addDoc(collection(db, 'searchHistory'), {
        userId: user.uid,
        userEmail: user.email,
        searchTerm: searchTerm.trim(),
        category: category,
        timestamp: new Date(),
        createdAt: new Date()
      });

      console.log('✅ Search saved to history successfully');

    } catch (error) {
      console.error('❌ Error saving search to history:', error);
    }
  };

  // 🗑️ Remove Search from History
  const removeFromHistory = async (historyId) => {
    if (!user) return;

    try {
      console.log('🗑️ Removing search from history:', historyId);
      await deleteDoc(doc(db, 'searchHistory', historyId));
      console.log('✅ Search removed from history');
    } catch (error) {
      console.error('❌ Error removing search from history:', error);
    }
  };

  // 🧹 Clear All Search History
  const clearAllHistory = async () => {
    if (!user || searchHistory.length === 0) return;

    try {
      console.log('🧹 Clearing all search history for user:', user.uid);
      
      const deletePromises = searchHistory.map(item => 
        deleteDoc(doc(db, 'searchHistory', item.id))
      );
      
      await Promise.all(deletePromises);
      console.log('✅ All search history cleared');
    } catch (error) {
      console.error('❌ Error clearing search history:', error);
    }
  };

  // 🔍 Handle Search Submission - Fixed Version
  const handleSearch = async (e, historySearchTerm = null, historyCategory = null) => {
    if (e) e.preventDefault();
    
    const searchTerm = historySearchTerm || searchQuery;
    const category = historyCategory || selectedCategory;
    
    // Check if search query is not empty
    if (!searchTerm.trim()) {
      alert('Please enter a search term');
      return;
    }

    // Save to history if user is logged in
    if (user) {
      await saveSearchToHistory(searchTerm, category);
    }

    // Close dropdowns
    setIsHistoryOpen(false);
    setIsCategoriesOpen(false);

    // Create URL with query parameters
    const encodedQuery = encodeURIComponent(searchTerm.trim());
    const encodedCategory = encodeURIComponent(category);
    
    let url = `/search-results?q=${encodedQuery}&category=${encodedCategory}`;
    
    // Navigate to search results page
    navigate(url);
    
    console.log('🔍 Navigating to search with:', { searchTerm, category });
  };

  // Handle history item click
  const handleHistoryClick = (historyItem) => {
    setSearchQuery(historyItem.searchTerm);
    setSelectedCategory(historyItem.category);
    handleSearch(null, historyItem.searchTerm, historyItem.category);
  };

  return (
    <>
      {/* Desktop Search Bar */}
      <div className="hidden lg:flex flex-1 max-w-3xl mx-8">
        <form onSubmit={handleSearch} className="relative w-full">
          <div className={`flex items-center bg-gray-50 rounded-full border-2 transition-all duration-300 ${
            isSearchFocused ? 'border-orange-400 bg-white shadow-lg' : 'border-gray-200'
          }`}>
            
            {/* Category Dropdown */}
            <div className="relative" ref={categoriesRef}>
              <button
                type="button"
                onClick={() => setIsCategoriesOpen(!isCategoriesOpen)}
                className="flex items-center px-4 py-3 text-sm font-medium text-gray-700 hover:text-orange-600 transition-colors border-r border-gray-200"
              >
                <span className="truncate max-w-32">{selectedCategory}</span>
                <ChevronDownIcon className="ml-2 h-4 w-4" />
              </button>
              
              {isCategoriesOpen && (
                <div className="absolute top-full left-0 mt-1 w-56 bg-white rounded-lg shadow-xl border border-gray-200 py-1 z-50 max-h-60 overflow-y-auto">
                  {dynamicCategories.map((category) => (
                    <button
                      key={category}
                      onClick={() => {
                        setSelectedCategory(category);
                        setIsCategoriesOpen(false);
                      }}
                      className={`block w-full text-left px-4 py-2 text-sm transition-colors ${
                        selectedCategory === category
                          ? 'bg-orange-50 text-orange-600 font-medium'
                          : 'text-gray-700 hover:bg-orange-50 hover:text-orange-600'
                      }`}
                    >
                      {category}
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Search Input */}
            <div className="flex-1 relative">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                onFocus={() => {
                  setIsSearchFocused(true);
                  if (user && searchHistory.length > 0) {
                    setIsHistoryOpen(true);
                  }
                }}
                onBlur={() => {
                  setIsSearchFocused(false);
                  // Delay closing history to allow clicks
                  setTimeout(() => setIsHistoryOpen(false), 200);
                }}
                placeholder="Search handmade products... "
                className="w-full pl-4 pr-12 py-3 bg-transparent focus:outline-none text-gray-700 placeholder-gray-500"
              />
              <button
                type="submit"
                className="absolute right-2 top-1/2 transform -translate-y-1/2 w-8 h-8 bg-gradient-to-r from-orange-500 to-pink-500 rounded-full flex items-center justify-center text-white hover:shadow-lg transition-shadow duration-300"
              >
                <MagnifyingGlassIcon className="h-4 w-4" />
              </button>

              {/* Search History Dropdown */}
              {isHistoryOpen && user && searchHistory.length > 0 && (
                <div 
                  ref={historyRef}
                  className="absolute top-full left-0 right-0 mt-1 bg-white rounded-lg shadow-xl border border-gray-200 py-2 z-50"
                >
                  <div className="flex items-center justify-between px-4 py-2 border-b border-gray-100">
                    <h3 className="text-sm font-semibold text-gray-900 flex items-center">
                      <ClockIcon className="w-4 h-4 mr-2 text-gray-500" />
                      Recent Searches
                    </h3>
                    <button
                      onClick={clearAllHistory}
                      className="text-xs text-red-500 hover:text-red-700 font-medium"
                    >
                      Clear All
                    </button>
                  </div>
                  
                  <div className="max-h-48 overflow-y-auto">
                    {searchHistory.map((item) => (
                      <div
                        key={item.id}
                        className="flex items-center justify-between px-4 py-2 hover:bg-gray-50 group"
                      >
                        <button
                          onClick={() => handleHistoryClick(item)}
                          className="flex-1 text-left"
                        >
                          <div className="text-sm text-gray-900">{item.searchTerm}</div>
                          <div className="text-xs text-gray-500">in {item.category}</div>
                        </button>
                        <button
                          onClick={() => removeFromHistory(item.id)}
                          className="opacity-0 group-hover:opacity-100 p-1 text-gray-400 hover:text-red-500 transition-all"
                        >
                          <XMarkIcon className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>
        </form>
      </div>

      {/* Mobile Search Bar */}
      <div className="lg:hidden pb-4">
        <form onSubmit={handleSearch} className="relative">
          <div className="flex items-center bg-gray-50 rounded-full border border-gray-200 focus-within:border-orange-400 focus-within:bg-white transition-all duration-300">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onFocus={() => {
                if (user && searchHistory.length > 0) {
                  setIsHistoryOpen(true);
                }
              }}
              placeholder="Search products... (हिंदी या English)"
              className="flex-1 pl-4 pr-12 py-3 bg-transparent focus:outline-none text-gray-700 placeholder-gray-500"
            />
            <button
              type="submit"
              className="absolute right-2 w-8 h-8 bg-gradient-to-r from-orange-500 to-pink-500 rounded-full flex items-center justify-center text-white hover:shadow-lg transition-all duration-300"
            >
              <MagnifyingGlassIcon className="h-4 w-4" />
            </button>
          </div>

          {/* Mobile Search History */}
          {isHistoryOpen && user && searchHistory.length > 0 && (
            <div className="absolute top-full left-0 right-0 mt-1 bg-white rounded-lg shadow-xl border border-gray-200 py-2 z-50">
              <div className="flex items-center justify-between px-4 py-2 border-b border-gray-100">
                <h3 className="text-sm font-semibold text-gray-900 flex items-center">
                  <ClockIcon className="w-4 h-4 mr-2 text-gray-500" />
                  Recent Searches
                </h3>
                <button
                  onClick={clearAllHistory}
                  className="text-xs text-red-500 hover:text-red-700 font-medium"
                >
                  Clear All
                </button>
              </div>
              
              <div className="max-h-48 overflow-y-auto">
                {searchHistory.map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center justify-between px-4 py-2 hover:bg-gray-50 group"
                  >
                    <button
                      onClick={() => handleHistoryClick(item)}
                      className="flex-1 text-left"
                    >
                      <div className="text-sm text-gray-900">{item.searchTerm}</div>
                      <div className="text-xs text-gray-500">in {item.category}</div>
                    </button>
                    <button
                      onClick={() => removeFromHistory(item.id)}
                      className="opacity-0 group-hover:opacity-100 p-1 text-gray-400 hover:text-red-500 transition-all"
                    >
                      <XMarkIcon className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          )}
        </form>

        {/* Mobile Category Selector */}
        <div className="mt-2 relative" ref={categoriesRef}>
          <button
            type="button"
            onClick={() => setIsCategoriesOpen(!isCategoriesOpen)}
            className="w-full flex items-center justify-between px-4 py-2 bg-gray-50 rounded-lg border border-gray-200 text-sm font-medium text-gray-700"
          >
            <span>Category: {selectedCategory}</span>
            <ChevronDownIcon className="h-4 w-4" />
          </button>
          
          {isCategoriesOpen && (
            <div className="absolute top-full left-0 right-0 mt-1 bg-white rounded-lg shadow-xl border border-gray-200 py-1 z-50 max-h-60 overflow-y-auto">
              {dynamicCategories.map((category) => (
                <button
                  key={category}
                  onClick={() => {
                    setSelectedCategory(category);
                    setIsCategoriesOpen(false);
                  }}
                  className={`block w-full text-left px-4 py-2 text-sm transition-colors ${
                    selectedCategory === category
                      ? 'bg-orange-50 text-orange-600 font-medium'
                      : 'text-gray-700 hover:bg-orange-50 hover:text-orange-600'
                  }`}
                >
                  {category}
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </>
  );
};

export default SearchBar;
