// src/Artisans-panel/pages/OrdersPage.jsx
import React, { useState, useEffect } from 'react';
import {
  CheckCircleIcon,
  ClockIcon,
  TruckIcon,
  XCircleIcon,
  EyeIcon,
  PrinterIcon,
  ArrowPathIcon,
  UserIcon,
  CurrencyRupeeIcon,
  PencilSquareIcon,
  PhoneIcon,
  MapPinIcon,
  CalendarDaysIcon,
  MagnifyingGlassIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  BanknotesIcon,
  ShoppingBagIcon,
  InformationCircleIcon
} from '@heroicons/react/24/outline';
import { 
  getFirestore, 
  collection, 
  getDocs, 
  query, 
  where,
  doc,
  updateDoc,
  Timestamp,
  getDoc,
  addDoc
} from 'firebase/firestore';
import { getAuth } from 'firebase/auth';
import { app } from '../../config/firebase';

const OrdersPage = ({ isDarkMode }) => {
  const [orders, setOrders] = useState([]);
  const [filteredOrders, setFilteredOrders] = useState([]);
  const [filterStatus, setFilterStatus] = useState('All');
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);
  const [currentArtisan, setCurrentArtisan] = useState(null);
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [showOrderDetails, setShowOrderDetails] = useState(false);
  const [showStatusModal, setShowStatusModal] = useState(false);
  const [updatingStatus, setUpdatingStatus] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(10);

  // Pagination
  const totalPages = Math.ceil(filteredOrders.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const endIndex = startIndex + itemsPerPage;
  const currentOrders = filteredOrders.slice(startIndex, endIndex);

  const [stats, setStats] = useState({
    total: 0,
    processing: 0,
    shipped: 0,
    completed: 0,
    cancelled: 0,
    revenue: 0
  });

  const firestore = getFirestore(app);
  const auth = getAuth(app);

  // Order statuses for management
  const orderStatuses = [
    { value: 'processing', label: 'Processing', color: 'yellow', icon: ClockIcon },
    { value: 'confirmed', label: 'Confirmed', color: 'blue', icon: CheckCircleIcon },
    { value: 'shipped', label: 'Shipped', color: 'indigo', icon: TruckIcon },
    { value: 'delivered', label: 'Delivered', color: 'green', icon: CheckCircleIcon },
    { value: 'cancelled', label: 'Cancelled', color: 'red', icon: XCircleIcon },
    { value: 'refunded', label: 'Refunded', color: 'gray', icon: BanknotesIcon }
  ];

  // Get notification content based on order status
  const getNotificationContentByStatus = (status, orderId, orderData) => {
    const orderIdShort = orderId.substring(0, 8).toUpperCase();
    const totalAmount = orderData.totalAmount || 0;
    const buyerName = orderData.buyerName || 'Customer';

    switch (status.toLowerCase()) {
      case 'confirmed':
        return {
          title: '✅ Order Confirmed!',
          message: `Great news ${buyerName}! Your order #${orderIdShort} worth ₹${totalAmount.toLocaleString()} has been confirmed and is being prepared by our artisan.`,
          actionText: 'View Order',
          icon: 'CheckCircleIcon',
          iconColor: 'text-green-600',
          bgColor: 'bg-green-50'
        };
      
      case 'processing':
        return {
          title: '⚡ Order Being Prepared',
          message: `Hi ${buyerName}! Your order #${orderIdShort} is currently being crafted with love by our skilled artisan. We'll update you once it's ready for shipping.`,
          actionText: 'Track Order',
          icon: 'ClockIcon',
          iconColor: 'text-blue-600',
          bgColor: 'bg-blue-50'
        };
      
      case 'shipped':
        return {
          title: '🚚 Order Shipped!',
          message: `Exciting news ${buyerName}! Your order #${orderIdShort} has been shipped and is on its way to you. You should receive it within 3-7 business days.`,
          actionText: 'Track',
          icon: 'TruckIcon',
          iconColor: 'text-blue-600',
          bgColor: 'bg-blue-50'
        };
      
      case 'delivered':
        return {
          title: '🎉 Order Delivered Successfully!',
          message: `Wonderful! Your order #${orderIdShort} worth ₹${totalAmount.toLocaleString()} has been delivered successfully. We hope you love your handcrafted items!`,
          actionText: 'Rate & Review',
          icon: 'CheckCircleIcon',
          iconColor: 'text-green-600',
          bgColor: 'bg-green-50'
        };
      
      case 'cancelled':
        return {
          title: '❌ Order Cancelled',
          message: `Your order #${orderIdShort} has been cancelled. If you have any questions, please contact our support team. Refund will be processed within 3-5 business days.`,
          actionText: 'Details',
          icon: 'XCircleIcon',
          iconColor: 'text-red-600',
          bgColor: 'bg-red-50'
        };

      case 'refunded':
        return {
          title: '💰 Refund Processed',
          message: `Your refund for order #${orderIdShort} worth ₹${totalAmount.toLocaleString()} has been processed successfully. It will reflect in your account within 3-5 business days.`,
          actionText: 'Details',
          icon: 'BanknotesIcon',
          iconColor: 'text-green-600',
          bgColor: 'bg-green-50'
        };
      
      default:
        return {
          title: `Order Status Updated`,
          message: `Your order #${orderIdShort} status has been updated to ${status}. Thank you for shopping with us!`,
          actionText: 'Order',
          icon: 'InformationCircleIcon',
          iconColor: 'text-blue-600',
          bgColor: 'bg-blue-50'
        };
    }
  };

  // 🔍 Fetch Current Artisan Data
  const fetchCurrentArtisan = async () => {
    try {
      const user = auth.currentUser;
      if (!user) return null;

      const artisansRef = collection(firestore, 'artisans');
      const artisanQuery = query(artisansRef, where('email', '==', user.email));
      const artisanSnapshot = await getDocs(artisanQuery);

      if (!artisanSnapshot.empty) {
        const artisanDoc = artisanSnapshot.docs[0];
        const artisanData = {
          id: artisanDoc.id,
          ...artisanDoc.data()
        };
        console.log('✅ Current artisan found:', artisanData);
        return artisanData;
      }

      console.log('❌ Artisan not found for email:', user.email);
      return null;
    } catch (error) {
      console.error('❌ Error fetching artisan:', error);
      return null;
    }
  };

  // 🛒 Fetch Orders by Artisan ID
  const fetchOrdersByArtisanId = async (artisanId) => {
    try {
      console.log('🔍 Fetching orders for artisanId:', artisanId);

      const ordersRef = collection(firestore, 'orders');
      const ordersSnapshot = await getDocs(ordersRef);

      const artisanOrders = [];

      ordersSnapshot.forEach((doc) => {
        const orderData = {
          id: doc.id,
          ...doc.data()
        };

        if (orderData.items && Array.isArray(orderData.items)) {
          const hasArtisanProduct = orderData.items.some(item => 
            item.artisanId === artisanId
          );

          if (hasArtisanProduct) {
            const artisanItems = orderData.items.filter(item => 
              item.artisanId === artisanId
            );

            artisanOrders.push({
              ...orderData,
              artisanItems: artisanItems,
              artisanRevenue: artisanItems.reduce((sum, item) => 
                sum + (item.price * item.quantity), 0
              ),
              // Enhanced order data
              customerInfo: {
                name: orderData.buyerName || 'Unknown Customer',
                email: orderData.buyerEmail || '',
                phone: orderData.buyerPhone || orderData.deliveryAddress?.phone || ''
              },
              deliveryInfo: orderData.deliveryAddress || {},
              paymentInfo: {
                method: orderData.paymentMethod || 'Unknown',
                status: orderData.paymentStatus || 'Pending'
              }
            });
          }
        }
      });

      console.log(`✅ Found ${artisanOrders.length} orders for artisan:`, artisanId);
      return artisanOrders;

    } catch (error) {
      console.error('❌ Error fetching orders:', error);
      return [];
    }
  };

  // 📊 Calculate Statistics
  const calculateStats = (orders) => {
    const stats = {
      total: orders.length,
      processing: 0,
      shipped: 0,
      completed: 0,
      cancelled: 0,
      revenue: 0
    };

    orders.forEach(order => {
      switch (order.status?.toLowerCase()) {
        case 'processing':
        case 'confirmed':
          stats.processing++;
          break;
        case 'shipped':
          stats.shipped++;
          break;
        case 'completed':
        case 'delivered':
          stats.completed++;
          break;
        case 'cancelled':
        case 'refunded':
          stats.cancelled++;
          break;
      }

      stats.revenue += order.artisanRevenue || 0;
    });

    return stats;
  };

  // 🔄 Update Order Status with Notification
  const updateOrderStatus = async (orderId, newStatus) => {
    try {
      setUpdatingStatus(true);
      
      const orderRef = doc(firestore, 'orders', orderId);
      
      // Get the current order data first
      const orderDoc = await getDoc(orderRef);
      if (!orderDoc.exists()) {
        console.error('Order not found:', orderId);
        alert('Order not found!');
        return;
      }
      
      const orderData = orderDoc.data();
      
      // Update order status
      await updateDoc(orderRef, {
        status: newStatus,
        updatedAt: Timestamp.now(),
        statusHistory: {
          [newStatus]: Timestamp.now()
        }
      });

      // Create notification for the buyer
      if (orderData.buyerEmail || orderData.buyerUid) {
        try {
          const notificationData = getNotificationContentByStatus(newStatus, orderId, orderData);
          
          await addDoc(collection(firestore, 'notifications'), {
            userId: orderData.buyerEmail,
            userUid: orderData.buyerUid,
            orderId: orderId,
            type: 'order',
            title: notificationData.title,
            message: notificationData.message,
            status: newStatus,
            isRead: false,
            createdAt: Timestamp.now(),
            timestamp: new Date().toLocaleString(),
            actionText: notificationData.actionText,
            actionUrl: `/buyer/orders/${orderId}`,
            icon: notificationData.icon,
            iconColor: notificationData.iconColor,
            bgColor: notificationData.bgColor
          });
          
          console.log('✅ Notification sent to buyer:', orderData.buyerEmail || orderData.buyerUid);
        } catch (notificationError) {
          console.error('❌ Error creating notification:', notificationError);
          // Don't fail the entire operation if notification fails
        }
      }

      // Update local state
      const updatedOrders = orders.map(order => 
        order.id === orderId ? { ...order, status: newStatus } : order
      );
      
      setOrders(updatedOrders);
      setShowStatusModal(false);
      
      console.log('✅ Order status updated successfully with notification');
      alert('Order status updated successfully! Customer has been notified.');
      
    } catch (error) {
      console.error('❌ Error updating order status:', error);
      alert('Failed to update order status: ' + error.message);
    } finally {
      setUpdatingStatus(false);
    }
  };

  // 🔄 Main Data Loading Function
  const loadArtisanOrders = async () => {
    try {
      setLoading(true);

      const artisan = await fetchCurrentArtisan();
      if (!artisan) {
        console.log('❌ No artisan found');
        setLoading(false);
        return;
      }

      setCurrentArtisan(artisan);

      const artisanOrders = await fetchOrdersByArtisanId(artisan.artisanId);
      
      const sortedOrders = artisanOrders.sort((a, b) => {
        const dateA = a.createdAt?.seconds || 0;
        const dateB = b.createdAt?.seconds || 0;
        return dateB - dateA;
      });

      setOrders(sortedOrders);
      
      const orderStats = calculateStats(sortedOrders);
      setStats(orderStats);

    } catch (error) {
      console.error('❌ Error loading artisan orders:', error);
    } finally {
      setLoading(false);
    }
  };

  // Filter and search orders
  useEffect(() => {
    let filtered = orders;

    // Filter by status
    if (filterStatus !== 'All') {
      filtered = filtered.filter(order => 
        order.status?.toLowerCase() === filterStatus.toLowerCase()
      );
    }

    // Search by order ID, customer name, or phone
    if (searchTerm) {
      const searchLower = searchTerm.toLowerCase();
      filtered = filtered.filter(order => 
        order.id.toLowerCase().includes(searchLower) ||
        order.customerInfo?.name.toLowerCase().includes(searchLower) ||
        order.customerInfo?.phone.includes(searchTerm)
      );
    }

    setFilteredOrders(filtered);
    setCurrentPage(1); // Reset to first page when filtering
  }, [filterStatus, searchTerm, orders]);

  useEffect(() => {
    loadArtisanOrders();
  }, []);

  // Status color helper
  const getStatusColor = (status) => {
    const statusObj = orderStatuses.find(s => s.value === status?.toLowerCase());
    return statusObj ? `bg-${statusObj.color}-100 text-${statusObj.color}-800` : 'bg-gray-100 text-gray-800';
  };

  // Status icon helper
  const getStatusIcon = (status) => {
    const statusObj = orderStatuses.find(s => s.value === status?.toLowerCase());
    if (statusObj) {
      const IconComponent = statusObj.icon;
      return <IconComponent className={`w-5 h-5 text-${statusObj.color}-600`} />;
    }
    return <ClockIcon className="w-5 h-5 text-gray-600" />;
  };

  // Format date helper
  const formatDate = (timestamp) => {
    if (!timestamp) return 'Unknown';
    if (timestamp.seconds) {
      return new Date(timestamp.seconds * 1000).toLocaleString();
    }
    return new Date(timestamp).toLocaleString();
  };

  // Order Details Modal
  const OrderDetailsModal = ({ order, onClose }) => {
    if (!order) return null;

    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
        <div className={`${isDarkMode ? 'bg-gray-800' : 'bg-white'} rounded-2xl max-w-4xl w-full max-h-[90vh] overflow-y-auto`}>
          {/* Header */}
          <div className="p-6 border-b border-gray-200">
            <div className="flex justify-between items-center">
              <div>
                <h3 className={`text-2xl font-bold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                  Order Details
                </h3>
                <p className="text-gray-500">Order ID: {order.id}</p>
              </div>
              <button
                onClick={onClose}
                className="p-2 text-gray-400 hover:text-gray-600 rounded-lg"
              >
                <XCircleIcon className="w-6 h-6" />
              </button>
            </div>
          </div>

          {/* Content */}
          <div className="p-6 space-y-6">
            {/* Order Status */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              <div className="space-y-4">
                <h4 className={`text-lg font-semibold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                  Order Status
                </h4>
                <div className="space-y-2">
                  <span className={`inline-flex items-center px-4 py-2 rounded-full text-sm font-medium ${getStatusColor(order.status)}`}>
                    {getStatusIcon(order.status)}
                    <span className="ml-2">{order.status || 'Unknown'}</span>
                  </span>
                  <p className="text-sm text-gray-500">
                    Order Date: {formatDate(order.createdAt)}
                  </p>
                  <button
                    onClick={() => {
                      setSelectedOrder(order);
                      setShowStatusModal(true);
                    }}
                    className="flex items-center space-x-2 text-blue-600 hover:text-blue-800 text-sm"
                  >
                    <PencilSquareIcon className="w-4 h-4" />
                    <span>Change Status</span>
                  </button>
                </div>
              </div>

              {/* Customer Info */}
              <div className="space-y-4">
                <h4 className={`text-lg font-semibold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                  Customer Information
                </h4>
                <div className="space-y-2 text-sm">
                  <div className="flex items-center space-x-2">
                    <UserIcon className="w-4 h-4 text-gray-400" />
                    <span>{order.customerInfo?.name}</span>
                  </div>
                  {order.customerInfo?.phone && (
                    <div className="flex items-center space-x-2">
                      <PhoneIcon className="w-4 h-4 text-gray-400" />
                      <span>{order.customerInfo.phone}</span>
                    </div>
                  )}
                  {order.customerInfo?.email && (
                    <div className="flex items-center space-x-2">
                      <span className="w-4 h-4 text-gray-400">@</span>
                      <span>{order.customerInfo.email}</span>
                    </div>
                  )}
                </div>
              </div>

              {/* Payment Info */}
              <div className="space-y-4">
                <h4 className={`text-lg font-semibold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                  Payment Details
                </h4>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span>Method:</span>
                    <span className="font-medium">{order.paymentInfo?.method}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>My Revenue:</span>
                    <span className="font-bold text-green-600">₹{order.artisanRevenue?.toLocaleString()}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Total Order:</span>
                    <span className="font-medium">₹{order.totalAmount?.toLocaleString()}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Delivery Address */}
            <div className="space-y-4">
              <h4 className={`text-lg font-semibold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                Delivery Address
              </h4>
              <div className="bg-gray-50 rounded-lg p-4">
                <div className="flex items-start space-x-2">
                  <MapPinIcon className="w-5 h-5 text-gray-400 mt-1" />
                  <div className="text-sm">
                    <p className="font-medium">{order.deliveryInfo?.name}</p>
                    <p>{order.deliveryInfo?.addressLine}</p>
                    <p>{order.deliveryInfo?.city}, {order.deliveryInfo?.state} - {order.deliveryInfo?.pincode}</p>
                    {order.deliveryInfo?.phone && (
                      <p className="mt-1 text-gray-600">Phone: {order.deliveryInfo.phone}</p>
                    )}
                  </div>
                </div>
              </div>
            </div>

            {/* My Products in Order */}
            <div className="space-y-4">
              <h4 className={`text-lg font-semibold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                My Products in This Order
              </h4>
              <div className="space-y-3">
                {order.artisanItems?.map((item, index) => (
                  <div key={index} className="flex items-center space-x-4 p-4 border rounded-lg">
                    <img
                      src={item.image || item.images?.[0] || '/placeholder.jpg'}
                      alt={item.name}
                      className="w-16 h-16 object-cover rounded-lg"
                    />
                    <div className="flex-1">
                      <h5 className={`font-medium ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                        {item.name}
                      </h5>
                      <p className="text-sm text-gray-500">Product ID: {item.productId}</p>
                      <p className="text-sm text-gray-500">Category: {item.category}</p>
                    </div>
                    <div className="text-right">
                      <p className="font-semibold">₹{item.price} x {item.quantity}</p>
                      <p className="text-sm text-gray-500">= ₹{(item.price * item.quantity).toLocaleString()}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Footer */}
          <div className="p-6 border-t border-gray-200 flex justify-end space-x-4">
            <button
              onClick={() => window.print()}
              className="flex items-center space-x-2 px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300"
            >
              <PrinterIcon className="w-4 h-4" />
              <span>Print</span>
            </button>
            <button
              onClick={onClose}
              className="px-6 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    );
  };

  // Status Update Modal
  const StatusUpdateModal = ({ order, onClose, onUpdate }) => {
    const [newStatus, setNewStatus] = useState(order?.status || 'processing');

    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
        <div className={`${isDarkMode ? 'bg-gray-800' : 'bg-white'} rounded-2xl max-w-md w-full`}>
          <div className="p-6">
            <h3 className={`text-xl font-bold ${isDarkMode ? 'text-white' : 'text-gray-900'} mb-4`}>
              Update Order Status
            </h3>
            
            <div className="space-y-4">
              <p className="text-gray-500">Order ID: {order?.id}</p>
              <p className="text-sm text-gray-600">
                Customer: {order?.customerInfo?.name}
              </p>
              <p className="text-sm text-yellow-600 bg-yellow-50 p-2 rounded">
                ⚠️ Customer will be automatically notified of status change
              </p>
              
              <div className="space-y-2">
                <label className="block text-sm font-medium text-gray-700">
                  Select New Status
                </label>
                <select
                  value={newStatus}
                  onChange={(e) => setNewStatus(e.target.value)}
                  className={`w-full px-3 py-2 border rounded-lg ${
                    isDarkMode ? 'bg-gray-700 border-gray-600 text-white' : 'bg-white border-gray-300'
                  }`}
                >
                  {orderStatuses.map(status => (
                    <option key={status.value} value={status.value}>
                      {status.label}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="flex justify-end space-x-3 mt-6">
              <button
                onClick={onClose}
                className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300"
              >
                Cancel
              </button>
              <button
                onClick={() => onUpdate(order.id, newStatus)}
                disabled={updatingStatus}
                className="px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 disabled:opacity-50"
              >
                {updatingStatus ? 'Updating...' : 'Update & Notify'}
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  };

  // Loading state
  if (loading) {
    return (
      <div className={`${isDarkMode ? 'bg-gray-900' : 'bg-gray-50'} min-h-screen flex items-center justify-center`}>
        <div className="text-center">
          <ArrowPathIcon className="w-12 h-12 text-purple-600 animate-spin mx-auto mb-4" />
          <h3 className={`text-xl font-bold ${isDarkMode ? 'text-white' : 'text-gray-900'} mb-2`}>
            Loading Your Orders
          </h3>
          <p className="text-gray-500">Fetching orders for your products...</p>
        </div>
      </div>
    );
  }

  // No artisan found
  if (!currentArtisan) {
    return (
      <div className={`${isDarkMode ? 'bg-gray-900' : 'bg-gray-50'} min-h-screen flex items-center justify-center`}>
        <div className="text-center">
          <UserIcon className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <h3 className={`text-xl font-bold ${isDarkMode ? 'text-white' : 'text-gray-900'} mb-2`}>
            Artisan Profile Not Found
          </h3>
          <p className="text-gray-500">Please complete your artisan profile setup.</p>
        </div>
      </div>
    );
  }

  return (
    <div className={`${isDarkMode ? 'bg-gray-900' : 'bg-gray-50'} min-h-screen p-6`}>
      {/* Header */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between mb-8 gap-4">
        <div>
          <h1 className={`text-3xl font-bold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
            📦 Advanced Order Management
          </h1>
          <p className="text-gray-500">Complete ecommerce-style order management with notifications</p>
          {currentArtisan && (
            <div className="mt-2 text-sm">
              <span className="text-purple-600 font-medium">
                Artisan: {currentArtisan.displayName || currentArtisan.name}
              </span>
              <span className="text-gray-400 ml-2">
                ID: {currentArtisan.artisanId}
              </span>
            </div>
          )}
        </div>
        
        {/* Controls */}
        <div className="flex flex-wrap items-center gap-3">
          {/* Search */}
          <div className="relative">
            <MagnifyingGlassIcon className="w-5 h-5 text-gray-400 absolute left-3 top-1/2 transform -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search orders..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className={`pl-10 pr-4 py-2 rounded-lg border ${
                isDarkMode 
                  ? 'bg-gray-800 border-gray-600 text-white placeholder-gray-400' 
                  : 'bg-white border-gray-300 placeholder-gray-500'
              } focus:ring-2 focus:ring-purple-500`}
            />
          </div>

          {/* Status Filter */}
          <select 
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className={`px-4 py-2 rounded-lg border ${
              isDarkMode 
                ? 'bg-gray-800 border-gray-600 text-white' 
                : 'bg-white border-gray-300 text-gray-900'
            } focus:ring-2 focus:ring-purple-500`}
          >
            <option value="All">All Orders ({orders.length})</option>
            <option value="processing">Processing ({stats.processing})</option>
            <option value="shipped">Shipped ({stats.shipped})</option>
            <option value="delivered">Completed ({stats.completed})</option>
            <option value="cancelled">Cancelled ({stats.cancelled})</option>
          </select>

          {/* Refresh */}
          <button
            onClick={loadArtisanOrders}
            disabled={loading}
            className="flex items-center space-x-2 px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors disabled:opacity-50"
          >
            <ArrowPathIcon className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </button>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-6 mb-8">
        <div className={`${isDarkMode ? 'bg-gray-800' : 'bg-white'} rounded-xl p-6 shadow-lg`}>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-500 text-sm">Total Orders</p>
              <h3 className={`text-2xl font-bold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                {stats.total}
              </h3>
            </div>
            <div className="bg-blue-100 p-3 rounded-full">
              <ShoppingBagIcon className="w-6 h-6 text-blue-600" />
            </div>
          </div>
        </div>
        
        <div className={`${isDarkMode ? 'bg-gray-800' : 'bg-white'} rounded-xl p-6 shadow-lg`}>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-500 text-sm">Processing</p>
              <h3 className={`text-2xl font-bold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                {stats.processing}
              </h3>
            </div>
            <div className="bg-yellow-100 p-3 rounded-full">
              <ClockIcon className="w-6 h-6 text-yellow-600" />
            </div>
          </div>
        </div>
        
        <div className={`${isDarkMode ? 'bg-gray-800' : 'bg-white'} rounded-xl p-6 shadow-lg`}>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-500 text-sm">Shipped</p>
              <h3 className={`text-2xl font-bold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                {stats.shipped}
              </h3>
            </div>
            <div className="bg-blue-100 p-3 rounded-full">
              <TruckIcon className="w-6 h-6 text-blue-600" />
            </div>
          </div>
        </div>
        
        <div className={`${isDarkMode ? 'bg-gray-800' : 'bg-white'} rounded-xl p-6 shadow-lg`}>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-500 text-sm">Completed</p>
              <h3 className={`text-2xl font-bold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                {stats.completed}
              </h3>
            </div>
            <div className="bg-green-100 p-3 rounded-full">
              <CheckCircleIcon className="w-6 h-6 text-green-600" />
            </div>
          </div>
        </div>
        
        <div className={`${isDarkMode ? 'bg-gray-800' : 'bg-white'} rounded-xl p-6 shadow-lg`}>
          <div className="flex items-center justify-between">
            <div>
              <p className="text-gray-500 text-sm">My Revenue</p>
              <h3 className={`text-2xl font-bold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                ₹{stats.revenue.toLocaleString()}
              </h3>
            </div>
            <div className="bg-purple-100 p-3 rounded-full">
              <CurrencyRupeeIcon className="w-6 h-6 text-purple-600" />
            </div>
          </div>
        </div>
      </div>

      {/* Orders Table */}
      <div className={`${isDarkMode ? 'bg-gray-800' : 'bg-white'} rounded-2xl shadow-lg overflow-hidden`}>
        <div className="p-6 border-b border-gray-200">
          <div className="flex justify-between items-center">
            <h2 className={`text-xl font-bold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
              Orders Management ({filteredOrders.length} results)
            </h2>
            <div className="text-sm text-gray-500">
              Page {currentPage} of {totalPages}
            </div>
          </div>
        </div>
        
        {filteredOrders.length === 0 ? (
          <div className="p-12 text-center">
            <ShoppingBagIcon className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <h3 className={`text-lg font-medium ${isDarkMode ? 'text-white' : 'text-gray-900'} mb-2`}>
              No Orders Found
            </h3>
            <p className="text-gray-500">
              {searchTerm || filterStatus !== 'All' 
                ? 'Try adjusting your search or filters.' 
                : 'No customers have ordered your products yet.'
              }
            </p>
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className={`${isDarkMode ? 'bg-gray-700' : 'bg-gray-50'}`}>
                  <tr>
                    <th className="px-6 py-4 text-left text-sm font-medium text-gray-500">Order Details</th>
                    <th className="px-6 py-4 text-left text-sm font-medium text-gray-500">Customer</th>
                    <th className="px-6 py-4 text-left text-sm font-medium text-gray-500">My Products</th>
                    <th className="px-6 py-4 text-left text-sm font-medium text-gray-500">Revenue</th>
                    <th className="px-6 py-4 text-left text-sm font-medium text-gray-500">Status</th>
                    <th className="px-6 py-4 text-left text-sm font-medium text-gray-500">Date</th>
                    <th className="px-6 py-4 text-left text-sm font-medium text-gray-500">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-gray-200">
                  {currentOrders.map((order) => (
                    <tr key={order.id} className={`${isDarkMode ? 'hover:bg-gray-700' : 'hover:bg-gray-50'} transition-colors`}>
                      <td className="px-6 py-4">
                        <div>
                          <span className={`font-medium ${isDarkMode ? 'text-white' : 'text-gray-900'} block`}>
                            #{order.id.substring(0, 8)}
                          </span>
                          <span className="text-sm text-gray-500">
                            Payment: {order.paymentInfo?.method}
                          </span>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div>
                          <p className={`font-medium ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                            {order.customerInfo?.name}
                          </p>
                          <p className="text-sm text-gray-500">{order.deliveryInfo?.city}</p>
                          {order.customerInfo?.phone && (
                            <p className="text-sm text-gray-500">{order.customerInfo.phone}</p>
                          )}
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="space-y-1">
                          {order.artisanItems?.slice(0, 2).map((item, index) => (
                            <div key={index} className="flex items-center space-x-2">
                              <img 
                                src={item.image || item.images?.[0] || '/placeholder.jpg'} 
                                alt={item.name}
                                className="w-6 h-6 rounded object-cover"
                              />
                              <span className="text-sm text-gray-500 truncate max-w-[120px]">
                                {item.name} x{item.quantity}
                              </span>
                            </div>
                          ))}
                          {order.artisanItems && order.artisanItems.length > 2 && (
                            <div className="text-xs text-gray-400">
                              +{order.artisanItems.length - 2} more
                            </div>
                          )}
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <span className={`font-bold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                          ₹{order.artisanRevenue?.toLocaleString() || '0'}
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <span className={`inline-flex items-center px-3 py-1 rounded-full text-sm ${getStatusColor(order.status)}`}>
                          {getStatusIcon(order.status)}
                          <span className="ml-2">{order.status || 'Unknown'}</span>
                        </span>
                      </td>
                      <td className="px-6 py-4">
                        <div className="text-sm text-gray-500">
                          <div>{formatDate(order.createdAt).split(',')[0]}</div>
                          <div className="text-xs text-gray-400">{formatDate(order.createdAt).split(',')[1]}</div>
                        </div>
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex space-x-1">
                          <button 
                            onClick={() => {
                              setSelectedOrder(order);
                              setShowOrderDetails(true);
                            }}
                            className="p-2 text-blue-600 hover:bg-blue-100 rounded-lg transition-colors"
                            title="View Full Details"
                          >
                            <EyeIcon className="w-4 h-4" />
                          </button>
                          <button 
                            onClick={() => {
                              setSelectedOrder(order);
                              setShowStatusModal(true);
                            }}
                            className="p-2 text-purple-600 hover:bg-purple-100 rounded-lg transition-colors"
                            title="Change Status & Notify Customer"
                          >
                            <PencilSquareIcon className="w-4 h-4" />
                          </button>
                          <button 
                            onClick={() => window.print()}
                            className="p-2 text-gray-600 hover:bg-gray-100 rounded-lg transition-colors"
                            title="Print Details"
                          >
                            <PrinterIcon className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {/* Pagination */}
            {totalPages > 1 && (
              <div className="px-6 py-4 border-t border-gray-200 flex items-center justify-between">
                <div className="text-sm text-gray-500">
                  Showing {startIndex + 1} to {Math.min(endIndex, filteredOrders.length)} of {filteredOrders.length} orders
                </div>
                <div className="flex items-center space-x-2">
                  <button
                    onClick={() => setCurrentPage(currentPage - 1)}
                    disabled={currentPage === 1}
                    className="p-2 text-gray-500 hover:text-gray-700 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <ChevronLeftIcon className="w-5 h-5" />
                  </button>
                  
                  {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                    let pageNum;
                    if (totalPages <= 5) {
                      pageNum = i + 1;
                    } else if (currentPage <= 3) {
                      pageNum = i + 1;
                    } else if (currentPage >= totalPages - 2) {
                      pageNum = totalPages - 4 + i;
                    } else {
                      pageNum = currentPage - 2 + i;
                    }
                    
                    return (
                      <button
                        key={pageNum}
                        onClick={() => setCurrentPage(pageNum)}
                        className={`px-3 py-1 text-sm rounded-lg ${
                          currentPage === pageNum 
                            ? 'bg-purple-600 text-white' 
                            : 'text-gray-500 hover:text-gray-700 hover:bg-gray-100'
                        }`}
                      >
                        {pageNum}
                      </button>
                    );
                  })}
                  
                  <button
                    onClick={() => setCurrentPage(currentPage + 1)}
                    disabled={currentPage === totalPages}
                    className="p-2 text-gray-500 hover:text-gray-700 disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    <ChevronRightIcon className="w-5 h-5" />
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </div>

      {/* Order Details Modal */}
      {showOrderDetails && (
        <OrderDetailsModal
          order={selectedOrder}
          onClose={() => {
            setShowOrderDetails(false);
            setSelectedOrder(null);
          }}
        />
      )}

      {/* Status Update Modal */}
      {showStatusModal && (
        <StatusUpdateModal
          order={selectedOrder}
          onClose={() => {
            setShowStatusModal(false);
            setSelectedOrder(null);
          }}
          onUpdate={updateOrderStatus}
        />
      )}
    </div>
  );
};

export default OrdersPage;
