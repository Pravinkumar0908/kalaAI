// src/context/OrderContext.js
import React, { createContext, useContext, useState, useEffect } from 'react';
import { 
    getFirestore, 
    collection, 
    addDoc, 
    getDocs, 
    query, 
    where, 
    orderBy,
    doc,
    getDoc,
    updateDoc,
    Timestamp,
    onSnapshot
} from 'firebase/firestore';
import { getAuth, onAuthStateChanged } from 'firebase/auth';
import { app } from '../config/firebase';

const OrderContext = createContext();

export const useOrders = () => {
    const context = useContext(OrderContext);
    if (!context) {
        throw new Error('useOrders must be used within OrderProvider');
    }
    return context;
};

export const OrderProvider = ({ children }) => {
    const [orders, setOrders] = useState([]);
    const [selectedOrder, setSelectedOrder] = useState(null);
    const [loading, setLoading] = useState(true);
    const [ordersLoading, setOrdersLoading] = useState(false);
    const [buyerData, setBuyerData] = useState(null);
    const [user, setUser] = useState(null);
    const [authLoading, setAuthLoading] = useState(true);
    const [error, setError] = useState(null);
    const [notifications, setNotifications] = useState([]);

    const firestore = getFirestore(app);
    const auth = getAuth(app);

    // Create notification when order status changes
    const createNotificationForUser = async (orderId, newStatus, orderData) => {
        try {
            const buyerEmail = orderData.buyerEmail || user?.email;
            if (!buyerEmail) return;

            const notificationData = getNotificationContentByStatus(newStatus, orderId, orderData);
            
            await addDoc(collection(firestore, 'notifications'), {
                userId: buyerEmail,
                userUid: orderData.buyerUid || user?.uid,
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

            console.log('✅ Notification created for order status change:', orderId, newStatus);
        } catch (error) {
            console.error('❌ Error creating notification:', error);
        }
    };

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
                    actionText: 'View Details',
                    icon: 'XCircleIcon',
                    iconColor: 'text-red-600',
                    bgColor: 'bg-red-50'
                };
            
            default:
                return {
                    title: `Order Status Updated`,
                    message: `Your order #${orderIdShort} status has been updated to ${status}. Thank you for shopping with us!`,
                    actionText: 'View Order',
                    icon: 'InformationCircleIcon',
                    iconColor: 'text-blue-600',
                    bgColor: 'bg-blue-50'
                };
        }
    };

    // Fetch user notifications
    const fetchUserNotifications = async (userEmail, userUid) => {
        try {
            if (!userEmail && !userUid) return;

            console.log('🔔 Fetching notifications for user:', userEmail, userUid);

            let notificationsQuery;
            if (userEmail) {
                notificationsQuery = query(
                    collection(firestore, 'notifications'),
                    where('userId', '==', userEmail),
                    orderBy('createdAt', 'desc')
                );
            } else if (userUid) {
                notificationsQuery = query(
                    collection(firestore, 'notifications'),
                    where('userUid', '==', userUid),
                    orderBy('createdAt', 'desc')
                );
            }

            const notificationsSnapshot = await getDocs(notificationsQuery);
            const userNotifications = [];

            notificationsSnapshot.forEach((doc) => {
                const data = doc.data();
                userNotifications.push({
                    id: doc.id,
                    ...data,
                    timestamp: data.timestamp || (data.createdAt?.toDate?.() || new Date()).toLocaleString()
                });
            });

            console.log(`✅ Fetched ${userNotifications.length} notifications`);
            setNotifications(userNotifications);
            return userNotifications;

        } catch (error) {
            console.error('❌ Error fetching notifications:', error);
            setNotifications([]);
            return [];
        }
    };

    // Debug function to check orders collection
    const debugOrdersCollection = async () => {
        try {
            console.log('🔍 DEBUG: Checking orders collection...');
            const ordersSnapshot = await getDocs(collection(firestore, 'orders'));
            console.log(`🔍 DEBUG: Found ${ordersSnapshot.size} total orders in collection`);
            
            ordersSnapshot.forEach((doc) => {
                const data = doc.data();
                console.log('🔍 DEBUG Order:', {
                    id: doc.id,
                    buyerId: data.buyerId,
                    buyerUid: data.buyerUid,
                    buyerEmail: data.buyerEmail,
                    status: data.status,
                    totalAmount: data.totalAmount
                });
            });
        } catch (error) {
            console.error('❌ DEBUG: Error checking orders collection:', error);
        }
    };

    // Fetch buyer data from Firestore
    const fetchBuyerData = async (uid) => {
        try {
            console.log('🔍 Fetching buyer data for UID:', uid);
            const buyerDoc = await getDoc(doc(firestore, 'buyers', uid));
            
            if (buyerDoc.exists()) {
                const data = buyerDoc.data();
                console.log('✅ Buyer data fetched:', {
                    buyerId: data.buyerId,
                    firstName: data.firstName,
                    lastName: data.lastName,
                    email: data.email
                });
                setBuyerData(data);
                return data;
            } else {
                console.log('❌ No buyer data found for UID:', uid);
                return null;
            }
        } catch (error) {
            console.error('❌ Error fetching buyer data:', error);
            return null;
        }
    };

    // Enhanced order fetching with multiple strategies
    const fetchUserOrders = async (buyerId, userUid) => {
        try {
            setOrdersLoading(true);
            setError(null);
            
            console.log('🔍 Fetching orders with:', { buyerId, userUid });
            
            // Debug: Check entire orders collection first
            await debugOrdersCollection();

            const fetchedOrders = [];
            
            // Strategy 1: Try with buyerId
            if (buyerId) {
                console.log('🔍 Strategy 1: Fetching with buyerId:', buyerId);
                try {
                    const buyerIdQuery = query(
                        collection(firestore, 'orders'),
                        where('buyerId', '==', buyerId)
                    );
                    const buyerIdSnapshot = await getDocs(buyerIdQuery);
                    console.log(`📊 Found ${buyerIdSnapshot.size} orders with buyerId`);
                    
                    buyerIdSnapshot.forEach((doc) => {
                        fetchedOrders.push(transformOrderData(doc));
                    });
                } catch (error) {
                    console.error('❌ Error with buyerId query:', error);
                }
            }

            // Strategy 2: Try with buyerUid if no orders found
            if (fetchedOrders.length === 0 && userUid) {
                console.log('🔍 Strategy 2: Fetching with buyerUid:', userUid);
                try {
                    const uidQuery = query(
                        collection(firestore, 'orders'),
                        where('buyerUid', '==', userUid)
                    );
                    const uidSnapshot = await getDocs(uidQuery);
                    console.log(`📊 Found ${uidSnapshot.size} orders with buyerUid`);
                    
                    uidSnapshot.forEach((doc) => {
                        fetchedOrders.push(transformOrderData(doc));
                    });
                } catch (error) {
                    console.error('❌ Error with buyerUid query:', error);
                }
            }

            // Strategy 3: Try with email if still no orders
            if (fetchedOrders.length === 0 && user?.email) {
                console.log('🔍 Strategy 3: Fetching with email:', user.email);
                try {
                    const emailQuery = query(
                        collection(firestore, 'orders'),
                        where('buyerEmail', '==', user.email)
                    );
                    const emailSnapshot = await getDocs(emailQuery);
                    console.log(`📊 Found ${emailSnapshot.size} orders with email`);
                    
                    emailSnapshot.forEach((doc) => {
                        fetchedOrders.push(transformOrderData(doc));
                    });
                } catch (error) {
                    console.error('❌ Error with email query:', error);
                }
            }

            // Sort orders by date (newest first)
            fetchedOrders.sort((a, b) => new Date(b.date) - new Date(a.date));

            console.log(`✅ Total fetched orders: ${fetchedOrders.length}`);
            setOrders(fetchedOrders);
            return fetchedOrders;

        } catch (error) {
            console.error('❌ Error fetching orders:', error);
            setError(error.message);
            setOrders([]);
            return [];
        } finally {
            setOrdersLoading(false);
        }
    };

    // Transform order data
    const transformOrderData = (doc) => {
        const data = doc.data();
        return {
            id: doc.id,
            orderNumber: data.orderNumber || `#${doc.id.substring(0, 8).toUpperCase()}`,
            date: data.createdAt?.toDate?.() || (data.createdAt ? new Date(data.createdAt) : new Date()),
            status: data.status || 'pending',
            totalAmount: data.totalAmount || 0,
            subtotal: data.subtotal || (data.totalAmount - (data.deliveryCharges || 99)),
            deliveryCharges: data.deliveryCharges || 99,
            tax: data.tax || 0,
            discount: data.discount || 0,
            paymentMethod: data.paymentMethod || 'UPI',
            paymentStatus: data.paymentStatus || 'Paid',
            trackingId: data.trackingId || `TRK${doc.id.substring(0, 8)}`,
            estimatedDelivery: data.estimatedDelivery || '',
            actualDelivery: data.actualDelivery || null,
            deliveryAddress: data.deliveryAddress || {},
            items: data.items || [],
            orderTimeline: data.orderTimeline || [],
            buyerId: data.buyerId,
            buyerUid: data.buyerUid,
            buyerEmail: data.buyerEmail,
            buyerName: data.buyerName,
            buyerPhone: data.buyerPhone,
            cancelReason: data.cancelReason || null,
            createdAt: data.createdAt,
            updatedAt: data.updatedAt
        };
    };

    // Create dummy orders for testing (remove in production)


    // Create new order in Firestore
    const createOrder = async (orderData, buyerInfo) => {
        try {
            console.log('🔄 Creating new order...');
            
            const currentUser = auth.currentUser;
            if (!currentUser) {
                throw new Error('User not authenticated');
            }

            const orderNumber = `#OD${Date.now().toString().substring(-8)}`;

            const newOrderData = {
                ...orderData,
                buyerId: buyerInfo.buyerId || currentUser.uid,
                buyerUid: currentUser.uid,
                buyerEmail: buyerInfo.email || currentUser.email,
                buyerName: `${buyerInfo.firstName || ''} ${buyerInfo.lastName || ''}`.trim(),
                buyerPhone: buyerInfo.phone || '',
                orderNumber: orderNumber,
                createdAt: Timestamp.now(),
                updatedAt: Timestamp.now(),
                status: 'pending',
                paymentStatus: orderData.paymentMethod === 'cod' ? 'Pending' : 'Paid',
                isActive: true,
                orderTimeline: [
                    {
                        status: 'Order Placed',
                        date: Timestamp.now(),
                        description: 'Your order has been placed successfully',
                        completed: true
                    }
                ]
            };

            const orderRef = await addDoc(collection(firestore, 'orders'), newOrderData);
            console.log('✅ Order created with ID:', orderRef.id);

            await updateDoc(orderRef, {
                orderId: orderRef.id
            });

            // Create initial notification for order placement
            await createNotificationForUser(orderRef.id, 'pending', newOrderData);

            // Refresh orders
            await fetchUserOrders(buyerInfo.buyerId || currentUser.uid, currentUser.uid);

            return {
                id: orderRef.id,
                ...newOrderData
            };

        } catch (error) {
            console.error('❌ Error creating order:', error);
            throw error;
        }
    };

    // Update order status with notification
    const updateOrderStatus = async (orderId, newStatus, additionalData = {}) => {
        try {
            console.log(`🔄 Updating order ${orderId} status to ${newStatus}`);
            
            // Get current order data
            const currentOrder = orders.find(order => order.id === orderId);
            if (!currentOrder) {
                console.error('❌ Order not found for notification:', orderId);
                return;
            }

            const updateData = {
                status: newStatus,
                updatedAt: Timestamp.now(),
                ...additionalData
            };

            await updateDoc(doc(firestore, 'orders', orderId), updateData);
            
            // Create notification for status change
            const updatedOrderData = { ...currentOrder, ...updateData };
            await createNotificationForUser(orderId, newStatus, updatedOrderData);
            
            // Refresh orders
            if (buyerData?.buyerId || user?.uid) {
                await fetchUserOrders(buyerData?.buyerId, user?.uid);
            }
            
            console.log('✅ Order status updated successfully with notification');
        } catch (error) {
            console.error('❌ Error updating order status:', error);
            throw error;
        }
    };

    // Get order by ID
    const getOrderById = (orderId) => {
        return orders.find(order => order.id === orderId);
    };

    // Get order statistics
    const getOrderStats = () => {
        return {
            total: orders.length,
            pending: orders.filter(o => o.status === 'pending').length,
            confirmed: orders.filter(o => o.status === 'confirmed').length,
            shipped: orders.filter(o => o.status === 'shipped').length,
            delivered: orders.filter(o => o.status === 'delivered').length,
            cancelled: orders.filter(o => o.status === 'cancelled').length
        };
    };

    // Refresh orders function
    const refreshOrders = async () => {
        if (buyerData?.buyerId || user?.uid) {
            await fetchUserOrders(buyerData?.buyerId, user?.uid);
        }
    };

    // Refresh notifications function
    const refreshNotifications = async () => {
        if (user?.email || user?.uid) {
            await fetchUserNotifications(user.email, user.uid);
        }
    };

    // Initialize data when auth state changes
    useEffect(() => {
        let mounted = true;
        
        const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
            if (!mounted) return;
            
            console.log('🔐 Auth state changed:', currentUser ? 'User authenticated' : 'No user');
            setAuthLoading(true);
            setUser(currentUser);
            
            if (currentUser) {
                try {
                    // Fetch buyer data
                    const buyer = await fetchBuyerData(currentUser.uid);
                    
                    if (!mounted) return;
                    
                    // Always try to fetch orders
                    await fetchUserOrders(buyer?.buyerId, currentUser.uid);
                    
                    // Fetch notifications
                    await fetchUserNotifications(currentUser.email, currentUser.uid);
                    
                    // UNCOMMENT BELOW LINE TO CREATE DUMMY ORDERS FOR TESTING
                    // if (orders.length === 0) {
                    //     await createDummyOrders(buyer?.buyerId || currentUser.uid, currentUser.uid, currentUser.email);
                    //     await fetchUserOrders(buyer?.buyerId, currentUser.uid);
                    // }
                    
                } catch (error) {
                    console.error('❌ Error in auth state change:', error);
                    setError(error.message);
                    setOrders([]);
                    setNotifications([]);
                }
            } else {
                setBuyerData(null);
                setOrders([]);
                setNotifications([]);
                setError(null);
            }
            
            if (mounted) {
                setAuthLoading(false);
                setLoading(false);
            }
        });

        return () => {
            mounted = false;
            unsubscribe();
        };
    }, []);

    const value = {
        orders,
        selectedOrder,
        setSelectedOrder,
        loading,
        authLoading,
        ordersLoading,
        buyerData,
        setBuyerData,
        user,
        error,
        notifications,
        setNotifications,
        getOrderById,
        getOrderStats,
        createOrder,
        updateOrderStatus,
        fetchUserOrders,
        fetchBuyerData,
        refreshOrders,
        fetchUserNotifications,
        refreshNotifications,
        createNotificationForUser
    };

    return (
        <OrderContext.Provider value={value}>
            {children}
        </OrderContext.Provider>
    );
};

export default OrderContext;
