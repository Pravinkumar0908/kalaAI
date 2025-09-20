// src/Buyer-panel/pages/SearchResult.js
import { useState, useEffect, useRef } from 'react';
import { useLocation, useNavigate, Link, useSearchParams } from 'react-router-dom';
import { HiChevronLeft, HiChevronRight } from "react-icons/hi";
import {
    StarIcon,
    HeartIcon,
    ShoppingCartIcon,
    EyeIcon,
    AdjustmentsHorizontalIcon,
    MagnifyingGlassIcon,
    FunnelIcon,
    XMarkIcon,
    ChevronUpIcon,
    ChevronDownIcon,
    CurrencyRupeeIcon,
    Squares2X2Icon,
    UserGroupIcon,
    GiftIcon,
    ListBulletIcon,
    TableCellsIcon,
    ArrowPathIcon
} from '@heroicons/react/24/outline';
import { HeartIcon as HeartSolidIcon } from '@heroicons/react/24/solid';
import { useProducts } from '../../context/ProductContext';
import ProductModal from '../components/ProductModal';

// Add global css via style tag for font-size reduction on laptop only
const LaptopFontStyles = () => (
    <style>
        {`
            @media (min-width: 1024px) {
                body, .laptop-mode,
                .laptop-mode * {
                    font-size: 13px !important;
                    line-height: 1.4 !important;
                }
            }
        `}
    </style>
);

const SearchResult = () => {
    const { 
        products, 
        loading, 
        addToCart, 
        addToWishlist, 
        removeFromWishlist, 
        wishlist,
        fetchProducts
    } = useProducts();
    
    const [searchParams, setSearchParams] = useSearchParams();
    const navigate = useNavigate();
    const [searchResults, setSearchResults] = useState([]);
    const [sortBy, setSortBy] = useState('relevance');
    const [likedProducts, setLikedProducts] = useState(new Set(wishlist));
    const [showScrollTop, setShowScrollTop] = useState(false);
    const [showMobileFilters, setShowMobileFilters] = useState(false);
    const [viewMode, setViewMode] = useState('grid'); // 'grid' or 'list'

    // Product Modal States
    const [selectedProduct, setSelectedProduct] = useState(null);
    const [showProductModal, setShowProductModal] = useState(false);

    // Get search parameters
    const searchQuery = searchParams.get('q') || '';
    const searchCategory = searchParams.get('category') || 'All Categories';

    // Filter states
    const [priceRange, setPriceRange] = useState([0, 10000]);
    const [selectedCategories, setSelectedCategories] = useState([]);
    const [selectedRating, setSelectedRating] = useState(0);
    const [selectedArtisans, setSelectedArtisans] = useState([]);
    const [showOnlyDiscounted, setShowOnlyDiscounted] = useState(false);

    // Header Filter States
    const [quickFilters, setQuickFilters] = useState({
        freeShipping: false,
        handmade: false,
        featured: false,
        newArrivals: false,
        bestSeller: false
    });

    const scrollContainerRef = useRef(null);
    
    // Get unique categories and artisans from products
    const categories = [...new Set(products.map(p => p.category))].filter(Boolean);
    const artisans = [...new Set(products.map(p => p.artisan))].filter(Boolean);

    useEffect(() => {
        const handleScroll = () => {
            setShowScrollTop(window.pageYOffset > 300);
        };
        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, []);

    // Update liked products when wishlist changes
    useEffect(() => {
        setLikedProducts(new Set(wishlist));
    }, [wishlist]);

    const scrollToTop = () => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    // Product Modal Functions
    const handleProductClick = (productId) => {
        const product = products.find(p => p.id === productId);
        setSelectedProduct(product);
        setShowProductModal(true);
    };

    const handleCloseModal = () => {
        setShowProductModal(false);
        setSelectedProduct(null);
    };

    const matchesSearch = (product, query) => {
        if (!query || query.trim() === '') return true;
        const searchTerm = query.toLowerCase().trim();
        const searchFields = [
            product.name,
            product.artisan,
            product.category,
            product.description,
            ...(product.tags || [])
        ];
        const matches = searchFields.some(field =>
            field && field.toString().toLowerCase().includes(searchTerm)
        );
        const wordMatches = searchTerm.split(' ').some(word => {
            if (word.length >= 2) {
                return searchFields.some(field =>
                    field && field.toString().toLowerCase().includes(word)
                );
            }
            return false;
        });
        return matches || wordMatches;
    };

    useEffect(() => {
        if (loading) return;

        setTimeout(() => {
            let filteredResults = products.filter(product => {
                const matchesQuery = matchesSearch(product, searchQuery);
                const matchesCategory = searchCategory === 'All Categories' ||
                    product.category === searchCategory;
                const matchesSelectedCategories = selectedCategories.length === 0 ||
                    selectedCategories.includes(product.category);
                const matchesPriceRange = product.numericPrice >= priceRange[0] &&
                    product.numericPrice <= priceRange[1];
                const matchesRating = selectedRating === 0 || parseFloat(product.rating) >= selectedRating;
                const matchesArtisan = selectedArtisans.length === 0 ||
                    selectedArtisans.includes(product.artisan);
                const matchesDiscount = !showOnlyDiscounted || product.discount;

                // Quick filters
                const matchesQuickFilters = Object.entries(quickFilters).every(([key, enabled]) => {
                    if (!enabled) return true;
                    switch (key) {
                        case 'freeShipping': return product.freeShipping;
                        case 'handmade': return product.handmade;
                        case 'featured': return product.featured;
                        case 'newArrivals': return product.newArrival;
                        case 'bestSeller': return product.bestSeller;
                        default: return true;
                    }
                });

                return matchesQuery && matchesCategory && matchesSelectedCategories &&
                    matchesPriceRange && matchesRating && matchesArtisan && matchesDiscount && matchesQuickFilters;
            });

            // Sorting
            switch (sortBy) {
                case 'price_low':
                    filteredResults.sort((a, b) => a.numericPrice - b.numericPrice);
                    break;
                case 'price_high':
                    filteredResults.sort((a, b) => b.numericPrice - a.numericPrice);
                    break;
                case 'rating':
                    filteredResults.sort((a, b) => parseFloat(b.rating) - parseFloat(a.rating));
                    break;
                case 'name':
                    filteredResults.sort((a, b) => a.name.localeCompare(b.name));
                    break;
                case 'featured':
                    filteredResults.sort((a, b) => (b.featured ? 1 : 0) - (a.featured ? 1 : 0));
                    break;
                default:
                    // Default relevance - featured first, then by rating
                    filteredResults.sort((a, b) => {
                        if (a.featured !== b.featured) return b.featured - a.featured;
                        return parseFloat(b.rating) - parseFloat(a.rating);
                    });
                    break;
            }

            setSearchResults(filteredResults);
        }, 300);
    }, [searchQuery, searchCategory, sortBy, priceRange, selectedCategories, selectedRating, selectedArtisans, showOnlyDiscounted, quickFilters, products, loading]);

    const toggleLike = (productId) => {
        if (likedProducts.has(productId)) {
            removeFromWishlist(productId);
            setLikedProducts(prev => {
                const newLiked = new Set(prev);
                newLiked.delete(productId);
                return newLiked;
            });
        } else {
            addToWishlist(productId);
            setLikedProducts(prev => new Set([...prev, productId]));
        }
    };

    const handleAddToCart = (productId, quantity = 1) => {
        addToCart(productId, quantity);
        // Show success message or animation
        alert('Product added to cart!');
    };

    const toggleCategory = (category) => {
        setSelectedCategories(prev =>
            prev.includes(category)
                ? prev.filter(c => c !== category)
                : [...prev, category]
        );
    };

    const toggleArtisan = (artisan) => {
        setSelectedArtisans(prev =>
            prev.includes(artisan)
                ? prev.filter(a => a !== artisan)
                : [...prev, artisan]
        );
    };

    const toggleQuickFilter = (filter) => {
        setQuickFilters(prev => ({
            ...prev,
            [filter]: !prev[filter]
        }));
    };

    const clearAllFilters = () => {
        setPriceRange([0, 10000]);
        setSelectedCategories([]);
        setSelectedRating(0);
        setSelectedArtisans([]);
        setShowOnlyDiscounted(false);
        setQuickFilters({
            freeShipping: false,
            handmade: false,
            featured: false,
            newArrivals: false,
            bestSeller: false
        });
        setSortBy('relevance');
    };

    const renderStars = (rating) => {
        const numRating = parseFloat(rating) || 0;
        return Array.from({ length: 5 }, (_, index) => (
            <StarIcon
                key={index}
                className={`h-4 w-4 ${index < Math.floor(numRating)
                    ? 'text-yellow-400 fill-yellow-400'
                    : 'text-gray-300'
                    }`}
            />
        ));
    };

    // Enhanced Sidebar Component with collapsible sections
    const Sidebar = ({ isMobile = false }) => {
        const [expandedSections, setExpandedSections] = useState({
            quickSearch: true,
            price: true,
            categories: true,
            rating: true,
            artisans: true,
            offers: true,
        });

        const toggleSection = (section) => {
            setExpandedSections(prev => ({
                ...prev,
                [section]: !prev[section],
            }));
        };

        return (
            <div className={`text-sm rounded-2xl p-4 bg-white shadow-lg h-fit border border-gray-200 ${isMobile ? 'border-t-2 border-gray-300' : ''} lg:w-[260px]`}>
                <div className="flex items-center justify-between mb-6">
                    <h3 className="text-lg font-bold text-gray-900 flex items-center">
                        <FunnelIcon className="h-5 w-5 mr-2 text-orange-600" />
                        Filters
                    </h3>
                    {isMobile && (
                        <button
                            onClick={() => setShowMobileFilters(false)}
                            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
                        >
                            <XMarkIcon className="h-5 w-5 text-gray-600" />
                        </button>
                    )}
                </div>
                <div className="space-y-4">
                    <button
                        onClick={clearAllFilters}
                        className="w-full text-sm text-orange-600 hover:text-orange-800 font-medium py-2 border-b border-gray-200 transition-colors"
                    >
                        Clear All Filters
                    </button>

                    {/* Price Range */}
                    <div className="border-b border-gray-200 pb-2">
                        <button
                            onClick={() => toggleSection('price')}
                            className="w-full flex items-center justify-between text-sm font-semibold text-gray-900 hover:text-orange-600 transition-colors"
                        >
                            <div className="flex items-center">
                                <CurrencyRupeeIcon className="h-5 w-5 mr-2 text-orange-600" />
                                Price Range
                            </div>
                            <ChevronDownIcon
                                className={`h-5 w-5 transition-transform duration-300 ${expandedSections.price ? 'rotate-180' : ''}`}
                            />
                        </button>
                        {expandedSections.price && (
                            <div className="mt-3 space-y-3">
                                <input
                                    type="range"
                                    min="0"
                                    max="10000"
                                    step="100"
                                    value={priceRange[1]}
                                    onChange={(e) => setPriceRange([priceRange, parseInt(e.target.value)])}
                                    className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-orange-500"
                                />
                                <div className="flex justify-between text-sm text-gray-600">
                                    <span>₹{priceRange[0]}</span>
                                    <span>₹{priceRange[1]}</span>
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Categories */}
                    <div className="border-b border-gray-200 pb-2">
                        <button
                            onClick={() => toggleSection('categories')}
                            className="w-full flex items-center justify-between text-sm font-semibold text-gray-900 hover:text-orange-600 transition-colors"
                        >
                            <div className="flex items-center">
                                <Squares2X2Icon className="h-5 w-5 mr-2 text-orange-600" />
                                Categories ({categories.length})
                            </div>
                            <ChevronDownIcon
                                className={`h-5 w-5 transition-transform duration-300 ${expandedSections.categories ? 'rotate-180' : ''}`}
                            />
                        </button>
                        {expandedSections.categories && (
                            <div className="mt-3 space-y-2 max-h-48 overflow-y-auto">
                                {categories.map(category => (
                                    <label key={category} className="flex items-center space-x-2 cursor-pointer">
                                        <input
                                            type="checkbox"
                                            checked={selectedCategories.includes(category)}
                                            onChange={() => toggleCategory(category)}
                                            className="rounded border-gray-300 text-orange-600 focus:ring-orange-500"
                                        />
                                        <span className="text-sm text-gray-700">{category}</span>
                                    </label>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* Rating */}
                    <div className="border-b border-gray-200 pb-2">
                        <button
                            onClick={() => toggleSection('rating')}
                            className="w-full flex items-center justify-between text-sm font-semibold text-gray-900 hover:text-orange-600 transition-colors"
                        >
                            <div className="flex items-center">
                                <StarIcon className="h-5 w-5 mr-2 text-orange-600" />
                                Minimum Rating
                            </div>
                            <ChevronDownIcon
                                className={`h-5 w-5 transition-transform duration-300 ${expandedSections.rating ? 'rotate-180' : ''}`}
                            />
                        </button>
                        {expandedSections.rating && (
                            <div className="mt-3 space-y-2">
                                {[4, 3, 2, 1].map(rating => (
                                    <label key={rating} className="flex items-center space-x-2 cursor-pointer">
                                        <input
                                            type="radio"
                                            name="rating"
                                            checked={selectedRating === rating}
                                            onChange={() => setSelectedRating(rating)}
                                            className="text-orange-600 focus:ring-orange-500"
                                        />
                                        <div className="flex items-center space-x-1">
                                            {renderStars(rating)}
                                            <span className="text-sm text-gray-700">& up</span>
                                        </div>
                                    </label>
                                ))}
                                <label className="flex items-center space-x-2 cursor-pointer">
                                    <input
                                        type="radio"
                                        name="rating"
                                        checked={selectedRating === 0}
                                        onChange={() => setSelectedRating(0)}
                                        className="text-orange-600 focus:ring-orange-500"
                                    />
                                    <span className="text-sm text-gray-700">All Ratings</span>
                                </label>
                            </div>
                        )}
                    </div>

                    {/* Artisans */}
                    {artisans.length > 0 && (
                        <div className="border-b border-gray-200 pb-2">
                            <button
                                onClick={() => toggleSection('artisans')}
                                className="w-full flex items-center justify-between text-sm font-semibold text-gray-900 hover:text-orange-600 transition-colors"
                            >
                                <div className="flex items-center">
                                    <UserGroupIcon className="h-5 w-5 mr-2 text-orange-600" />
                                    Artisans ({artisans.length})
                                </div>
                                <ChevronDownIcon
                                    className={`h-5 w-5 transition-transform duration-300 ${expandedSections.artisans ? 'rotate-180' : ''}`}
                                />
                            </button>
                            {expandedSections.artisans && (
                                <div className="mt-3 space-y-2 max-h-48 overflow-y-auto">
                                    {artisans.map(artisan => (
                                        <label key={artisan} className="flex items-center space-x-2 cursor-pointer">
                                            <input
                                                type="checkbox"
                                                checked={selectedArtisans.includes(artisan)}
                                                onChange={() => toggleArtisan(artisan)}
                                                className="rounded border-gray-300 text-orange-600 focus:ring-orange-500"
                                            />
                                            <span className="text-sm text-gray-700">{artisan}</span>
                                        </label>
                                    ))}
                                </div>
                            )}
                        </div>
                    )}

                    {/* Offers */}
                    <div className="border-b border-gray-200 pb-2">
                        <button
                            onClick={() => toggleSection('offers')}
                            className="w-full flex items-center justify-between text-sm font-semibold text-gray-900 hover:text-orange-600 transition-colors"
                        >
                            <div className="flex items-center">
                                <GiftIcon className="h-5 w-5 mr-2 text-orange-600" />
                                Special Offers
                            </div>
                            <ChevronDownIcon
                                className={`h-5 w-5 transition-transform duration-300 ${expandedSections.offers ? 'rotate-180' : ''}`}
                            />
                        </button>
                        {expandedSections.offers && (
                            <div className="mt-3 space-y-2">
                                <label className="flex items-center space-x-2 cursor-pointer">
                                    <input
                                        type="checkbox"
                                        checked={showOnlyDiscounted}
                                        onChange={(e) => setShowOnlyDiscounted(e.target.checked)}
                                        className="rounded border-gray-300 text-orange-600 focus:ring-orange-500"
                                    />
                                    <span className="text-sm text-gray-700">Discounted Items</span>
                                </label>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        );
    };

    return (
        <>
            <LaptopFontStyles />
            <div className="bg-white min-h-screen font-sans laptop-mode">
                {/* Main Container with 7px padding on mobile */}
                <div className="max-w-8xl mx-auto px-2 sm:px-4 lg:px-8 py-4 lg:py-8">
                    {/* Header Section with Quick Filters */}
                    <div className="bg-white rounded-2xl shadow-lg p-3 sm:p-4 lg:p-6 mb-4 lg:mb-8">
                        {/* Breadcrumbs */}
                        <div className="text-sm text-gray-600 mb-4 flex items-center space-x-2 overflow-x-auto">
                            <Link to="/" className="hover:text-orange-600 transition-colors whitespace-nowrap">Home</Link>
                            <HiChevronRight className="text-gray-500 group-hover:text-orange-600 text-xl flex-shrink-0" />
                            <Link to="/search-results" className="hover:text-orange-600 transition-colors whitespace-nowrap">Shop</Link>
                            <HiChevronRight className="text-gray-500 group-hover:text-orange-600 text-base flex-shrink-0" />
                            <span className="truncate">Search Results for "{searchQuery || 'all products'}"</span>
                        </div>

                        {/* Refresh Products Button */}
                        <div className="mb-4 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
                            <h1 className="text-xl sm:text-2xl font-bold text-gray-900">
                                🛍️ Browse Products from Gudha, Rajasthan
                            </h1>
                            <button
                                onClick={fetchProducts}
                                disabled={loading}
                                className="flex items-center space-x-2 px-4 py-2 bg-blue-500 text-white rounded-lg hover:bg-blue-600 transition-colors disabled:opacity-50 whitespace-nowrap"
                            >
                                <ArrowPathIcon className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
                                <span>Refresh</span>
                            </button>
                        </div>

                        {/* Quick Filter Buttons */}
                        <div className="mb-6 p-3 sm:p-4 bg-gradient-to-r from-orange-50 to-pink-50 rounded-xl border border-orange-100">
                            <h3 className="text-base sm:text-lg font-bold text-gray-900 mb-3 flex items-center">
                                <AdjustmentsHorizontalIcon className="h-5 w-5 mr-2 text-orange-600" />
                                Quick Filters
                            </h3>
                            <div className="flex flex-wrap gap-2 sm:gap-3">
                                <button
                                    onClick={() => toggleQuickFilter('freeShipping')}
                                    className={`px-3 py-2 rounded-full text-xs sm:text-sm font-medium transition-all duration-300 ${
                                        quickFilters.freeShipping
                                            ? 'bg-gradient-to-r from-orange-500 to-pink-500 text-white shadow-lg'
                                            : 'bg-white text-gray-700 border border-gray-300 hover:border-orange-300 hover:bg-orange-50'
                                    }`}
                                >
                                    🚚 Free Shipping
                                </button>
                                <button
                                    onClick={() => toggleQuickFilter('handmade')}
                                    className={`px-3 py-2 rounded-full text-xs sm:text-sm font-medium transition-all duration-300 ${
                                        quickFilters.handmade
                                            ? 'bg-gradient-to-r from-orange-500 to-pink-500 text-white shadow-lg'
                                            : 'bg-white text-gray-700 border border-gray-300 hover:border-orange-300 hover:bg-orange-50'
                                    }`}
                                >
                                    ✋ Handmade
                                </button>
                                <button
                                    onClick={() => toggleQuickFilter('featured')}
                                    className={`px-3 py-2 rounded-full text-xs sm:text-sm font-medium transition-all duration-300 ${
                                        quickFilters.featured
                                            ? 'bg-gradient-to-r from-orange-500 to-pink-500 text-white shadow-lg'
                                            : 'bg-white text-gray-700 border border-gray-300 hover:border-orange-300 hover:bg-orange-50'
                                    }`}
                                >
                                    ⭐ Featured
                                </button>
                                <button
                                    onClick={() => toggleQuickFilter('newArrivals')}
                                    className={`px-3 py-2 rounded-full text-xs sm:text-sm font-medium transition-all duration-300 ${
                                        quickFilters.newArrivals
                                            ? 'bg-gradient-to-r from-orange-500 to-pink-500 text-white shadow-lg'
                                            : 'bg-white text-gray-700 border border-gray-300 hover:border-orange-300 hover:bg-orange-50'
                                    }`}
                                >
                                    🆕 New Arrivals
                                </button>
                                <button
                                    onClick={() => toggleQuickFilter('bestSeller')}
                                    className={`px-3 py-2 rounded-full text-xs sm:text-sm font-medium transition-all duration-300 ${
                                        quickFilters.bestSeller
                                            ? 'bg-gradient-to-r from-orange-500 to-pink-500 text-white shadow-lg'
                                            : 'bg-white text-gray-700 border border-gray-300 hover:border-orange-300 hover:bg-orange-50'
                                    }`}
                                >
                                    🏆 Best Seller
                                </button>
                            </div>
                        </div>

                        {/* Results and Controls */}
                        <div className="flex flex-col space-y-4 pt-4 border-t border-gray-200">
                            {/* Results Count */}
                            <div className="flex flex-wrap items-center gap-2">
                                <span className="text-sm text-gray-500">
                                    {loading ? 'Loading...' : `Found ${searchResults.length} results`}
                                </span>
                                {searchQuery && (
                                    <span className="bg-orange-100 text-orange-800 px-2 py-1 rounded-full text-xs font-medium">
                                        "{searchQuery}"
                                    </span>
                                )}
                                {searchCategory !== 'All Categories' && (
                                    <span className="bg-blue-100 text-blue-800 px-2 py-1 rounded-full text-xs font-medium">
                                        {searchCategory}
                                    </span>
                                )}
                            </div>
                            
                            {/* Controls Row */}
                            <div className="flex flex-col sm:flex-row gap-3 sm:items-center sm:justify-between">
                                {/* Mobile Filter Button */}
                                <button
                                    onClick={() => setShowMobileFilters(true)}
                                    className="lg:hidden flex items-center justify-center space-x-2 bg-gray-100 px-4 py-2 rounded-lg"
                                >
                                    <FunnelIcon className="h-5 w-5" />
                                    <span>Filters</span>
                                </button>
                                
                                <div className="flex items-center justify-between sm:justify-end gap-3">
                                    {/* View Mode Toggle */}
                                    <div className="flex items-center bg-gray-100 rounded-lg p-1">
                                        <button
                                            onClick={() => setViewMode('grid')}
                                            className={`p-2 rounded-md transition-colors ${
                                                viewMode === 'grid' 
                                                    ? 'bg-white text-orange-600 shadow-sm' 
                                                    : 'text-gray-600 hover:text-gray-800'
                                            }`}
                                        >
                                            <Squares2X2Icon className="h-4 w-4" />
                                        </button>
                                        <button
                                            onClick={() => setViewMode('list')}
                                            className={`p-2 rounded-md transition-colors ${
                                                viewMode === 'list' 
                                                    ? 'bg-white text-orange-600 shadow-sm' 
                                                    : 'text-gray-600 hover:text-gray-800'
                                            }`}
                                        >
                                            <ListBulletIcon className="h-4 w-4" />
                                        </button>
                                    </div>

                                    {/* Sort Dropdown - Fixed positioning */}
                                    <div className="flex items-center space-x-2">
                                        <AdjustmentsHorizontalIcon className="h-4 w-4 text-gray-500 flex-shrink-0" />
                                        <select
                                            value={sortBy}
                                            onChange={(e) => setSortBy(e.target.value)}
                                            className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-orange-400 bg-white min-w-0 w-full sm:w-auto"
                                        >
                                            <option value="relevance">Relevance</option>
                                            <option value="price_low">Price: Low-High</option>
                                            <option value="price_high">Price: High-Low</option>
                                            <option value="rating">Highest Rated</option>
                                            <option value="name">Name A-Z</option>
                                            <option value="featured">Featured Items</option>
                                        </select>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Main Content with Sidebar and Products */}
                    <div className="flex flex-col lg:flex-row gap-4 lg:gap-6">
                        {/* Desktop Sidebar */}
                        <div className="hidden lg:block flex-shrink-0">
                            <div className="sticky top-4 lg:w-[260px]">
                                <Sidebar />
                            </div>
                        </div>
                        
                        {/* Main Content - Products Grid */}
                        <div className="flex-1 bg-white rounded-2xl shadow-lg p-3 sm:p-4 lg:p-6" ref={scrollContainerRef}>
                            {loading && (
                                <div className="flex justify-center items-center py-20">
                                    <div className="text-center">
                                        <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-orange-500 mx-auto mb-4"></div>
                                        <span className="text-gray-600 font-medium">Fetching products from Firestore...</span>
                                        <p className="text-sm text-gray-500 mt-2">Loading handcrafted items from Gudha, Rajasthan</p>
                                    </div>
                                </div>
                            )}
                            
                            {!loading && searchResults.length === 0 && (
                                <div className="text-center py-12">
                                    <MagnifyingGlassIcon className="h-16 w-16 text-gray-400 mx-auto mb-4" />
                                    <h3 className="text-xl font-semibold text-gray-900 mb-2">No products found</h3>
                                    <p className="text-gray-600 mb-6">
                                        {searchQuery
                                            ? `No results for "${searchQuery}". Try different keywords or browse suggestions below.`
                                            : 'Try adjusting your filters or search with different keywords.'
                                        }
                                    </p>
                                    <div className="flex flex-col sm:flex-row gap-3 items-center justify-center">
                                        <button
                                            onClick={clearAllFilters}
                                            className="bg-gradient-to-r from-orange-500 to-pink-500 text-white px-6 py-3 rounded-xl font-semibold hover:shadow-lg transition-all duration-300"
                                        >
                                            Clear Filters
                                        </button>
                                        <button
                                            onClick={() => navigate('/search')}
                                            className="bg-gray-100 hover:bg-gray-200 text-gray-700 px-6 py-3 rounded-xl font-semibold transition-all duration-300"
                                        >
                                            View All
                                        </button>
                                    </div>
                                </div>
                            )}
                            
                            {!loading && searchResults.length > 0 && (
                                <div className={`${viewMode === 'grid' 
                                    ? 'grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-3 sm:gap-4' 
                                    : 'space-y-4'
                                }`}>
                                    {searchResults.map((product) => (
                                        <div
                                            key={product.id}
                                            className={`bg-white border border-gray-200 rounded-2xl shadow-lg transition-all duration-500 overflow-hidden group transform hover:-translate-y-1 hover:shadow-xl cursor-pointer ${
                                                viewMode === 'list' ? 'flex flex-row' : ''
                                            }`}
                                            onClick={() => handleProductClick(product.id)}
                                        >
                                            <div className={`relative overflow-hidden bg-gray-100 flex items-center justify-center ${
                                                viewMode === 'list' 
                                                    ? 'w-32 sm:w-48 h-32 sm:h-48 flex-shrink-0' 
                                                    : 'aspect-square'
                                            }`}>
                                                <img
                                                    src={product.image}
                                                    alt={product.name}
                                                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                                                    onError={(e) => {
                                                        e.target.src = `https://via.placeholder.com/400x400/f59e0b/ffffff?text=${encodeURIComponent(
                                                            product.name.split(' ')[0] || 'Product'
                                                        )}`;
                                                    }}
                                                />

                                                {/* Badges */}
                                                <div className="absolute top-1 sm:top-2 left-1 sm:left-2 flex flex-col space-y-1">
                                                    {product.discount && (
                                                        <div className="bg-gradient-to-r from-red-500 to-pink-500 text-white px-1.5 sm:px-2 py-0.5 sm:py-1 rounded-full text-xs font-bold">
                                                            {product.discount}
                                                        </div>
                                                    )}
                                                    {product.featured && (
                                                        <div className="bg-gradient-to-r from-purple-500 to-indigo-500 text-white px-1.5 sm:px-2 py-0.5 sm:py-1 rounded-full text-xs font-bold">
                                                            Featured
                                                        </div>
                                                    )}
                                                    {product.newArrival && (
                                                        <div className="bg-gradient-to-r from-green-500 to-emerald-500 text-white px-1.5 sm:px-2 py-0.5 sm:py-1 rounded-full text-xs font-bold">
                                                            New
                                                        </div>
                                                    )}
                                                    {product.bestSeller && (
                                                        <div className="bg-gradient-to-r from-yellow-500 to-orange-500 text-white px-1.5 sm:px-2 py-0.5 sm:py-1 rounded-full text-xs font-bold">
                                                            Bestseller
                                                        </div>
                                                    )}
                                                    {product.freeShipping && (
                                                        <div className="bg-gradient-to-r from-blue-500 to-cyan-500 text-white px-1.5 sm:px-2 py-0.5 sm:py-1 rounded-full text-xs font-bold">
                                                            Free Ship
                                                        </div>
                                                    )}
                                                    {!product.inStock && (
                                                        <div className="bg-gray-500 text-white px-1.5 sm:px-2 py-0.5 sm:py-1 rounded-full text-xs font-bold">
                                                            Out of Stock
                                                        </div>
                                                    )}
                                                </div>

                                                {/* Quick Actions */}
                                                <div className="absolute top-1 sm:top-2 right-1 sm:right-2 flex flex-col space-y-1 sm:space-y-2 opacity-0 group-hover:opacity-100 transition-opacity duration-300">
                                                    <button
                                                        onClick={(e) => {
                                                            e.stopPropagation();
                                                            toggleLike(product.id);
                                                        }}
                                                        className="w-6 h-6 sm:w-8 sm:h-8 bg-white/90 backdrop-blur-sm rounded-full flex items-center justify-center shadow-lg hover:bg-white transition-all duration-300"
                                                    >
                                                        {likedProducts.has(product.id) ? (
                                                            <HeartSolidIcon className="h-3 w-3 sm:h-4 sm:w-4 text-red-500" />
                                                        ) : (
                                                            <HeartIcon className="h-3 w-3 sm:h-4 sm:w-4 text-gray-600" />
                                                        )}
                                                    </button>
                                                    <button 
                                                        onClick={(e) => {
                                                            e.stopPropagation();
                                                            handleProductClick(product.id);
                                                        }}
                                                        className="w-6 h-6 sm:w-8 sm:h-8 bg-white/90 backdrop-blur-sm rounded-full flex items-center justify-center shadow-lg hover:bg-white transition-all duration-300"
                                                    >
                                                        <EyeIcon className="h-3 w-3 sm:h-4 sm:w-4 text-gray-600" />
                                                    </button>
                                                </div>
                                            </div>

                                            <div className={`p-2 sm:p-3 lg:p-4 ${viewMode === 'list' ? 'flex-1' : ''}`}>
                                                <h3
                                                    className={`font-bold text-gray-900 group-hover:text-orange-600 transition-colors duration-300 mb-1 ${
                                                        viewMode === 'list' 
                                                            ? 'text-base sm:text-xl' 
                                                            : 'text-xs sm:text-sm line-clamp-2'
                                                    }`}
                                                    title={product.name}
                                                >
                                                    {product.name}
                                                </h3>

                                                <p className={`text-gray-600 mb-2 ${
                                                    viewMode === 'list' 
                                                        ? 'text-sm sm:text-base line-clamp-2' 
                                                        : 'text-xs line-clamp-2'
                                                }`}>
                                                    {product.description}
                                                </p>

                                                <div className={`flex items-center mb-2 ${viewMode === 'list' ? 'mb-3' : ''}`}>
                                                    <div className="flex items-center space-x-1">
                                                        {renderStars(product.rating)}
                                                    </div>
                                                    <span className={`text-gray-600 ml-1 ${viewMode === 'list' ? 'text-sm' : 'text-xs'}`}>
                                                        ({product.reviews})
                                                    </span>
                                                </div>

                                                {/* Artisan Info */}
                                                <p className={`text-gray-500 mb-2 ${
                                                    viewMode === 'list' ? 'text-sm' : 'text-xs'
                                                }`}>
                                                    By {product.artisan}
                                                </p>

                                                <div className={`flex items-center justify-between ${
                                                    viewMode === 'list' ? 'flex-col items-start space-y-3' : ''
                                                }`}>
                                                    <div className="flex items-center space-x-1 sm:space-x-2">
                                                        <span className={`font-bold text-gray-900 ${
                                                            viewMode === 'list' ? 'text-xl sm:text-2xl' : 'text-xs sm:text-sm'
                                                        }`}>
                                                            {product.price}
                                                        </span>
                                                        {product.originalPrice && (
                                                            <span className={`text-gray-500 line-through ${
                                                                viewMode === 'list' ? 'text-base sm:text-lg' : 'text-xs'
                                                            }`}>
                                                                {product.originalPrice}
                                                            </span>
                                                        )}
                                                    </div>
                                                    <button
                                                        onClick={(e) => {
                                                            e.stopPropagation();
                                                            handleAddToCart(product.id);
                                                        }}
                                                        disabled={!product.inStock}
                                                        className={`rounded-lg font-semibold transition-all duration-300 transform shadow-md flex items-center justify-center space-x-1 ${
                                                            viewMode === 'list' ? 'text-sm sm:text-base px-4 sm:px-6 py-2 sm:py-3 w-full' : 'text-xs px-2 sm:px-3 py-1 sm:py-2'
                                                        } ${product.inStock
                                                            ? 'bg-gradient-to-r from-orange-500 to-pink-500 hover:from-orange-600 hover:to-pink-600 text-white hover:scale-105 hover:shadow-xl'
                                                            : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                                                        }`}
                                                    >
                                                        <ShoppingCartIcon className={`${viewMode === 'list' ? 'h-4 w-4 sm:h-5 sm:w-5' : 'h-3 w-3 sm:h-4 sm:w-4'}`} />
                                                        <span>
                                                            {product.inStock ? 'Add' : 'Out'}
                                                        </span>
                                                    </button>
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>
                    </div>
                </div>
                
                {/* Mobile Filters Modal */}
                {showMobileFilters && (
                    <div className="fixed inset-0 z-50 lg:hidden">
                        <div className="absolute inset-0 bg-black bg-opacity-50" onClick={() => setShowMobileFilters(false)} />
                        <div className="absolute bottom-0 left-0 right-0 bg-white rounded-t-3xl max-h-[70vh] overflow-y-auto">
                            <Sidebar isMobile />
                        </div>
                    </div>
                )}
                
                {/* Scroll to Top Button */}
                {showScrollTop && (
                    <button
                        onClick={scrollToTop}
                        className="fixed bottom-6 right-6 bg-gradient-to-r from-orange-500 to-pink-500 text-white p-3 rounded-full shadow-lg hover:shadow-xl transition-all duration-300 transform hover:scale-110 z-40"
                    >
                        <ChevronUpIcon className="h-6 w-6" />
                    </button>
                )}

                {/* Product Modal */}
                <ProductModal
                    product={selectedProduct}
                    isOpen={showProductModal}
                    onClose={handleCloseModal}
                    onAddToCart={handleAddToCart}
                    onToggleWishlist={toggleLike}
                    isInWishlist={selectedProduct ? likedProducts.has(selectedProduct.id) : false}
                />
            </div>
        </>
    );
};

export default SearchResult;
