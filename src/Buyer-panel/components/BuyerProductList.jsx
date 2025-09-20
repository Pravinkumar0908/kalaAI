// src/Buyer-panel/pages/BuyerProductList.jsx
import React, { useState, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import {
    HomeIcon,
    MagnifyingGlassIcon,
    FunnelIcon,
    ChevronDownIcon,
    ChevronRightIcon,
    StarIcon,
    HeartIcon,
    ShoppingBagIcon,
    EyeIcon,
    TagIcon,
    MapPinIcon,
    AdjustmentsHorizontalIcon,
    ListBulletIcon,
    Squares2X2Icon,
    ArrowUpDownIcon
} from '@heroicons/react/24/outline';
import {
    StarIcon as StarSolidIcon,
    HeartIcon as HeartSolidIcon
} from '@heroicons/react/24/solid';

const BuyerProductList = () => {
    const navigate = useNavigate();
    const [searchParams, setSearchParams] = useSearchParams();
    const [viewMode, setViewMode] = useState('grid'); // grid or list
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedCategory, setSelectedCategory] = useState('all');
    const [priceRange, setPriceRange] = useState([0, 10000]);
    const [sortBy, setSortBy] = useState('popularity');
    const [showFilters, setShowFilters] = useState(false);
    const [favorites, setFavorites] = useState([]);

    // Sample Products Data
    const [products] = useState([
        {
            id: 'PROD001',
            name: 'Handcrafted Wooden Elephant Showpiece',
            price: 1299,
            originalPrice: 1599,
            discount: 19,
            rating: 4.5,
            reviews: 128,
            image: 'https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=400',
            images: [
                'https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=400',
                'https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=400'
            ],
            category: 'home-decor',
            seller: {
                name: 'Rajasthan Crafts',
                location: 'Jaipur, Rajasthan',
                rating: 4.7
            },
            tags: ['handmade', 'wood', 'elephant', 'showpiece'],
            inStock: true,
            fastDelivery: true,
            description: 'Beautiful handcrafted wooden elephant showpiece made by skilled artisans.',
            specifications: {
                material: 'Sheesham Wood',
                dimensions: '8 x 5 x 6 inches',
                weight: '500g'
            }
        },
        {
            id: 'PROD002',
            name: 'Blue Pottery Decorative Vase',
            price: 1200,
            originalPrice: 1500,
            discount: 20,
            rating: 4.7,
            reviews: 85,
            image: 'https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=400',
            images: [
                'https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=400',
                'https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=400'
            ],
            category: 'pottery',
            seller: {
                name: 'Jaipur Handicrafts',
                location: 'Jaipur, Rajasthan',
                rating: 4.8
            },
            tags: ['pottery', 'vase', 'blue', 'decorative'],
            inStock: true,
            fastDelivery: false,
            description: 'Authentic Blue Pottery vase with traditional Rajasthani designs.',
            specifications: {
                material: 'Blue Pottery Ceramic',
                dimensions: '6 x 6 x 8 inches',
                weight: '800g'
            }
        },
        {
            id: 'PROD003',
            name: 'Rajasthani Mirror Work Bag',
            price: 1899,
            originalPrice: 2299,
            discount: 17,
            rating: 4.3,
            reviews: 67,
            image: 'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=400',
            images: [
                'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=400',
                'https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=400'
            ],
            category: 'bags',
            seller: {
                name: 'Desert Crafts',
                location: 'Bikaner, Rajasthan',
                rating: 4.5
            },
            tags: ['bag', 'mirror work', 'embroidery', 'traditional'],
            inStock: true,
            fastDelivery: true,
            description: 'Traditional Rajasthani bag with beautiful mirror work and embroidery.',
            specifications: {
                material: 'Cotton with Mirror Work',
                dimensions: '12 x 8 x 4 inches',
                weight: '300g'
            }
        },
        {
            id: 'PROD004',
            name: 'Brass Decorative Lamp',
            price: 1799,
            originalPrice: 2199,
            discount: 18,
            rating: 4.6,
            reviews: 94,
            image: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400',
            images: [
                'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400',
                'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=400'
            ],
            category: 'lighting',
            seller: {
                name: 'Traditional Crafts',
                location: 'Jodhpur, Rajasthan',
                rating: 4.6
            },
            tags: ['brass', 'lamp', 'traditional', 'lighting'],
            inStock: false,
            fastDelivery: false,
            description: 'Elegant brass decorative lamp with intricate traditional designs.',
            specifications: {
                material: 'Pure Brass',
                dimensions: '10 x 10 x 12 inches',
                weight: '1.2kg'
            }
        },
        {
            id: 'PROD005',
            name: 'Handmade Ceramic Bowl Set',
            price: 999,
            originalPrice: 1299,
            discount: 23,
            rating: 4.2,
            reviews: 156,
            image: 'https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=400',
            images: [
                'https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=400',
                'https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=400'
            ],
            category: 'pottery',
            seller: {
                name: 'Pottery Hub',
                location: 'Udaipur, Rajasthan',
                rating: 4.4
            },
            tags: ['ceramic', 'bowl', 'set', 'handmade'],
            inStock: true,
            fastDelivery: true,
            description: 'Set of 4 handmade ceramic bowls perfect for serving.',
            specifications: {
                material: 'Ceramic',
                dimensions: '5 x 5 x 2 inches each',
                weight: '1.5kg (set)'
            }
        },
        {
            id: 'PROD006',
            name: 'Traditional Rajasthani Puppet',
            price: 2299,
            originalPrice: 2899,
            discount: 21,
            rating: 4.8,
            reviews: 203,
            image: 'https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=400',
            images: [
                'https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=400',
                'https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=400'
            ],
            category: 'toys',
            seller: {
                name: 'Puppet Masters',
                location: 'Udaipur, Rajasthan',
                rating: 4.9
            },
            tags: ['puppet', 'traditional', 'handmade', 'rajasthani'],
            inStock: true,
            fastDelivery: false,
            description: 'Authentic Rajasthani kathputli puppet made with traditional techniques.',
            specifications: {
                material: 'Wood and Fabric',
                dimensions: '18 x 6 x 4 inches',
                weight: '250g'
            }
        }
    ]);

    const categories = [
        { id: 'all', name: 'All Products', count: products.length },
        { id: 'home-decor', name: 'Home Decor', count: products.filter(p => p.category === 'home-decor').length },
        { id: 'pottery', name: 'Pottery', count: products.filter(p => p.category === 'pottery').length },
        { id: 'bags', name: 'Bags', count: products.filter(p => p.category === 'bags').length },
        { id: 'lighting', name: 'Lighting', count: products.filter(p => p.category === 'lighting').length },
        { id: 'toys', name: 'Toys', count: products.filter(p => p.category === 'toys').length }
    ];

    // Filter and sort products
    const filteredProducts = products
        .filter(product => {
            const matchesSearch = product.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                                product.tags.some(tag => tag.toLowerCase().includes(searchTerm.toLowerCase()));
            const matchesCategory = selectedCategory === 'all' || product.category === selectedCategory;
            const matchesPrice = product.price >= priceRange[0] && product.price <= priceRange[1];
            return matchesSearch && matchesCategory && matchesPrice;
        })
        .sort((a, b) => {
            switch (sortBy) {
                case 'price-low': return a.price - b.price;
                case 'price-high': return b.price - a.price;
                case 'rating': return b.rating - a.rating;
                case 'newest': return new Date(b.createdAt) - new Date(a.createdAt);
                case 'popularity': return b.reviews - a.reviews;
                default: return 0;
            }
        });

    // Handle product click
    const handleProductClick = (productId) => {
        navigate(`/buyer/products/${productId}`);
    };

    // Toggle favorite
    const toggleFavorite = (productId) => {
        setFavorites(prev => 
            prev.includes(productId) 
                ? prev.filter(id => id !== productId)
                : [...prev, productId]
        );
    };

    // Add to cart
    const addToCart = (product) => {
        // Add to cart logic here
        console.log('Added to cart:', product);
    };

    return (
        <div className="min-h-screen bg-gray-50">
            {/* Header */}
            <div className="bg-white shadow-lg border-b">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    {/* Breadcrumb */}
                    <div className="py-4">
                        <nav className="flex items-center space-x-2 text-sm">
                            <button 
                                onClick={() => navigate('/buyer')}
                                className="text-blue-600 hover:text-blue-800 flex items-center transition-colors"
                            >
                                <HomeIcon className="w-4 h-4 mr-1" />
                                Home
                            </button>
                            <ChevronRightIcon className="w-4 h-4 text-gray-400" />
                            <span className="text-gray-900 font-medium">Products</span>
                        </nav>
                    </div>

                    {/* Page Header */}
                    <div className="pb-6">
                        <div className="flex flex-col lg:flex-row lg:justify-between lg:items-center">
                            <div>
                                <h1 className="text-3xl font-bold text-gray-900">Explore Products</h1>
                                <p className="text-gray-600 mt-1">Discover authentic Rajasthani handicrafts</p>
                            </div>
                            
                            {/* Search Bar */}
                            <div className="mt-4 lg:mt-0 flex items-center space-x-4">
                                <div className="relative">
                                    <MagnifyingGlassIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                                    <input
                                        type="text"
                                        placeholder="Search products..."
                                        value={searchTerm}
                                        onChange={(e) => setSearchTerm(e.target.value)}
                                        className="pl-10 pr-4 py-3 w-80 border border-gray-200 rounded-2xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
                                    />
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
                    {/* Filters Sidebar */}
                    <div className="lg:col-span-1">
                        <div className="bg-white rounded-3xl shadow-lg border border-gray-100 overflow-hidden sticky top-8">
                            {/* Filter Header */}
                            <div className="p-6 bg-gradient-to-r from-blue-600 to-indigo-700">
                                <div className="flex items-center justify-between">
                                    <h2 className="text-xl font-bold text-white">Filters</h2>
                                    <FunnelIcon className="w-6 h-6 text-white" />
                                </div>
                            </div>

                            <div className="p-6 space-y-6">
                                {/* Categories */}
                                <div>
                                    <h3 className="text-lg font-semibold text-gray-900 mb-4">Categories</h3>
                                    <div className="space-y-2">
                                        {categories.map((category) => (
                                            <button
                                                key={category.id}
                                                onClick={() => setSelectedCategory(category.id)}
                                                className={`w-full flex items-center justify-between px-4 py-3 rounded-2xl transition-all ${
                                                    selectedCategory === category.id
                                                        ? 'bg-blue-100 text-blue-700 border-blue-200'
                                                        : 'hover:bg-gray-50 text-gray-700'
                                                }`}
                                            >
                                                <span className="font-medium">{category.name}</span>
                                                <span className="text-sm bg-gray-200 px-2 py-1 rounded-full">
                                                    {category.count}
                                                </span>
                                            </button>
                                        ))}
                                    </div>
                                </div>

                                {/* Price Range */}
                                <div>
                                    <h3 className="text-lg font-semibold text-gray-900 mb-4">Price Range</h3>
                                    <div className="space-y-4">
                                        <div className="flex items-center space-x-4">
                                            <input
                                                type="number"
                                                placeholder="Min"
                                                value={priceRange[0]}
                                                onChange={(e) => setPriceRange([parseInt(e.target.value) || 0, priceRange[1]])}
                                                className="w-full px-3 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                            />
                                            <span className="text-gray-500">to</span>
                                            <input
                                                type="number"
                                                placeholder="Max"
                                                value={priceRange[1]}
                                                onChange={(e) => setPriceRange([priceRange, parseInt(e.target.value) || 10000])}
                                                className="w-full px-3 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                            />
                                        </div>
                                        <div className="flex flex-wrap gap-2">
                                            {[
                                                [0, 500],
                                                [500, 1000],
                                                [1000, 2000],
                                                [2000, 5000]
                                            ].map(([min, max]) => (
                                                <button
                                                    key={`${min}-${max}`}
                                                    onClick={() => setPriceRange([min, max])}
                                                    className="px-3 py-1 text-sm bg-gray-100 hover:bg-blue-100 hover:text-blue-700 rounded-full transition-colors"
                                                >
                                                    ₹{min} - ₹{max}
                                                </button>
                                            ))}
                                        </div>
                                    </div>
                                </div>

                                {/* Quick Filters */}
                                <div>
                                    <h3 className="text-lg font-semibold text-gray-900 mb-4">Quick Filters</h3>
                                    <div className="space-y-2">
                                        <label className="flex items-center">
                                            <input type="checkbox" className="rounded text-blue-600 focus:ring-blue-500" />
                                            <span className="ml-3 text-gray-700">In Stock Only</span>
                                        </label>
                                        <label className="flex items-center">
                                            <input type="checkbox" className="rounded text-blue-600 focus:ring-blue-500" />
                                            <span className="ml-3 text-gray-700">Fast Delivery</span>
                                        </label>
                                        <label className="flex items-center">
                                            <input type="checkbox" className="rounded text-blue-600 focus:ring-blue-500" />
                                            <span className="ml-3 text-gray-700">Discounted Items</span>
                                        </label>
                                        <label className="flex items-center">
                                            <input type="checkbox" className="rounded text-blue-600 focus:ring-blue-500" />
                                            <span className="ml-3 text-gray-700">Top Rated</span>
                                        </label>
                                    </div>
                                </div>

                                {/* Clear Filters */}
                                <button
                                    onClick={() => {
                                        setSelectedCategory('all');
                                        setPriceRange([0, 10000]);
                                        setSearchTerm('');
                                    }}
                                    className="w-full px-4 py-3 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-2xl font-medium transition-colors"
                                >
                                    Clear All Filters
                                </button>
                            </div>
                        </div>
                    </div>

                    {/* Products Grid */}
                    <div className="lg:col-span-3">
                        {/* Toolbar */}
                        <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-6 mb-8">
                            <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center space-y-4 sm:space-y-0">
                                <div className="flex items-center space-x-4">
                                    <span className="text-gray-600">
                                        Showing <span className="font-semibold">{filteredProducts.length}</span> of <span className="font-semibold">{products.length}</span> products
                                    </span>
                                </div>

                                <div className="flex items-center space-x-4">
                                    {/* Sort By */}
                                    <select
                                        value={sortBy}
                                        onChange={(e) => setSortBy(e.target.value)}
                                        className="px-4 py-2 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                    >
                                        <option value="popularity">Sort by Popularity</option>
                                        <option value="price-low">Price: Low to High</option>
                                        <option value="price-high">Price: High to Low</option>
                                        <option value="rating">Customer Rating</option>
                                        <option value="newest">Newest First</option>
                                    </select>

                                    {/* View Mode */}
                                    <div className="flex items-center bg-gray-100 rounded-xl p-1">
                                        <button
                                            onClick={() => setViewMode('grid')}
                                            className={`p-2 rounded-lg transition-colors ${
                                                viewMode === 'grid' ? 'bg-white text-blue-600 shadow-sm' : 'text-gray-500'
                                            }`}
                                        >
                                            <Squares2X2Icon className="w-5 h-5" />
                                        </button>
                                        <button
                                            onClick={() => setViewMode('list')}
                                            className={`p-2 rounded-lg transition-colors ${
                                                viewMode === 'list' ? 'bg-white text-blue-600 shadow-sm' : 'text-gray-500'
                                            }`}
                                        >
                                            <ListBulletIcon className="w-5 h-5" />
                                        </button>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Products Display */}
                        {filteredProducts.length > 0 ? (
                            <div className={viewMode === 'grid' 
                                ? 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6' 
                                : 'space-y-6'
                            }>
                                {filteredProducts.map((product) => (
                                    <div key={product.id} className={`bg-white rounded-3xl shadow-lg border border-gray-100 overflow-hidden hover:shadow-2xl transition-all duration-300 transform hover:scale-105 ${
                                        viewMode === 'list' ? 'flex' : ''
                                    }`}>
                                        {/* Product Image */}
                                        <div className={`relative ${viewMode === 'list' ? 'w-48' : ''}`}>
                                            <img
                                                src={product.image}
                                                alt={product.name}
                                                className={`w-full object-cover ${viewMode === 'list' ? 'h-full' : 'h-64'}`}
                                            />
                                            {product.discount > 0 && (
                                                <div className="absolute top-4 left-4 bg-gradient-to-r from-red-500 to-pink-600 text-white px-3 py-1 rounded-full text-sm font-bold">
                                                    {product.discount}% OFF
                                                </div>
                                            )}
                                            {!product.inStock && (
                                                <div className="absolute inset-0 bg-black bg-opacity-50 flex items-center justify-center">
                                                    <span className="text-white font-bold text-lg">Out of Stock</span>
                                                </div>
                                            )}
                                            <button
                                                onClick={(e) => {
                                                    e.stopPropagation();
                                                    toggleFavorite(product.id);
                                                }}
                                                className="absolute top-4 right-4 w-10 h-10 bg-white rounded-full flex items-center justify-center shadow-lg hover:shadow-xl transition-all"
                                            >
                                                {favorites.includes(product.id) ? (
                                                    <HeartSolidIcon className="w-5 h-5 text-red-500" />
                                                ) : (
                                                    <HeartIcon className="w-5 h-5 text-gray-400" />
                                                )}
                                            </button>
                                        </div>

                                        {/* Product Info */}
                                        <div className="p-6 flex-1">
                                            <div className="flex items-center justify-between mb-2">
                                                <span className="text-sm text-blue-600 font-medium bg-blue-50 px-3 py-1 rounded-full">
                                                    {categories.find(c => c.id === product.category)?.name}
                                                </span>
                                                {product.fastDelivery && (
                                                    <span className="text-xs text-green-600 font-medium bg-green-50 px-2 py-1 rounded-full">
                                                        Fast Delivery
                                                    </span>
                                                )}
                                            </div>
                                            
                                            <h3 className="text-xl font-bold text-gray-900 mb-2 line-clamp-2">
                                                {product.name}
                                            </h3>
                                            
                                            <p className="text-gray-600 text-sm mb-3 line-clamp-2">
                                                {product.description}
                                            </p>

                                            {/* Rating */}
                                            <div className="flex items-center space-x-2 mb-3">
                                                <div className="flex items-center">
                                                    {[...Array(5)].map((_, i) => (
                                                        <StarSolidIcon
                                                            key={i}
                                                            className={`w-4 h-4 ${i < Math.floor(product.rating) ? 'text-yellow-400' : 'text-gray-300'}`}
                                                        />
                                                    ))}
                                                </div>
                                                <span className="text-sm font-medium text-gray-700">{product.rating}</span>
                                                <span className="text-sm text-gray-500">({product.reviews})</span>
                                            </div>

                                            {/* Price */}
                                            <div className="flex items-center space-x-3 mb-4">
                                                <span className="text-2xl font-bold text-gray-900">
                                                    ₹{product.price.toLocaleString()}
                                                </span>
                                                {product.originalPrice > product.price && (
                                                    <span className="text-lg text-gray-500 line-through">
                                                        ₹{product.originalPrice.toLocaleString()}
                                                    </span>
                                                )}
                                            </div>

                                            {/* Seller */}
                                            <div className="flex items-center text-sm text-gray-600 mb-4">
                                                <MapPinIcon className="w-4 h-4 mr-1" />
                                                <span>{product.seller.name} • {product.seller.location}</span>
                                            </div>

                                            {/* Action Buttons */}
                                            <div className="flex space-x-3">
                                                <button
                                                    onClick={() => handleProductClick(product.id)}
                                                    className="flex-1 flex items-center justify-center px-4 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white rounded-2xl font-semibold transition-all transform hover:scale-105"
                                                >
                                                    <EyeIcon className="w-5 h-5 mr-2" />
                                                    View Details
                                                </button>
                                                <button
                                                    onClick={(e) => {
                                                        e.stopPropagation();
                                                        addToCart(product);
                                                    }}
                                                    disabled={!product.inStock}
                                                    className="px-4 py-3 bg-gradient-to-r from-green-600 to-emerald-600 hover:from-green-700 hover:to-emerald-700 text-white rounded-2xl font-semibold transition-all transform hover:scale-105 disabled:opacity-50 disabled:cursor-not-allowed"
                                                >
                                                    <ShoppingBagIcon className="w-5 h-5" />
                                                </button>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        ) : (
                            <div className="bg-white rounded-3xl shadow-lg border border-gray-100 p-16 text-center">
                                <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-6">
                                    <MagnifyingGlassIcon className="w-12 h-12 text-gray-400" />
                                </div>
                                <h3 className="text-2xl font-bold text-gray-900 mb-4">No Products Found</h3>
                                <p className="text-gray-600 mb-6">Try adjusting your search or filters to find what you're looking for.</p>
                                <button
                                    onClick={() => {
                                        setSearchTerm('');
                                        setSelectedCategory('all');
                                        setPriceRange([0, 10000]);
                                    }}
                                    className="px-8 py-3 bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 text-white rounded-2xl font-semibold transition-all transform hover:scale-105"
                                >
                                    Clear All Filters
                                </button>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default BuyerProductList;
