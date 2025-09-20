// src/Buyer-panel/pages/BuyerProfile.jsx
import React, { useState, useCallback, useMemo } from 'react';
import { useNavigate } from 'react-router-dom';
import { signOut } from 'firebase/auth';
import { updateDoc, doc, Timestamp } from 'firebase/firestore';
import { auth, db } from '../../config/firebase';
import { useOrders } from '../../context/OrderContext';
import { TranslateText } from '../components/TranslationWrapper';

// Icons import
import {
    UserIcon,
    EnvelopeIcon,
    PhoneIcon,
    MapPinIcon,
    CameraIcon,
    PencilIcon,
    ShoppingBagIcon,
    TruckIcon,
    CheckCircleIcon,
    XCircleIcon,
    ClockIcon,
    StarIcon,
    HeartIcon,
    CreditCardIcon,
    BanknotesIcon,
    ChartBarIcon,
    CalendarDaysIcon,
    ArrowRightIcon,
    GiftIcon,
    ArrowLeftIcon,
    Cog6ToothIcon,
    BellIcon,
    ShieldCheckIcon,
    FireIcon,
    SparklesIcon,
    HomeIcon,
    ChevronRightIcon,
    BuildingOfficeIcon,
    IdentificationIcon,
    TagIcon,
    ClipboardDocumentListIcon
} from '@heroicons/react/24/outline';

import {
    HeartIcon as HeartSolidIcon,
    StarIcon as StarSolidIcon,
    CheckCircleIcon as CheckCircleSolidIcon
} from '@heroicons/react/24/solid';

const BuyerProfile = () => {
    const navigate = useNavigate();

    // Get data from OrderContext
    const { 
        orders, 
        loading: ordersLoading, 
        authLoading,
        buyerData, 
        user,
        getOrderStats,
        setSelectedOrder,
        error,
        refreshOrders,
        createDummyOrders 
    } = useOrders();

    // Local state
    const [activeTab, setActiveTab] = useState('overview');
    const [isEditing, setIsEditing] = useState(false);
    const [updating, setUpdating] = useState(false);
    const [formData, setFormData] = useState(buyerData || {});

    // Update formData when buyerData changes
    React.useEffect(() => {
        if (buyerData) {
            setFormData(buyerData);
        }
    }, [buyerData]);

    // Memoized status style function
    const getStatusStyle = useCallback((status) => {
        const statusStyles = {
            pending: {
                bg: 'bg-yellow-500',
                text: 'text-white',
                icon: ClockIcon,
                label: 'Pending',
                lightBg: 'bg-yellow-50',
                lightText: 'text-yellow-700',
                border: 'border-yellow-200'
            },
            confirmed: {
                bg: 'bg-blue-600',
                text: 'text-white',
                icon: CheckCircleIcon,
                label: 'Confirmed',
                lightBg: 'bg-blue-50',
                lightText: 'text-blue-700',
                border: 'border-blue-200'
            },
            shipped: {
                bg: 'bg-purple-600',
                text: 'text-white',
                icon: TruckIcon,
                label: 'Shipped',
                lightBg: 'bg-purple-50',
                lightText: 'text-purple-700',
                border: 'border-purple-200'
            },
            delivered: {
                bg: 'bg-green-600',
                text: 'text-white',
                icon: CheckCircleIcon,
                label: 'Delivered',
                lightBg: 'bg-green-50',
                lightText: 'text-green-700',
                border: 'border-green-200'
            },
            cancelled: {
                bg: 'bg-red-600',
                text: 'text-white',
                icon: XCircleIcon,
                label: 'Cancelled',
                lightBg: 'bg-red-50',
                lightText: 'text-red-700',
                border: 'border-red-200'
            }
        };
        return statusStyles[status] || statusStyles.pending;
    }, []);

    // Handle input change
    const handleInputChange = useCallback((e) => {
        const { name, value } = e.target;
        setFormData(prev => ({
            ...prev,
            [name]: value
        }));
    }, []);

    // Update profile
    const updateProfile = useCallback(async () => {
        if (!user || updating) return;
        
        setUpdating(true);
        try {
            const updatedData = {
                ...formData,
                fullName: `${formData.firstName} ${formData.lastName}`,
                updatedAt: Timestamp.now()
            };

            await updateDoc(doc(db, 'buyers', user.uid), updatedData);
            setIsEditing(false);
            alert('Profile updated successfully!');
            
        } catch (error) {
            console.error('❌ Error updating profile:', error);
            alert('Failed to update profile!');
        } finally {
            setUpdating(false);
        }
    }, [user, updating, formData]);

    // Handle logout
    const handleLogout = useCallback(async () => {
        try {
            await signOut(auth);
            navigate('/login');
        } catch (error) {
            console.error('Logout error:', error);
        }
    }, [navigate]);

    // Handle order click
    const handleOrderClick = useCallback((order) => {
        setSelectedOrder(order);
        navigate(`/buyer/orders/${order.id}`);
    }, [navigate, setSelectedOrder]);

    // Format date
    const formatDate = useCallback((date) => {
        if (!date) return '';
        const d = new Date(date);
        return d.toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric'
        });
    }, []);

    // Get order stats
    const orderStats = useMemo(() => getOrderStats(), [getOrderStats]);

    // Calculate totals from orders
    const totals = useMemo(() => {
        return {
            totalOrders: orders.length,
            totalSpent: orders.reduce((sum, order) => sum + (order.totalAmount || 0), 0)
        };
    }, [orders]);

    // Quick stats with modern design
    const quickStats = useMemo(() => [
        {
            label: 'Total Orders',
            value: totals.totalOrders,
            icon: ShoppingBagIcon,
            color: 'text-blue-600',
            bgColor: 'bg-blue-50',
            iconBg: 'bg-blue-100'
        },
        {
            label: 'Total Spent',
            value: `₹${totals.totalSpent?.toLocaleString() || 0}`,
            icon: BanknotesIcon,
            color: 'text-green-600',
            bgColor: 'bg-green-50',
            iconBg: 'bg-green-100'
        },
        {
            label: 'Loyalty Points',
            value: buyerData?.loyaltyPoints || 850,
            icon: GiftIcon,
            color: 'text-orange-600',
            bgColor: 'bg-orange-50',
            iconBg: 'bg-orange-100'
        },
        {
            label: 'Wishlist Items',
            value: buyerData?.favoriteProducts?.length || 0,
            icon: HeartIcon,
            color: 'text-pink-600',
            bgColor: 'bg-pink-50',
            iconBg: 'bg-pink-100'
        }
    ], [totals, buyerData]);

    const profileInfo = useMemo(() => [
        { 
            label: 'Full Name', 
            value: `${buyerData?.firstName || ''} ${buyerData?.lastName || ''}`, 
            icon: UserIcon, 
            color: 'text-blue-600',
            bgColor: 'bg-blue-100'
        },
        { 
            label: 'Email Address', 
            value: buyerData?.email || 'Not provided', 
            icon: EnvelopeIcon, 
            color: 'text-green-600',
            bgColor: 'bg-green-100'
        },
        { 
            label: 'Phone Number', 
            value: buyerData?.phone || 'Not provided', 
            icon: PhoneIcon, 
            color: 'text-purple-600',
            bgColor: 'bg-purple-100'
        },
        { 
            label: 'Member Since', 
            value: formatDate(buyerData?.createdAt), 
            icon: CalendarDaysIcon, 
            color: 'text-orange-600',
            bgColor: 'bg-orange-100'
        }
    ], [buyerData, formatDate]);

    const tabs = useMemo(() => [
        { id: 'overview', label: 'Overview', icon: ChartBarIcon },
        { id: 'profile', label: 'Profile', icon: UserIcon },
        { id: 'orders', label: 'Orders', icon: ShoppingBagIcon },
        { id: 'favorites', label: 'Wishlist', icon: HeartIcon },
        { id: 'analytics', label: 'Analytics', icon: ChartBarIcon }
    ], []);

    // Show loading
    if (authLoading || (ordersLoading && !orders.length)) {
        return (
            <div className="min-h-screen bg-gray-50 flex items-center justify-center">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-16 w-16 border-b-2 border-blue-600 mx-auto mb-4"></div>
                    <p className="text-gray-600 text-lg">
                        <TranslateText>Loading your profile...</TranslateText>
                    </p>
                </div>
            </div>
        );
    }

    // Redirect if not authenticated
    if (!user) {
        navigate('/login');
        return null;
    }

    return (
        <div className="min-h-screen bg-white">
            {/* Error Display */}
            {error && (
                <div className="bg-red-50 border-l-4 border-red-400 p-4 mx-4 mt-4">
                    <div className="flex">
                        <div className="flex-shrink-0">
                            <XCircleIcon className="h-5 w-5 text-red-400" />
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
                    <nav className="flex items-center space-x-2 py-4 text-sm">
                        <button
                            onClick={() => navigate('/buyer')}
                            className="flex items-center text-gray-500 hover:text-blue-600 transition-colors duration-200"
                        >
                            <HomeIcon className="w-4 h-4 mr-1" />
                            <TranslateText>Home</TranslateText>
                        </button>
                        <ChevronRightIcon className="w-4 h-4 text-gray-400" />
                        <span className="text-blue-600 font-medium">
                            <TranslateText>My Account</TranslateText>
                        </span>
                    </nav>

                    {/* Profile Header */}
                    <div className="py-8">
                        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between space-y-6 lg:space-y-0">
                            <div className="flex items-center space-x-6">
                                <div className="relative">
                                    <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center border-4 border-white shadow-lg">
                                        <UserIcon className="w-12 h-12 text-gray-600" />
                                    </div>
                                    <div className="absolute -bottom-1 -right-1 w-8 h-8 bg-green-500 rounded-full flex items-center justify-center border-4 border-white">
                                        <CheckCircleSolidIcon className="w-4 h-4 text-white" />
                                    </div>
                                    <button className="absolute -top-1 -right-1 w-8 h-8 bg-blue-600 rounded-full flex items-center justify-center hover:bg-blue-700 transition-colors shadow-lg">
                                        <CameraIcon className="w-4 h-4 text-white" />
                                    </button>
                                </div>
                                <div>
                                    <h1 className="text-3xl font-bold text-gray-900 capitalize">
                                        {buyerData?.firstName} {buyerData?.lastName}
                                    </h1>
                                    <p className="text-gray-600 text-lg">
                                        <TranslateText>Welcome back</TranslateText>, {buyerData?.firstName || user?.email?.split('@')[0]}!
                                    </p>
                                    <div className="flex items-center space-x-4 mt-2">
                                        <div className="flex items-center bg-blue-50 text-blue-700 px-3 py-1 rounded-full text-sm font-medium">
                                            <FireIcon className="w-4 h-4 mr-1" />
                                            {totals.totalOrders} <TranslateText>&nbsp; &nbsp;Orders</TranslateText>
                                        </div>
                                        <div className="flex items-center bg-green-50 text-green-700 px-3 py-1 rounded-full text-sm font-medium">
                                            <StarSolidIcon className="w-4 h-4 mr-1" />
                                            <TranslateText>Premium Member</TranslateText>
                                        </div>
                                    </div>
                                </div>
                            </div>
                            <div className="flex items-center space-x-4">
                                <button className="p-3 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors">
                                    <BellIcon className="h-6 w-6" />
                                </button>
                                <button className="p-3 text-gray-600 hover:text-gray-900 hover:bg-gray-100 rounded-lg transition-colors">
                                    <Cog6ToothIcon className="h-6 w-6" />
                                </button>
                                <button
                                    onClick={handleLogout}
                                    className="bg-red-600 hover:bg-red-700 text-white px-6 py-3 rounded-lg font-medium transition-colors duration-200"
                                >
                                    <TranslateText>Logout</TranslateText>
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Main Content */}
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
                {/* Navigation Tabs */}
                <div className="bg-white border border-gray-200 rounded-lg mb-8 overflow-hidden">
                    <nav className="flex space-x-8 px-6" aria-label="Tabs">
                        {tabs.map((tab) => (
                            <button
                                key={tab.id}
                                onClick={() => setActiveTab(tab.id)}
                                className={`flex items-center py-4 px-1 border-b-2 font-medium text-sm transition-colors duration-200 ${
                                    activeTab === tab.id
                                        ? 'border-blue-500 text-blue-600'
                                        : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                                }`}
                            >
                                <tab.icon className="w-5 h-5 mr-2" />
                                <TranslateText>{tab.label}</TranslateText>
                            </button>
                        ))}
                    </nav>
                </div>

                {/* Tab Content */}
                {activeTab === 'overview' && (
                    <div className="space-y-8">
                        {/* Quick Stats */}
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                            {quickStats.map((stat, index) => (
                                <div key={index} className={`${stat.bgColor} rounded-lg p-6 border border-gray-200 hover:shadow-lg transition-shadow duration-200`}>
                                    <div className="flex items-center">
                                        <div className={`${stat.iconBg} p-3 rounded-lg`}>
                                            <stat.icon className={`w-6 h-6 ${stat.color}`} />
                                        </div>
                                        <div className="ml-4">
                                            <p className="text-sm font-medium text-gray-600">
                                                <TranslateText>{stat.label}</TranslateText>
                                            </p>
                                            <p className="text-2xl font-bold text-gray-900">{stat.value}</p>
                                        </div>
                                    </div>
                                </div>
                            ))}
                        </div>

                        {/* Order Status Overview */}
                        <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
                            <div className="px-6 py-4 border-b border-gray-200">
                                <div className="flex items-center">
                                    <TruckIcon className="w-6 h-6 text-blue-600 mr-3" />
                                    <h2 className="text-xl font-semibold text-gray-900">
                                        <TranslateText>Order Status Overview</TranslateText>
                                    </h2>
                                </div>
                            </div>
                            <div className="p-6">
                                <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                                    {Object.entries(orderStats).filter(([key]) => key !== 'total').map(([status, count]) => {
                                        const style = getStatusStyle(status);
                                        const Icon = style.icon;
                                        return (
                                            <div key={status} className={`${style.lightBg} rounded-lg p-4 text-center border ${style.border}`}>
                                                <div className={`w-12 h-12 ${style.bg} rounded-lg flex items-center justify-center mx-auto mb-3`}>
                                                    <Icon className="w-6 h-6 text-white" />
                                                </div>
                                                <p className="text-2xl font-bold text-gray-900 mb-1">{count}</p>
                                                <p className={`text-sm font-medium ${style.lightText}`}>
                                                    <TranslateText>{style.label}</TranslateText>
                                                </p>
                                            </div>
                                        );
                                    })}
                                </div>
                            </div>
                        </div>

                        {/* Recent Orders */}
                        <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
                            <div className="px-6 py-4 border-b border-gray-200">
                                <div className="flex items-center justify-between">
                                    <h2 className="text-xl font-semibold text-gray-900">
                                        <TranslateText>Recent Orders</TranslateText>
                                    </h2>
                                    {orders.length > 5 && (
                                        <button
                                            onClick={() => navigate('/buyer/orders')}
                                            className="text-blue-600 hover:text-blue-800 font-medium text-sm"
                                        >
                                            <TranslateText>View All</TranslateText> →
                                        </button>
                                    )}
                                </div>
                            </div>
                            <div className="p-6">
                                {orders.length > 0 ? (
                                    <div className="space-y-4">
                                        {orders.slice(0, 5).map((order) => {
                                            const style = getStatusStyle(order.status);
                                            const Icon = style.icon;
                                            return (
                                                <div
                                                    key={order.id}
                                                    className="flex items-center justify-between p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors cursor-pointer"
                                                    onClick={() => handleOrderClick(order)}
                                                >
                                                    <div className="flex items-center space-x-4">
                                                        <div className={`w-10 h-10 ${style.bg} rounded-lg flex items-center justify-center`}>
                                                            <Icon className="w-5 h-5 text-white" />
                                                        </div>
                                                        <div>
                                                            <p className="font-semibold text-gray-900">
                                                                <TranslateText>Order</TranslateText> {order.orderNumber}
                                                            </p>
                                                            <p className="text-sm text-gray-600">{formatDate(order.date)}</p>
                                                        </div>
                                                    </div>
                                                    <div className="text-right">
                                                        <p className="font-bold text-gray-900">₹{order.totalAmount?.toLocaleString()}</p>
                                                        <span className={`inline-block px-2 py-1 rounded-full text-xs font-medium ${style.bg} text-white`}>
                                                            <TranslateText>{style.label}</TranslateText>
                                                        </span>
                                                    </div>
                                                </div>
                                            );
                                        })}
                                    </div>
                                ) : (
                                    <div className="text-center py-12">
                                        <ShoppingBagIcon className="w-16 h-16 text-gray-400 mx-auto mb-4" />
                                        <h3 className="text-lg font-medium text-gray-900 mb-2">
                                            <TranslateText>No orders yet</TranslateText>
                                        </h3>
                                        <p className="text-gray-600 mb-6">
                                            <TranslateText>Start shopping to see your orders here</TranslateText>
                                        </p>
                                        <div className="flex justify-center space-x-4">
                                            <button
                                                onClick={() => navigate('/buyer')}
                                                className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg font-medium transition-colors"
                                            >
                                                <TranslateText>Start Shopping</TranslateText>
                                            </button>
                                            <button
                                                onClick={() => createDummyOrders(buyerData?.buyerId || user?.uid, user?.uid, user?.email)}
                                                className="bg-green-600 hover:bg-green-700 text-white px-6 py-3 rounded-lg font-medium transition-colors"
                                            >
                                                <TranslateText>Create Test Orders</TranslateText>
                                            </button>
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                )}

                {/* Profile Tab */}
                {activeTab === 'profile' && (
                    <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
                        <div className="px-6 py-4 border-b border-gray-200">
                            <div className="flex items-center justify-between">
                                <div className="flex items-center">
                                    <UserIcon className="w-6 h-6 text-blue-600 mr-3" />
                                    <h2 className="text-xl font-semibold text-gray-900">
                                        <TranslateText>Profile Information</TranslateText>
                                    </h2>
                                </div>
                                <button
                                    onClick={() => setIsEditing(!isEditing)}
                                    className={`flex items-center px-4 py-2 rounded-lg font-medium transition-colors ${
                                        isEditing
                                            ? 'bg-red-600 hover:bg-red-700 text-white'
                                            : 'bg-blue-600 hover:bg-blue-700 text-white'
                                    }`}
                                >
                                    <PencilIcon className="w-4 h-4 mr-2" />
                                    <TranslateText>{isEditing ? 'Cancel' : 'Edit Profile'}</TranslateText>
                                </button>
                            </div>
                        </div>
                        <div className="p-6">
                            {isEditing ? (
                                <form className="space-y-6">
                                    <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                                        <div className="space-y-4">
                                            <div>
                                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                                    <TranslateText>First Name</TranslateText>
                                                </label>
                                                <input
                                                    type="text"
                                                    name="firstName"
                                                    value={formData.firstName || ''}
                                                    onChange={handleInputChange}
                                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                                                />
                                            </div>
                                            <div>
                                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                                    <TranslateText>Last Name</TranslateText>
                                                </label>
                                                <input
                                                    type="text"
                                                    name="lastName"
                                                    value={formData.lastName || ''}
                                                    onChange={handleInputChange}
                                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                                                />
                                            </div>
                                            <div>
                                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                                    <TranslateText>Email Address</TranslateText>
                                                </label>
                                                <input
                                                    type="email"
                                                    name="email"
                                                    value={formData.email || ''}
                                                    onChange={handleInputChange}
                                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg bg-gray-50 cursor-not-allowed"
                                                    disabled
                                                />
                                            </div>
                                            <div>
                                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                                    <TranslateText>Phone Number</TranslateText>
                                                </label>
                                                <input
                                                    type="tel"
                                                    name="phone"
                                                    value={formData.phone || ''}
                                                    onChange={handleInputChange}
                                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                                                />
                                            </div>
                                        </div>
                                        <div className="space-y-4">
                                            <div>
                                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                                    <TranslateText>Address</TranslateText>
                                                </label>
                                                <textarea
                                                    name="address"
                                                    value={formData.address || ''}
                                                    onChange={handleInputChange}
                                                    rows="3"
                                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                                                    placeholder="Enter your complete address..."
                                                />
                                            </div>
                                            <div className="grid grid-cols-2 gap-4">
                                                <div>
                                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                                        <TranslateText>City</TranslateText>
                                                    </label>
                                                    <input
                                                        type="text"
                                                        name="city"
                                                        value={formData.city || ''}
                                                        onChange={handleInputChange}
                                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                                                    />
                                                </div>
                                                <div>
                                                    <label className="block text-sm font-medium text-gray-700 mb-2">
                                                        <TranslateText>State</TranslateText>
                                                    </label>
                                                    <input
                                                        type="text"
                                                        name="state"
                                                        value={formData.state || ''}
                                                        onChange={handleInputChange}
                                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                                                    />
                                                </div>
                                            </div>
                                            <div>
                                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                                    <TranslateText>Pin Code</TranslateText>
                                                </label>
                                                <input
                                                    type="text"
                                                    name="pincode"
                                                    value={formData.pincode || ''}
                                                    onChange={handleInputChange}
                                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                                                />
                                            </div>
                                        </div>
                                    </div>
                                    <div className="flex justify-end space-x-4 pt-4">
                                        <button
                                            type="button"
                                            onClick={() => setIsEditing(false)}
                                            className="px-6 py-2 text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors font-medium"
                                        >
                                            <TranslateText>Cancel</TranslateText>
                                        </button>
                                        <button
                                            type="button"
                                            onClick={updateProfile}
                                            disabled={updating}
                                            className="px-6 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg font-medium transition-colors disabled:opacity-50"
                                        >
                                            <TranslateText>{updating ? 'Saving...' : 'Save Changes'}</TranslateText>
                                        </button>
                                    </div>
                                </form>
                            ) : (
                                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                                    <div className="space-y-4">
                                        {profileInfo.map((item, index) => (
                                            <div key={index} className="flex items-center space-x-4 p-4 bg-gray-50 rounded-lg">
                                                <div className={`${item.bgColor} p-3 rounded-lg`}>
                                                    <item.icon className={`w-5 h-5 ${item.color}`} />
                                                </div>
                                                <div>
                                                    <p className="text-sm font-medium text-gray-600">
                                                        <TranslateText>{item.label}</TranslateText>
                                                    </p>
                                                    <p className="text-lg font-semibold text-gray-900">{item.value}</p>
                                                </div>
                                            </div>
                                        ))}
                                    </div>
                                    <div className="space-y-6">
                                        <div className="p-6 bg-blue-50 rounded-lg border border-blue-200">
                                            <div className="flex items-center mb-4">
                                                <MapPinIcon className="w-5 h-5 text-blue-600 mr-2" />
                                                <h3 className="text-lg font-semibold text-gray-900">
                                                    <TranslateText>Address Information</TranslateText>
                                                </h3>
                                            </div>
                                            {buyerData?.address ? (
                                                <div>
                                                    <p className="text-gray-700 mb-2">{buyerData.address}</p>
                                                    {buyerData.city && (
                                                        <p className="text-sm text-gray-600">
                                                            {buyerData.city}, {buyerData.state} - {buyerData.pincode}
                                                        </p>
                                                    )}
                                                </div>
                                            ) : (
                                                <p className="text-gray-500">
                                                    <TranslateText>No address provided</TranslateText>
                                                </p>
                                            )}
                                        </div>
                                        <div className="p-6 bg-green-50 rounded-lg border border-green-200">
                                            <div className="flex items-center mb-4">
                                                <ShieldCheckIcon className="w-5 h-5 text-green-600 mr-2" />
                                                <h3 className="text-lg font-semibold text-gray-900">
                                                    <TranslateText>Account Status</TranslateText>
                                                </h3>
                                            </div>
                                            <div className="space-y-3">
                                                <div className="flex items-center justify-between">
                                                    <span className="text-gray-600">
                                                        <TranslateText>Verification</TranslateText>
                                                    </span>
                                                    <span className="px-3 py-1 bg-green-100 text-green-800 rounded-full text-sm font-medium">
                                                        <TranslateText>Verified</TranslateText>
                                                    </span>
                                                </div>
                                                <div className="flex items-center justify-between">
                                                    <span className="text-gray-600">
                                                        <TranslateText>Account Type</TranslateText>
                                                    </span>
                                                    <span className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm font-medium">
                                                        <TranslateText>Premium</TranslateText>
                                                    </span>
                                                </div>
                                                <div className="flex items-center justify-between">
                                                    <span className="text-gray-600">
                                                        <TranslateText>Buyer ID</TranslateText>
                                                    </span>
                                                    <span className="px-3 py-1 bg-gray-100 text-gray-800 rounded-full text-sm font-medium">
                                                        {buyerData?.buyerId}
                                                    </span>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>
                )}

                {/* Orders Tab */}
                {activeTab === 'orders' && (
                    <div className="space-y-6">
                        {/* Order Statistics */}
                        <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
                            {Object.entries(orderStats).filter(([key]) => key !== 'total').map(([status, count]) => {
                                const style = getStatusStyle(status);
                                const Icon = style.icon;
                                return (
                                    <div key={status} className={`${style.lightBg} rounded-lg p-4 text-center border ${style.border}`}>
                                        <div className={`w-12 h-12 ${style.bg} rounded-lg flex items-center justify-center mx-auto mb-3`}>
                                            <Icon className="w-6 h-6 text-white" />
                                        </div>
                                        <p className="text-2xl font-bold text-gray-900 mb-1">{count}</p>
                                        <p className={`text-sm font-medium ${style.lightText}`}>
                                            <TranslateText>{style.label}</TranslateText>
                                        </p>
                                    </div>
                                );
                            })}
                        </div>

                        {/* Orders List */}
                        <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
                            <div className="px-6 py-4 border-b border-gray-200">
                                <div className="flex items-center justify-between">
                                    <h2 className="text-xl font-semibold text-gray-900">
                                        <TranslateText>All Orders</TranslateText>
                                    </h2>
                                    <button
                                        onClick={() => navigate('/buyer/orders')}
                                        className="text-blue-600 hover:text-blue-800 font-medium text-sm"
                                    >
                                        <TranslateText>View All</TranslateText> →
                                    </button>
                                </div>
                            </div>
                            <div className="p-6">
                                {orders.length > 0 ? (
                                    <div className="space-y-4">
                                        {orders.slice(0, 10).map((order) => {
                                            const style = getStatusStyle(order.status);
                                            const Icon = style.icon;
                                            return (
                                                <div
                                                    key={order.id}
                                                    className="border border-gray-200 rounded-lg p-4 hover:shadow-md transition-shadow cursor-pointer"
                                                    onClick={() => handleOrderClick(order)}
                                                >
                                                    <div className="flex items-center justify-between">
                                                        <div className="flex items-center space-x-4">
                                                            <div className={`w-12 h-12 ${style.bg} rounded-lg flex items-center justify-center`}>
                                                                <Icon className="w-6 h-6 text-white" />
                                                            </div>
                                                            <div>
                                                                <p className="font-semibold text-gray-900">
                                                                    <TranslateText>Order</TranslateText> {order.orderNumber}
                                                                </p>
                                                                <p className="text-gray-600">{formatDate(order.date)}</p>
                                                                <p className="text-sm text-gray-500">
                                                                    {order.items?.length || 0} <TranslateText>items</TranslateText>
                                                                </p>
                                                            </div>
                                                        </div>
                                                        <div className="text-right">
                                                            <p className="text-xl font-bold text-gray-900 mb-2">
                                                                ₹{order.totalAmount?.toLocaleString()}
                                                            </p>
                                                            <span className={`inline-block px-3 py-1 rounded-full text-sm font-medium ${style.bg} text-white`}>
                                                                <TranslateText>{style.label}</TranslateText>
                                                            </span>
                                                        </div>
                                                    </div>
                                                </div>
                                            );
                                        })}
                                    </div>
                                ) : (
                                    <div className="text-center py-16">
                                        <ShoppingBagIcon className="w-20 h-20 text-gray-400 mx-auto mb-4" />
                                        <h3 className="text-2xl font-semibold text-gray-900 mb-2">
                                            <TranslateText>No Orders Yet</TranslateText>
                                        </h3>
                                        <p className="text-gray-600 text-lg mb-8">
                                            <TranslateText>Start shopping to see your orders here</TranslateText>
                                        </p>
                                        <div className="flex justify-center space-x-4">
                                            <button
                                                onClick={() => navigate('/buyer')}
                                                className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-3 rounded-lg font-medium transition-colors"
                                            >
                                                <TranslateText>Start Shopping Now</TranslateText>
                                            </button>
                                            <button
                                                onClick={() => createDummyOrders(buyerData?.buyerId || user?.uid, user?.uid, user?.email)}
                                                className="bg-green-600 hover:bg-green-700 text-white px-6 py-3 rounded-lg font-medium transition-colors"
                                            >
                                                <TranslateText>Create Test Orders</TranslateText>
                                            </button>
                                        </div>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                )}

                {/* Favorites Tab */}
                {activeTab === 'favorites' && (
                    <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
                        <div className="px-6 py-4 border-b border-gray-200">
                            <div className="flex items-center">
                                <HeartSolidIcon className="w-6 h-6 text-pink-600 mr-3" />
                                <h2 className="text-xl font-semibold text-gray-900">
                                    <TranslateText>My Wishlist</TranslateText>
                                </h2>
                            </div>
                        </div>
                        <div className="p-16 text-center">
                            <HeartSolidIcon className="w-20 h-20 text-pink-400 mx-auto mb-6" />
                            <h3 className="text-2xl font-semibold text-gray-900 mb-4">
                                <TranslateText>No Favorites Yet</TranslateText>
                            </h3>
                            <p className="text-gray-600 text-lg mb-8">
                                <TranslateText>Products you favorite will appear here for quick access</TranslateText>
                            </p>
                            <button
                                onClick={() => navigate('/buyer')}
                                className="bg-pink-600 hover:bg-pink-700 text-white px-8 py-3 rounded-lg font-medium transition-colors"
                            >
                                <TranslateText>Browse Products</TranslateText>
                            </button>
                        </div>
                    </div>
                )}

                {/* Analytics Tab */}
                {activeTab === 'analytics' && (
                    <div className="space-y-6">
                        {/* Analytics Cards */}
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                            {[
                                {
                                    title: 'Total Spent',
                                    value: `₹${totals.totalSpent?.toLocaleString() || 0}`,
                                    icon: BanknotesIcon,
                                    color: 'text-green-600',
                                    bgColor: 'bg-green-50',
                                    iconBg: 'bg-green-100',
                                    description: 'Lifetime spending'
                                },
                                {
                                    title: 'Total Orders',
                                    value: totals.totalOrders || 0,
                                    icon: ShoppingBagIcon,
                                    color: 'text-blue-600',
                                    bgColor: 'bg-blue-50',
                                    iconBg: 'bg-blue-100',
                                    description: 'Orders completed'
                                },
                                {
                                    title: 'Loyalty Points',
                                    value: buyerData?.loyaltyPoints || 0,
                                    icon: GiftIcon,
                                    color: 'text-purple-600',
                                    bgColor: 'bg-purple-50',
                                    iconBg: 'bg-purple-100',
                                    description: 'Reward points earned'
                                }
                            ].map((card, index) => (
                                <div key={index} className={`${card.bgColor} rounded-lg p-6 border border-gray-200`}>
                                    <div className="flex items-center justify-between mb-4">
                                        <div className={`${card.iconBg} p-3 rounded-lg`}>
                                            <card.icon className={`w-6 h-6 ${card.color}`} />
                                        </div>
                                        <SparklesIcon className="w-5 h-5 text-gray-400" />
                                    </div>
                                    <p className="text-3xl font-bold text-gray-900 mb-2">{card.value}</p>
                                    <h3 className="text-lg font-semibold text-gray-700 mb-1">
                                        <TranslateText>{card.title}</TranslateText>
                                    </h3>
                                    <p className="text-gray-600">
                                        <TranslateText>{card.description}</TranslateText>
                                    </p>
                                </div>
                            ))}
                        </div>

                        {/* Analytics Chart Placeholder */}
                        <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
                            <div className="px-6 py-4 border-b border-gray-200">
                                <div className="flex items-center">
                                    <ChartBarIcon className="w-6 h-6 text-orange-600 mr-3" />
                                    <h2 className="text-xl font-semibold text-gray-900">
                                        <TranslateText>Spending Analytics</TranslateText>
                                    </h2>
                                </div>
                            </div>
                            <div className="p-16 text-center">
                                <ChartBarIcon className="w-20 h-20 text-orange-400 mx-auto mb-6" />
                                <h3 className="text-2xl font-semibold text-gray-900 mb-4">
                                    <TranslateText>Advanced Analytics Coming Soon</TranslateText>
                                </h3>
                                <p className="text-gray-600 text-lg mb-8">
                                    <TranslateText>Detailed spending patterns and insights will be available here</TranslateText>
                                </p>
                                <div className="flex justify-center space-x-4 flex-wrap">
                                    <div className="px-4 py-2 bg-orange-100 text-orange-800 rounded-lg mb-2 font-medium">
                                        <TranslateText>Monthly Trends</TranslateText>
                                    </div>
                                    <div className="px-4 py-2 bg-purple-100 text-purple-800 rounded-lg mb-2 font-medium">
                                        <TranslateText>Category Breakdown</TranslateText>
                                    </div>
                                    <div className="px-4 py-2 bg-blue-100 text-blue-800 rounded-lg mb-2 font-medium">
                                        <TranslateText>Savings Insights</TranslateText>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default BuyerProfile;
