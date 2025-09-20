// src/Buyer-panel/pages/ProductDetailPage.js
import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { useProducts } from '../../context/ProductContext';
import {
    StarIcon,
    HeartIcon,
    ShoppingCartIcon,
    ShareIcon,
    ChevronLeftIcon,
    ChevronRightIcon,
    TruckIcon,
    ShieldCheckIcon,
    CurrencyRupeeIcon,
    UserCircleIcon,
    XMarkIcon,
    CheckCircleIcon,
    EyeIcon,
    FireIcon,
    SparklesIcon,
    GiftIcon,
    ClockIcon,
    MapPinIcon,
    PhoneIcon,
    ChatBubbleLeftRightIcon
} from '@heroicons/react/24/outline';
import { HeartIcon as HeartSolidIcon, StarIcon as StarSolidIcon } from '@heroicons/react/24/solid';

const ProductDetailPage = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const { products, addToCart, addToWishlist, removeFromWishlist, wishlist } = useProducts();
    
    const product = products.find(p => p.id === parseInt(id));
    
    const [mainImage, setMainImage] = useState(product?.image || '');
    const [selectedImageIndex, setSelectedImageIndex] = useState(0);
    const [quantity, setQuantity] = useState(1);
    const [activeTab, setActiveTab] = useState('description');
    const [isWishlisted, setIsWishlisted] = useState(wishlist.includes(parseInt(id)));
    const [showAddToCartModal, setShowAddToCartModal] = useState(false);
    const [showImageModal, setShowImageModal] = useState(false);
    const [cartAnimation, setCartAnimation] = useState(false);
    const [wishlistAnimation, setWishlistAnimation] = useState(false);
    const [viewersCount, setViewersCount] = useState(Math.floor(Math.random() * 20) + 5);
    const [showShareModal, setShowShareModal] = useState(false);
    const [selectedSize, setSelectedSize] = useState('');
    const [selectedColor, setSelectedColor] = useState('');

    useEffect(() => {
        // Simulate real-time viewers
        const interval = setInterval(() => {
            setViewersCount(prev => {
                const change = Math.floor(Math.random() * 3) - 1; // -1, 0, or 1
                return Math.max(1, prev + change);
            });
        }, 10000);

        return () => clearInterval(interval);
    }, []);

    if (!product) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-orange-50 to-pink-50">
                <div className="text-center p-8 bg-white rounded-2xl shadow-2xl max-w-md mx-4">
                    <div className="w-24 h-24 mx-auto mb-6 bg-gradient-to-r from-orange-400 to-pink-400 rounded-full flex items-center justify-center">
                        <EyeIcon className="h-12 w-12 text-white" />
                    </div>
                    <h2 className="text-2xl font-bold text-gray-900 mb-4">Product Not Found</h2>
                    <p className="text-gray-600 mb-6">The product you're looking for doesn't exist.</p>
                    <Link 
                        to="/search"
                        className="bg-gradient-to-r from-orange-500 to-pink-500 text-white px-8 py-3 rounded-xl hover:shadow-lg transition-all duration-300 transform hover:scale-105 font-semibold"
                    >
                        Back to Search
                    </Link>
                </div>
            </div>
        );
    }

    const productImages = product.images || [product.image, product.image, product.image];
    const sizes = ['S', 'M', 'L', 'XL'];
    const colors = ['Red', 'Blue', 'Green', 'Yellow', 'Purple'];

    const handlePrevImage = () => {
        const prevIndex = selectedImageIndex === 0 ? productImages.length - 1 : selectedImageIndex - 1;
        setSelectedImageIndex(prevIndex);
        setMainImage(productImages[prevIndex]);
    };

    const handleNextImage = () => {
        const nextIndex = selectedImageIndex === productImages.length - 1 ? 0 : selectedImageIndex + 1;
        setSelectedImageIndex(nextIndex);
        setMainImage(productImages[nextIndex]);
    };

    const handleAddToCart = () => {
        setCartAnimation(true);
        addToCart(product.id, quantity);
        setShowAddToCartModal(true);
        
        setTimeout(() => {
            setCartAnimation(false);
        }, 1000);

        setTimeout(() => {
            setShowAddToCartModal(false);
        }, 3000);
    };

    const toggleWishlist = () => {
        setWishlistAnimation(true);
        if (isWishlisted) {
            removeFromWishlist(product.id);
            setIsWishlisted(false);
        } else {
            addToWishlist(product.id);
            setIsWishlisted(true);
        }

        setTimeout(() => {
            setWishlistAnimation(false);
        }, 600);
    };

    const handleShare = (platform) => {
        const url = window.location.href;
        const text = `Check out this amazing ${product.name}!`;
        
        switch(platform) {
            case 'whatsapp':
                window.open(`https://wa.me/?text=${encodeURIComponent(text + ' ' + url)}`);
                break;
            case 'facebook':
                window.open(`https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`);
                break;
            case 'twitter':
                window.open(`https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent(url)}`);
                break;
            case 'copy':
                navigator.clipboard.writeText(url);
                alert('Link copied to clipboard!');
                break;
        }
        setShowShareModal(false);
    };

    const renderStars = (rating, size = 'h-5 w-5') => {
        return Array.from({ length: 5 }, (_, index) => (
            <StarSolidIcon
                key={index}
                className={`${size} ${index < Math.floor(rating)
                    ? 'text-yellow-400'
                    : 'text-gray-300'
                } transition-all duration-300`}
            />
        ));
    };

    // Add to Cart Success Modal
    const AddToCartModal = () => (
        <div className={`fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 transition-all duration-300 ${showAddToCartModal ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}>
            <div className={`bg-white rounded-2xl p-8 max-w-md mx-4 transform transition-all duration-500 ${showAddToCartModal ? 'scale-100 translate-y-0' : 'scale-95 translate-y-4'}`}>
                <div className="text-center">
                    <div className="w-20 h-20 mx-auto mb-4 bg-green-100 rounded-full flex items-center justify-center animate-bounce">
                        <CheckCircleIcon className="h-12 w-12 text-green-500" />
                    </div>
                    <h3 className="text-2xl font-bold text-gray-900 mb-2">Added to Cart!</h3>
                    <p className="text-gray-600 mb-6">
                        {quantity} × {product.name} has been added to your cart.
                    </p>
                    <div className="flex space-x-3">
                        <button
                            onClick={() => setShowAddToCartModal(false)}
                            className="flex-1 bg-gray-100 text-gray-700 py-3 px-4 rounded-xl font-semibold hover:bg-gray-200 transition-colors"
                        >
                            Continue Shopping
                        </button>
                        <button
                            onClick={() => navigate('/cart')}
                            className="flex-1 bg-gradient-to-r from-orange-500 to-pink-500 text-white py-3 px-4 rounded-xl font-semibold hover:shadow-lg transition-all duration-300"
                        >
                            View Cart
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );

    // Image Modal
    const ImageModal = () => (
        <div className={`fixed inset-0 z-50 bg-black bg-opacity-90 flex items-center justify-center transition-all duration-300 ${showImageModal ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}>
            <button
                onClick={() => setShowImageModal(false)}
                className="absolute top-6 right-6 text-white hover:text-gray-300 transition-colors"
            >
                <XMarkIcon className="h-8 w-8" />
            </button>
            <div className="relative max-w-4xl max-h-[90vh] mx-4">
                <img
                    src={mainImage || product.image}
                    alt={product.name}
                    className="w-full h-full object-contain rounded-lg"
                />
                <button
                    onClick={handlePrevImage}
                    className="absolute left-4 top-1/2 transform -translate-y-1/2 bg-white/20 backdrop-blur-sm text-white p-3 rounded-full hover:bg-white/30 transition-all"
                >
                    <ChevronLeftIcon className="h-6 w-6" />
                </button>
                <button
                    onClick={handleNextImage}
                    className="absolute right-4 top-1/2 transform -translate-y-1/2 bg-white/20 backdrop-blur-sm text-white p-3 rounded-full hover:bg-white/30 transition-all"
                >
                    <ChevronRightIcon className="h-6 w-6" />
                </button>
            </div>
        </div>
    );

    // Share Modal
    const ShareModal = () => (
        <div className={`fixed inset-0 z-50 flex items-center justify-center bg-black bg-opacity-50 transition-all duration-300 ${showShareModal ? 'opacity-100' : 'opacity-0 pointer-events-none'}`}>
            <div className={`bg-white rounded-2xl p-6 max-w-sm mx-4 transform transition-all duration-500 ${showShareModal ? 'scale-100' : 'scale-95'}`}>
                <div className="flex items-center justify-between mb-6">
                    <h3 className="text-xl font-bold text-gray-900">Share Product</h3>
                    <button onClick={() => setShowShareModal(false)}>
                        <XMarkIcon className="h-6 w-6 text-gray-400 hover:text-gray-600" />
                    </button>
                </div>
                <div className="grid grid-cols-2 gap-3">
                    <button
                        onClick={() => handleShare('whatsapp')}
                        className="flex flex-col items-center p-4 bg-green-50 hover:bg-green-100 rounded-xl transition-colors"
                    >
                        <div className="w-12 h-12 bg-green-500 rounded-full flex items-center justify-center mb-2">
                            <ChatBubbleLeftRightIcon className="h-6 w-6 text-white" />
                        </div>
                        <span className="text-sm font-medium text-green-700">WhatsApp</span>
                    </button>
                    <button
                        onClick={() => handleShare('facebook')}
                        className="flex flex-col items-center p-4 bg-blue-50 hover:bg-blue-100 rounded-xl transition-colors"
                    >
                        <div className="w-12 h-12 bg-blue-500 rounded-full flex items-center justify-center mb-2">
                            <ShareIcon className="h-6 w-6 text-white" />
                        </div>
                        <span className="text-sm font-medium text-blue-700">Facebook</span>
                    </button>
                    <button
                        onClick={() => handleShare('twitter')}
                        className="flex flex-col items-center p-4 bg-sky-50 hover:bg-sky-100 rounded-xl transition-colors"
                    >
                        <div className="w-12 h-12 bg-sky-500 rounded-full flex items-center justify-center mb-2">
                            <ShareIcon className="h-6 w-6 text-white" />
                        </div>
                        <span className="text-sm font-medium text-sky-700">Twitter</span>
                    </button>
                    <button
                        onClick={() => handleShare('copy')}
                        className="flex flex-col items-center p-4 bg-gray-50 hover:bg-gray-100 rounded-xl transition-colors"
                    >
                        <div className="w-12 h-12 bg-gray-500 rounded-full flex items-center justify-center mb-2">
                            <ClockIcon className="h-6 w-6 text-white" />
                        </div>
                        <span className="text-sm font-medium text-gray-700">Copy Link</span>
                    </button>
                </div>
            </div>
        </div>
    );

    return (
        <>
            <div className="min-h-screen bg-gradient-to-br from-orange-50 via-pink-50 to-purple-50 py-4 lg:py-8">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    {/* Breadcrumb */}
                    <nav className="flex items-center space-x-2 text-sm text-gray-500 mb-6 lg:mb-8">
                        <Link to="/" className="hover:text-orange-600 transition-colors">Home</Link>
                        <ChevronRightIcon className="h-4 w-4" />
                        <Link to="/search" className="hover:text-orange-600 transition-colors">Products</Link>
                        <ChevronRightIcon className="h-4 w-4" />
                        <span className="text-gray-900 font-medium truncate">{product.name}</span>
                    </nav>

                    {/* Live Activity Bar */}
                    <div className="bg-gradient-to-r from-red-500 to-pink-500 text-white px-6 py-3 rounded-xl mb-6 shadow-lg animate-pulse">
                        <div className="flex items-center justify-between">
                            <div className="flex items-center space-x-3">
                                <FireIcon className="h-5 w-5" />
                                <span className="font-semibold">{viewersCount} people are viewing this product</span>
                            </div>
                            <div className="flex items-center space-x-2">
                                <div className="w-2 h-2 bg-green-400 rounded-full animate-ping"></div>
                                <span className="text-sm">Live</span>
                            </div>
                        </div>
                    </div>

                    <div className="bg-white rounded-3xl shadow-2xl overflow-hidden">
                        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 p-6 lg:p-10">
                            {/* Product Images */}
                            <div className="space-y-6">
                                {/* Main Image */}
                                <div className="relative group">
                                    <div className="aspect-square bg-gray-100 rounded-2xl overflow-hidden shadow-lg">
                                        <img
                                            src={mainImage || product.image}
                                            alt={product.name}
                                            className="w-full h-full object-cover cursor-zoom-in transition-transform duration-700 group-hover:scale-105"
                                            onClick={() => setShowImageModal(true)}
                                        />
                                        
                                        {/* Badges */}
                                        <div className="absolute top-4 left-4 space-y-2">
                                            {product.discount && (
                                                <div className="bg-gradient-to-r from-red-500 to-pink-500 text-white px-4 py-2 rounded-full text-sm font-bold shadow-lg animate-bounce">
                                                    {product.discount} OFF
                                                </div>
                                            )}
                                            {product.featured && (
                                                <div className="bg-gradient-to-r from-purple-500 to-indigo-500 text-white px-4 py-2 rounded-full text-sm font-bold shadow-lg">
                                                    ⭐ Featured
                                                </div>
                                            )}
                                            {product.bestSeller && (
                                                <div className="bg-gradient-to-r from-yellow-500 to-orange-500 text-white px-4 py-2 rounded-full text-sm font-bold shadow-lg">
                                                    🏆 Bestseller
                                                </div>
                                            )}
                                        </div>

                                        {/* Navigation Arrows */}
                                        {productImages.length > 1 && (
                                            <>
                                                <button
                                                    onClick={handlePrevImage}
                                                    className="absolute left-4 top-1/2 transform -translate-y-1/2 bg-white/90 backdrop-blur-sm hover:bg-white p-3 rounded-full shadow-lg transition-all duration-300 opacity-0 group-hover:opacity-100"
                                                >
                                                    <ChevronLeftIcon className="h-6 w-6 text-gray-700" />
                                                </button>
                                                <button
                                                    onClick={handleNextImage}
                                                    className="absolute right-4 top-1/2 transform -translate-y-1/2 bg-white/90 backdrop-blur-sm hover:bg-white p-3 rounded-full shadow-lg transition-all duration-300 opacity-0 group-hover:opacity-100"
                                                >
                                                    <ChevronRightIcon className="h-6 w-6 text-gray-700" />
                                                </button>
                                            </>
                                        )}

                                        {/* Zoom Indicator */}
                                        <div className="absolute bottom-4 right-4 bg-black/60 text-white px-3 py-2 rounded-full text-sm opacity-0 group-hover:opacity-100 transition-all duration-300">
                                            Click to zoom
                                        </div>
                                    </div>
                                </div>

                                {/* Thumbnail Images */}
                                <div className="flex space-x-4 overflow-x-auto pb-2">
                                    {productImages.map((img, index) => (
                                        <button
                                            key={index}
                                            onClick={() => {
                                                setMainImage(img);
                                                setSelectedImageIndex(index);
                                            }}
                                            className={`flex-shrink-0 w-20 h-20 rounded-xl overflow-hidden border-3 transition-all duration-300 ${
                                                selectedImageIndex === index 
                                                    ? 'border-orange-500 shadow-lg scale-110' 
                                                    : 'border-gray-200 hover:border-orange-300 hover:shadow-md'
                                            }`}
                                        >
                                            <img
                                                src={img}
                                                alt={`${product.name} ${index + 1}`}
                                                className="w-full h-full object-cover"
                                            />
                                        </button>
                                    ))}
                                </div>
                            </div>

                            {/* Product Details */}
                            <div className="space-y-8">
                                {/* Category & Stock Status */}
                                <div className="flex items-center justify-between">
                                    <span className="bg-gradient-to-r from-orange-500 to-pink-500 bg-clip-text text-transparent font-bold text-lg">
                                        {product.category}
                                    </span>
                                    <div className={`flex items-center space-x-2 px-4 py-2 rounded-full text-sm font-bold ${
                                        product.inStock 
                                            ? 'bg-green-100 text-green-800' 
                                            : 'bg-red-100 text-red-800'
                                    }`}>
                                        <div className={`w-2 h-2 rounded-full ${product.inStock ? 'bg-green-500' : 'bg-red-500'} animate-pulse`}></div>
                                        {product.inStock ? 'In Stock' : 'Out of Stock'}
                                    </div>
                                </div>

                                {/* Product Name */}
                                <h1 className="text-3xl lg:text-4xl font-bold text-gray-900 leading-tight">
                                    {product.name}
                                </h1>

                                {/* Rating and Reviews */}
                                <div className="flex flex-wrap items-center gap-4">
                                    <div className="flex items-center space-x-2">
                                        <div className="flex items-center space-x-1">
                                            {renderStars(product.rating)}
                                        </div>
                                        <span className="text-xl font-bold text-gray-900">{product.rating}</span>
                                    </div>
                                    <span className="text-gray-600">
                                        ({product.reviews} reviews)
                                    </span>
                                    <span className="text-sm text-gray-500 bg-gray-100 px-3 py-1 rounded-full">
                                        SKU: {product.sku}
                                    </span>
                                </div>

                                {/* Price */}
                                <div className="bg-gradient-to-r from-green-50 to-emerald-50 p-6 rounded-2xl border border-green-200">
                                    <div className="flex items-center space-x-4 mb-2">
                                        <span className="text-4xl font-bold text-green-600">
                                            {product.price}
                                        </span>
                                        <span className="text-2xl text-gray-500 line-through">
                                            {product.originalPrice}
                                        </span>
                                    </div>
                                    <p className="text-green-700 font-medium">
                                        You save {product.discount} on this purchase!
                                    </p>
                                </div>

                                {/* Product Options */}
                                <div className="space-y-6">
                                    {/* Size Selection */}
                                    <div>
                                        <h3 className="font-semibold text-gray-900 mb-3">Size:</h3>
                                        <div className="flex flex-wrap gap-3">
                                            {sizes.map(size => (
                                                <button
                                                    key={size}
                                                    onClick={() => setSelectedSize(size)}
                                                    className={`w-12 h-12 rounded-lg border-2 font-semibold transition-all duration-300 ${
                                                        selectedSize === size
                                                            ? 'border-orange-500 bg-orange-500 text-white shadow-lg scale-110'
                                                            : 'border-gray-300 hover:border-orange-300 hover:shadow-md'
                                                    }`}
                                                >
                                                    {size}
                                                </button>
                                            ))}
                                        </div>
                                    </div>

                                    {/* Color Selection */}
                                    <div>
                                        <h3 className="font-semibold text-gray-900 mb-3">Color:</h3>
                                        <div className="flex flex-wrap gap-3">
                                            {colors.map(color => (
                                                <button
                                                    key={color}
                                                    onClick={() => setSelectedColor(color)}
                                                    className={`px-4 py-2 rounded-lg border-2 font-medium transition-all duration-300 ${
                                                        selectedColor === color
                                                            ? 'border-orange-500 bg-orange-500 text-white shadow-lg'
                                                            : 'border-gray-300 hover:border-orange-300 hover:shadow-md'
                                                    }`}
                                                >
                                                    {color}
                                                </button>
                                            ))}
                                        </div>
                                    </div>
                                </div>

                                {/* Artisan Info */}
                                <div className="bg-gradient-to-r from-purple-50 to-pink-50 p-6 rounded-2xl border border-purple-200">
                                    <div className="flex items-center space-x-4">
                                        <div className="w-16 h-16 bg-gradient-to-r from-purple-500 to-pink-500 rounded-full flex items-center justify-center">
                                            <UserCircleIcon className="h-8 w-8 text-white" />
                                        </div>
                                        <div className="flex-1">
                                            <p className="font-bold text-gray-900 text-lg">Made by {product.artisan}</p>
                                            <p className="text-gray-600 mb-2">Traditional craftsperson from {product.origin}</p>
                                            <div className="flex items-center space-x-2">
                                                <div className="flex items-center space-x-1">
                                                    {renderStars(4.5, 'h-4 w-4')}
                                                </div>
                                                <span className="text-sm text-gray-600">(25 ratings)</span>
                                            </div>
                                        </div>
                                        <div className="text-right">
                                            <button className="bg-white px-4 py-2 rounded-lg text-sm font-medium text-purple-600 hover:bg-purple-50 transition-colors">
                                                View Profile
                                            </button>
                                        </div>
                                    </div>
                                </div>

                                {/* Quantity and Add to Cart */}
                                <div className="space-y-4">
                                    <div className="flex items-center space-x-6">
                                        <div className="flex items-center space-x-4">
                                            <span className="font-semibold text-gray-900">Quantity:</span>
                                            <div className="flex items-center border-2 border-gray-300 rounded-xl overflow-hidden">
                                                <button
                                                    onClick={() => setQuantity(Math.max(1, quantity - 1))}
                                                    className="px-4 py-3 text-gray-600 hover:bg-gray-100 transition-colors font-bold text-lg"
                                                >
                                                    -
                                                </button>
                                                <span className="px-6 py-3 font-bold text-lg min-w-[80px] text-center">{quantity}</span>
                                                <button
                                                    onClick={() => setQuantity(quantity + 1)}
                                                    className="px-4 py-3 text-gray-600 hover:bg-gray-100 transition-colors font-bold text-lg"
                                                >
                                                    +
                                                </button>
                                            </div>
                                        </div>
                                    </div>

                                    <button
                                        onClick={handleAddToCart}
                                        disabled={!product.inStock}
                                        className={`w-full flex items-center justify-center space-x-3 py-4 px-8 rounded-2xl font-bold text-lg transition-all duration-300 transform ${
                                            product.inStock
                                                ? 'bg-gradient-to-r from-orange-500 to-pink-500 hover:from-orange-600 hover:to-pink-600 text-white shadow-xl hover:shadow-2xl hover:scale-105'
                                                : 'bg-gray-300 text-gray-500 cursor-not-allowed'
                                        } ${cartAnimation ? 'animate-pulse' : ''}`}
                                    >
                                        <ShoppingCartIcon className="h-6 w-6" />
                                        <span>
                                            {product.inStock ? 'Add to Cart' : 'Out of Stock'}
                                        </span>
                                        {cartAnimation && <SparklesIcon className="h-6 w-6 animate-spin" />}
                                    </button>
                                </div>

                                {/* Action Buttons */}
                                <div className="grid grid-cols-2 gap-4">
                                    <button
                                        onClick={toggleWishlist}
                                        className={`flex items-center justify-center space-x-2 py-3 px-6 border-2 rounded-xl font-semibold transition-all duration-300 transform hover:scale-105 ${
                                            isWishlisted
                                                ? 'border-red-500 bg-red-50 text-red-600'
                                                : 'border-gray-300 hover:border-red-300 hover:bg-red-50'
                                        } ${wishlistAnimation ? 'animate-bounce' : ''}`}
                                    >
                                        {isWishlisted ? (
                                            <HeartSolidIcon className="h-5 w-5 text-red-500" />
                                        ) : (
                                            <HeartIcon className="h-5 w-5" />
                                        )}
                                        <span>{isWishlisted ? 'Wishlisted' : 'Add to Wishlist'}</span>
                                    </button>
                                    
                                    <button 
                                        onClick={() => setShowShareModal(true)}
                                        className="flex items-center justify-center space-x-2 py-3 px-6 border-2 border-gray-300 rounded-xl font-semibold hover:border-blue-300 hover:bg-blue-50 transition-all duration-300 transform hover:scale-105"
                                    >
                                        <ShareIcon className="h-5 w-5" />
                                        <span>Share</span>
                                    </button>
                                </div>

                                {/* Features */}
                                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                                    <div className="flex items-center space-x-3 p-4 bg-green-50 rounded-xl">
                                        <TruckIcon className="h-6 w-6 text-green-500" />
                                        <div>
                                            <p className="font-semibold text-green-800">Free Shipping</p>
                                            <p className="text-sm text-green-600">On orders above ₹499</p>
                                        </div>
                                    </div>
                                    <div className="flex items-center space-x-3 p-4 bg-blue-50 rounded-xl">
                                        <ShieldCheckIcon className="h-6 w-6 text-blue-500" />
                                        <div>
                                            <p className="font-semibold text-blue-800">Fast Delivery</p>
                                            <p className="text-sm text-blue-600">3-5 working days</p>
                                        </div>
                                    </div>
                                    <div className="flex items-center space-x-3 p-4 bg-purple-50 rounded-xl">
                                        <GiftIcon className="h-6 w-6 text-purple-500" />
                                        <div>
                                            <p className="font-semibold text-purple-800">Money Back</p>
                                            <p className="text-sm text-purple-600">30-day guarantee</p>
                                        </div>
                                    </div>
                                </div>

                                {/* Urgency Alert */}
                                <div className="bg-gradient-to-r from-yellow-50 to-orange-50 border-2 border-yellow-200 rounded-xl p-4">
                                    <div className="flex items-center space-x-3">
                                        <FireIcon className="h-6 w-6 text-orange-500 animate-pulse" />
                                        <div>
                                            <p className="font-bold text-orange-800">
                                                🔥 Only {Math.floor(Math.random() * 5) + 2} left in stock!
                                            </p>
                                            <p className="text-sm text-orange-600">
                                                {Math.floor(Math.random() * 10) + 5} people have this in their cart
                                            </p>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Tabs Section */}
                        <div className="border-t border-gray-200 p-6 lg:p-10">
                            {/* Tab Navigation */}
                            <div className="flex flex-wrap space-x-8 border-b-2 border-gray-200 mb-8">
                                {['description', 'specifications', 'reviews', 'shipping'].map(tab => (
                                    <button
                                        key={tab}
                                        onClick={() => setActiveTab(tab)}
                                        className={`pb-4 px-2 border-b-2 font-bold text-lg transition-all duration-300 capitalize ${
                                            activeTab === tab
                                                ? 'border-orange-500 text-orange-600 transform scale-105'
                                                : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                                        }`}
                                    >
                                        {tab === 'reviews' ? `Reviews (${product.reviews})` : tab}
                                    </button>
                                ))}
                            </div>

                            {/* Tab Content */}
                            <div className="prose prose-lg max-w-none">
                                {activeTab === 'description' && (
                                    <div className="space-y-6">
                                        <div className="bg-gradient-to-r from-orange-50 to-pink-50 p-6 rounded-2xl">
                                            <h3 className="text-2xl font-bold text-gray-900 mb-4">Product Description</h3>
                                            <p className="text-gray-700 leading-relaxed text-lg mb-4">
                                                {product.fullDescription || product.description}
                                            </p>
                                            <p className="text-gray-700 leading-relaxed text-lg">
                                                This exquisite piece represents the finest traditions of Indian craftsmanship. 
                                                Each item is carefully handcrafted by skilled artisans who have inherited their 
                                                techniques from generations past. The attention to detail and quality of materials 
                                                ensures that this product will be treasured for years to come.
                                            </p>
                                        </div>
                                    </div>
                                )}
                                
                                {activeTab === 'specifications' && (
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                        <div className="bg-gray-50 p-6 rounded-2xl">
                                            <h4 className="text-xl font-bold text-gray-900 mb-4">Product Details</h4>
                                            <dl className="space-y-3">
                                                {[
                                                    ['SKU', product.sku],
                                                    ['Weight', product.weight || '500g'],
                                                    ['Dimensions', product.dimensions || '25 x 15 x 10 cm'],
                                                    ['Material', product.material || 'Premium Cotton'],
                                                    ['Origin', product.origin],
                                                    ['Care Instructions', 'Hand wash only']
                                                ].map(([key, value]) => (
                                                    <div key={key} className="flex justify-between py-2 border-b border-gray-200">
                                                        <dt className="font-medium text-gray-600">{key}:</dt>
                                                        <dd className="font-bold text-gray-900">{value}</dd>
                                                    </div>
                                                ))}
                                            </dl>
                                        </div>
                                        <div className="bg-blue-50 p-6 rounded-2xl">
                                            <h4 className="text-xl font-bold text-gray-900 mb-4">Artisan Information</h4>
                                            <div className="space-y-4">
                                                <div className="flex items-center space-x-3">
                                                    <MapPinIcon className="h-5 w-5 text-blue-500" />
                                                    <span>Handcrafted in {product.origin}</span>
                                                </div>
                                                <div className="flex items-center space-x-3">
                                                    <UserCircleIcon className="h-5 w-5 text-blue-500" />
                                                    <span>Made by {product.artisan}</span>
                                                </div>
                                                <div className="flex items-center space-x-3">
                                                    <PhoneIcon className="h-5 w-5 text-blue-500" />
                                                    <span>Direct from artisan workshop</span>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                )}
                                
                                {activeTab === 'reviews' && (
                                    <div className="space-y-6">
                                        <div className="bg-gradient-to-r from-yellow-50 to-orange-50 p-6 rounded-2xl">
                                            <div className="flex items-center justify-between mb-6">
                                                <h4 className="text-2xl font-bold text-gray-900">Customer Reviews</h4>
                                                <div className="text-center">
                                                    <div className="flex items-center space-x-2 mb-2">
                                                        <div className="flex items-center space-x-1">
                                                            {renderStars(product.rating, 'h-6 w-6')}
                                                        </div>
                                                        <span className="text-2xl font-bold text-gray-900">{product.rating}</span>
                                                    </div>
                                                    <p className="text-gray-600">Based on {product.reviews} reviews</p>
                                                </div>
                                            </div>
                                        </div>
                                        
                                        {/* Sample Reviews */}
                                        <div className="space-y-6">
                                            {[
                                                { name: 'Rajesh Kumar', rating: 5, review: 'Excellent quality product! The craftsmanship is amazing and it arrived well-packaged. Highly recommend this artisan\'s work.' },
                                                { name: 'Priya Sharma', rating: 4, review: 'Beautiful traditional design. The colors are vibrant and the quality is good. Delivery was on time.' },
                                                { name: 'Amit Singh', rating: 5, review: 'Outstanding work by the artisan. The attention to detail is incredible. Will definitely order more products.' }
                                            ].map((review, index) => (
                                                <div key={index} className="bg-white p-6 rounded-2xl shadow-lg border border-gray-100">
                                                    <div className="flex items-center space-x-4 mb-4">
                                                        <div className="w-12 h-12 bg-gradient-to-r from-blue-500 to-purple-500 rounded-full flex items-center justify-center text-white font-bold text-xl">
                                                            {review.name.charAt(0)}
                                                        </div>
                                                        <div>
                                                            <p className="font-bold text-gray-900">{review.name}</p>
                                                            <div className="flex items-center space-x-1">
                                                                {renderStars(review.rating, 'h-4 w-4')}
                                                            </div>
                                                        </div>
                                                    </div>
                                                    <p className="text-gray-700 leading-relaxed">{review.review}</p>
                                                </div>
                                            ))}
                                        </div>
                                    </div>
                                )}

                                {activeTab === 'shipping' && (
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                        <div className="bg-green-50 p-6 rounded-2xl">
                                            <h4 className="text-xl font-bold text-gray-900 mb-4">Shipping Information</h4>
                                            <div className="space-y-4">
                                                <div className="flex items-center space-x-3">
                                                    <TruckIcon className="h-5 w-5 text-green-500" />
                                                    <span>Free shipping on orders above ₹499</span>
                                                </div>
                                                <div className="flex items-center space-x-3">
                                                    <ClockIcon className="h-5 w-5 text-green-500" />
                                                    <span>Delivery within 3-5 working days</span>
                                                </div>
                                                <div className="flex items-center space-x-3">
                                                    <ShieldCheckIcon className="h-5 w-5 text-green-500" />
                                                    <span>Secure packaging guaranteed</span>
                                                </div>
                                            </div>
                                        </div>
                                        <div className="bg-blue-50 p-6 rounded-2xl">
                                            <h4 className="text-xl font-bold text-gray-900 mb-4">Return Policy</h4>
                                            <div className="space-y-4">
                                                <div className="flex items-center space-x-3">
                                                    <GiftIcon className="h-5 w-5 text-blue-500" />
                                                    <span>30-day return policy</span>
                                                </div>
                                                <div className="flex items-center space-x-3">
                                                    <CurrencyRupeeIcon className="h-5 w-5 text-blue-500" />
                                                    <span>Full refund guaranteed</span>
                                                </div>
                                                <div className="flex items-center space-x-3">
                                                    <TruckIcon className="h-5 w-5 text-blue-500" />
                                                    <span>Free return shipping</span>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>

                    {/* Related Products */}
                    <div className="mt-16">
                        <div className="text-center mb-12">
                            <h2 className="text-3xl lg:text-4xl font-bold bg-gradient-to-r from-orange-600 to-pink-600 bg-clip-text text-transparent mb-4">
                                ✨ You Might Also Like ✨
                            </h2>
                            <p className="text-gray-600 text-lg">Discover more amazing products from our collection</p>
                        </div>
                        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
                            {products
                                .filter(p => p.category === product.category && p.id !== product.id)
                                .slice(0, 4)
                                .map(relatedProduct => (
                                    <Link
                                        key={relatedProduct.id}
                                        to={`/product/${relatedProduct.id}`}
                                        className="group bg-white rounded-2xl shadow-lg overflow-hidden hover:shadow-2xl transition-all duration-500 transform hover:-translate-y-2"
                                    >
                                        <div className="aspect-square overflow-hidden relative">
                                            <img
                                                src={relatedProduct.image}
                                                alt={relatedProduct.name}
                                                className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                                            />
                                            <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-all duration-300"></div>
                                        </div>
                                        <div className="p-6">
                                            <h3 className="font-bold text-gray-900 mb-3 line-clamp-2 group-hover:text-orange-600 transition-colors text-lg">
                                                {relatedProduct.name}
                                            </h3>
                                            <div className="flex items-center space-x-1 mb-3">
                                                {renderStars(relatedProduct.rating, 'h-4 w-4')}
                                                <span className="text-sm text-gray-600 ml-2">({relatedProduct.reviews})</span>
                                            </div>
                                            <div className="flex items-center space-x-3">
                                                <span className="text-xl font-bold text-gray-900">{relatedProduct.price}</span>
                                                <span className="text-sm text-gray-500 line-through">{relatedProduct.originalPrice}</span>
                                            </div>
                                        </div>
                                    </Link>
                                ))}
                        </div>
                    </div>
                </div>
            </div>

            {/* Modals */}
            <AddToCartModal />
            <ImageModal />
            <ShareModal />
        </>
    );
};

export default ProductDetailPage;
