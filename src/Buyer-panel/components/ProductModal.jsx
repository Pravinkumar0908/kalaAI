// src/Buyer-panel/components/ProductModal.jsx
import React, { useState, useEffect, useMemo } from 'react';
import {
    XMarkIcon,
    HeartIcon,
    ShoppingCartIcon,
    StarIcon,
    TruckIcon,
    ShieldCheckIcon,
    ClockIcon,
    MapPinIcon,
    UserIcon,
    TagIcon,
    CubeIcon,
    ScaleIcon,
    InformationCircleIcon,
    ChevronLeftIcon,
    ChevronRightIcon,
    ChatBubbleLeftRightIcon,
    HandThumbUpIcon
} from '@heroicons/react/24/outline';
import { HeartIcon as HeartSolidIcon, StarIcon as StarSolidIcon } from '@heroicons/react/24/solid';
import { 
    getFirestore, 
    collection, 
    query, 
    where, 
    getDocs
} from 'firebase/firestore';
import { app } from '../../config/firebase';

// Debug logging function
const debugLog = (message, data = null) => {
    console.log(`🔍 ProductModal Debug: ${message}`, data);
};

// Error handling wrapper
const safeExecute = async (operation, errorMessage) => {
    try {
        return await operation();
    } catch (error) {
        console.error(`❌ ${errorMessage}:`, error);
        debugLog(`Error in ${errorMessage}`, {
            code: error.code,
            message: error.message,
            stack: error.stack
        });
        return null;
    }
};

// Constants
const TABS_CONFIG = [
    { id: 'description', label: 'Description', icon: InformationCircleIcon },
    { id: 'reviews', label: 'Reviews', icon: ChatBubbleLeftRightIcon },
    { id: 'story', label: 'Artisan Story', icon: UserIcon },
    { id: 'details', label: 'Product Details', icon: TagIcon }
];

const QUICK_INFO_ITEMS = [
    { key: 'freeShipping', icon: TruckIcon, label: 'Free Shipping', color: 'text-green-600', condition: 'freeShipping' },
    { key: 'authentic', icon: ShieldCheckIcon, label: 'Authentic', color: 'text-blue-600', condition: true },
    { key: 'craftTime', icon: ClockIcon, label: 'craftTime', color: 'text-orange-600', condition: 'craftTime' },
    { key: 'handmade', icon: TagIcon, label: 'Handmade', color: 'text-purple-600', condition: true }
];

const PRODUCT_DETAILS_CONFIG = [
    { key: 'category', icon: TagIcon, label: 'Category' },
    { key: 'material', icon: CubeIcon, label: 'Material' },
    { key: 'weight', icon: ScaleIcon, label: 'Weight' },
    { key: 'sku', icon: InformationCircleIcon, label: 'SKU' },
    { key: 'craftTime', icon: ClockIcon, label: 'Craft Time' },
    { key: 'origin', icon: MapPinIcon, label: 'Origin' }
];

// Star Rating Component
const StarRating = ({ rating, size = 'h-5 w-5', showRating = true, className = '' }) => {
    const numRating = parseFloat(rating) || 0;
    const fullStars = Math.floor(numRating);
    const hasHalfStar = numRating % 1 !== 0;

    return (
        <div className={`flex items-center space-x-1 ${className}`}>
            <div className="flex">
                {Array.from({ length: 5 }, (_, index) => {
                    if (index < fullStars) {
                        return <StarSolidIcon key={index} className={`${size} text-yellow-400`} />;
                    } else if (index === fullStars && hasHalfStar) {
                        return (
                            <div key={index} className={`${size} relative`}>
                                <StarIcon className={`${size} text-gray-300 absolute`} />
                                <div className={`${size} overflow-hidden`} style={{ width: '50%' }}>
                                    <StarSolidIcon className={`${size} text-yellow-400`} />
                                </div>
                            </div>
                        );
                    } else {
                        return <StarIcon key={index} className={`${size} text-gray-300`} />;
                    }
                })}
            </div>
            {showRating && (
                <span className="text-sm font-medium text-gray-700 ml-1">
                    {numRating.toFixed(1)}
                </span>
            )}
        </div>
    );
};

// Review Item Component
const ReviewItem = ({ review }) => (
    <div className="border-b border-gray-100 pb-4 mb-4 last:border-b-0 last:pb-0 last:mb-0">
        <div className="flex items-start space-x-3">
            <div className="w-10 h-10 bg-gradient-to-br from-orange-400 to-pink-500 rounded-full flex items-center justify-center text-white font-semibold text-sm flex-shrink-0">
                {review.customerName?.charAt(0)?.toUpperCase() || 'A'}
            </div>
            <div className="flex-1 min-w-0">
                <div className="flex items-center justify-between mb-2">
                    <div>
                        <h5 className="font-medium text-gray-900 text-sm">{review.customerName || 'Anonymous'}</h5>
                        <StarRating rating={review.rating} size="h-4 w-4" showRating={false} />
                    </div>
                    <span className="text-xs text-gray-500 flex-shrink-0">
                        {review.reviewDate 
                            ? new Date(review.reviewDate.seconds * 1000).toLocaleDateString('en-IN') 
                            : review.createdAt 
                            ? new Date(review.createdAt.seconds * 1000).toLocaleDateString('en-IN')
                            : 'Recent'
                        }
                    </span>
                </div>
                {review.title && <h6 className="font-medium text-gray-800 mb-1 text-sm">{review.title}</h6>}
                <p className="text-sm text-gray-600 leading-relaxed">{review.comment}</p>
                {review.recommend && (
                    <div className="flex items-center mt-2 text-green-600">
                        <HandThumbUpIcon className="h-4 w-4 mr-1" />
                        <span className="text-xs">Recommends this product</span>
                    </div>
                )}
            </div>
        </div>
    </div>
);

const ProductModal = ({ product, isOpen, onClose, onAddToCart, onToggleWishlist, isInWishlist }) => {
    const [selectedImageIndex, setSelectedImageIndex] = useState(0);
    const [quantity, setQuantity] = useState(1);
    const [activeTab, setActiveTab] = useState('description');
    const [productReviews, setProductReviews] = useState([]);
    const [reviewsLoading, setReviewsLoading] = useState(false);
    const [reviewStats, setReviewStats] = useState({ total: 0, average: 0, distribution: {} });
    const [queryError, setQueryError] = useState(null);

    const firestore = getFirestore(app);

    // Memoized images array
    const images = useMemo(() => {
        if (product?.images && Array.isArray(product.images) && product.images.length > 0) {
            return product.images;
        }
        return product?.image ? [product.image] : ['https://via.placeholder.com/500x500/f59e0b/ffffff?text=Product'];
    }, [product]);

    // Generate multiple possible product IDs for reviews
    const productIds = useMemo(() => {
        if (!product) return [];
        
        const ids = [];
        
        // Primary ID
        if (product.id) ids.push(product.id);
        if (product.productId) ids.push(product.productId);
        
        // Generated IDs based on name and artisan
        if (product.name) {
            const nameSlug = product.name.toLowerCase().replace(/[^a-z0-9]/g, '-').substring(0, 30);
            ids.push(nameSlug);
            
            if (product.artisan) {
                const artisanSlug = product.artisan.toLowerCase().replace(/[^a-z0-9]/g, '-').substring(0, 15);
                ids.push(`${nameSlug}-${artisanSlug}`);
                ids.push(`${artisanSlug}-${nameSlug}`);
            }
        }
        
        debugLog('Generated Product IDs for reviews', ids);
        return [...new Set(ids)]; // Remove duplicates
    }, [product]);

    // Multiple query strategies to fetch reviews without indexes
    const fetchProductReviews = async () => {
        if (productIds.length === 0) {
            debugLog('No product IDs available for review fetching');
            return;
        }

        try {
            setReviewsLoading(true);
            setQueryError(null);
            
            let allReviews = [];
            
            // Strategy 1: Simple query by productId only (most likely to work)
            for (const productId of productIds) {
                debugLog(`Trying to fetch reviews for productId: ${productId}`);
                
                const result = await safeExecute(async () => {
                    const reviewsQuery = query(
                        collection(firestore, 'reviews'),
                        where('productId', '==', productId)
                    );
                    
                    debugLog(`Executing query for productId: ${productId}`);
                    const reviewsSnapshot = await getDocs(reviewsQuery);
                    
                    return reviewsSnapshot.docs.map(doc => ({
                        id: doc.id,
                        ...doc.data()
                    }));
                }, `fetch reviews for productId: ${productId}`);

                if (result && result.length > 0) {
                    allReviews.push(...result);
                    debugLog(`Found ${result.length} reviews for productId: ${productId}`);
                }
            }

            // Strategy 2: Query by product name if no reviews found by ID
            if (allReviews.length === 0 && product.name) {
                debugLog(`No reviews found by ID, trying product name: ${product.name}`);
                
                const result = await safeExecute(async () => {
                    const reviewsQuery = query(
                        collection(firestore, 'reviews'),
                        where('productName', '==', product.name)
                    );
                    
                    const reviewsSnapshot = await getDocs(reviewsQuery);
                    return reviewsSnapshot.docs.map(doc => ({
                        id: doc.id,
                        ...doc.data()
                    }));
                }, `fetch reviews for productName: ${product.name}`);

                if (result && result.length > 0) {
                    allReviews.push(...result);
                    debugLog(`Found ${result.length} reviews for product name`);
                }
            }

            // Strategy 3: Fallback - get all reviews and filter client-side (use sparingly)
            if (allReviews.length === 0) {
                debugLog('No reviews found, trying fallback method');
                
                const result = await safeExecute(async () => {
                    // Get a limited number of recent reviews
                    const reviewsQuery = query(collection(firestore, 'reviews'));
                    const reviewsSnapshot = await getDocs(reviewsQuery);
                    
                    const allDocs = reviewsSnapshot.docs.map(doc => ({
                        id: doc.id,
                        ...doc.data()
                    }));

                    // Filter client-side
                    return allDocs.filter(review => 
                        productIds.includes(review.productId) ||
                        (product.name && review.productName === product.name)
                    );
                }, 'fallback review fetch');

                if (result && result.length > 0) {
                    allReviews.push(...result);
                    debugLog(`Found ${result.length} reviews using fallback method`);
                }
            }

            // Remove duplicates
            const uniqueReviews = allReviews.reduce((acc, review) => {
                if (!acc.find(r => r.id === review.id)) {
                    acc.push(review);
                }
                return acc;
            }, []);

            // Filter and process reviews
            let reviews = uniqueReviews.filter(review => 
                review.status === 'published' && 
                review.isVisible !== false
            );

            // Sort by date (newest first)
            reviews.sort((a, b) => {
                const dateA = a.createdAt?.seconds || a.reviewDate?.seconds || 0;
                const dateB = b.createdAt?.seconds || b.reviewDate?.seconds || 0;
                return dateB - dateA;
            });

            // Limit to 10 reviews
            reviews = reviews.slice(0, 10);

            setProductReviews(reviews);
            
            // Calculate review statistics
            if (reviews.length > 0) {
                const total = reviews.length;
                const average = reviews.reduce((sum, review) => sum + (review.rating || 0), 0) / total;
                const distribution = reviews.reduce((acc, review) => {
                    const rating = review.rating || 0;
                    acc[rating] = (acc[rating] || 0) + 1;
                    return acc;
                }, {});

                setReviewStats({ total, average, distribution });
                debugLog(`Calculated review stats`, { total, average, distribution });
            } else {
                setReviewStats({ total: 0, average: 0, distribution: {} });
                debugLog('No reviews found, stats reset to zero');
            }

            debugLog(`Final review count: ${reviews.length}`);

        } catch (error) {
            console.error('❌ Critical error in fetchProductReviews:', error);
            setQueryError(error.message);
            setProductReviews([]);
            setReviewStats({ total: 0, average: 0, distribution: {} });
        } finally {
            setReviewsLoading(false);
        }
    };

    // Reset state when product changes
    useEffect(() => {
        if (product && isOpen) {
            debugLog('Product modal opened', { 
                productName: product.name, 
                productId: product.id,
                productIds: productIds 
            });
            
            setSelectedImageIndex(0);
            setQuantity(1);
            setActiveTab('description');
            setQueryError(null);
            fetchProductReviews();
        }
    }, [product, isOpen, productIds]);

    // Handle body scroll
    useEffect(() => {
        if (isOpen) {
            document.body.style.overflow = 'hidden';
        } else {
            document.body.style.overflow = 'unset';
        }
        return () => {
            document.body.style.overflow = 'unset';
        };
    }, [isOpen]);

    // Event handlers
    const nextImage = () => setSelectedImageIndex((prev) => (prev + 1) % images.length);
    const prevImage = () => setSelectedImageIndex((prev) => (prev - 1 + images.length) % images.length);

    const handleAddToCart = () => {
        debugLog('Adding to cart', { productId: product.id, quantity });
        onAddToCart(product.id, quantity);
        alert(`${product.name} (${quantity}) added to cart!`);
    };

    const handleToggleWishlist = () => {
        debugLog('Toggling wishlist', { productId: product.id, isInWishlist });
        onToggleWishlist(product.id);
    };

    if (!isOpen || !product) return null;

    return (
        <div className="fixed inset-0 z-50 overflow-hidden">
            {/* Backdrop */}
            <div 
                className="fixed inset-0 bg-black/60 backdrop-blur-sm transition-opacity"
                onClick={onClose}
            />
            
            {/* Modal */}
            <div className="flex items-center justify-center min-h-screen p-2 sm:p-4">
                <div className="relative bg-white rounded-2xl sm:rounded-3xl shadow-2xl w-full max-w-7xl max-h-[96vh] overflow-hidden">
                    {/* Close Button */}
                    <button
                        onClick={onClose}
                        className="absolute top-3 right-3 sm:top-4 sm:right-4 z-10 w-8 h-8 sm:w-10 sm:h-10 bg-white/90 backdrop-blur-sm rounded-full flex items-center justify-center shadow-lg hover:bg-white transition-all duration-200"
                    >
                        <XMarkIcon className="h-5 w-5 sm:h-6 sm:w-6 text-gray-600" />
                    </button>

                    <div className="grid grid-cols-1 lg:grid-cols-2 h-full max-h-[96vh]">
                        {/* Image Section */}
                        <div className="relative bg-gradient-to-br from-gray-50 to-gray-100 flex items-center justify-center p-3 sm:p-6">
                            <div className="w-full max-w-lg">
                                <div className="relative aspect-square mb-3 sm:mb-4">
                                    <img
                                        src={images[selectedImageIndex]}
                                        alt={product.name}
                                        className="w-full h-full object-cover rounded-xl sm:rounded-2xl shadow-lg"
                                        onError={(e) => {
                                            e.target.src = `https://via.placeholder.com/500x500/f59e0b/ffffff?text=${encodeURIComponent(
                                                product.name?.split(' ')[0] || 'Product'
                                            )}`;
                                        }}
                                    />
                                    
                                    {/* Image Navigation */}
                                    {images.length > 1 && (
                                        <>
                                            <button
                                                onClick={prevImage}
                                                className="absolute left-2 top-1/2 transform -translate-y-1/2 w-8 h-8 sm:w-10 sm:h-10 bg-white/90 backdrop-blur-sm rounded-full flex items-center justify-center shadow-lg hover:bg-white transition-all duration-200"
                                            >
                                                <ChevronLeftIcon className="h-4 w-4 sm:h-5 sm:w-5 text-gray-600" />
                                            </button>
                                            <button
                                                onClick={nextImage}
                                                className="absolute right-2 top-1/2 transform -translate-y-1/2 w-8 h-8 sm:w-10 sm:h-10 bg-white/90 backdrop-blur-sm rounded-full flex items-center justify-center shadow-lg hover:bg-white transition-all duration-200"
                                            >
                                                <ChevronRightIcon className="h-4 w-4 sm:h-5 sm:w-5 text-gray-600" />
                                            </button>
                                        </>
                                    )}

                                    {/* Badges */}
                                    <div className="absolute top-3 left-3 flex flex-col space-y-1">
                                        {product.discount && (
                                            <div className="bg-gradient-to-r from-red-500 to-pink-500 text-white px-2 py-1 rounded-full text-xs font-bold shadow-lg">
                                                {product.discount}
                                            </div>
                                        )}
                                        {product.featured && (
                                            <div className="bg-gradient-to-r from-purple-500 to-indigo-500 text-white px-2 py-1 rounded-full text-xs font-bold shadow-lg">
                                                Featured
                                            </div>
                                        )}
                                        {product.newArrival && (
                                            <div className="bg-gradient-to-r from-green-500 to-emerald-500 text-white px-2 py-1 rounded-full text-xs font-bold shadow-lg">
                                                New
                                            </div>
                                        )}
                                        {product.bestSeller && (
                                            <div className="bg-gradient-to-r from-yellow-500 to-orange-500 text-white px-2 py-1 rounded-full text-xs font-bold shadow-lg">
                                                Bestseller
                                            </div>
                                        )}
                                    </div>

                                    {/* Image counter */}
                                    {images.length > 1 && (
                                        <div className="absolute bottom-3 right-3 bg-black/50 text-white px-2 py-1 rounded-full text-xs">
                                            {selectedImageIndex + 1} / {images.length}
                                        </div>
                                    )}
                                </div>

                                {/* Thumbnail Images */}
                                {images.length > 1 && (
                                    <div className="flex space-x-2 overflow-x-auto pb-2 scrollbar-hide">
                                        {images.map((image, index) => (
                                            <button
                                                key={index}
                                                onClick={() => setSelectedImageIndex(index)}
                                                className={`flex-shrink-0 w-12 h-12 sm:w-16 sm:h-16 rounded-lg overflow-hidden border-2 transition-all duration-200 ${
                                                    index === selectedImageIndex 
                                                        ? 'border-orange-500 shadow-lg scale-105' 
                                                        : 'border-gray-200 hover:border-orange-300'
                                                }`}
                                            >
                                                <img
                                                    src={image}
                                                    alt={`${product.name} ${index + 1}`}
                                                    className="w-full h-full object-cover"
                                                />
                                            </button>
                                        ))}
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Product Info Section */}
                        <div className="overflow-y-auto max-h-[96vh] scrollbar-thin scrollbar-thumb-gray-300 scrollbar-track-gray-100">
                            <div className="p-4 sm:p-6 lg:p-8">
                                {/* Product Header */}
                                <div className="mb-6">
                                    <h1 className="text-xl sm:text-2xl lg:text-3xl font-bold text-gray-900 mb-2 line-clamp-2 leading-tight">
                                        {product.name}
                                    </h1>
                                    <p className="text-gray-600 mb-4 text-sm sm:text-base line-clamp-3 leading-relaxed">
                                        {product.description}
                                    </p>
                                    
                                    {/* Rating & Reviews */}
                                    <div className="flex flex-wrap items-center gap-4 mb-4">
                                        <StarRating 
                                            rating={reviewStats.average || product.rating || 0} 
                                            size="h-5 w-5" 
                                        />
                                        <span className="text-gray-500 text-sm">
                                            ({reviewStats.total || product.reviews || 0} reviews)
                                        </span>
                                        {product.inStock === false && (
                                            <span className="bg-red-100 text-red-800 px-2 py-1 rounded-full text-xs font-medium">
                                                Out of Stock
                                            </span>
                                        )}
                                    </div>

                                    {/* Price */}
                                    <div className="flex flex-wrap items-center gap-3 mb-6">
                                        <span className="text-2xl sm:text-3xl lg:text-4xl font-bold text-gray-900">
                                            {product.price}
                                        </span>
                                        {product.originalPrice && (
                                            <span className="text-lg sm:text-xl lg:text-2xl text-gray-500 line-through">
                                                {product.originalPrice}
                                            </span>
                                        )}
                                        {product.discount && (
                                            <span className="bg-green-100 text-green-800 px-2 py-1 rounded-full text-sm font-medium">
                                                Save {product.discount}
                                            </span>
                                        )}
                                    </div>

                                    {/* Artisan Info */}
                                    {product.artisan && (
                                        <div className="flex items-center justify-between p-3 sm:p-4 bg-gradient-to-r from-orange-50 to-pink-50 rounded-xl mb-6 border border-orange-100">
                                            <div className="flex items-center space-x-3">
                                                <div className="w-10 h-10 bg-gradient-to-br from-orange-400 to-pink-500 rounded-full flex items-center justify-center text-white font-semibold text-sm">
                                                    {product.artisan?.charAt(0)?.toUpperCase()}
                                                </div>
                                                <div>
                                                    <p className="text-xs sm:text-sm font-medium text-gray-700">Crafted by</p>
                                                    <p className="text-orange-600 font-semibold text-sm sm:text-base">{product.artisan}</p>
                                                </div>
                                            </div>
                                            {product.origin && (
                                                <div className="flex items-center space-x-1 text-gray-600">
                                                    <MapPinIcon className="h-4 w-4" />
                                                    <p className="text-xs sm:text-sm">{product.origin}</p>
                                                </div>
                                            )}
                                        </div>
                                    )}
                                </div>

                                {/* Quick Info */}
                                <div className="grid grid-cols-2 gap-3 mb-6">
                                    {QUICK_INFO_ITEMS.map((item) => {
                                        const shouldShow = item.condition === true || product[item.condition];
                                        if (!shouldShow) return null;
                                        
                                        const Icon = item.icon;
                                        const label = item.label === 'craftTime' ? product.craftTime : item.label;
                                        
                                        return (
                                            <div key={item.key} className={`flex items-center space-x-2 ${item.color} p-2 bg-gray-50 rounded-lg`}>
                                                <Icon className="h-4 w-4 sm:h-5 sm:w-5" />
                                                <span className="text-xs sm:text-sm font-medium">{label}</span>
                                            </div>
                                        );
                                    })}
                                </div>

                                {/* Quantity Selector & Actions */}
                                <div className="border-t border-gray-200 pt-6 mb-6">
                                    <div className="flex flex-wrap items-center gap-4 mb-4">
                                        <label className="text-sm font-medium text-gray-900">Quantity:</label>
                                        <div className="flex items-center border border-gray-300 rounded-lg">
                                            <button
                                                onClick={() => setQuantity(Math.max(1, quantity - 1))}
                                                className="px-3 py-2 text-gray-600 hover:text-gray-800 transition-colors hover:bg-gray-50"
                                            >
                                                −
                                            </button>
                                            <span className="px-4 py-2 border-l border-r border-gray-300 min-w-[60px] text-center font-medium">
                                                {quantity}
                                            </span>
                                            <button
                                                onClick={() => setQuantity(quantity + 1)}
                                                className="px-3 py-2 text-gray-600 hover:text-gray-800 transition-colors hover:bg-gray-50"
                                            >
                                                +
                                            </button>
                                        </div>
                                    </div>

                                    {/* Action Buttons */}
                                    <div className="flex flex-col sm:flex-row gap-3">
                                        <button
                                            onClick={handleAddToCart}
                                            disabled={!product.inStock}
                                            className={`flex-1 flex items-center justify-center space-x-2 px-4 sm:px-6 py-3 rounded-xl font-semibold text-sm sm:text-lg transition-all duration-300 ${
                                                product.inStock !== false
                                                    ? 'bg-gradient-to-r from-orange-500 to-pink-500 text-white shadow-lg hover:shadow-xl transform hover:scale-105 active:scale-95'
                                                    : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                                            }`}
                                        >
                                            <ShoppingCartIcon className="h-5 w-5 sm:h-6 sm:w-6" />
                                            <span>{product.inStock !== false ? 'Add to Cart' : 'Out of Stock'}</span>
                                        </button>
                                        
                                        <button
                                            onClick={handleToggleWishlist}
                                            className="w-full sm:w-14 h-12 sm:h-14 bg-gray-100 hover:bg-red-50 rounded-xl flex items-center justify-center transition-all duration-300 group"
                                        >
                                            {isInWishlist ? (
                                                <HeartSolidIcon className="h-5 w-5 sm:h-6 sm:w-6 text-red-500 group-hover:scale-110 transition-transform" />
                                            ) : (
                                                <HeartIcon className="h-5 w-5 sm:h-6 sm:w-6 text-gray-600 hover:text-red-500 group-hover:scale-110 transition-all" />
                                            )}
                                        </button>
                                    </div>
                                </div>

                                {/* Tabs */}
                                <div className="border-t border-gray-200 pt-6">
                                    <div className="flex space-x-4 sm:space-x-6 mb-4 border-b border-gray-200 overflow-x-auto scrollbar-hide">
                                        {TABS_CONFIG.map((tab) => {
                                            const Icon = tab.icon;
                                            return (
                                                <button
                                                    key={tab.id}
                                                    onClick={() => setActiveTab(tab.id)}
                                                    className={`pb-3 px-1 font-medium text-xs sm:text-sm transition-all duration-200 border-b-2 flex items-center space-x-1 whitespace-nowrap ${
                                                        activeTab === tab.id
                                                            ? 'text-orange-600 border-orange-600'
                                                            : 'text-gray-500 border-transparent hover:text-gray-700 hover:border-gray-300'
                                                    }`}
                                                >
                                                    <Icon className="h-4 w-4" />
                                                    <span>{tab.label}</span>
                                                </button>
                                            );
                                        })}
                                    </div>

                                    {/* Tab Content */}
                                    <div className="min-h-[200px] max-h-[400px] overflow-y-auto scrollbar-thin scrollbar-thumb-gray-300 scrollbar-track-gray-100">
                                        {activeTab === 'description' && (
                                            <div className="space-y-4">
                                                <p className="text-gray-700 leading-relaxed text-sm sm:text-base">
                                                    {product.fullDescription || product.description}
                                                </p>
                                                {product.features && product.features.length > 0 && (
                                                    <div>
                                                        <h4 className="font-semibold text-gray-900 mb-2">Key Features:</h4>
                                                        <ul className="list-disc list-inside space-y-1 text-sm text-gray-700">
                                                            {product.features.map((feature, index) => (
                                                                <li key={index}>{feature}</li>
                                                            ))}
                                                        </ul>
                                                    </div>
                                                )}
                                                {product.tags && product.tags.length > 0 && (
                                                    <div className="flex flex-wrap gap-2 mt-4">
                                                        {product.tags.map((tag, index) => (
                                                            <span
                                                                key={index}
                                                                className="bg-orange-100 text-orange-800 px-3 py-1 rounded-full text-xs sm:text-sm font-medium"
                                                            >
                                                                #{tag}
                                                            </span>
                                                        ))}
                                                    </div>
                                                )}
                                            </div>
                                        )}

                                        {activeTab === 'reviews' && (
                                            <div className="space-y-4">
                                                {reviewsLoading ? (
                                                    <div className="text-center py-8">
                                                        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-orange-500 mx-auto mb-2"></div>
                                                        <p className="text-gray-500 text-sm">Loading reviews...</p>
                                                    </div>
                                                ) : queryError ? (
                                                    <div className="text-center py-8 text-red-500">
                                                        <ChatBubbleLeftRightIcon className="h-12 w-12 mx-auto mb-3" />
                                                        <p className="text-sm font-medium">Error loading reviews</p>
                                                        <p className="text-xs mt-1">{queryError}</p>
                                                        <button 
                                                            onClick={fetchProductReviews}
                                                            className="mt-3 px-4 py-2 bg-orange-500 text-white rounded-lg text-sm hover:bg-orange-600 transition-colors"
                                                        >
                                                            Retry
                                                        </button>
                                                    </div>
                                                ) : productReviews.length > 0 ? (
                                                    <>
                                                        {/* Review Summary */}
                                                        <div className="bg-gradient-to-r from-orange-50 to-pink-50 p-4 rounded-xl mb-4 border border-orange-100">
                                                            <div className="flex items-center justify-between">
                                                                <div>
                                                                    <div className="flex items-center space-x-2 mb-1">
                                                                        <StarRating rating={reviewStats.average} size="h-5 w-5" />
                                                                        <span className="text-lg font-bold text-gray-900">
                                                                            {reviewStats.average.toFixed(1)}
                                                                        </span>
                                                                    </div>
                                                                    <p className="text-sm text-gray-600">
                                                                        Based on {reviewStats.total} review{reviewStats.total !== 1 ? 's' : ''}
                                                                    </p>
                                                                </div>
                                                                <div className="text-right space-y-1">
                                                                    {[5, 4, 3, 2, 1].map(rating => {
                                                                        const count = reviewStats.distribution[rating] || 0;
                                                                        const percentage = reviewStats.total > 0 ? (count / reviewStats.total) * 100 : 0;
                                                                        return (
                                                                            <div key={rating} className="flex items-center text-xs text-gray-600">
                                                                                <span className="w-8">{rating}★</span>
                                                                                <div className="w-16 h-1.5 bg-gray-200 rounded-full mx-2">
                                                                                    <div 
                                                                                        className="h-full bg-yellow-400 rounded-full transition-all duration-300"
                                                                                        style={{ width: `${percentage}%` }}
                                                                                    ></div>
                                                                                </div>
                                                                                <span className="w-4 text-right">{count}</span>
                                                                            </div>
                                                                        );
                                                                    })}
                                                                </div>
                                                            </div>
                                                        </div>

                                                        {/* Individual Reviews */}
                                                        <div className="space-y-4">
                                                            {productReviews.map((review) => (
                                                                <ReviewItem key={review.id} review={review} />
                                                            ))}
                                                        </div>
                                                        
                                                        {productReviews.length === 10 && (
                                                            <div className="text-center py-2">
                                                                <p className="text-sm text-gray-500">Showing latest 10 reviews</p>
                                                            </div>
                                                        )}
                                                    </>
                                                ) : (
                                                    <div className="text-center py-8 text-gray-500">
                                                        <ChatBubbleLeftRightIcon className="h-12 w-12 mx-auto mb-3 text-gray-300" />
                                                        <p className="text-sm font-medium">No reviews yet for this product</p>
                                                        <p className="text-xs mt-1">Be the first to share your experience!</p>
                                                    </div>
                                                )}
                                            </div>
                                        )}

                                        {activeTab === 'story' && (
                                            <div className="space-y-4">
                                                {product.story ? (
                                                    <div className="bg-gradient-to-br from-orange-50 to-pink-50 p-4 sm:p-6 rounded-2xl border border-orange-100">
                                                        <h4 className="text-base sm:text-lg font-semibold text-gray-900 mb-3 flex items-center">
                                                            <UserIcon className="h-5 w-5 text-orange-600 mr-2" />
                                                            कारीगर की कहानी
                                                        </h4>
                                                        <div className="text-gray-700 leading-relaxed text-sm sm:text-base">
                                                            {product.story.split('\n').map((paragraph, index) => (
                                                                <p key={index} className="mb-3 last:mb-0 text-justify">
                                                                    {paragraph}
                                                                </p>
                                                            ))}
                                                        </div>
                                                    </div>
                                                ) : (
                                                    <div className="text-center py-8 text-gray-500">
                                                        <UserIcon className="h-12 w-12 mx-auto mb-3 text-gray-300" />
                                                        <p className="text-sm font-medium">Artisan story not available</p>
                                                        <p className="text-xs mt-1">Story will be added soon by the artisan.</p>
                                                    </div>
                                                )}
                                            </div>
                                        )}

                                        {activeTab === 'details' && (
                                            <div className="space-y-4">
                                                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                                                    {PRODUCT_DETAILS_CONFIG.map((detail) => {
                                                        if (!product[detail.key]) return null;
                                                        const Icon = detail.icon;
                                                        return (
                                                            <div key={detail.key} className="flex items-center space-x-3 p-3 bg-gray-50 rounded-lg">
                                                                <Icon className="h-5 w-5 text-orange-600 flex-shrink-0" />
                                                                <div className="min-w-0">
                                                                    <p className="text-xs sm:text-sm text-gray-500 font-medium">{detail.label}</p>
                                                                    <p className="font-semibold text-sm sm:text-base text-gray-900 truncate">{product[detail.key]}</p>
                                                                </div>
                                                            </div>
                                                        );
                                                    })}
                                                </div>
                                                
                                                {product.careInstructions && (
                                                    <div className="mt-6 p-4 bg-blue-50 rounded-xl border border-blue-100">
                                                        <h5 className="font-semibold text-gray-900 mb-2 text-sm sm:text-base flex items-center">
                                                            <InformationCircleIcon className="h-5 w-5 text-blue-600 mr-2" />
                                                            Care Instructions
                                                        </h5>
                                                        <p className="text-xs sm:text-sm text-gray-700 leading-relaxed">{product.careInstructions}</p>
                                                    </div>
                                                )}
                                                
                                                {product.specifications && (
                                                    <div className="mt-6 p-4 bg-green-50 rounded-xl border border-green-100">
                                                        <h5 className="font-semibold text-gray-900 mb-2 text-sm sm:text-base">Specifications</h5>
                                                        <div className="space-y-2">
                                                            {Object.entries(product.specifications).map(([key, value]) => (
                                                                <div key={key} className="flex justify-between text-sm">
                                                                    <span className="text-gray-600 capitalize">{key.replace(/([A-Z])/g, ' $1').trim()}:</span>
                                                                    <span className="font-medium text-gray-900">{value}</span>
                                                                </div>
                                                            ))}
                                                        </div>
                                                    </div>
                                                )}
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ProductModal;
