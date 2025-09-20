// src/Buyer-panel/pages/WriteReview.jsx
import React, { useState, useMemo } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useOrders } from '../../context/OrderContext';
import { TranslateText } from '../components/TranslationWrapper';
import { 
    getFirestore, 
    collection, 
    addDoc, 
    Timestamp
} from 'firebase/firestore';
import { app } from '../../config/firebase';

import {
    MdHome,
    MdShoppingBag,
    MdChevronRight,
    MdArrowBack,
    MdStar,
    MdStarBorder,
    MdCloudUpload,
    MdErrorOutline,
    MdCheckCircle,
    MdThumbUp,
    MdThumbDown,
    MdClose
} from 'react-icons/md';

// Constants
const RATING_ASPECTS = [
    { key: 'quality', label: 'Product Quality' },
    { key: 'value', label: 'Value for Money' },
    { key: 'service', label: 'Service Quality' },
    { key: 'delivery', label: 'Delivery Experience' }
];

const INITIAL_REVIEW_STATE = {
    rating: 0,
    title: '',
    comment: '',
    images: [],
    recommend: true,
    aspectRatings: {
        quality: 0,
        value: 0,
        service: 0,
        delivery: 0
    }
};

// Star Rating Component
const StarRating = ({ rating, onRatingChange, size = 6, readonly = false }) => {
    return (
        <div className="flex items-center space-x-1">
            {[1, 2, 3, 4, 5].map((star) => (
                <button
                    key={star}
                    onClick={() => !readonly && onRatingChange(star)}
                    className={`focus:outline-none ${readonly ? 'cursor-default' : 'cursor-pointer'}`}
                    disabled={readonly}
                >
                    {star <= rating ? (
                        <MdStar className={`w-${size} h-${size} text-yellow-400`} />
                    ) : (
                        <MdStarBorder className={`w-${size} h-${size} text-gray-300`} />
                    )}
                </button>
            ))}
        </div>
    );
};

const WriteReview = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const { user, buyerData } = useOrders();
    const firestore = getFirestore(app);
    
    // Get order and item data from navigation state
    const { order, item } = location.state || {};
    
    const [reviewData, setReviewData] = useState(INITIAL_REVIEW_STATE);
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    // Memoized review product
    const reviewProduct = useMemo(() => {
        if (!order) return null;
        return item || order.items?.[0] || null;
    }, [order, item]);

    // Generate unique product ID
    const generateProductId = (product) => {
        if (product?.id) return product.id;
        if (product?.productId) return product.productId;
        // Generate a fallback ID based on product name and seller
        const nameSlug = product?.name?.toLowerCase().replace(/\s+/g, '-') || 'product';
        const sellerSlug = product?.seller?.toLowerCase().replace(/\s+/g, '-') || 'unknown';
        return `${nameSlug}-${sellerSlug}-${Date.now()}`;
    };

    // Handle rating change
    const handleRatingChange = (field, rating) => {
        if (field === 'rating') {
            setReviewData(prev => ({ ...prev, rating }));
        } else {
            setReviewData(prev => ({
                ...prev,
                aspectRatings: { ...prev.aspectRatings, [field]: rating }
            }));
        }
        setError('');
    };

    // Handle form input changes
    const handleInputChange = (field, value) => {
        setReviewData(prev => ({ ...prev, [field]: value }));
        setError('');
    };

    // Handle image upload
    const handleImageUpload = (e) => {
        const files = Array.from(e.target.files);
        if (files.length > 5) {
            setError('Maximum 5 images allowed');
            return;
        }
        
        const fileNames = files.map(file => file.name);
        setReviewData(prev => ({ ...prev, images: fileNames }));
    };

    // Remove image
    const removeImage = (index) => {
        setReviewData(prev => ({
            ...prev,
            images: prev.images.filter((_, i) => i !== index)
        }));
    };

    // Validate form
    const validateForm = () => {
        if (reviewData.rating === 0) {
            setError('Please provide an overall rating');
            return false;
        }
        
        if (!reviewData.title.trim()) {
            setError('Please provide a review title');
            return false;
        }
        
        if (!reviewData.comment.trim()) {
            setError('Please write a review comment');
            return false;
        }

        if (reviewData.title.length > 100) {
            setError('Review title should be less than 100 characters');
            return false;
        }

        if (reviewData.comment.length < 10) {
            setError('Review comment should be at least 10 characters');
            return false;
        }

        return true;
    };

    // Submit review
    const submitReview = async () => {
        if (!validateForm()) return;

        try {
            setLoading(true);
            setError('');

            // Ensure we have valid product data
            if (!reviewProduct) {
                setError('Product information not found');
                return;
            }

            // Generate product ID safely
            const productId = generateProductId(reviewProduct);

            // Create review data with proper validation
            const reviewDoc = {
                // Order Information
                orderId: order.id || `order_${Date.now()}`,
                orderNumber: order.orderNumber || `ORD${Date.now()}`,
                
                // Product Information - Fixed the undefined issue
                productId: productId,
                productName: reviewProduct.name || 'Unknown Product',
                productImage: reviewProduct.image || '',
                productPrice: reviewProduct.price || 0,
                artisanId: reviewProduct.artisanId || reviewProduct.sellerId || null,
                seller: reviewProduct.seller || reviewProduct.sellerName || 'Gudha Crafts',
                
                // Customer Information
                customerId: user?.uid || '',
                customerEmail: user?.email || '',
                customerName: buyerData?.firstName && buyerData?.lastName 
                    ? `${buyerData.firstName} ${buyerData.lastName}`.trim()
                    : buyerData?.name || user?.displayName || 'Anonymous',
                customerAvatar: buyerData?.profilePicture || user?.photoURL || '',
                
                // Review Content
                rating: reviewData.rating,
                title: reviewData.title.trim(),
                comment: reviewData.comment.trim(),
                images: reviewData.images,
                recommend: reviewData.recommend,
                aspectRatings: reviewData.aspectRatings,
                
                // Status and Timestamps
                status: 'published',
                isVerifiedPurchase: true,
                helpfulCount: 0,
                reportCount: 0,
                
                // Timestamps
                reviewDate: Timestamp.now(),
                createdAt: Timestamp.now(),
                updatedAt: Timestamp.now(),
                
                // Additional metadata
                reviewId: `REV${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
                isVisible: true,
                isEdited: false,
                platform: 'web'
            };

            console.log('📝 Submitting review:', reviewDoc);

            // Save review to Firestore
            const reviewRef = await addDoc(collection(firestore, 'reviews'), reviewDoc);

            // Create notification for artisan if artisanId exists
            if (reviewDoc.artisanId) {
                try {
                    const notificationData = {
                        type: 'review',
                        title: '⭐ New Product Review',
                        message: `${reviewDoc.customerName} left a ${reviewData.rating}-star review for ${reviewDoc.productName}`,
                        orderId: order.id,
                        reviewId: reviewDoc.reviewId,
                        productId: reviewDoc.productId,
                        rating: reviewData.rating,
                        artisanId: reviewDoc.artisanId,
                        customerId: user?.uid,
                        isRead: false,
                        createdAt: Timestamp.now(),
                        timestamp: new Date().toLocaleString(),
                        actionText: 'View Review',
                        actionUrl: `/artisan/reviews`,
                        icon: 'MdStar',
                        iconColor: 'text-yellow-600',
                        bgColor: 'bg-yellow-50'
                    };

                    await addDoc(collection(firestore, 'artisanNotifications'), notificationData);
                } catch (notificationError) {
                    console.warn('Failed to send notification:', notificationError);
                    // Don't fail the entire review submission if notification fails
                }
            }

            console.log('✅ Review submitted successfully:', reviewRef.id);
            
            // Show success and navigate
            alert('Thank you for your review! Your feedback helps other customers and supports our artisans.');
            navigate('/buyer/orders');

        } catch (error) {
            console.error('❌ Error submitting review:', error);
            setError('Failed to submit review. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    if (!order) {
        return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
                <div className="text-center">
                    <MdErrorOutline className="w-16 h-16 text-red-500 mx-auto mb-4" />
                    <h3 className="text-xl font-semibold text-gray-900 mb-2">
                        <TranslateText>Invalid Request</TranslateText>
                    </h3>
                    <p className="text-gray-600 mb-4">
                        <TranslateText>No order information found</TranslateText>
                    </p>
                    <button
                        onClick={() => navigate('/buyer/orders')}
                        className="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition-colors"
                    >
                        <TranslateText>Go to Orders</TranslateText>
                    </button>
                </div>
            </div>
        );
    }

    if (!reviewProduct) {
        return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center p-4">
                <div className="text-center">
                    <MdErrorOutline className="w-16 h-16 text-red-500 mx-auto mb-4" />
                    <h3 className="text-xl font-semibold text-gray-900 mb-2">
                        <TranslateText>Product Not Found</TranslateText>
                    </h3>
                    <p className="text-gray-600 mb-4">
                        <TranslateText>Unable to find product information</TranslateText>
                    </p>
                    <button
                        onClick={() => navigate('/buyer/orders')}
                        className="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition-colors"
                    >
                        <TranslateText>Go to Orders</TranslateText>
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50">
            {/* Header */}
            <div className="bg-white border-b border-gray-200">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                    {/* Breadcrumb */}
                    <div className="py-4">
                        <nav className="flex items-center space-x-2 text-sm">
                            <button 
                                onClick={() => navigate('/buyer')}
                                className="text-blue-600 hover:text-blue-800 flex items-center transition-colors"
                            >
                                <MdHome className="w-4 h-4 mr-1" />
                                <TranslateText>Home</TranslateText>
                            </button>
                            <MdChevronRight className="w-4 h-4 text-gray-400" />
                            <button 
                                onClick={() => navigate('/buyer/orders')}
                                className="text-blue-600 hover:text-blue-800 flex items-center transition-colors"
                            >
                                <MdShoppingBag className="w-4 h-4 mr-1" />
                                <TranslateText>My Orders</TranslateText>
                            </button>
                            <MdChevronRight className="w-4 h-4 text-gray-400" />
                            <span className="text-gray-900 font-medium flex items-center">
                                <MdStar className="w-4 h-4 mr-1" />
                                <TranslateText>Write Review</TranslateText>
                            </span>
                        </nav>
                    </div>

                    {/* Page Header */}
                    <div className="pb-6">
                        <div className="flex flex-col md:flex-row md:items-center justify-between">
                            <div>
                                <h1 className="text-2xl md:text-3xl font-bold text-gray-900">
                                    <TranslateText>Write Review</TranslateText>
                                </h1>
                                <p className="text-gray-600 mt-1 text-sm md:text-base">
                                    <TranslateText>Share your experience with</TranslateText> {reviewProduct.name}
                                </p>
                            </div>
                            <button
                                onClick={() => navigate(-1)}
                                className="mt-4 md:mt-0 flex items-center px-4 py-2 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
                            >
                                <MdArrowBack className="w-5 h-5 mr-2" />
                                <TranslateText>Back</TranslateText>
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 md:py-8">
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 lg:gap-8">
                    {/* Review Form */}
                    <div className="lg:col-span-2">
                        <div className="bg-white rounded-lg border border-gray-200 p-4 md:p-6">
                            <h2 className="text-lg md:text-xl font-semibold text-gray-900 mb-6">
                                <TranslateText>Your Review</TranslateText>
                            </h2>

                            {/* Error Display */}
                            {error && (
                                <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
                                    <div className="flex items-center">
                                        <MdErrorOutline className="w-5 h-5 text-red-500 mr-2" />
                                        <p className="text-red-700 text-sm">{error}</p>
                                    </div>
                                </div>
                            )}

                            <div className="space-y-6">
                                {/* Overall Rating */}
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        <TranslateText>Overall Rating</TranslateText> *
                                    </label>
                                    <div className="flex flex-col sm:flex-row sm:items-center space-y-2 sm:space-y-0 sm:space-x-4">
                                        <StarRating 
                                            rating={reviewData.rating} 
                                            onRatingChange={(rating) => handleRatingChange('rating', rating)}
                                            size={8}
                                        />
                                        <span className="text-sm text-gray-600">
                                            {reviewData.rating > 0 && (
                                                <span>{reviewData.rating} out of 5 stars</span>
                                            )}
                                        </span>
                                    </div>
                                </div>

                                {/* Aspect Ratings */}
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-3">
                                        <TranslateText>Rate Different Aspects</TranslateText>
                                    </label>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        {RATING_ASPECTS.map((aspect) => (
                                            <div key={aspect.key} className="flex items-center justify-between">
                                                <span className="text-sm text-gray-700">
                                                    <TranslateText>{aspect.label}</TranslateText>
                                                </span>
                                                <StarRating 
                                                    rating={reviewData.aspectRatings[aspect.key]} 
                                                    onRatingChange={(rating) => handleRatingChange(aspect.key, rating)}
                                                    size={5}
                                                />
                                            </div>
                                        ))}
                                    </div>
                                </div>

                                {/* Review Title */}
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        <TranslateText>Review Title</TranslateText> *
                                    </label>
                                    <input
                                        type="text"
                                        value={reviewData.title}
                                        onChange={(e) => handleInputChange('title', e.target.value)}
                                        placeholder="Summarize your experience in a few words"
                                        maxLength={100}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                                    />
                                    <div className="text-xs text-gray-500 mt-1">
                                        {reviewData.title.length}/100 characters
                                    </div>
                                </div>

                                {/* Review Comment */}
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        <TranslateText>Your Review</TranslateText> *
                                    </label>
                                    <textarea
                                        rows={5}
                                        value={reviewData.comment}
                                        onChange={(e) => handleInputChange('comment', e.target.value)}
                                        placeholder="Tell others about your experience with this product. What did you like or dislike?"
                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors resize-none"
                                    />
                                    <div className="text-xs text-gray-500 mt-1">
                                        {reviewData.comment.length} characters (minimum 10)
                                    </div>
                                </div>

                                {/* Image Upload */}
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        <TranslateText>Add Photos</TranslateText> (Optional)
                                    </label>
                                    <div className="border-2 border-dashed border-gray-300 rounded-lg p-4 md:p-6 text-center">
                                        <MdCloudUpload className="w-8 h-8 md:w-12 md:h-12 text-gray-400 mx-auto mb-4" />
                                        <p className="text-gray-600 mb-2 text-sm">
                                            <TranslateText>Upload photos of the product</TranslateText>
                                        </p>
                                        <input
                                            type="file"
                                            multiple
                                            accept="image/*"
                                            onChange={handleImageUpload}
                                            className="hidden"
                                            id="review-image-upload"
                                        />
                                        <label
                                            htmlFor="review-image-upload"
                                            className="cursor-pointer px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition-colors text-sm"
                                        >
                                            <TranslateText>Choose Photos</TranslateText>
                                        </label>
                                        <p className="text-xs text-gray-500 mt-2">
                                            <TranslateText>Maximum 5 images, each up to 5MB</TranslateText>
                                        </p>
                                    </div>
                                    
                                    {/* Selected Images */}
                                    {reviewData.images.length > 0 && (
                                        <div className="mt-4">
                                            <p className="text-sm font-medium text-gray-700 mb-2">
                                                <TranslateText>Selected Images:</TranslateText>
                                            </p>
                                            <div className="space-y-2">
                                                {reviewData.images.map((image, index) => (
                                                    <div key={index} className="flex items-center justify-between p-2 bg-gray-50 rounded-lg">
                                                        <div className="flex items-center space-x-2 text-sm text-gray-600">
                                                            <MdCheckCircle className="w-4 h-4 text-green-500" />
                                                            <span className="truncate">{image}</span>
                                                        </div>
                                                        <button
                                                            onClick={() => removeImage(index)}
                                                            className="text-red-500 hover:text-red-700 p-1"
                                                        >
                                                            <MdClose className="w-4 h-4" />
                                                        </button>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    )}
                                </div>

                                {/* Recommendation */}
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-3">
                                        <TranslateText>Would you recommend this product?</TranslateText>
                                    </label>
                                    <div className="flex flex-col sm:flex-row space-y-2 sm:space-y-0 sm:space-x-4">
                                        <button
                                            onClick={() => handleInputChange('recommend', true)}
                                            className={`flex items-center justify-center px-4 py-3 rounded-lg border transition-colors ${
                                                reviewData.recommend 
                                                    ? 'bg-green-50 border-green-300 text-green-700' 
                                                    : 'bg-gray-50 border-gray-300 text-gray-700 hover:bg-gray-100'
                                            }`}
                                        >
                                            <MdThumbUp className="w-5 h-5 mr-2" />
                                            <TranslateText>Yes, I recommend</TranslateText>
                                        </button>
                                        <button
                                            onClick={() => handleInputChange('recommend', false)}
                                            className={`flex items-center justify-center px-4 py-3 rounded-lg border transition-colors ${
                                                !reviewData.recommend 
                                                    ? 'bg-red-50 border-red-300 text-red-700' 
                                                    : 'bg-gray-50 border-gray-300 text-gray-700 hover:bg-gray-100'
                                            }`}
                                        >
                                            <MdThumbDown className="w-5 h-5 mr-2" />
                                            <TranslateText>No, I don't recommend</TranslateText>
                                        </button>
                                    </div>
                                </div>
                            </div>

                            {/* Submit Button */}
                            <div className="mt-8 pt-6 border-t border-gray-200">
                                <div className="flex flex-col sm:flex-row sm:justify-end space-y-2 sm:space-y-0 sm:space-x-4">
                                    <button
                                        onClick={() => navigate(-1)}
                                        className="px-6 py-3 bg-gray-200 hover:bg-gray-300 text-gray-700 rounded-lg font-medium transition-colors"
                                    >
                                        <TranslateText>Cancel</TranslateText>
                                    </button>
                                    <button
                                        onClick={submitReview}
                                        disabled={loading}
                                        className="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition-colors disabled:opacity-50 flex items-center justify-center"
                                    >
                                        {loading && <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>}
                                        <MdStar className="mr-2" />
                                        <TranslateText>Submit Review</TranslateText>
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Product Summary */}
                    <div className="lg:col-span-1">
                        <div className="bg-white rounded-lg border border-gray-200 p-4 md:p-6 sticky top-4">
                            <h3 className="text-lg font-semibold text-gray-900 mb-4">
                                <TranslateText>Product Details</TranslateText>
                            </h3>
                            
                            <div className="space-y-4">
                                <div className="flex items-start space-x-4">
                                    <img
                                        src={reviewProduct.image || 'https://via.placeholder.com/80x80?text=Product'}
                                        alt={reviewProduct.name}
                                        className="w-16 h-16 rounded-lg object-cover border border-gray-200 flex-shrink-0"
                                    />
                                    <div className="flex-1 min-w-0">
                                        <h4 className="font-medium text-gray-900 text-sm leading-tight">{reviewProduct.name}</h4>
                                        <p className="text-sm text-gray-600">₹{reviewProduct.price?.toLocaleString()}</p>
                                        <p className="text-sm text-gray-500">
                                            <TranslateText>by</TranslateText> {reviewProduct.seller || 'Gudha Crafts'}
                                        </p>
                                    </div>
                                </div>
                                
                                <div>
                                    <p className="text-sm font-medium text-gray-500">
                                        <TranslateText>Order Number</TranslateText>
                                    </p>
                                    <p className="text-gray-900 text-sm">{order.orderNumber}</p>
                                </div>
                                
                                <div>
                                    <p className="text-sm font-medium text-gray-500">
                                        <TranslateText>Purchase Date</TranslateText>
                                    </p>
                                    <p className="text-gray-900 text-sm">{new Date(order.date).toLocaleDateString()}</p>
                                </div>

                                <div className="border-t pt-4">
                                    <div className="flex items-center space-x-2 text-green-600">
                                        <MdCheckCircle className="w-5 h-5" />
                                        <span className="text-sm font-medium">
                                            <TranslateText>Verified Purchase</TranslateText>
                                        </span>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Review Tips */}
                        <div className="mt-6 bg-blue-50 border border-blue-200 rounded-lg p-4">
                            <h4 className="font-semibold text-blue-900 mb-2 text-sm">
                                <TranslateText>Review Tips</TranslateText>
                            </h4>
                            <ul className="text-xs text-blue-800 space-y-1">
                                <li>• <TranslateText>Be honest and specific</TranslateText></li>
                                <li>• <TranslateText>Mention product quality and delivery</TranslateText></li>
                                <li>• <TranslateText>Add photos if possible</TranslateText></li>
                                <li>• <TranslateText>Help other buyers make decisions</TranslateText></li>
                            </ul>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default WriteReview;
