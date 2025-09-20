// src/components/ProductDetailModal.jsx
import React, { useState } from 'react';
import { X, Heart, ShoppingCart, Star, MapPin, User, Calendar, Package, Minus, Plus, Truck, Shield, RotateCcw, Award } from 'lucide-react';
import { useProducts } from '../../context/ProductContext';

const ProductDetailModal = () => {
    const { selectedProduct, isProductViewOpen, closeProductView, addToCart, addToWishlist, wishlist } = useProducts();
    const [selectedImage, setSelectedImage] = useState(0);
    const [quantity, setQuantity] = useState(1);

    if (!isProductViewOpen || !selectedProduct) return null;

    const handleAddToCart = () => {
        addToCart(selectedProduct.id, quantity);
        // Show success message or keep modal open
    };

    const handleAddToWishlist = () => {
        addToWishlist(selectedProduct.id);
    };

    const isInWishlist = wishlist.includes(selectedProduct.id);

    return (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center p-4">
            <div className="bg-white rounded-xl max-w-6xl w-full max-h-[90vh] overflow-y-auto">
                {/* Header */}
                <div className="flex items-center justify-between p-6 border-b">
                    <h2 className="text-xl font-bold text-gray-900">Product Details</h2>
                    <button
                        onClick={closeProductView}
                        className="p-2 hover:bg-gray-100 rounded-full transition-colors"
                    >
                        <X className="w-6 h-6 text-gray-600" />
                    </button>
                </div>

                {/* Content */}
                <div className="p-6">
                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                        {/* Images Section */}
                        <div className="space-y-4">
                            {/* Main Image */}
                            <div className="aspect-square rounded-xl overflow-hidden bg-gray-100">
                                <img
                                    src={selectedProduct.images?.[selectedImage] || selectedProduct.image}
                                    alt={selectedProduct.name}
                                    className="w-full h-full object-cover"
                                    onError={(e) => {
                                        e.target.src = 'https://via.placeholder.com/500x500/f59e0b/ffffff?text=🏺';
                                    }}
                                />
                            </div>

                            {/* Thumbnail Images */}
                            {selectedProduct.images && selectedProduct.images.length > 1 && (
                                <div className="flex space-x-2 overflow-x-auto">
                                    {selectedProduct.images.map((image, index) => (
                                        <button
                                            key={index}
                                            onClick={() => setSelectedImage(index)}
                                            className={`flex-shrink-0 w-20 h-20 rounded-lg overflow-hidden border-2 ${
                                                selectedImage === index ? 'border-blue-500' : 'border-gray-200'
                                            }`}
                                        >
                                            <img
                                                src={image}
                                                alt={`${selectedProduct.name} ${index + 1}`}
                                                className="w-full h-full object-cover"
                                            />
                                        </button>
                                    ))}
                                </div>
                            )}
                        </div>

                        {/* Product Info Section */}
                        <div className="space-y-6">
                            {/* Product Name & Rating */}
                            <div>
                                <h1 className="text-2xl lg:text-3xl font-bold text-gray-900 mb-2">
                                    {selectedProduct.name}
                                </h1>
                                <div className="flex items-center space-x-4 mb-4">
                                    <div className="flex items-center space-x-1">
                                        <div className="flex">
                                            {[...Array(5)].map((_, i) => (
                                                <Star
                                                    key={i}
                                                    className={`w-5 h-5 ${
                                                        i < Math.floor(selectedProduct.rating)
                                                            ? 'text-yellow-400 fill-current'
                                                            : 'text-gray-300'
                                                    }`}
                                                />
                                            ))}
                                        </div>
                                        <span className="text-lg font-semibold text-gray-700">
                                            {selectedProduct.rating}
                                        </span>
                                    </div>
                                    <span className="text-gray-600">
                                        ({selectedProduct.reviews} reviews)
                                    </span>
                                </div>
                            </div>

                            {/* Price & Discount */}
                            <div className="bg-gradient-to-r from-blue-50 to-purple-50 p-4 rounded-xl">
                                <div className="flex items-center space-x-4 mb-2">
                                    <span className="text-3xl font-bold text-gray-900">
                                        ₹{selectedProduct.numericPrice?.toLocaleString()}
                                    </span>
                                    {selectedProduct.originalPrice && (
                                        <span className="text-xl text-gray-500 line-through">
                                            {selectedProduct.originalPrice}
                                        </span>
                                    )}
                                    {selectedProduct.discount && (
                                        <span className="bg-red-500 text-white px-3 py-1 rounded-full text-sm font-bold">
                                            {selectedProduct.discount}
                                        </span>
                                    )}
                                </div>
                                {selectedProduct.freeShipping && (
                                    <div className="flex items-center text-green-600 text-sm">
                                        <Truck className="w-4 h-4 mr-1" />
                                        <span>Free Shipping</span>
                                    </div>
                                )}
                            </div>

                            {/* Product Details */}
                            <div className="grid grid-cols-2 gap-4">
                                <div className="bg-gray-50 p-3 rounded-lg">
                                    <div className="flex items-center text-blue-600 mb-1">
                                        <Package className="w-4 h-4 mr-2" />
                                        <span className="font-semibold">Material</span>
                                    </div>
                                    <span className="text-gray-700">{selectedProduct.material}</span>
                                </div>
                                
                                <div className="bg-gray-50 p-3 rounded-lg">
                                    <div className="flex items-center text-green-600 mb-1">
                                        <Calendar className="w-4 h-4 mr-2" />
                                        <span className="font-semibold">Craft Time</span>
                                    </div>
                                    <span className="text-gray-700">{selectedProduct.craftTime}</span>
                                </div>

                                <div className="bg-gray-50 p-3 rounded-lg">
                                    <div className="flex items-center text-purple-600 mb-1">
                                        <User className="w-4 h-4 mr-2" />
                                        <span className="font-semibold">Artisan</span>
                                    </div>
                                    <span className="text-gray-700">{selectedProduct.artisan}</span>
                                </div>

                                <div className="bg-gray-50 p-3 rounded-lg">
                                    <div className="flex items-center text-orange-600 mb-1">
                                        <MapPin className="w-4 h-4 mr-2" />
                                        <span className="font-semibold">Origin</span>
                                    </div>
                                    <span className="text-gray-700">{selectedProduct.origin}</span>
                                </div>
                            </div>

                            {/* Description */}
                            <div>
                                <h3 className="font-bold text-gray-900 mb-2">Description</h3>
                                <p className="text-gray-600 leading-relaxed">
                                    {selectedProduct.fullDescription || selectedProduct.description}
                                </p>
                            </div>

                            {/* Tags */}
                            {selectedProduct.tags && selectedProduct.tags.length > 0 && (
                                <div>
                                    <h4 className="font-semibold text-gray-900 mb-2">Tags</h4>
                                    <div className="flex flex-wrap gap-2">
                                        {selectedProduct.tags.map((tag, index) => (
                                            <span
                                                key={index}
                                                className="bg-blue-100 text-blue-800 px-3 py-1 rounded-full text-sm"
                                            >
                                                #{tag}
                                            </span>
                                        ))}
                                    </div>
                                </div>
                            )}

                            {/* Trust Badges */}
                            <div className="grid grid-cols-3 gap-4 py-4 border-t border-b">
                                <div className="text-center">
                                    <Shield className="w-8 h-8 text-green-500 mx-auto mb-2" />
                                    <p className="text-xs text-gray-600">Secure Payment</p>
                                </div>
                                <div className="text-center">
                                    <RotateCcw className="w-8 h-8 text-blue-500 mx-auto mb-2" />
                                    <p className="text-xs text-gray-600">Easy Returns</p>
                                </div>
                                <div className="text-center">
                                    <Award className="w-8 h-8 text-purple-500 mx-auto mb-2" />
                                    <p className="text-xs text-gray-600">Authentic</p>
                                </div>
                            </div>

                            {/* Stock Status */}
                            <div className={`p-3 rounded-lg ${
                                selectedProduct.inStock 
                                    ? 'bg-green-50 text-green-800' 
                                    : 'bg-red-50 text-red-800'
                            }`}>
                                <p className="font-semibold">
                                    {selectedProduct.inStock ? '✅ In Stock' : '❌ Out of Stock'}
                                </p>
                                {selectedProduct.quantity && selectedProduct.quantity < 5 && selectedProduct.inStock && (
                                    <p className="text-sm">Only {selectedProduct.quantity} left!</p>
                                )}
                            </div>

                            {/* Quantity & Actions */}
                            {selectedProduct.inStock && (
                                <div className="space-y-4">
                                    {/* Quantity Selector */}
                                    <div className="flex items-center space-x-4">
                                        <span className="font-semibold">Quantity:</span>
                                        <div className="flex items-center border border-gray-300 rounded-lg">
                                            <button
                                                onClick={() => setQuantity(Math.max(1, quantity - 1))}
                                                className="p-2 hover:bg-gray-100 transition-colors"
                                            >
                                                <Minus className="w-4 h-4" />
                                            </button>
                                            <span className="px-4 py-2 font-semibold">{quantity}</span>
                                            <button
                                                onClick={() => setQuantity(Math.min(selectedProduct.quantity || 10, quantity + 1))}
                                                className="p-2 hover:bg-gray-100 transition-colors"
                                            >
                                                <Plus className="w-4 h-4" />
                                            </button>
                                        </div>
                                    </div>

                                    {/* Action Buttons */}
                                    <div className="flex space-x-4">
                                        <button
                                            onClick={handleAddToCart}
                                            className="flex-1 bg-blue-500 text-white py-3 px-6 rounded-lg hover:bg-blue-600 transition-colors flex items-center justify-center space-x-2"
                                        >
                                            <ShoppingCart className="w-5 h-5" />
                                            <span>Add to Cart</span>
                                        </button>
                                        
                                        <button
                                            onClick={handleAddToWishlist}
                                            className={`p-3 rounded-lg transition-colors ${
                                                isInWishlist
                                                    ? 'bg-red-500 text-white'
                                                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                                            }`}
                                        >
                                            <Heart className={`w-5 h-5 ${isInWishlist ? 'fill-current' : ''}`} />
                                        </button>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ProductDetailModal;
