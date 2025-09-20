// src/Buyer-panel/pages/ReturnRequest.jsx
import React, { useState } from 'react';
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
    MdAssignmentReturn,
    MdCloudUpload,
    MdErrorOutline,
    MdCheckCircle,
    MdCancel,
    MdAccountBalance,
    MdCreditCard,
    MdAccountBalanceWallet,
    MdPhone,
    MdPayment
} from 'react-icons/md';

const ReturnRequest = () => {
    const navigate = useNavigate();
    const location = useLocation();
    const { user, buyerData } = useOrders();
    const firestore = getFirestore(app);
    
    // Get order and item data from navigation state
    const { order, item } = location.state || {};
    
    const [returnData, setReturnData] = useState({
        reason: '',
        description: '',
        images: [],
        refundMethod: 'original',
        bankDetails: {
            accountNumber: '',
            ifscCode: '',
            accountHolderName: '',
            bankName: ''
        },
        upiDetails: {
            upiId: '',
            phoneNumber: ''
        },
        walletDetails: {
            phoneNumber: buyerData?.phone || ''
        }
    });
    
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');

    // Return reasons
    const returnReasons = [
        'Defective/Damaged Product',
        'Wrong Product Delivered',
        'Product Not as Described',
        'Size/Fit Issues',
        'Quality Issues',
        'Changed Mind',
        'Better Price Available',
        'Other'
    ];

    // Refund method options
    const refundMethods = [
        {
            id: 'original',
            label: 'Original Payment Method',
            description: `Refund to your original ${order?.paymentMethod || 'payment method'}`,
            icon: MdCreditCard,
            available: true
        },
        {
            id: 'bank',
            label: 'Bank Account',
            description: 'Direct transfer to your bank account',
            icon: MdAccountBalance,
            available: true
        },
        {
            id: 'upi',
            label: 'UPI',
            description: 'Refund via UPI ID or phone number',
            icon: MdPhone,
            available: true
        },
        {
            id: 'wallet',
            label: 'Digital Wallet',
            description: 'Refund to Paytm, PhonePe, or Google Pay',
            icon: MdAccountBalanceWallet,
            available: true
        }
    ];

    // Handle form input changes
    const handleInputChange = (field, value) => {
        setReturnData(prev => ({
            ...prev,
            [field]: value
        }));
        setError('');
    };

    // Handle nested object changes (bank details, UPI details, etc.)
    const handleNestedInputChange = (section, field, value) => {
        setReturnData(prev => ({
            ...prev,
            [section]: {
                ...prev[section],
                [field]: value
            }
        }));
        setError('');
    };

    // Handle image upload
    const handleImageUpload = (e) => {
        const files = Array.from(e.target.files);
        if (files.length > 5) {
            setError('Maximum 5 images allowed');
            return;
        }
        
        // In a real app, you would upload to cloud storage
        // For now, we'll just store file names
        const fileNames = files.map(file => file.name);
        setReturnData(prev => ({
            ...prev,
            images: fileNames
        }));
    };

    // Validate refund method details
    const validateRefundDetails = () => {
        switch (returnData.refundMethod) {
            case 'bank':
                if (!returnData.bankDetails.accountNumber.trim()) {
                    return 'Please enter account number';
                }
                if (!returnData.bankDetails.ifscCode.trim()) {
                    return 'Please enter IFSC code';
                }
                if (!returnData.bankDetails.accountHolderName.trim()) {
                    return 'Please enter account holder name';
                }
                if (!returnData.bankDetails.bankName.trim()) {
                    return 'Please enter bank name';
                }
                // Validate account number (basic validation)
                if (returnData.bankDetails.accountNumber.length < 9 || returnData.bankDetails.accountNumber.length > 18) {
                    return 'Account number must be between 9-18 digits';
                }
                // Validate IFSC code
                const ifscRegex = /^[A-Z]{4}0[A-Z0-9]{6}$/;
                if (!ifscRegex.test(returnData.bankDetails.ifscCode)) {
                    return 'Please enter a valid IFSC code';
                }
                break;
                
            case 'upi':
                if (!returnData.upiDetails.upiId.trim() && !returnData.upiDetails.phoneNumber.trim()) {
                    return 'Please enter either UPI ID or phone number';
                }
                if (returnData.upiDetails.upiId && !returnData.upiDetails.upiId.includes('@')) {
                    return 'Please enter a valid UPI ID';
                }
                if (returnData.upiDetails.phoneNumber && returnData.upiDetails.phoneNumber.length !== 10) {
                    return 'Please enter a valid 10-digit phone number';
                }
                break;
                
            case 'wallet':
                if (!returnData.walletDetails.phoneNumber.trim()) {
                    return 'Please enter phone number for wallet refund';
                }
                if (returnData.walletDetails.phoneNumber.length !== 10) {
                    return 'Please enter a valid 10-digit phone number';
                }
                break;
                
            case 'original':
                // No additional validation needed for original payment method
                break;
                
            default:
                return 'Please select a refund method';
        }
        return null;
    };

    // Submit return request
    const submitReturnRequest = async () => {
        try {
            setLoading(true);
            setError('');

            // Basic validation
            if (!returnData.reason) {
                setError('Please select a return reason');
                return;
            }
            
            if (!returnData.description.trim()) {
                setError('Please provide a description');
                return;
            }

            // Validate refund method details
            const refundValidationError = validateRefundDetails();
            if (refundValidationError) {
                setError(refundValidationError);
                return;
            }

            // Create return request data
            const returnRequestData = {
                // Order Information
                orderId: order.id,
                orderNumber: order.orderNumber,
                
                // Product Information (if specific item, otherwise all items)
                items: item ? [item] : order.items,
                itemId: item?.id || null,
                
                // Customer Information
                customerId: user?.uid,
                customerEmail: user?.email,
                customerName: `${buyerData?.firstName} ${buyerData?.lastName}`.trim(),
                customerPhone: buyerData?.phone,
                
                // Return Request Details
                reason: returnData.reason,
                description: returnData.description,
                images: returnData.images,
                
                // Refund Information
                refundMethod: returnData.refundMethod,
                refundDetails: {
                    original: returnData.refundMethod === 'original' ? {
                        paymentMethod: order.paymentMethod,
                        transactionId: order.transactionId || null
                    } : null,
                    
                    bank: returnData.refundMethod === 'bank' ? {
                        accountNumber: returnData.bankDetails.accountNumber,
                        ifscCode: returnData.bankDetails.ifscCode.toUpperCase(),
                        accountHolderName: returnData.bankDetails.accountHolderName,
                        bankName: returnData.bankDetails.bankName
                    } : null,
                    
                    upi: returnData.refundMethod === 'upi' ? {
                        upiId: returnData.upiDetails.upiId || null,
                        phoneNumber: returnData.upiDetails.phoneNumber || null
                    } : null,
                    
                    wallet: returnData.refundMethod === 'wallet' ? {
                        phoneNumber: returnData.walletDetails.phoneNumber,
                        preferredWallet: 'any' // User can specify preference
                    } : null
                },
                
                // Refund Amount
                refundAmount: item 
                    ? (item.price * item.quantity) 
                    : order.totalAmount,
                
                // Status and Timestamps
                status: 'pending', // pending, approved, rejected, processing, completed, refunded
                requestDate: Timestamp.now(),
                
                // Processing Information
                processedBy: null,
                processedDate: null,
                refundProcessedDate: null,
                refundTransactionId: null,
                
                // Additional Info
                deliveryAddress: order.deliveryAddress,
                originalPaymentMethod: order.paymentMethod,
                
                // For tracking
                returnId: `RTN${Date.now()}`,
                createdAt: Timestamp.now(),
                updatedAt: Timestamp.now(),
                
                // Notes and Comments
                adminNotes: '',
                customerNotes: returnData.description
            };

            // Save to Firestore
            await addDoc(collection(firestore, 'returnRequests'), returnRequestData);

            // Create notification for admin/artisan
            const notificationData = {
                type: 'return_request',
                title: '🔄 New Return Request',
                message: `Return request received for order ${order.orderNumber}. Reason: ${returnData.reason}. Refund method: ${returnData.refundMethod}`,
                orderId: order.id,
                returnId: returnRequestData.returnId,
                customerId: user?.uid,
                customerName: returnRequestData.customerName,
                refundAmount: returnRequestData.refundAmount,
                refundMethod: returnData.refundMethod,
                isRead: false,
                createdAt: Timestamp.now(),
                timestamp: new Date().toLocaleString(),
                actionText: 'View Request',
                actionUrl: `/admin/returns/${returnRequestData.returnId}`,
                icon: 'MdAssignmentReturn',
                iconColor: 'text-orange-600',
                bgColor: 'bg-orange-50'
            };

            await addDoc(collection(firestore, 'adminNotifications'), notificationData);

            console.log('✅ Return request submitted successfully');
            
            // Show success and navigate
            alert('Return request submitted successfully! We will review and get back to you within 24 hours. Your refund will be processed to the selected method once approved.');
            navigate('/buyer/orders');

        } catch (error) {
            console.error('❌ Error submitting return request:', error);
            setError('Failed to submit return request. Please try again.');
        } finally {
            setLoading(false);
        }
    };

    if (!order) {
        return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center">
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
                                <MdAssignmentReturn className="w-4 h-4 mr-1" />
                                <TranslateText>Return Request</TranslateText>
                            </span>
                        </nav>
                    </div>

                    {/* Page Header */}
                    <div className="pb-6">
                        <div className="flex items-center justify-between">
                            <div>
                                <h1 className="text-3xl font-bold text-gray-900">
                                    <TranslateText>Return Request</TranslateText>
                                </h1>
                                <p className="text-gray-600 mt-1">
                                    <TranslateText>Request return for order</TranslateText> {order.orderNumber}
                                </p>
                            </div>
                            <button
                                onClick={() => navigate(-1)}
                                className="flex items-center px-4 py-2 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
                            >
                                <MdArrowBack className="w-5 h-5 mr-2" />
                                <TranslateText>Back</TranslateText>
                            </button>
                        </div>
                    </div>
                </div>
            </div>

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* Return Form */}
                    <div className="lg:col-span-2">
                        <div className="bg-white rounded-lg border border-gray-200 p-6">
                            <h2 className="text-xl font-semibold text-gray-900 mb-6">
                                <TranslateText>Return Request Details</TranslateText>
                            </h2>

                            {/* Error Display */}
                            {error && (
                                <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg">
                                    <div className="flex items-center">
                                        <MdErrorOutline className="w-5 h-5 text-red-500 mr-2" />
                                        <p className="text-red-700">{error}</p>
                                    </div>
                                </div>
                            )}

                            <div className="space-y-8">
                                {/* Return Reason */}
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        <TranslateText>Reason for Return</TranslateText> *
                                    </label>
                                    <select
                                        value={returnData.reason}
                                        onChange={(e) => handleInputChange('reason', e.target.value)}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                                    >
                                        <option value="">Select a reason</option>
                                        {returnReasons.map((reason) => (
                                            <option key={reason} value={reason}>
                                                <TranslateText>{reason}</TranslateText>
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                {/* Description */}
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        <TranslateText>Detailed Description</TranslateText> *
                                    </label>
                                    <textarea
                                        rows={4}
                                        value={returnData.description}
                                        onChange={(e) => handleInputChange('description', e.target.value)}
                                        placeholder="Please provide detailed explanation for the return..."
                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                                    />
                                </div>

                                {/* Image Upload */}
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        <TranslateText>Upload Images</TranslateText> (Optional)
                                    </label>
                                    <div className="border-2 border-dashed border-gray-300 rounded-lg p-6 text-center">
                                        <MdCloudUpload className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                                        <p className="text-gray-600 mb-2">
                                            <TranslateText>Upload images to support your return request</TranslateText>
                                        </p>
                                        <input
                                            type="file"
                                            multiple
                                            accept="image/*"
                                            onChange={handleImageUpload}
                                            className="hidden"
                                            id="image-upload"
                                        />
                                        <label
                                            htmlFor="image-upload"
                                            className="cursor-pointer px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition-colors"
                                        >
                                            <TranslateText>Choose Images</TranslateText>
                                        </label>
                                        <p className="text-xs text-gray-500 mt-2">
                                            <TranslateText>Maximum 5 images, each up to 5MB</TranslateText>
                                        </p>
                                    </div>
                                    
                                    {returnData.images.length > 0 && (
                                        <div className="mt-4">
                                            <p className="text-sm font-medium text-gray-700 mb-2">
                                                <TranslateText>Selected Images:</TranslateText>
                                            </p>
                                            <div className="space-y-1">
                                                {returnData.images.map((image, index) => (
                                                    <div key={index} className="flex items-center space-x-2 text-sm text-gray-600">
                                                        <MdCheckCircle className="w-4 h-4 text-green-500" />
                                                        <span>{image}</span>
                                                    </div>
                                                ))}
                                            </div>
                                        </div>
                                    )}
                                </div>

                                {/* Refund Method Selection */}
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-3">
                                        <TranslateText>Select Refund Method</TranslateText> *
                                    </label>
                                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                        {refundMethods.map((method) => {
                                            const IconComponent = method.icon;
                                            return (
                                                <label
                                                    key={method.id}
                                                    className={`relative flex items-start p-4 border rounded-lg cursor-pointer transition-colors ${
                                                        returnData.refundMethod === method.id
                                                            ? 'border-blue-500 bg-blue-50'
                                                            : 'border-gray-300 hover:bg-gray-50'
                                                    }`}
                                                >
                                                    <input
                                                        type="radio"
                                                        name="refundMethod"
                                                        value={method.id}
                                                        checked={returnData.refundMethod === method.id}
                                                        onChange={(e) => handleInputChange('refundMethod', e.target.value)}
                                                        className="w-4 h-4 text-blue-600 focus:ring-blue-500 border-gray-300 mt-1"
                                                    />
                                                    <div className="ml-3 flex-1">
                                                        <div className="flex items-center space-x-2">
                                                            <IconComponent className="w-5 h-5 text-gray-600" />
                                                            <span className="font-medium text-gray-900">
                                                                <TranslateText>{method.label}</TranslateText>
                                                            </span>
                                                        </div>
                                                        <p className="text-sm text-gray-600 mt-1">
                                                            <TranslateText>{method.description}</TranslateText>
                                                        </p>
                                                    </div>
                                                </label>
                                            );
                                        })}
                                    </div>
                                </div>

                                {/* Refund Method Details */}
                                {returnData.refundMethod === 'bank' && (
                                    <div className="bg-gray-50 p-4 rounded-lg">
                                        <h4 className="font-medium text-gray-900 mb-4">
                                            <TranslateText>Bank Account Details</TranslateText>
                                        </h4>
                                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                            <div>
                                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                                    <TranslateText>Account Number</TranslateText> *
                                                </label>
                                                <input
                                                    type="text"
                                                    value={returnData.bankDetails.accountNumber}
                                                    onChange={(e) => handleNestedInputChange('bankDetails', 'accountNumber', e.target.value)}
                                                    placeholder="Enter account number"
                                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                                />
                                            </div>
                                            <div>
                                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                                    <TranslateText>IFSC Code</TranslateText> *
                                                </label>
                                                <input
                                                    type="text"
                                                    value={returnData.bankDetails.ifscCode}
                                                    onChange={(e) => handleNestedInputChange('bankDetails', 'ifscCode', e.target.value.toUpperCase())}
                                                    placeholder="Enter IFSC code"
                                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                                />
                                            </div>
                                            <div>
                                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                                    <TranslateText>Account Holder Name</TranslateText> *
                                                </label>
                                                <input
                                                    type="text"
                                                    value={returnData.bankDetails.accountHolderName}
                                                    onChange={(e) => handleNestedInputChange('bankDetails', 'accountHolderName', e.target.value)}
                                                    placeholder="Enter account holder name"
                                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                                />
                                            </div>
                                            <div>
                                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                                    <TranslateText>Bank Name</TranslateText> *
                                                </label>
                                                <input
                                                    type="text"
                                                    value={returnData.bankDetails.bankName}
                                                    onChange={(e) => handleNestedInputChange('bankDetails', 'bankName', e.target.value)}
                                                    placeholder="Enter bank name"
                                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                                />
                                            </div>
                                        </div>
                                    </div>
                                )}

                                {returnData.refundMethod === 'upi' && (
                                    <div className="bg-gray-50 p-4 rounded-lg">
                                        <h4 className="font-medium text-gray-900 mb-4">
                                            <TranslateText>UPI Details</TranslateText>
                                        </h4>
                                        <div className="space-y-4">
                                            <div>
                                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                                    <TranslateText>UPI ID</TranslateText>
                                                </label>
                                                <input
                                                    type="text"
                                                    value={returnData.upiDetails.upiId}
                                                    onChange={(e) => handleNestedInputChange('upiDetails', 'upiId', e.target.value)}
                                                    placeholder="example@paytm or example@phonepe"
                                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                                />
                                            </div>
                                            <div className="text-center text-gray-500 text-sm">
                                                <TranslateText>OR</TranslateText>
                                            </div>
                                            <div>
                                                <label className="block text-sm font-medium text-gray-700 mb-1">
                                                    <TranslateText>Phone Number</TranslateText>
                                                </label>
                                                <input
                                                    type="tel"
                                                    value={returnData.upiDetails.phoneNumber}
                                                    onChange={(e) => handleNestedInputChange('upiDetails', 'phoneNumber', e.target.value)}
                                                    placeholder="Enter 10-digit phone number"
                                                    maxLength="10"
                                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                                />
                                            </div>
                                        </div>
                                    </div>
                                )}

                                {returnData.refundMethod === 'wallet' && (
                                    <div className="bg-gray-50 p-4 rounded-lg">
                                        <h4 className="font-medium text-gray-900 mb-4">
                                            <TranslateText>Digital Wallet Details</TranslateText>
                                        </h4>
                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-1">
                                                <TranslateText>Phone Number</TranslateText> *
                                            </label>
                                            <input
                                                type="tel"
                                                value={returnData.walletDetails.phoneNumber}
                                                onChange={(e) => handleNestedInputChange('walletDetails', 'phoneNumber', e.target.value)}
                                                placeholder="Enter 10-digit phone number"
                                                maxLength="10"
                                                className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                                            />
                                            <p className="text-sm text-gray-600 mt-2">
                                                <TranslateText>We'll send refund to Paytm, PhonePe, or Google Pay linked to this number</TranslateText>
                                            </p>
                                        </div>
                                    </div>
                                )}

                                {returnData.refundMethod === 'original' && (
                                    <div className="bg-green-50 p-4 rounded-lg">
                                        <div className="flex items-center space-x-2">
                                            <MdCheckCircle className="w-5 h-5 text-green-600" />
                                            <p className="text-green-800 font-medium">
                                                <TranslateText>Refund will be processed to your original payment method</TranslateText>
                                            </p>
                                        </div>
                                        <p className="text-green-700 text-sm mt-2">
                                            <TranslateText>Original Payment Method:</TranslateText> {order.paymentMethod}
                                        </p>
                                        <p className="text-green-700 text-sm">
                                            <TranslateText>Processing time: 3-7 business days</TranslateText>
                                        </p>
                                    </div>
                                )}
                            </div>

                            {/* Submit Button */}
                            <div className="mt-8 pt-6 border-t border-gray-200">
                                <div className="flex justify-end space-x-4">
                                    <button
                                        onClick={() => navigate(-1)}
                                        className="px-6 py-3 bg-gray-200 hover:bg-gray-300 text-gray-700 rounded-lg font-medium transition-colors"
                                    >
                                        <TranslateText>Cancel</TranslateText>
                                    </button>
                                    <button
                                        onClick={submitReturnRequest}
                                        disabled={loading}
                                        className="px-6 py-3 bg-orange-600 hover:bg-orange-700 text-white rounded-lg font-medium transition-colors disabled:opacity-50 flex items-center"
                                    >
                                        {loading && <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2"></div>}
                                        <MdAssignmentReturn className="mr-2" />
                                        <TranslateText>Submit Return Request</TranslateText>
                                    </button>
                                </div>
                            </div>
                        </div>
                    </div>

                    {/* Order Summary */}
                    <div className="lg:col-span-1">
                        <div className="bg-white rounded-lg border border-gray-200 p-6">
                            <h3 className="text-lg font-semibold text-gray-900 mb-4">
                                <TranslateText>Order Summary</TranslateText>
                            </h3>
                            
                            <div className="space-y-4">
                                <div>
                                    <p className="text-sm font-medium text-gray-500">
                                        <TranslateText>Order Number</TranslateText>
                                    </p>
                                    <p className="text-gray-900">{order.orderNumber}</p>
                                </div>
                                
                                <div>
                                    <p className="text-sm font-medium text-gray-500">
                                        <TranslateText>Order Date</TranslateText>
                                    </p>
                                    <p className="text-gray-900">{new Date(order.date).toLocaleDateString()}</p>
                                </div>

                                <div>
                                    <p className="text-sm font-medium text-gray-500">
                                        <TranslateText>Original Payment Method</TranslateText>
                                    </p>
                                    <p className="text-gray-900">{order.paymentMethod}</p>
                                </div>

                                <div>
                                    <p className="text-sm font-medium text-gray-500">
                                        <TranslateText>Items to Return</TranslateText>
                                    </p>
                                    <div className="space-y-2">
                                        {(item ? [item] : order.items).map((product, index) => (
                                            <div key={index} className="flex items-center space-x-3">
                                                <img
                                                    src={product.image || 'https://via.placeholder.com/40x40?text=Item'}
                                                    alt={product.name}
                                                    className="w-10 h-10 rounded object-cover"
                                                />
                                                <div className="flex-1">
                                                    <p className="text-sm font-medium text-gray-900">{product.name}</p>
                                                    <p className="text-xs text-gray-500">
                                                        ₹{product.price} × {product.quantity}
                                                    </p>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>

                                <div className="border-t pt-4">
                                    <div className="flex justify-between">
                                        <span className="font-medium text-gray-900">
                                            <TranslateText>Refund Amount</TranslateText>
                                        </span>
                                        <span className="font-bold text-green-600">
                                            ₹{(item 
                                                ? (item.price * item.quantity) 
                                                : order.totalAmount
                                            ).toLocaleString()}
                                        </span>
                                    </div>
                                    <div className="mt-2">
                                        <p className="text-sm text-gray-600">
                                            <TranslateText>Refund Method:</TranslateText>{' '}
                                            <span className="font-medium">
                                                {refundMethods.find(m => m.id === returnData.refundMethod)?.label}
                                            </span>
                                        </p>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Return Policy */}
                        <div className="mt-6 bg-blue-50 border border-blue-200 rounded-lg p-4">
                            <h4 className="font-semibold text-blue-900 mb-2">
                                <TranslateText>Return Policy</TranslateText>
                            </h4>
                            <ul className="text-sm text-blue-800 space-y-1">
                                <li>• <TranslateText>7 days return window from delivery</TranslateText></li>
                                <li>• <TranslateText>Items must be in original condition</TranslateText></li>
                                <li>• <TranslateText>Refund within 5-7 business days</TranslateText></li>
                                <li>• <TranslateText>Free return pickup available</TranslateText></li>
                            </ul>
                        </div>

                        {/* Refund Processing Info */}
                        <div className="mt-4 bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                            <h4 className="font-semibold text-yellow-900 mb-2">
                                <TranslateText>Refund Processing Time</TranslateText>
                            </h4>
                            <ul className="text-sm text-yellow-800 space-y-1">
                                <li>• <TranslateText>Bank Transfer: 3-5 business days</TranslateText></li>
                                <li>• <TranslateText>UPI: Instant to 2 hours</TranslateText></li>
                                <li>• <TranslateText>Digital Wallet: Instant to 24 hours</TranslateText></li>
                                <li>• <TranslateText>Original Payment: 5-7 business days</TranslateText></li>
                            </ul>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default ReturnRequest;
