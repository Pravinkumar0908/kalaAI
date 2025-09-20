// src/Buyer-panel/pages/BuyerOrders.jsx
import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useOrders } from '../../context/OrderContext';
import { TranslateText } from '../components/TranslationWrapper';

// React Icons imports
import {
    MdHome,
    MdPerson,
    MdShoppingBag,
    MdSearch,
    MdFilterList,
    MdLocalShipping,
    MdCheckCircle,
    MdCancel,
    MdSchedule,
    MdCreditCard,
    MdLocationOn,
    MdArrowBack,
    MdChat,
    MdStar,
    MdChevronRight,
    MdDescription,
    MdPhone,
    MdEmail,
    MdAssignmentReturn
} from 'react-icons/md';

import { 
    BsCheckCircleFill,
    BsTruck,
    BsShieldCheck 
} from 'react-icons/bs';

const BuyerOrders = () => {
    const navigate = useNavigate();
    const { orderId } = useParams();
    
    // Get data from OrderContext
    const { 
        orders, 
        selectedOrder, 
        setSelectedOrder, 
        loading: ordersLoading,
        authLoading,
        buyerData,
        user,
        getOrderStats,
        refreshOrders,
        createDummyOrders,
        error
    } = useOrders();

    // Local state for filters only
    const [searchTerm, setSearchTerm] = useState('');
    const [filterStatus, setFilterStatus] = useState('all');
    const [filterTime, setFilterTime] = useState('all');

    // Get status style and info
    const getStatusInfo = useCallback((status) => {
        const statusMap = {
            pending: {
                label: 'Order Confirmed',
                color: 'bg-yellow-500',
                textColor: 'text-yellow-700',
                bgColor: 'bg-yellow-50',
                borderColor: 'border-yellow-200',
                icon: MdSchedule,
                description: 'Your order is being processed'
            },
            confirmed: {
                label: 'Ready to Ship',
                color: 'bg-blue-600',
                textColor: 'text-blue-700',
                bgColor: 'bg-blue-50',
                borderColor: 'border-blue-200',
                icon: MdCheckCircle,
                description: 'Your order is ready for shipping'
            },
            shipped: {
                label: 'Shipped',
                color: 'bg-purple-600',
                textColor: 'text-purple-700',
                bgColor: 'bg-purple-50',
                borderColor: 'border-purple-200',
                icon: BsTruck,
                description: 'Your order is on the way'
            },
            delivered: {
                label: 'Delivered',
                color: 'bg-green-600',
                textColor: 'text-green-700',
                bgColor: 'bg-green-50',
                borderColor: 'border-green-200',
                icon: BsCheckCircleFill,
                description: 'Your order has been delivered'
            },
            cancelled: {
                label: 'Cancelled',
                color: 'bg-red-600',
                textColor: 'text-red-700',
                bgColor: 'bg-red-50',
                borderColor: 'border-red-200',
                icon: MdCancel,
                description: 'This order was cancelled'
            }
        };
        return statusMap[status] || statusMap.pending;
    }, []);

    // Check if return is available (within 7 days of delivery)
    const isReturnAvailable = (order) => {
        if (order.status !== 'delivered') return false;
        const deliveryDate = new Date(order.actualDelivery || order.date);
        const currentDate = new Date();
        const daysDiff = Math.floor((currentDate - deliveryDate) / (1000 * 60 * 60 * 24));
        return daysDiff <= 7;
    };

    // Check if review is available and not already reviewed
    const isReviewAvailable = (order, item) => {
        if (order.status !== 'delivered') return false;
        // Check if already reviewed (you can add this logic based on your review tracking)
        return !item.isReviewed;
    };

    // Handle return request
    const handleReturnRequest = (order, item) => {
        navigate(`/buyer/return-request`, { 
            state: { 
                order: order,
                item: item 
            }
        });
    };

    // Handle review
    const handleWriteReview = (order, item) => {
        navigate(`/buyer/write-review`, { 
            state: { 
                order: order,
                item: item 
            }
        });
    };

    // Filter orders
    const filteredOrders = useMemo(() => {
        return orders.filter(order => {
            const matchesSearch = order.orderNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
                                order.items.some(item => item.name?.toLowerCase().includes(searchTerm.toLowerCase()));
            
            const matchesStatus = filterStatus === 'all' || order.status === filterStatus;
            
            const orderDate = new Date(order.date);
            const now = new Date();
            const daysDiff = Math.floor((now - orderDate) / (1000 * 60 * 60 * 24));
            
            let matchesTime = true;
            switch (filterTime) {
                case 'last30':
                    matchesTime = daysDiff <= 30;
                    break;
                case 'last3months':
                    matchesTime = daysDiff <= 90;
                    break;
                case 'last6months':
                    matchesTime = daysDiff <= 180;
                    break;
                case 'lastyear':
                    matchesTime = daysDiff <= 365;
                    break;
                default:
                    matchesTime = true;
            }
            
            return matchesSearch && matchesStatus && matchesTime;
        });
    }, [orders, searchTerm, filterStatus, filterTime]);

    // Get order stats
    const orderStats = useMemo(() => getOrderStats(), [getOrderStats]);

    // Handle order selection
    const handleOrderClick = useCallback((order) => {
        setSelectedOrder(order);
        navigate(`/buyer/orders/${order.id}`);
    }, [navigate, setSelectedOrder]);

    // Format date
    const formatDate = useCallback((dateString) => {
        const date = new Date(dateString);
        return date.toLocaleDateString('en-IN', {
            day: '2-digit',
            month: 'short',
            year: 'numeric'
        });
    }, []);

    // Handle specific order ID from URL
    useEffect(() => {
        if (orderId && orders.length > 0) {
            const order = orders.find(o => o.id === orderId);
            if (order) {
                setSelectedOrder(order);
            }
        }
    }, [orderId, orders, setSelectedOrder]);

    // Loading state
    if (authLoading || (ordersLoading && !orders.length)) {
        return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-blue-600 mx-auto mb-4"></div>
                    <p className="text-gray-600 text-lg">
                        <TranslateText>Loading your orders...</TranslateText>
                    </p>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-white">
            {/* Error Display */}
            {error && (
                <div className="bg-red-50 border-l-4 border-red-400 p-4 mx-4 mt-4">
                    <div className="flex">
                        <div className="flex-shrink-0">
                            <MdCancel className="h-5 w-5 text-red-400" />
                        </div>
                        <div className="ml-3">
                            <p className="text-sm text-red-700">
                                <strong><TranslateText>Error:</TranslateText></strong> {error}
                            </p>
                        </div>
                    </div>
                </div>
            )}

            {/* Header with Breadcrumb */}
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
                                onClick={() => navigate('/buyer/profile')}
                                className="text-blue-600 hover:text-blue-800 flex items-center transition-colors"
                            >
                                <MdPerson className="w-4 h-4 mr-1" />
                                <TranslateText>My Account</TranslateText>
                            </button>
                            <MdChevronRight className="w-4 h-4 text-gray-400" />
                            <span className="text-gray-900 font-medium flex items-center">
                                <MdShoppingBag className="w-4 h-4 mr-1" />
                                <TranslateText>My Orders</TranslateText>
                            </span>
                            {selectedOrder && (
                                <>
                                    <MdChevronRight className="w-4 h-4 text-gray-400" />
                                    <span className="text-gray-600 text-xs">
                                        {selectedOrder.orderNumber}
                                    </span>
                                </>
                            )}
                        </nav>
                    </div>

                    {/* Page Header */}
                    <div className="pb-6">
                        <div className="flex justify-between items-center">
                            <div>
                                <h1 className="text-3xl font-bold text-gray-900">
                                    <TranslateText>My Orders</TranslateText>
                                </h1>
                                <p className="text-gray-600 mt-1">
                                    <TranslateText>Track, manage and review your orders</TranslateText>
                                </p>
                            </div>
                            {selectedOrder && (
                                <button
                                    onClick={() => {
                                        setSelectedOrder(null);
                                        navigate('/buyer/orders');
                                    }}
                                    className="flex items-center px-4 py-2 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
                                >
                                    <MdArrowBack className="w-5 h-5 mr-2" />
                                    <TranslateText>Back to Orders</TranslateText>
                                </button>
                            )}
                        </div>
                    </div>
                </div>
            </div>

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
                    {/* Left Sidebar - Filters */}
                    <div className="lg:col-span-1">
                        <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
                            {/* Filter Header */}
                            <div className="p-4 bg-blue-50 border-b border-gray-200">
                                <div className="flex items-center justify-between">
                                    <h2 className="text-lg font-semibold text-gray-900">
                                        <TranslateText>Filters</TranslateText>
                                    </h2>
                                    <MdFilterList className="w-5 h-5 text-blue-600" />
                                </div>
                            </div>

                            <div className="p-4 space-y-6">
                                {/* Search */}
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        <TranslateText>Search Orders</TranslateText>
                                    </label>
                                    <div className="relative">
                                        <MdSearch className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                                        <input
                                            type="text"
                                            placeholder="Search by order ID or product"
                                            value={searchTerm}
                                            onChange={(e) => setSearchTerm(e.target.value)}
                                            className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                                        />
                                    </div>
                                </div>

                                {/* Order Status Filter */}
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-3">
                                        <TranslateText>Order Status</TranslateText>
                                    </label>
                                    <div className="space-y-2">
                                        {[
                                            { value: 'all', label: 'All Orders', count: orderStats.total },
                                            { value: 'pending', label: 'Pending', count: orderStats.pending },
                                            { value: 'confirmed', label: 'Confirmed', count: orderStats.confirmed },
                                            { value: 'shipped', label: 'Shipped', count: orderStats.shipped },
                                            { value: 'delivered', label: 'Delivered', count: orderStats.delivered },
                                            { value: 'cancelled', label: 'Cancelled', count: orderStats.cancelled }
                                        ].map((status) => (
                                            <label key={status.value} className="flex items-center cursor-pointer hover:bg-gray-50 p-2 rounded">
                                                <input
                                                    type="radio"
                                                    name="status"
                                                    value={status.value}
                                                    checked={filterStatus === status.value}
                                                    onChange={(e) => setFilterStatus(e.target.value)}
                                                    className="w-4 h-4 text-blue-600 focus:ring-blue-500 border-gray-300"
                                                />
                                                <span className="ml-3 text-gray-700 flex-1">
                                                    <TranslateText>{status.label}</TranslateText>
                                                </span>
                                                <span className="text-sm text-gray-500 bg-gray-100 px-2 py-1 rounded-full">
                                                    {status.count}
                                                </span>
                                            </label>
                                        ))}
                                    </div>
                                </div>

                                {/* Time Filter */}
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                        <TranslateText>Order Time</TranslateText>
                                    </label>
                                    <select
                                        value={filterTime}
                                        onChange={(e) => setFilterTime(e.target.value)}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                                    >
                                        <option value="all"><TranslateText>All Time</TranslateText></option>
                                        <option value="last30"><TranslateText>Last 30 Days</TranslateText></option>
                                        <option value="last3months"><TranslateText>Last 3 Months</TranslateText></option>
                                        <option value="last6months"><TranslateText>Last 6 Months</TranslateText></option>
                                        <option value="lastyear"><TranslateText>Last Year</TranslateText></option>
                                    </select>
                                </div>

                                {/* Clear Filters */}
                                <button
                                    onClick={() => {
                                        setSearchTerm('');
                                        setFilterStatus('all');
                                        setFilterTime('all');
                                    }}
                                    className="w-full px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg font-medium transition-colors"
                                >
                                    <TranslateText>Clear All Filters</TranslateText>
                                </button>
                            </div>
                        </div>
                    </div>

                    {/* Main Content */}
                    <div className="lg:col-span-3">
                        {!selectedOrder ? (
                            /* Orders List */
                            <div className="space-y-6">
                                {/* Orders Summary */}
                                <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
                                    {[
                                        { label: 'Total', count: orderStats.total, color: 'bg-gray-600', bgColor: 'bg-gray-50' },
                                        { label: 'Pending', count: orderStats.pending, color: 'bg-yellow-500', bgColor: 'bg-yellow-50' },
                                        { label: 'Shipped', count: orderStats.shipped, color: 'bg-purple-600', bgColor: 'bg-purple-50' },
                                        { label: 'Delivered', count: orderStats.delivered, color: 'bg-green-600', bgColor: 'bg-green-50' },
                                        { label: 'Cancelled', count: orderStats.cancelled, color: 'bg-red-600', bgColor: 'bg-red-50' }
                                    ].map((stat, index) => (
                                        <div key={index} className={`${stat.bgColor} rounded-lg p-4 border border-gray-200`}>
                                            <div className={`w-10 h-10 ${stat.color} rounded-lg flex items-center justify-center mb-3`}>
                                                <MdShoppingBag className="w-5 h-5 text-white" />
                                            </div>
                                            <p className="text-2xl font-bold text-gray-900">{stat.count}</p>
                                            <p className="text-sm text-gray-600">
                                                <TranslateText>{stat.label}</TranslateText>
                                            </p>
                                        </div>
                                    ))}
                                </div>

                                {/* Orders List */}
                                <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
                                    <div className="p-6 border-b border-gray-200">
                                        <div className="flex items-center justify-between">
                                            <h2 className="text-xl font-semibold text-gray-900">
                                                <TranslateText>Orders</TranslateText> ({filteredOrders.length})
                                            </h2>
                                            <div className="text-sm text-gray-600">
                                                <TranslateText>Showing</TranslateText> {filteredOrders.length} <TranslateText>of</TranslateText> {orders.length} <TranslateText>orders</TranslateText>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="divide-y divide-gray-200">
                                        {filteredOrders.length > 0 ? filteredOrders.map((order) => {
                                            const statusInfo = getStatusInfo(order.status);
                                            const StatusIcon = statusInfo.icon;
                                            
                                            return (
                                                <div
                                                    key={order.id}
                                                    onClick={() => handleOrderClick(order)}
                                                    className="p-6 hover:bg-gray-50 cursor-pointer transition-colors"
                                                >
                                                    <div className="flex items-center justify-between mb-4">
                                                        <div className="flex items-center space-x-4">
                                                            <div className={`w-12 h-12 ${statusInfo.color} rounded-lg flex items-center justify-center`}>
                                                                <StatusIcon className="w-6 h-6 text-white" />
                                                            </div>
                                                            <div>
                                                                <h3 className="font-semibold text-gray-900 text-lg">{order.orderNumber}</h3>
                                                                <p className="text-gray-600">
                                                                    <TranslateText>Ordered on</TranslateText> {formatDate(order.date)}
                                                                </p>
                                                            </div>
                                                        </div>
                                                        <div className="text-right">
                                                            <p className="text-xl font-bold text-gray-900">₹{order.totalAmount.toLocaleString()}</p>
                                                            <span className={`inline-block px-3 py-1 rounded-full text-sm font-medium ${statusInfo.bgColor} ${statusInfo.textColor} border ${statusInfo.borderColor}`}>
                                                                <TranslateText>{statusInfo.label}</TranslateText>
                                                            </span>
                                                        </div>
                                                    </div>

                                                    <div className="flex items-center space-x-6 mb-4">
                                                        <div className="flex -space-x-2">
                                                            {order.items.slice(0, 3).map((item, idx) => (
                                                                <img
                                                                    key={idx}
                                                                    src={item.images || 'https://via.placeholder.com/50x50?text=Item'}
                                                                    alt={item.name}
                                                                    className="w-12 h-12 rounded-lg border-2 border-white shadow-md object-cover"
                                                                />
                                                            ))}
                                                            {order.items.length > 3 && (
                                                                <div className="w-12 h-12 bg-gray-100 rounded-lg border-2 border-white shadow-md flex items-center justify-center text-sm font-medium text-gray-600">
                                                                    +{order.items.length - 3}
                                                                </div>
                                                            )}
                                                        </div>
                                                        <div>
                                                            <p className="font-medium text-gray-900">
                                                                {order.items.length} <TranslateText>item</TranslateText>{order.items.length > 1 ? <TranslateText>s</TranslateText> : ''}
                                                            </p>
                                                            <p className="text-sm text-gray-600">
                                                                <TranslateText>{statusInfo.description}</TranslateText>
                                                            </p>
                                                        </div>
                                                    </div>

                                                    <div className="flex items-center justify-between pt-4 border-t border-gray-200">
                                                        <div className="flex items-center space-x-4">
                                                            {order.status === 'shipped' && order.trackingId && (
                                                                <button className="text-blue-600 hover:text-blue-800 font-medium text-sm">
                                                                    <TranslateText>Track Order</TranslateText>
                                                                </button>
                                                            )}
                                                            {order.status === 'delivered' && (
                                                                <>
                                                                    <button className="text-green-600 hover:text-green-800 font-medium text-sm">
                                                                        <TranslateText>Rate & Review</TranslateText>
                                                                    </button>
                                                                    {isReturnAvailable(order) && (
                                                                        <button className="text-orange-600 hover:text-orange-800 font-medium text-sm">
                                                                            <TranslateText>Return Items</TranslateText>
                                                                        </button>
                                                                    )}
                                                                </>
                                                            )}
                                                            {order.status === 'pending' && (
                                                                <button className="text-red-600 hover:text-red-800 font-medium text-sm">
                                                                    <TranslateText>Cancel Order</TranslateText>
                                                                </button>
                                                            )}
                                                        </div>
                                                        <button className="flex items-center text-blue-600 hover:text-blue-800 font-medium text-sm">
                                                            <TranslateText>View Details</TranslateText>
                                                            <MdChevronRight className="w-4 h-4 ml-1" />
                                                        </button>
                                                    </div>
                                                </div>
                                            );
                                        }) : (
                                            <div className="p-16 text-center">
                                                <MdShoppingBag className="w-20 h-20 text-gray-400 mx-auto mb-6" />
                                                <h3 className="text-xl font-semibold text-gray-900 mb-2">
                                                    <TranslateText>No Orders Found</TranslateText>
                                                </h3>
                                                <p className="text-gray-600 mb-6">
                                                    {orders.length === 0 
                                                        ? <TranslateText>You haven't placed any orders yet</TranslateText>
                                                        : <TranslateText>Try adjusting your filters or search terms</TranslateText>
                                                    }
                                                </p>
                                                {orders.length === 0 ? (
                                                    <div className="flex justify-center space-x-4">
                                                        <button
                                                            onClick={() => navigate('/buyer')}
                                                            className="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition-colors"
                                                        >
                                                            <TranslateText>Start Shopping</TranslateText>
                                                        </button>
                                                        <button
                                                            onClick={() => createDummyOrders(buyerData?.buyerId || user?.uid, user?.uid, user?.email)}
                                                            className="px-6 py-3 bg-green-600 hover:bg-green-700 text-white rounded-lg font-medium transition-colors"
                                                        >
                                                            <TranslateText>Create Test Orders</TranslateText>
                                                        </button>
                                                    </div>
                                                ) : (
                                                    <button
                                                        onClick={() => {
                                                            setSearchTerm('');
                                                            setFilterStatus('all');
                                                            setFilterTime('all');
                                                        }}
                                                        className="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition-colors"
                                                    >
                                                        <TranslateText>Clear Filters</TranslateText>
                                                    </button>
                                                )}
                                            </div>
                                        )}
                                    </div>
                                </div>
                            </div>
                        ) : (
                            /* Order Details */
                            <div className="space-y-6">
                                {/* Order Header */}
                                <div className="bg-white rounded-lg border border-gray-200 p-6">
                                    <div className="flex items-center justify-between mb-6">
                                        <div>
                                            <h1 className="text-3xl font-bold text-gray-900 mb-2">{selectedOrder.orderNumber}</h1>
                                            <p className="text-gray-600">
                                                <TranslateText>Ordered on</TranslateText> {formatDate(selectedOrder.date)}
                                            </p>
                                        </div>
                                        <div className="text-right">
                                            <p className="text-3xl font-bold text-gray-900 mb-2">₹{selectedOrder.totalAmount.toLocaleString()}</p>
                                            <span className={`inline-block px-4 py-2 rounded-lg text-sm font-medium ${getStatusInfo(selectedOrder.status).bgColor} ${getStatusInfo(selectedOrder.status).textColor} border ${getStatusInfo(selectedOrder.status).borderColor}`}>
                                                <TranslateText>{getStatusInfo(selectedOrder.status).label}</TranslateText>
                                            </span>
                                        </div>
                                    </div>

                                    {/* Order Progress */}
                                    <div className="mb-8">
                                        <div className="flex items-center justify-between mb-4">
                                            {['pending', 'confirmed', 'shipped', 'delivered'].map((status, index) => {
                                                const isActive = ['pending', 'confirmed', 'shipped', 'delivered'].indexOf(selectedOrder.status) >= index;
                                                const isCurrent = selectedOrder.status === status;
                                                const statusInfo = getStatusInfo(status);
                                                const StatusIcon = statusInfo.icon;
                                                
                                                return (
                                                    <div key={status} className="flex flex-col items-center">
                                                        <div className={`w-12 h-12 rounded-full flex items-center justify-center mb-2 ${
                                                            isActive ? statusInfo.color : 'bg-gray-200'
                                                        } ${isCurrent ? 'ring-4 ring-blue-100' : ''}`}>
                                                            <StatusIcon className={`text-lg ${isActive ? 'text-white' : 'text-gray-400'}`} />
                                                        </div>
                                                        <p className={`text-xs font-medium ${isActive ? 'text-gray-900' : 'text-gray-400'}`}>
                                                            <TranslateText>{statusInfo.label}</TranslateText>
                                                        </p>
                                                    </div>
                                                );
                                            })}
                                        </div>
                                        <div className="relative">
                                            <div className="absolute top-0 left-0 w-full h-1 bg-gray-200 rounded-full"></div>
                                            <div 
                                                className="absolute top-0 left-0 h-1 bg-blue-600 rounded-full transition-all duration-500"
                                                style={{ width: `${(['pending', 'confirmed', 'shipped', 'delivered'].indexOf(selectedOrder.status) + 1) * 25}%` }}
                                            ></div>
                                        </div>
                                    </div>

                                    {/* Action Buttons */}
                                    <div className="flex flex-wrap gap-4">
                                        {selectedOrder.status === 'shipped' && selectedOrder.trackingId && (
                                            <button className="flex items-center px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition-colors">
                                                <BsTruck className="mr-2" />
                                                <TranslateText>Track Order</TranslateText>
                                            </button>
                                        )}
                                        {selectedOrder.status === 'delivered' && (
                                            <>
                                                <button 
                                                    onClick={() => handleWriteReview(selectedOrder, null)}
                                                    className="flex items-center px-6 py-3 bg-green-600 hover:bg-green-700 text-white rounded-lg font-medium transition-colors"
                                                >
                                                    <MdStar className="mr-2" />
                                                    <TranslateText>Rate & Review</TranslateText>
                                                </button>
                                                {isReturnAvailable(selectedOrder) && (
                                                    <button 
                                                        onClick={() => handleReturnRequest(selectedOrder, null)}
                                                        className="flex items-center px-6 py-3 bg-orange-600 hover:bg-orange-700 text-white rounded-lg font-medium transition-colors"
                                                    >
                                                        <MdAssignmentReturn className="mr-2" />
                                                        <TranslateText>Return Items</TranslateText>
                                                    </button>
                                                )}
                                            </>
                                        )}
                                        <button className="flex items-center px-6 py-3 bg-gray-600 hover:bg-gray-700 text-white rounded-lg font-medium transition-colors">
                                            <MdDescription className="mr-2" />
                                            <TranslateText>Download Invoice</TranslateText>
                                        </button>
                                        <button className="flex items-center px-6 py-3 bg-purple-600 hover:bg-purple-700 text-white rounded-lg font-medium transition-colors">
                                            <MdChat className="mr-2" />
                                            <TranslateText>Contact Support</TranslateText>
                                        </button>
                                    </div>
                                </div>

                                {/* Order Items */}
                                <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
                                    <div className="p-6 border-b border-gray-200">
                                        <h2 className="text-xl font-semibold text-gray-900">
                                            <TranslateText>Order Items</TranslateText> ({selectedOrder.items.length})
                                        </h2>
                                    </div>
                                    <div className="divide-y divide-gray-200">
                                        {selectedOrder.items.map((item, index) => (
                                            <div key={index} className="p-6 flex items-center space-x-6">
                                                <img
                                                    src={item.image || 'https://via.placeholder.com/80x80?text=Item'}
                                                    alt={item.name}
                                                    className="w-20 h-20 rounded-lg object-cover border border-gray-200"
                                                />
                                                <div className="flex-1">
                                                    <h3 className="font-semibold text-gray-900 text-lg mb-1">{item.name}</h3>
                                                    <p className="text-gray-600 mb-2">
                                                        <TranslateText>Sold by:</TranslateText> {item.seller || 'Gudha Crafts'}
                                                    </p>
                                                    <div className="flex items-center space-x-4">
                                                        <span className="text-lg font-medium text-gray-900">₹{item.price?.toLocaleString()}</span>
                                                        <span className="text-gray-600">
                                                            <TranslateText>Qty:</TranslateText> {item.quantity}
                                                        </span>
                                                    </div>
                                                </div>
                                                <div className="text-right">
                                                    <p className="text-xl font-bold text-gray-900">₹{((item.price || 0) * (item.quantity || 1)).toLocaleString()}</p>
                                                    {selectedOrder.status === 'delivered' && (
                                                        <div className="mt-2 space-y-1">
                                                            {isReviewAvailable(selectedOrder, item) && (
                                                                <button 
                                                                    onClick={() => handleWriteReview(selectedOrder, item)}
                                                                    className="block text-green-600 hover:text-green-800 font-medium text-sm"
                                                                >
                                                                    <TranslateText>Write Review</TranslateText>
                                                                </button>
                                                            )}
                                                            {isReturnAvailable(selectedOrder) && (
                                                                <button 
                                                                    onClick={() => handleReturnRequest(selectedOrder, item)}
                                                                    className="block text-orange-600 hover:text-orange-800 font-medium text-sm"
                                                                >
                                                                    <TranslateText>Return Item</TranslateText>
                                                                </button>
                                                            )}
                                                        </div>
                                                    )}
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                </div>

                                {/* Order Information Grid */}
                                <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                                    {/* Delivery Information */}
                                    <div className="bg-white rounded-lg border border-gray-200 p-6">
                                        <div className="flex items-center space-x-3 mb-6">
                                            <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
                                                <MdLocationOn className="w-6 h-6 text-green-600" />
                                            </div>
                                            <h3 className="text-xl font-semibold text-gray-900">
                                                <TranslateText>Delivery Information</TranslateText>
                                            </h3>
                                        </div>
                                        <div className="space-y-4">
                                            <div>
                                                <p className="text-sm font-medium text-gray-500 mb-1">
                                                    <TranslateText>Delivery Address</TranslateText>
                                                </p>
                                                <p className="text-gray-900">
                                                    {selectedOrder.deliveryAddress?.address || 
                                                     `${buyerData?.firstName} ${buyerData?.lastName}, ${buyerData?.address}, ${buyerData?.city}, ${buyerData?.state} - ${buyerData?.pincode}`}
                                                </p>
                                            </div>
                                            {selectedOrder.trackingId && (
                                                <div>
                                                    <p className="text-sm font-medium text-gray-500 mb-1">
                                                        <TranslateText>Tracking ID</TranslateText>
                                                    </p>
                                                    <p className="text-gray-900 font-mono">{selectedOrder.trackingId}</p>
                                                </div>
                                            )}
                                            <div>
                                                <p className="text-sm font-medium text-gray-500 mb-1">
                                                    {selectedOrder.status === 'delivered' ? 
                                                        <TranslateText>Delivered On</TranslateText> : 
                                                        <TranslateText>Expected Delivery</TranslateText>
                                                    }
                                                </p>
                                                <p className="text-gray-900">
                                                    {formatDate(selectedOrder.actualDelivery || selectedOrder.estimatedDelivery || new Date(Date.now() + 7 * 24 * 60 * 60 * 1000))}
                                                </p>
                                            </div>
                                        </div>
                                    </div>

                                    {/* Payment Information */}
                                    <div className="bg-white rounded-lg border border-gray-200 p-6">
                                        <div className="flex items-center space-x-3 mb-6">
                                            <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                                                <MdCreditCard className="w-6 h-6 text-blue-600" />
                                            </div>
                                            <h3 className="text-xl font-semibold text-gray-900">
                                                <TranslateText>Payment Information</TranslateText>
                                            </h3>
                                        </div>
                                        <div className="space-y-4">
                                            <div className="flex justify-between">
                                                <span className="text-gray-600"><TranslateText>Subtotal</TranslateText></span>
                                                <span className="text-gray-900">₹{selectedOrder.subtotal.toLocaleString()}</span>
                                            </div>
                                            <div className="flex justify-between">
                                                <span className="text-gray-600"><TranslateText>Delivery Charges</TranslateText></span>
                                                <span className="text-gray-900">₹{selectedOrder.deliveryCharges}</span>
                                            </div>
                                            {selectedOrder.discount > 0 && (
                                                <div className="flex justify-between text-green-600">
                                                    <span><TranslateText>Discount</TranslateText></span>
                                                    <span>-₹{selectedOrder.discount.toLocaleString()}</span>
                                                </div>
                                            )}
                                            <div className="border-t border-gray-200 pt-4">
                                                <div className="flex justify-between">
                                                    <span className="text-lg font-semibold text-gray-900">
                                                        <TranslateText>Total Amount</TranslateText>
                                                    </span>
                                                    <span className="text-lg font-bold text-gray-900">₹{selectedOrder.totalAmount.toLocaleString()}</span>
                                                </div>
                                            </div>
                                            <div className="mt-4">
                                                <p className="text-sm font-medium text-gray-500 mb-1">
                                                    <TranslateText>Payment Method</TranslateText>
                                                </p>
                                                <p className="text-gray-900">{selectedOrder.paymentMethod}</p>
                                            </div>
                                            <div>
                                                <p className="text-sm font-medium text-gray-500 mb-1">
                                                    <TranslateText>Payment Status</TranslateText>
                                                </p>
                                                <span className="px-3 py-1 bg-green-50 text-green-700 rounded-full text-sm font-medium border border-green-200">
                                                    <TranslateText>{selectedOrder.paymentStatus}</TranslateText>
                                                </span>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </div>
    );
};

export default BuyerOrders;
