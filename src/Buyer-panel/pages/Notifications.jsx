// src/Buyer-panel/pages/Notifications.jsx
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useOrders } from '../../context/OrderContext';
import { 
    getFirestore, 
    doc, 
    updateDoc, 
    deleteDoc,
    collection,
    query,
    where,
    getDocs,
    onSnapshot
} from 'firebase/firestore';
import { app } from '../../config/firebase';
import {
    BellIcon,
    HomeIcon,
    ChevronRightIcon,
    ArrowLeftIcon,
    TrashIcon,
    CheckIcon,
    XMarkIcon,
    MagnifyingGlassIcon,
    EllipsisVerticalIcon,
    ShoppingBagIcon,
    ExclamationTriangleIcon,
    InformationCircleIcon,
    StarIcon,
    TruckIcon,
    CreditCardIcon,
    HeartIcon,
    TagIcon,
    SparklesIcon,
    ClockIcon,
    CheckCircleIcon,
    XCircleIcon,
    BanknotesIcon
} from '@heroicons/react/24/outline';

const Notifications = () => {
    const navigate = useNavigate();
    const { user } = useOrders();
    const firestore = getFirestore(app);
    
    const [selectedFilter, setSelectedFilter] = useState('all');
    const [searchTerm, setSearchTerm] = useState('');
    const [selectedNotifications, setSelectedNotifications] = useState([]);
    const [showBulkActions, setShowBulkActions] = useState(false);
    const [notifications, setNotifications] = useState([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);

    // Get icon component from string
    const getIconComponent = (iconString) => {
        const iconMap = {
            'CheckCircleIcon': CheckCircleIcon,
            'ClockIcon': ClockIcon,
            'TruckIcon': TruckIcon,
            'XCircleIcon': XCircleIcon,
            'InformationCircleIcon': InformationCircleIcon,
            'StarIcon': StarIcon,
            'TagIcon': TagIcon,
            'HeartIcon': HeartIcon,
            'CreditCardIcon': CreditCardIcon,
            'SparklesIcon': SparklesIcon,
            'ShoppingBagIcon': ShoppingBagIcon,
            'BanknotesIcon': BanknotesIcon,
            'ExclamationTriangleIcon': ExclamationTriangleIcon
        };
        return iconMap[iconString] || InformationCircleIcon;
    };

    // Fetch notifications from Firebase WITHOUT indexes
    const fetchNotifications = async () => {
        try {
            setLoading(true);
            setError(null);
            
            if (!user?.email && !user?.uid) {
                console.log('❌ No user email or UID found');
                setNotifications([]);
                setLoading(false);
                return;
            }

            console.log('🔔 Fetching notifications for user:', {
                email: user?.email,
                uid: user?.uid
            });

            let fetchedNotifications = [];

            // Strategy 1: Fetch by email (simple query, no index needed)
            if (user?.email) {
                try {
                    const emailQuery = query(
                        collection(firestore, 'notifications'),
                        where('userId', '==', user.email)
                    );
                    const emailSnapshot = await getDocs(emailQuery);
                    
                    emailSnapshot.forEach((doc) => {
                        const data = doc.data();
                        fetchedNotifications.push({
                            id: doc.id,
                            ...data,
                            icon: getIconComponent(data.icon),
                            timestamp: data.timestamp || formatTimestamp(data.createdAt)
                        });
                    });

                    console.log(`📧 Found ${emailSnapshot.size} notifications by email`);
                } catch (emailError) {
                    console.error('❌ Error fetching by email:', emailError);
                }
            }

            // Strategy 2: Fetch by UID if no results from email (simple query, no index needed)
            if (fetchedNotifications.length === 0 && user?.uid) {
                try {
                    const uidQuery = query(
                        collection(firestore, 'notifications'),
                        where('userUid', '==', user.uid)
                    );
                    const uidSnapshot = await getDocs(uidQuery);
                    
                    uidSnapshot.forEach((doc) => {
                        const data = doc.data();
                        fetchedNotifications.push({
                            id: doc.id,
                            ...data,
                            icon: getIconComponent(data.icon),
                            timestamp: data.timestamp || formatTimestamp(data.createdAt)
                        });
                    });

                    console.log(`🆔 Found ${uidSnapshot.size} notifications by UID`);
                } catch (uidError) {
                    console.error('❌ Error fetching by UID:', uidError);
                }
            }

            // Sort notifications manually in JavaScript (no index needed)
            if (fetchedNotifications.length > 0) {
                fetchedNotifications.sort((a, b) => {
                    const dateA = a.createdAt?.seconds || 0;
                    const dateB = b.createdAt?.seconds || 0;
                    return dateB - dateA; // Newest first
                });
                
                setNotifications(fetchedNotifications);
                console.log(`✅ Successfully loaded ${fetchedNotifications.length} notifications`);
            } else {
                // Set welcome notification if no real notifications
                setNotifications([{
                    id: 'welcome',
                    type: 'update',
                    title: '🎉 Welcome to Notifications!',
                    message: 'You will receive notifications here when your order status changes or when there are important updates from artisans.',
                    timestamp: 'Just now',
                    isRead: false,
                    icon: InformationCircleIcon,
                    iconColor: 'text-blue-600',
                    bgColor: 'bg-blue-50',
                    actionText: 'Browse Products',
                    actionUrl: '/products'
                }]);
                console.log('📝 No real notifications found, showing welcome message');
            }

        } catch (error) {
            console.error('❌ Error fetching notifications:', error);
            setError(error.message);
            setNotifications([]);
        } finally {
            setLoading(false);
        }
    };

    // Format timestamp
    const formatTimestamp = (timestamp) => {
        if (!timestamp) return 'Just now';
        
        try {
            const date = timestamp.toDate ? timestamp.toDate() : new Date(timestamp);
            const now = new Date();
            const diffInMinutes = Math.floor((now - date) / (1000 * 60));

            if (diffInMinutes < 1) return 'Just now';
            if (diffInMinutes < 60) return `${diffInMinutes}m ago`;
            
            const diffInHours = Math.floor(diffInMinutes / 60);
            if (diffInHours < 24) return `${diffInHours}h ago`;
            
            const diffInDays = Math.floor(diffInHours / 24);
            if (diffInDays < 7) return `${diffInDays}d ago`;
            
            return date.toLocaleDateString();
        } catch (error) {
            console.error('Error formatting timestamp:', error);
            return 'Unknown time';
        }
    };

    // Setup real-time listener WITHOUT indexes
    const setupNotificationListener = () => {
        if (!user?.email && !user?.uid) return null;

        console.log('🔔 Setting up real-time notification listener');

        let unsubscribe;
        
        try {
            // Simple query without compound indexes
            const notificationQuery = user?.email 
                ? query(
                    collection(firestore, 'notifications'),
                    where('userId', '==', user.email)
                )
                : query(
                    collection(firestore, 'notifications'),
                    where('userUid', '==', user.uid)
                );

            unsubscribe = onSnapshot(notificationQuery, (snapshot) => {
                const updatedNotifications = [];
                
                snapshot.forEach((doc) => {
                    const data = doc.data();
                    updatedNotifications.push({
                        id: doc.id,
                        ...data,
                        icon: getIconComponent(data.icon),
                        timestamp: data.timestamp || formatTimestamp(data.createdAt)
                    });
                });

                // Sort manually in JavaScript
                updatedNotifications.sort((a, b) => {
                    const dateA = a.createdAt?.seconds || 0;
                    const dateB = b.createdAt?.seconds || 0;
                    return dateB - dateA;
                });

                console.log(`🔄 Real-time update: ${updatedNotifications.length} notifications`);
                
                if (updatedNotifications.length > 0) {
                    setNotifications(updatedNotifications);
                } else {
                    // Show welcome message if no notifications
                    setNotifications([{
                        id: 'welcome',
                        type: 'update',
                        title: '🎉 Welcome to Notifications!',
                        message: 'You will receive notifications here when your order status changes or when there are important updates from artisans.',
                        timestamp: 'Just now',
                        isRead: false,
                        icon: InformationCircleIcon,
                        iconColor: 'text-blue-600',
                        bgColor: 'bg-blue-50',
                        actionText: 'Browse Products',
                        actionUrl: '/products'
                    }]);
                }
                
                setLoading(false);
            }, (error) => {
                console.error('❌ Real-time listener error:', error);
                setError(error.message);
                setLoading(false);
            });

        } catch (error) {
            console.error('❌ Error setting up listener:', error);
        }

        return unsubscribe;
    };

    // Filter options
    const filterOptions = [
        { id: 'all', label: 'All Notifications', count: notifications.length },
        { id: 'unread', label: 'Unread', count: notifications.filter(n => !n.isRead).length },
        { id: 'order', label: 'Orders', count: notifications.filter(n => n.type === 'order').length },
        { id: 'promotion', label: 'Promotions', count: notifications.filter(n => n.type === 'promotion').length },
        { id: 'wishlist', label: 'Wishlist', count: notifications.filter(n => n.type === 'wishlist').length },
        { id: 'payment', label: 'Payments', count: notifications.filter(n => n.type === 'payment').length }
    ];

    // Filter notifications (done in JavaScript, no index needed)
    const filteredNotifications = notifications.filter(notification => {
        const matchesFilter = selectedFilter === 'all' || 
                            (selectedFilter === 'unread' && !notification.isRead) ||
                            notification.type === selectedFilter;
        
        const matchesSearch = notification.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                            notification.message.toLowerCase().includes(searchTerm.toLowerCase());
        
        return matchesFilter && matchesSearch;
    });

    // Mark as read/unread
    const toggleReadStatus = async (id) => {
        try {
            // Update local state immediately
            setNotifications(prev => prev.map(notification => 
                notification.id === id 
                    ? { ...notification, isRead: !notification.isRead }
                    : notification
            ));

            // Update in Firestore if it's a real notification
            if (id !== 'welcome') {
                const notificationRef = doc(firestore, 'notifications', id);
                const currentNotification = notifications.find(n => n.id === id);
                await updateDoc(notificationRef, {
                    isRead: !currentNotification.isRead
                });
                console.log('✅ Notification status updated');
            }
        } catch (error) {
            console.error('❌ Error updating notification status:', error);
        }
    };

    // Delete notification
    const deleteNotification = async (id) => {
        try {
            // Update local state immediately
            setNotifications(prev => prev.filter(notification => notification.id !== id));
            setSelectedNotifications(prev => prev.filter(selectedId => selectedId !== id));

            // Delete from Firestore if it's a real notification
            if (id !== 'welcome') {
                await deleteDoc(doc(firestore, 'notifications', id));
                console.log('✅ Notification deleted');
            }
        } catch (error) {
            console.error('❌ Error deleting notification:', error);
        }
    };

    // Bulk actions
    const handleSelectAll = () => {
        if (selectedNotifications.length === filteredNotifications.length) {
            setSelectedNotifications([]);
        } else {
            setSelectedNotifications(filteredNotifications.map(n => n.id));
        }
    };

    const markSelectedAsRead = async () => {
        try {
            const realNotificationIds = selectedNotifications.filter(id => id !== 'welcome');
            
            // Update local state
            setNotifications(prev => prev.map(notification => 
                selectedNotifications.includes(notification.id)
                    ? { ...notification, isRead: true }
                    : notification
            ));

            // Update in Firestore for real notifications
            for (const id of realNotificationIds) {
                const notificationRef = doc(firestore, 'notifications', id);
                await updateDoc(notificationRef, { isRead: true });
            }

            setSelectedNotifications([]);
            console.log('✅ Selected notifications marked as read');
        } catch (error) {
            console.error('❌ Error marking notifications as read:', error);
        }
    };

    const deleteSelected = async () => {
        try {
            const realNotificationIds = selectedNotifications.filter(id => id !== 'welcome');
            
            // Update local state
            setNotifications(prev => prev.filter(notification => 
                !selectedNotifications.includes(notification.id)
            ));

            // Delete from Firestore for real notifications
            for (const id of realNotificationIds) {
                await deleteDoc(doc(firestore, 'notifications', id));
            }

            setSelectedNotifications([]);
            console.log('✅ Selected notifications deleted');
        } catch (error) {
            console.error('❌ Error deleting notifications:', error);
        }
    };

    const markAllAsRead = async () => {
        try {
            // Update local state
            setNotifications(prev => prev.map(notification => ({ ...notification, isRead: true })));

            // Update all real notifications in Firestore
            if (user?.email || user?.uid) {
                // Simple query without indexes
                const notificationsQuery = user?.email 
                    ? query(collection(firestore, 'notifications'), where('userId', '==', user.email))
                    : query(collection(firestore, 'notifications'), where('userUid', '==', user.uid));
                
                const snapshot = await getDocs(notificationsQuery);
                
                const updatePromises = [];
                snapshot.forEach((doc) => {
                    updatePromises.push(updateDoc(doc.ref, { isRead: true }));
                });

                await Promise.all(updatePromises);
                console.log('✅ All notifications marked as read');
            }
        } catch (error) {
            console.error('❌ Error marking all notifications as read:', error);
        }
    };

    // Handle notification click
    const handleNotificationClick = (notification) => {
        // Mark as read when clicked
        if (!notification.isRead) {
            toggleReadStatus(notification.id);
        }
        
        // Navigate to action URL if exists
        if (notification.actionUrl) {
            navigate(notification.actionUrl);
        }
    };

    // Refresh notifications
    const refreshNotifications = () => {
        console.log('🔄 Refreshing notifications...');
        fetchNotifications();
    };

    // Check if bulk actions should be shown
    useEffect(() => {
        setShowBulkActions(selectedNotifications.length > 0);
    }, [selectedNotifications]);

    // Get notification type icon and styling
    const getNotificationStyle = (type) => {
        const styles = {
            order: { icon: ShoppingBagIcon, color: 'text-blue-600', bg: 'bg-blue-50' },
            promotion: { icon: TagIcon, color: 'text-orange-600', bg: 'bg-orange-50' },
            wishlist: { icon: HeartIcon, color: 'text-pink-600', bg: 'bg-pink-50' },
            payment: { icon: CreditCardIcon, color: 'text-green-600', bg: 'bg-green-50' },
            update: { icon: InformationCircleIcon, color: 'text-purple-600', bg: 'bg-purple-50' },
            review: { icon: StarIcon, color: 'text-yellow-600', bg: 'bg-yellow-50' },
            warning: { icon: ExclamationTriangleIcon, color: 'text-red-600', bg: 'bg-red-50' }
        };
        return styles[type] || styles.update;
    };

    // Setup notifications when user changes
    useEffect(() => {
        let unsubscribe;
        
        if (user) {
            console.log('👤 User detected, setting up notifications for:', {
                email: user.email,
                uid: user.uid
            });
            
            // Initial fetch
            fetchNotifications();
            
            // Setup real-time listener
            unsubscribe = setupNotificationListener();
        } else {
            console.log('❌ No user found');
            setNotifications([]);
            setLoading(false);
        }

        return () => {
            if (unsubscribe) {
                console.log('🔄 Cleaning up notification listener');
                unsubscribe();
            }
        };
    }, [user]);

    if (loading) {
        return (
            <div className="min-h-screen bg-white flex items-center justify-center">
                <div className="text-center">
                    <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto mb-4"></div>
                    <p className="text-gray-600">Loading notifications...</p>
                </div>
            </div>
        );
    }

    if (error) {
        return (
            <div className="min-h-screen bg-white flex items-center justify-center">
                <div className="text-center">
                    <ExclamationTriangleIcon className="w-12 h-12 text-red-500 mx-auto mb-4" />
                    <h3 className="text-lg font-semibold text-gray-900 mb-2">Error Loading Notifications</h3>
                    <p className="text-gray-600 mb-4">{error}</p>
                    <button
                        onClick={refreshNotifications}
                        className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg"
                    >
                        Try Again
                    </button>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-white">
            {/* Header */}
            <div className="bg-white shadow-sm border-b border-gray-200">
                <div className="max-w-5xl mx-auto px-2 sm:px-4 lg:px-4">
                    {/* Breadcrumb */}
                    <div className="py-4">
                        <nav className="flex items-center space-x-2 text-sm">
                            <button 
                                onClick={() => navigate('/buyer')}
                                className="text-blue-600 hover:text-blue-800 flex items-center"
                            >
                                <HomeIcon className="w-4 h-4 mr-1" />
                                Home
                            </button>
                            <ChevronRightIcon className="w-4 h-4 text-gray-400" />
                            <span className="text-gray-900 font-medium flex items-center">
                                <BellIcon className="w-4 h-4 mr-1" />
                                Notifications
                            </span>
                        </nav>
                    </div>

                    {/* Page Header */}
                    <div className="pb-6">
                        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
                            <div className="flex items-center space-x-4">
                                <button
                                    onClick={() => navigate(-1)}
                                    className="flex items-center px-3 py-2 bg-gray-100 hover:bg-gray-200 rounded-lg transition-colors"
                                >
                                    <ArrowLeftIcon className="w-4 h-4 mr-2" />
                                    Back
                                </button>
                                <div>
                                    <h1 className="text-3xl font-bold text-gray-900">Notifications</h1>
                                    <p className="text-gray-600 mt-1">
                                        Stay updated with your orders, offers, and account activities
                                    </p>
                                </div>
                            </div>
                            
                            {/* Quick Actions */}
                            <div className="flex items-center space-x-3 mt-4 sm:mt-0">
                                <button
                                    onClick={refreshNotifications}
                                    className="px-4 py-2 bg-gray-600 hover:bg-gray-700 text-white rounded-lg font-medium transition-colors"
                                >
                                    Refresh
                                </button>
                                <button
                                    onClick={markAllAsRead}
                                    className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg font-medium transition-colors"
                                >
                                    Mark All Read
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">

                {/* Filters and Search */}
                <div className="bg-white rounded-2xl shadow-lg border border-gray-100 mb-8">
                    <div className="p-6 border-b border-gray-100">
                        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between space-y-4 lg:space-y-0">
                            {/* Search */}
                            <div className="relative flex-1 max-w-md">
                                <MagnifyingGlassIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                                <input
                                    type="text"
                                    placeholder="Search notifications..."
                                    value={searchTerm}
                                    onChange={(e) => setSearchTerm(e.target.value)}
                                    className="w-full pl-10 pr-4 py-3 border border-gray-200 rounded-xl focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-all"
                                />
                            </div>

                            {/* Filter Buttons */}
                            <div className="flex flex-wrap gap-2">
                                {filterOptions.map((filter) => (
                                    <button
                                        key={filter.id}
                                        onClick={() => setSelectedFilter(filter.id)}
                                        className={`px-4 py-2 rounded-lg font-medium transition-all duration-300 ${
                                            selectedFilter === filter.id
                                                ? 'bg-blue-600 text-white shadow-lg'
                                                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                                        }`}
                                    >
                                        {filter.label} ({filter.count})
                                    </button>
                                ))}
                            </div>
                        </div>
                    </div>

                    {/* Bulk Actions */}
                    {showBulkActions && (
                        <div className="px-6 py-3 bg-blue-50 border-b border-blue-100">
                            <div className="flex items-center justify-between">
                                <div className="flex items-center space-x-4">
                                    <span className="text-blue-900 font-medium">
                                        {selectedNotifications.length} notification{selectedNotifications.length !== 1 ? 's' : ''} selected
                                    </span>
                                </div>
                                <div className="flex items-center space-x-3">
                                    <button
                                        onClick={markSelectedAsRead}
                                        className="flex items-center px-3 py-1.5 bg-green-600 hover:bg-green-700 text-white rounded-lg font-medium transition-colors"
                                    >
                                        <CheckIcon className="w-4 h-4 mr-1" />
                                        Mark Read
                                    </button>
                                    <button
                                        onClick={deleteSelected}
                                        className="flex items-center px-3 py-1.5 bg-red-600 hover:bg-red-700 text-white rounded-lg font-medium transition-colors"
                                    >
                                        <TrashIcon className="w-4 h-4 mr-1" />
                                        Delete
                                    </button>
                                    <button
                                        onClick={() => setSelectedNotifications([])}
                                        className="flex items-center px-3 py-1.5 bg-gray-600 hover:bg-gray-700 text-white rounded-lg font-medium transition-colors"
                                    >
                                        <XMarkIcon className="w-4 h-4 mr-1" />
                                        Cancel
                                    </button>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Select All */}
                    {filteredNotifications.length > 0 && (
                        <div className="px-6 py-3 border-b border-gray-100">
                            <label className="flex items-center cursor-pointer">
                                <input
                                    type="checkbox"
                                    checked={selectedNotifications.length === filteredNotifications.length}
                                    onChange={handleSelectAll}
                                    className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                                />
                                <span className="ml-3 text-gray-700 font-medium">
                                    Select all ({filteredNotifications.length})
                                </span>
                            </label>
                        </div>
                    )}
                </div>

                {/* Notifications List */}
                <div className="space-y-4">
                    {filteredNotifications.length > 0 ? (
                        filteredNotifications.map((notification) => {
                            const Icon = notification.icon;
                            const isSelected = selectedNotifications.includes(notification.id);
                            
                            return (
                                <div
                                    key={notification.id}
                                    className={`bg-white rounded-2xl shadow-lg border transition-all duration-300 hover:shadow-xl ${
                                        !notification.isRead 
                                            ? 'border-blue-200 shadow-blue-50' 
                                            : 'border-gray-200'
                                    } ${isSelected ? 'ring-2 ring-blue-500 ring-opacity-50' : ''}`}
                                >
                                    <div className="p-6">
                                        <div className="flex items-start space-x-4">
                                            {/* Checkbox */}
                                            <div className="flex items-center pt-1">
                                                <input
                                                    type="checkbox"
                                                    checked={isSelected}
                                                    onChange={() => {
                                                        if (isSelected) {
                                                            setSelectedNotifications(prev => 
                                                                prev.filter(id => id !== notification.id)
                                                            );
                                                        } else {
                                                            setSelectedNotifications(prev => 
                                                                [...prev, notification.id]
                                                            );
                                                        }
                                                    }}
                                                    className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                                                />
                                            </div>

                                            {/* Icon */}
                                            <div className={`flex-shrink-0 w-12 h-12 ${notification.bgColor} rounded-xl flex items-center justify-center`}>
                                                <Icon className={`w-6 h-6 ${notification.iconColor}`} />
                                            </div>

                                            {/* Content */}
                                            <div className="flex-1 min-w-0">
                                                <div className="flex items-start justify-between">
                                                    <div className="flex-1">
                                                        <div className="flex items-center space-x-2 mb-1">
                                                            <h3 className="text-lg font-semibold text-gray-900 line-clamp-1">
                                                                {notification.title}
                                                            </h3>
                                                            {!notification.isRead && (
                                                                <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                                                            )}
                                                        </div>
                                                        <p className="text-gray-600 text-sm mb-3 line-clamp-2">
                                                            {notification.message}
                                                        </p>
                                                        <div className="flex items-center justify-between">
                                                            <div className="flex items-center space-x-4">
                                                                <span className="text-xs text-gray-500 flex items-center">
                                                                    <ClockIcon className="w-4 h-4 mr-1" />
                                                                    {notification.timestamp}
                                                                </span>
                                                                <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                                                                    getNotificationStyle(notification.type).bg
                                                                } ${getNotificationStyle(notification.type).color}`}>
                                                                    {notification.type.charAt(0).toUpperCase() + notification.type.slice(1)}
                                                                </span>
                                                            </div>
                                                        </div>
                                                    </div>

                                                    {/* Actions */}
                                                    <div className="flex items-start space-x-2 ml-4">
                                                        {notification.actionText && (
                                                            <button
                                                                onClick={() => handleNotificationClick(notification)}
                                                                className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-medium rounded-lg transition-colors"
                                                            >
                                                                {notification.actionText}
                                                            </button>
                                                        )}
                                                        
                                                        <div className="relative group">
                                                            <button className="p-2 text-gray-400 hover:text-gray-600 rounded-lg hover:bg-gray-100 transition-colors">
                                                                <EllipsisVerticalIcon className="w-5 h-5" />
                                                            </button>
                                                            
                                                            {/* Dropdown Menu */}
                                                            <div className="absolute right-0 top-full mt-1 w-48 bg-white rounded-lg shadow-xl border border-gray-200 py-1 z-10 opacity-0 invisible group-hover:opacity-100 group-hover:visible transition-all duration-200">
                                                                <button
                                                                    onClick={() => toggleReadStatus(notification.id)}
                                                                    className="w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100 transition-colors"
                                                                >
                                                                    {notification.isRead ? 'Mark as Unread' : 'Mark as Read'}
                                                                </button>
                                                                <button
                                                                    onClick={() => deleteNotification(notification.id)}
                                                                    className="w-full text-left px-4 py-2 text-sm text-red-600 hover:bg-red-50 transition-colors"
                                                                >
                                                                    Delete
                                                                </button>
                                                            </div>
                                                        </div>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            );
                        })
                    ) : (
                        /* Empty State */
                        <div className="text-center py-16">
                            <div className="w-24 h-24 bg-gradient-to-br from-gray-100 to-gray-200 rounded-full flex items-center justify-center mx-auto mb-6">
                                <BellIcon className="w-12 h-12 text-gray-400" />
                            </div>
                            <h3 className="text-xl font-semibold text-gray-900 mb-2">No Notifications Found</h3>
                            <p className="text-gray-600 mb-6">
                                {searchTerm || selectedFilter !== 'all' 
                                    ? "Try adjusting your search or filter criteria"
                                    : "You're all caught up! No new notifications at the moment."
                                }
                            </p>
                            {(searchTerm || selectedFilter !== 'all') && (
                                <button
                                    onClick={() => {
                                        setSearchTerm('');
                                        setSelectedFilter('all');
                                    }}
                                    className="px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-medium transition-colors"
                                >
                                    Clear Filters
                                </button>
                            )}
                        </div>
                    )}
                </div>

                {/* Load More Button */}
                {filteredNotifications.length > 0 && filteredNotifications.length >= 10 && (
                    <div className="text-center mt-8">
                        <button 
                            onClick={fetchNotifications}
                            className="px-8 py-3 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-xl font-medium transition-colors"
                        >
                            Load More Notifications
                        </button>
                    </div>
                )}
            </div>
        </div>
    );
};

export default Notifications;
