// src/Buyer-panel/pages/Checkout.jsx
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useProducts } from '../../context/ProductContext';
import { useOrders } from '../../context/OrderContext';
import { getAuth } from 'firebase/auth';
import { 
    getFirestore, 
    doc, 
    getDoc, 
    updateDoc, 
    Timestamp
} from 'firebase/firestore';
import { app } from '../../config/firebase';
import {
    MapPinIcon,
    CreditCardIcon,
    TruckIcon,
    ShieldCheckIcon,
    CheckCircleIcon,
    XMarkIcon,
    PencilIcon,
    PlusIcon,
    StarIcon,
    GiftIcon,
    ClockIcon,
    BanknotesIcon,
    DevicePhoneMobileIcon,
    BuildingLibraryIcon,
    WalletIcon,
    ArrowLeftIcon,
    LockClosedIcon,
    HomeIcon,
    ChevronRightIcon,
    UserIcon,
    PhoneIcon
} from '@heroicons/react/24/outline';
import {
    CheckCircleIcon as CheckCircleSolidIcon,
    StarIcon as StarSolidIcon
} from '@heroicons/react/24/solid';

const Checkout = () => {
    const navigate = useNavigate();
    const { cart, products, clearCart } = useProducts();
    const { buyerData, createOrder, fetchBuyerData } = useOrders();

    const firestore = getFirestore(app);
    const auth = getAuth(app);

    // States
    const [currentStep, setCurrentStep] = useState(1);
    const [selectedAddress, setSelectedAddress] = useState(0);
    const [selectedPayment, setSelectedPayment] = useState('upi');
    const [showAddAddress, setShowAddAddress] = useState(false);
    const [orderPlaced, setOrderPlaced] = useState(false);
    const [processing, setProcessing] = useState(false);
    const [appliedCoupon, setAppliedCoupon] = useState(null);
    const [userAddresses, setUserAddresses] = useState([]);
    const [loadingBuyer, setLoadingBuyer] = useState(true);
    const [cartWithCustomProductIds, setCartWithCustomProductIds] = useState([]);

    // 🔥 DYNAMIC PRODUCT FETCHING - Document ID → Custom ProductId
    const fetchProductDataByDocumentId = async (documentId) => {
        try {
            console.log('🔍 Fetching product by document ID:', documentId);

            // Method 1: Check local products first
            const localProduct = products.find(p => p.id === documentId);
            if (localProduct && localProduct.productId) {
                console.log('✅ Found in local products:');
                console.log('   Document ID:', localProduct.id);
                console.log('   Custom ProductId:', localProduct.productId);
                return localProduct;
            }

            // Method 2: Fetch from Firestore
            console.log('🔄 Fetching from Firestore...');
            const productDocRef = doc(firestore, 'products', documentId);
            const productDoc = await getDoc(productDocRef);
            
            if (productDoc.exists()) {
                const productData = {
                    id: productDoc.id,
                    ...productDoc.data()
                };
                console.log('✅ Product fetched from Firestore:');
                console.log('   Document ID:', productData.id);
                console.log('   Custom ProductId:', productData.productId);
                return productData;
            }

            console.log('❌ Product not found for document ID:', documentId);
            return null;

        } catch (error) {
            console.error('❌ Error fetching product:', error);
            return null;
        }
    };

    // 🛒 ENRICH CART - Convert Document IDs to Custom ProductIds
    const enrichCartWithCustomProductIds = async () => {
        try {
            console.log('🛒 Converting cart document IDs to custom productIds...');
            console.log('📦 Original cart:', cart);

            const enrichedCartItems = [];

            for (const cartItem of cart) {
                // cartItem.productId is actually the document ID from cart
                console.log(`🔍 Processing cart item with document ID: ${cartItem.productId}`);
                
                const productData = await fetchProductDataByDocumentId(cartItem.productId);
                
                if (productData && productData.productId) {
                    const enrichedItem = {
                        cartItemId: cartItem.id,
                        documentId: productData.id, // Firestore document ID (for reference)
                        customProductId: productData.productId, // 🔥 CUSTOM PRODUCT ID (This is what we want)
                        quantity: cartItem.quantity,
                        productData: productData
                    };
                    
                    enrichedCartItems.push(enrichedItem);
                    
                    console.log('✅ Enriched cart item:');
                    console.log(`   Product Name: ${productData.name}`);
                    console.log(`   Document ID: ${productData.id}`);
                    console.log(`   Custom ProductId: ${productData.productId} ✅`);
                    console.log(`   Price: ₹${productData.price}`);
                } else {
                    console.warn('⚠️ Product data or custom productId not found for:', cartItem.productId);
                }
            }

            console.log('📋 Final enriched cart with custom productIds:');
            enrichedCartItems.forEach((item, index) => {
                console.log(`   ${index + 1}. ${item.productData.name} → ${item.customProductId}`);
            });

            setCartWithCustomProductIds(enrichedCartItems);

        } catch (error) {
            console.error('❌ Error enriching cart:', error);
            setCartWithCustomProductIds([]);
        }
    };

    // Calculate totals
    const subtotal = cartWithCustomProductIds.reduce((sum, item) => {
        const price = typeof item.productData.price === 'number' 
            ? item.productData.price 
            : parseFloat(item.productData.price?.toString().replace('₹', '').replace(',', '') || '0');
        return sum + (price * item.quantity);
    }, 0);

    const originalTotal = cartWithCustomProductIds.reduce((sum, item) => {
        const originalPrice = typeof item.productData.originalPrice === 'number'
            ? item.productData.originalPrice
            : parseFloat(item.productData.originalPrice?.toString().replace('₹', '').replace(',', '') || item.productData.price?.toString().replace('₹', '').replace(',', '') || '0');
        return sum + (originalPrice * item.quantity);
    }, 0);

    const discount = originalTotal - subtotal;
    const couponDiscount = appliedCoupon ? (subtotal * appliedCoupon.discount) / 100 : 0;
    const shipping = subtotal > 499 ? 0 : 40;
    const tax = Math.round(subtotal * 0.18);
    const total = subtotal - couponDiscount + shipping + tax;

    // Load buyer addresses
    const loadBuyerAddresses = async () => {
        try {
            const user = auth.currentUser;
            if (!user || !buyerData) return;

            if (buyerData.addresses && buyerData.addresses.length > 0) {
                setUserAddresses(buyerData.addresses);
            } else {
                const defaultAddress = {
                    id: 1,
                    name: `${buyerData.firstName} ${buyerData.lastName}`,
                    phone: buyerData.phone || '',
                    addressLine: buyerData.address || '',
                    city: buyerData.city || '',
                    state: buyerData.state || '',
                    pincode: buyerData.pincode || '',
                    type: 'Home',
                    isDefault: true
                };
                setUserAddresses([defaultAddress]);
            }
        } catch (error) {
            console.error('Error loading addresses:', error);
            setUserAddresses([{
                id: 1,
                name: buyerData ? `${buyerData.firstName} ${buyerData.lastName}` : 'User',
                phone: buyerData?.phone || '',
                addressLine: 'Please add your address',
                city: 'Gudha',
                state: 'Rajasthan',
                pincode: '335001',
                type: 'Home',
                isDefault: true
            }]);
        }
    };

    const [newAddress, setNewAddress] = useState({
        name: '',
        phone: '',
        addressLine: '',
        city: '',
        state: '',
        pincode: '',
        type: 'Home'
    });

    const paymentMethods = [
        { id: 'upi', name: 'UPI', icon: DevicePhoneMobileIcon, description: 'Pay using UPI apps' },
        { id: 'card', name: 'Credit/Debit Card', icon: CreditCardIcon, description: 'Visa, Mastercard, Rupay' },
        { id: 'netbanking', name: 'Net Banking', icon: BuildingLibraryIcon, description: 'All major banks' },
        { id: 'wallet', name: 'Wallet', icon: WalletIcon, description: 'Paytm, PhonePe, GPay' },
        { id: 'cod', name: 'Cash on Delivery', icon: BanknotesIcon, description: 'Pay when you receive' }
    ];

    const deliveryOptions = [
        {
            id: 'standard',
            name: 'Standard Delivery',
            time: '5-7 business days',
            price: shipping,
            description: 'Free delivery on orders above ₹499'
        },
        {
            id: 'express',
            name: 'Express Delivery',
            time: '2-3 business days',
            price: 99,
            description: 'Faster delivery option'
        }
    ];

    const [selectedDelivery, setSelectedDelivery] = useState('standard');

    // 🔥 PLACE ORDER - 100% CUSTOM PRODUCTID INSERTION
    const handlePlaceOrder = async () => {
        try {
            setProcessing(true);
            
            if (!buyerData) {
                throw new Error('Buyer information not available');
            }

            if (cartWithCustomProductIds.length === 0) {
                throw new Error('Cart is empty');
            }

            if (!userAddresses[selectedAddress]) {
                throw new Error('Please select a delivery address');
            }

            console.log('🚀 PLACING ORDER WITH CUSTOM PRODUCT IDS...');
            console.log('📦 Cart items with custom productIds:', cartWithCustomProductIds);

            const orderData = {
                totalAmount: total,
                subtotal: subtotal,
                deliveryCharges: shipping,
                tax: tax,
                discount: discount + couponDiscount,
                paymentMethod: selectedPayment.toUpperCase(),
                trackingId: `TRK${Date.now()}${Math.random().toString(36).substring(2, 8)}`,
                estimatedDelivery: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0],
                deliveryAddress: {
                    ...userAddresses[selectedAddress],
                    selectedAt: new Date().toISOString()
                },
                deliveryOption: selectedDelivery,
                couponApplied: appliedCoupon ? {
                    code: appliedCoupon.code,
                    discount: couponDiscount
                } : null,
                
                // 🔥 ORDER ITEMS - ONLY CUSTOM PRODUCT IDS (NO DOCUMENT IDS)
                items: cartWithCustomProductIds.map(cartItem => {
                    const product = cartItem.productData;
                    const numericPrice = typeof product.price === 'number' 
                        ? product.price 
                        : parseFloat(product.price?.toString().replace('₹', '').replace(',', '') || '0');
                    
                    const numericOriginalPrice = typeof product.originalPrice === 'number'
                        ? product.originalPrice
                        : parseFloat(product.originalPrice?.toString().replace('₹', '').replace(',', '') || numericPrice.toString());

                    console.log(`🔥 Creating order item for: ${product.name}`);
                    console.log(`   Document ID (NOT USED): ${cartItem.documentId}`);
                    console.log(`   Custom ProductId (USED): ${cartItem.customProductId} ✅`);

                    return {
                        // 🔥 ONLY CUSTOM PRODUCT ID - NOT DOCUMENT ID
                        productId: cartItem.customProductId, // This is the CUSTOM productId from document
                        
                        // Product details
                        name: product.name || 'Unknown Product',
                        title: product.title || product.name || 'Unknown Product',
                        price: numericPrice,
                        originalPrice: numericOriginalPrice,
                        quantity: cartItem.quantity,
                        
                        // Media
                        image: product.imageUrl || product.image || '',
                        images: product.images || [product.imageUrl || product.image] || [],
                        
                        // Artisan info
                        artisan: product.artisanName || product.artisan || 'Unknown Artisan',
                        artisanId: product.artisanId || '',
                        artisanEmail: product.artisanEmail || '',
                        artisanPhone: product.artisanPhone || '',
                        
                        // Product meta
                        category: product.category || 'Uncategorized',
                        description: product.description || '',
                        materials: product.materials || '',
                        craftTime: product.craftTime || '',
                        location: product.location || '',
                        rating: product.rating || '4.5',
                        reviews: product.reviews || 0,
                        
                        // Specs
                        sku: product.sku || cartItem.customProductId,
                        weight: product.weight || '',
                        dimensions: product.dimensions || '',
                        color: product.color || '',
                        style: product.style || '',
                        
                        // Flags
                        inStock: product.inStock !== false,
                        featured: product.featured || false,
                        enhanced: product.enhanced || false,
                        hasStory: product.hasStory || Boolean(product.story),
                        story: product.story || '',
                        
                        // Metadata
                        tags: product.tags || [],
                        slug: product.slug || '',
                        
                        // Order specific
                        delivered: false,
                        orderItemId: `OI_${Date.now()}_${Math.random().toString(36).substring(2, 8)}`,
                        addedAt: new Date().toISOString(),
                        
                        // Timestamps from original product
                        productCreatedAt: product.createdAt || null,
                        productUpdatedAt: product.updatedAt || null
                    };
                })
            };

            console.log('💾 FINAL ORDER DATA TO BE SAVED:');
            console.log('🔍 Custom ProductIds being inserted:');
            orderData.items.forEach((item, index) => {
                console.log(`   ${index + 1}. ${item.name} → ProductId: ${item.productId}`);
            });

            const createdOrder = await createOrder(orderData, buyerData);
            console.log('✅ ORDER CREATED SUCCESSFULLY WITH CUSTOM PRODUCT IDS:', createdOrder);

            clearCart();
            setOrderPlaced(true);
            
            setTimeout(() => {
                navigate(`/buyer/order/${createdOrder.id}`, { 
                    state: { orderDetails: createdOrder, fromCheckout: true } 
                });
            }, 3000);

        } catch (error) {
            console.error('❌ Error placing order:', error);
            alert(`Failed to place order: ${error.message}`);
        } finally {
            setProcessing(false);
        }
    };

    const handleAddAddress = async () => {
        try {
            const address = {
                id: Date.now(),
                ...newAddress,
                isDefault: userAddresses.length === 0,
                createdAt: new Date().toISOString()
            };

            const updatedAddresses = [...userAddresses, address];
            setUserAddresses(updatedAddresses);
            setSelectedAddress(updatedAddresses.length - 1);
            setShowAddAddress(false);

            if (auth.currentUser && buyerData) {
                const buyerRef = doc(firestore, 'buyers', auth.currentUser.uid);
                await updateDoc(buyerRef, {
                    addresses: updatedAddresses,
                    updatedAt: Timestamp.now()
                });
            }

            setNewAddress({
                name: '',
                phone: '',
                addressLine: '',
                city: '',
                state: '',
                pincode: '',
                type: 'Home'
            });

        } catch (error) {
            console.error('❌ Error adding address:', error);
            alert('Failed to add address');
        }
    };

    // Effects
    useEffect(() => {
        const loadData = async () => {
            try {
                setLoadingBuyer(true);
                const user = auth.currentUser;
                
                if (user) {
                    if (!buyerData) {
                        await fetchBuyerData(user.uid);
                    }
                } else {
                    navigate('/login');
                }
            } catch (error) {
                console.error('Error loading buyer data:', error);
            } finally {
                setLoadingBuyer(false);
            }
        };

        loadData();
    }, []);

    useEffect(() => {
        if (buyerData && !loadingBuyer) {
            loadBuyerAddresses();
        }
    }, [buyerData, loadingBuyer]);

    // 🔥 DYNAMIC CART ENRICHMENT
    useEffect(() => {
        if (cart.length > 0) {
            console.log('🔄 Cart changed, enriching with custom productIds...');
            enrichCartWithCustomProductIds();
        } else {
            setCartWithCustomProductIds([]);
        }
    }, [cart, products]);

    useEffect(() => {
        if (cart.length === 0 && !orderPlaced && !processing) {
            navigate('/cart');
        }
    }, [cart, navigate, orderPlaced, processing]);

    // Loading states
    if (loadingBuyer) {
        return (
            <div className="min-h-screen bg-white flex items-center justify-center">
                <div className="text-center">
                    <div className="relative">
                        <div className="animate-spin rounded-full h-32 w-32 border-4 border-purple-200"></div>
                        <div className="animate-spin rounded-full h-32 w-32 border-4 border-purple-600 border-t-transparent absolute top-0 left-0"></div>
                    </div>
                    <h3 className="text-2xl font-bold text-gray-800 mt-6 mb-2">Loading Checkout</h3>
                    <p className="text-gray-600">Converting document IDs to custom productIds...</p>
                </div>
            </div>
        );
    }

    if (orderPlaced) {
        return (
            <div className="min-h-screen bg-gradient-to-br from-green-50 to-emerald-50 flex items-center justify-center">
                <div className="max-w-md mx-auto bg-white rounded-3xl shadow-2xl p-8 text-center">
                    <div className="w-24 h-24 bg-gradient-to-br from-green-400 to-emerald-500 rounded-full flex items-center justify-center mx-auto mb-6">
                        <CheckCircleSolidIcon className="w-12 h-12 text-white" />
                    </div>
                    <h2 className="text-3xl font-bold text-gray-800 mb-2">Order Placed Successfully!</h2>
                    <p className="text-gray-600 mb-4">Thank you, {buyerData?.firstName}! Order saved with custom productIds only.</p>
                    <div className="bg-gray-50 rounded-2xl p-4 mb-6">
                        <p className="text-sm text-gray-600 mb-1">Total Amount</p>
                        <p className="text-2xl font-bold text-gray-800">₹{total.toLocaleString()}</p>
                        <p className="text-xs text-green-600 mt-2">✅ {cartWithCustomProductIds.length} items with PROD_ IDs</p>
                    </div>
                    <div className="animate-pulse text-purple-600 font-medium">
                        Redirecting to order details...
                    </div>
                </div>
            </div>
        );
    }

    if (processing) {
        return (
            <div className="min-h-screen bg-white flex items-center justify-center">
                <div className="text-center">
                    <div className="relative">
                        <div className="animate-spin rounded-full h-32 w-32 border-4 border-purple-200"></div>
                        <div className="animate-spin rounded-full h-32 w-32 border-4 border-purple-600 border-t-transparent absolute top-0 left-0"></div>
                    </div>
                    <h3 className="text-2xl font-bold text-gray-800 mt-6 mb-2">Processing Order</h3>
                    <p className="text-gray-600">Inserting CUSTOM productIds into order...</p>
                    <div className="mt-6 space-y-2">
                        <div className="flex items-center justify-center space-x-2 text-sm text-gray-500">
                            <div className="w-2 h-2 bg-purple-600 rounded-full animate-pulse"></div>
                            <span>Converting document IDs → Custom productIds</span>
                        </div>
                        <div className="flex items-center justify-center space-x-2 text-sm text-gray-500">
                            <div className="w-2 h-2 bg-purple-600 rounded-full animate-pulse delay-75"></div>
                            <span>Processing payment</span>
                        </div>
                        <div className="flex items-center justify-center space-x-2 text-sm text-gray-500">
                            <div className="w-2 h-2 bg-purple-600 rounded-full animate-pulse delay-150"></div>
                            <span>Creating order with PROD_ IDs</span>
                        </div>
                    </div>
                </div>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-gray-50">
            {/* Header */}
            <div className="bg-white shadow-sm border-b sticky top-0 z-40">
                <div className="max-w-7xl mx-auto px-4 py-4">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-4">
                            <button
                                onClick={() => navigate('/cart')}
                                className="p-2 hover:bg-gray-100 rounded-full transition-colors"
                            >
                                <ArrowLeftIcon className="h-6 w-6 text-gray-600" />
                            </button>
                            <div>
                                <h1 className="text-2xl font-bold text-gray-800">Dynamic ProductId Checkout</h1>
                                <nav className="flex items-center space-x-2 text-sm text-gray-500">
                                    <HomeIcon className="h-4 w-4" />
                                    <span>Cart</span>
                                    <span className="text-purple-600 font-medium">→ Checkout</span>
                                </nav>
                            </div>
                        </div>
                        <div className="flex items-center space-x-4">
                            <div className="flex items-center space-x-2 text-sm">
                                <LockClosedIcon className="h-4 w-4 text-green-600" />
                                <span className="text-gray-600">Custom ProductIds</span>
                            </div>
                            {buyerData && (
                                <div className="text-sm text-gray-600">
                                    Welcome, <span className="font-medium">{buyerData.firstName}</span>
                                </div>
                            )}
                            <div className="text-xs text-blue-600 bg-blue-50 px-2 py-1 rounded">
                                Items: {cartWithCustomProductIds.length}
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Progress Steps */}
            <div className="bg-white border-b">
                <div className="max-w-7xl mx-auto px-4 py-6">
                    <div className="flex items-center justify-center space-x-8">
                        {[
                            { step: 1, title: 'Address', icon: MapPinIcon },
                            { step: 2, title: 'Payment', icon: CreditCardIcon },
                            { step: 3, title: 'Review', icon: CheckCircleIcon }
                        ].map((item, index) => (
                            <div key={item.step} className="flex items-center">
                                <div className={`flex items-center space-x-3 ${
                                    currentStep >= item.step ? 'text-purple-600' : 'text-gray-400'
                                }`}>
                                    <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                                        currentStep >= item.step 
                                            ? 'bg-purple-600 text-white' 
                                            : 'bg-gray-200 text-gray-500'
                                    }`}>
                                        {currentStep > item.step ? (
                                            <CheckCircleSolidIcon className="w-6 h-6" />
                                        ) : (
                                            <item.icon className="w-5 h-5" />
                                        )}
                                    </div>
                                    <span className="font-medium">{item.title}</span>
                                </div>
                                {index < 2 && (
                                    <div className={`w-16 h-0.5 mx-4 ${
                                        currentStep > item.step ? 'bg-purple-600' : 'bg-gray-200'
                                    }`}></div>
                                )}
                            </div>
                        ))}
                    </div>
                </div>
            </div>

            <div className="max-w-7xl mx-auto px-4 py-8">
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                    {/* Main Content */}
                    <div className="lg:col-span-2 space-y-6">
                        {/* Step 1: Address Selection */}
                        {currentStep === 1 && (
                            <div className="bg-white rounded-2xl shadow-lg border border-gray-100">
                                <div className="p-6 border-b border-gray-100">
                                    <h2 className="text-xl font-bold text-gray-800 flex items-center">
                                        <MapPinIcon className="w-6 h-6 mr-3 text-purple-600" />
                                        Select Delivery Address
                                    </h2>
                                </div>
                                <div className="p-6">
                                    <div className="space-y-4">
                                        {userAddresses.map((address, index) => (
                                            <label key={address.id} className="block">
                                                <div className={`border-2 rounded-xl p-4 cursor-pointer transition-all ${
                                                    selectedAddress === index 
                                                        ? 'border-purple-500 bg-purple-50' 
                                                        : 'border-gray-200 hover:border-gray-300'
                                                }`}>
                                                    <div className="flex items-start space-x-3">
                                                        <input
                                                            type="radio"
                                                            name="address"
                                                            checked={selectedAddress === index}
                                                            onChange={() => setSelectedAddress(index)}
                                                            className="mt-1 text-purple-600"
                                                        />
                                                        <div className="flex-1">
                                                            <div className="flex items-center space-x-2 mb-2">
                                                                <span className="font-semibold text-gray-800">{address.name}</span>
                                                                <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                                                                    address.type === 'Home' 
                                                                        ? 'bg-green-100 text-green-800' 
                                                                        : address.type === 'Office'
                                                                        ? 'bg-blue-100 text-blue-800'
                                                                        : 'bg-gray-100 text-gray-800'
                                                                }`}>
                                                                    {address.type}
                                                                </span>
                                                                {address.isDefault && (
                                                                    <span className="px-2 py-1 bg-purple-100 text-purple-800 rounded-full text-xs font-medium">
                                                                        DEFAULT
                                                                    </span>
                                                                )}
                                                            </div>
                                                            <p className="text-gray-600 mb-1">{address.addressLine}</p>
                                                            <p className="text-gray-600 mb-1">
                                                                {address.city}, {address.state} - {address.pincode}
                                                            </p>
                                                            {address.phone && (
                                                                <p className="text-gray-600 text-sm flex items-center">
                                                                    <PhoneIcon className="w-4 h-4 mr-1" />
                                                                    {address.phone}
                                                                </p>
                                                            )}
                                                        </div>
                                                    </div>
                                                </div>
                                            </label>
                                        ))}
                                        
                                        <button
                                            onClick={() => setShowAddAddress(true)}
                                            className="w-full border-2 border-dashed border-gray-300 rounded-xl p-6 text-center hover:border-purple-500 hover:bg-purple-50 transition-all"
                                        >
                                            <PlusIcon className="w-8 h-8 mx-auto mb-2 text-gray-400" />
                                            <span className="text-gray-600 font-medium">Add New Address</span>
                                        </button>
                                    </div>

                                    <div className="mt-6 flex justify-end">
                                        <button
                                            onClick={() => setCurrentStep(2)}
                                            className="bg-purple-600 hover:bg-purple-700 text-white px-8 py-3 rounded-xl font-semibold transition-colors"
                                        >
                                            Continue to Payment
                                        </button>
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* Step 2: Payment Selection */}
                        {currentStep === 2 && (
                            <div className="space-y-6">
                                <div className="bg-white rounded-2xl shadow-lg border border-gray-100">
                                    <div className="p-6 border-b border-gray-100">
                                        <h2 className="text-xl font-bold text-gray-800 flex items-center">
                                            <TruckIcon className="w-6 h-6 mr-3 text-purple-600" />
                                            Delivery Options
                                        </h2>
                                    </div>
                                    <div className="p-6">
                                        <div className="space-y-3">
                                            {deliveryOptions.map((option) => (
                                                <label key={option.id} className="block">
                                                    <div className={`border-2 rounded-xl p-4 cursor-pointer transition-all ${
                                                        selectedDelivery === option.id 
                                                            ? 'border-purple-500 bg-purple-50' 
                                                            : 'border-gray-200 hover:border-gray-300'
                                                    }`}>
                                                        <div className="flex items-center justify-between">
                                                            <div className="flex items-center space-x-3">
                                                                <input
                                                                    type="radio"
                                                                    name="delivery"
                                                                    checked={selectedDelivery === option.id}
                                                                    onChange={() => setSelectedDelivery(option.id)}
                                                                    className="text-purple-600"
                                                                />
                                                                <div>
                                                                    <div className="font-semibold text-gray-800">{option.name}</div>
                                                                    <div className="text-sm text-gray-600">{option.description}</div>
                                                                    <div className="text-sm text-gray-500 flex items-center mt-1">
                                                                        <ClockIcon className="w-4 h-4 mr-1" />
                                                                        {option.time}
                                                                    </div>
                                                                </div>
                                                            </div>
                                                            <div className="text-right">
                                                                <div className="font-semibold text-gray-800">
                                                                    {option.price === 0 ? 'FREE' : `₹${option.price}`}
                                                                </div>
                                                            </div>
                                                        </div>
                                                    </div>
                                                </label>
                                            ))}
                                        </div>
                                    </div>
                                </div>

                                <div className="bg-white rounded-2xl shadow-lg border border-gray-100">
                                    <div className="p-6 border-b border-gray-100">
                                        <h2 className="text-xl font-bold text-gray-800 flex items-center">
                                            <CreditCardIcon className="w-6 h-6 mr-3 text-purple-600" />
                                            Payment Method
                                        </h2>
                                    </div>
                                    <div className="p-6">
                                        <div className="space-y-3">
                                            {paymentMethods.map((method) => (
                                                <label key={method.id} className="block">
                                                    <div className={`border-2 rounded-xl p-4 cursor-pointer transition-all ${
                                                        selectedPayment === method.id 
                                                            ? 'border-purple-500 bg-purple-50' 
                                                            : 'border-gray-200 hover:border-gray-300'
                                                    }`}>
                                                        <div className="flex items-center space-x-3">
                                                            <input
                                                                type="radio"
                                                                name="payment"
                                                                checked={selectedPayment === method.id}
                                                                onChange={() => setSelectedPayment(method.id)}
                                                                className="text-purple-600"
                                                            />
                                                            <method.icon className="w-6 h-6 text-gray-600" />
                                                            <div>
                                                                <div className="font-semibold text-gray-800">{method.name}</div>
                                                                <div className="text-sm text-gray-600">{method.description}</div>
                                                            </div>
                                                        </div>
                                                    </div>
                                                </label>
                                            ))}
                                        </div>
                                    </div>
                                </div>

                                <div className="flex justify-between">
                                    <button
                                        onClick={() => setCurrentStep(1)}
                                        className="bg-gray-200 hover:bg-gray-300 text-gray-700 px-8 py-3 rounded-xl font-semibold transition-colors"
                                    >
                                        Back to Address
                                    </button>
                                    <button
                                        onClick={() => setCurrentStep(3)}
                                        className="bg-purple-600 hover:bg-purple-700 text-white px-8 py-3 rounded-xl font-semibold transition-colors"
                                    >
                                        Review Order
                                    </button>
                                </div>
                            </div>
                        )}

                        {/* Step 3: Order Review */}
                        {currentStep === 3 && (
                            <div className="space-y-6">
                                <div className="bg-white rounded-2xl shadow-lg border border-gray-100">
                                    <div className="p-6 border-b border-gray-100">
                                        <h2 className="text-xl font-bold text-gray-800 flex items-center">
                                            <CheckCircleIcon className="w-6 h-6 mr-3 text-purple-600" />
                                            Review Order - Dynamic Custom ProductIds
                                        </h2>
                                    </div>
                                    <div className="p-6">
                                        {/* Order Items with Dynamic ProductIds */}
                                        <div className="space-y-4">
                                            <h3 className="font-semibold text-gray-800">
                                                Order Items ({cartWithCustomProductIds.length}) - Dynamic PROD_ IDs
                                            </h3>
                                            {cartWithCustomProductIds.map((cartItem) => {
                                                const product = cartItem.productData;
                                                
                                                return (
                                                    <div key={cartItem.customProductId} className="flex space-x-4 p-4 border-2 border-green-200 rounded-xl bg-green-50">
                                                        <img
                                                            src={product.imageUrl || product.image || ''}
                                                            alt={product.name}
                                                            className="w-16 h-16 object-cover rounded-lg"
                                                        />
                                                        <div className="flex-1">
                                                            <h4 className="font-medium text-gray-800">{product.name}</h4>
                                                            <p className="text-sm text-gray-600">by {product.artisanName || product.artisan}</p>


                                                            <div className="flex items-center justify-between mt-2">
                                                                <span className="font-semibold text-gray-800">₹{product.price}</span>
                                                                <span className="text-gray-600">Qty: {cartItem.quantity}</span>
                                                            </div>
                                                        </div>
                                                    </div>
                                                );
                                            })}

                                        </div>
                                    </div>
                                </div>

                                <div className="flex justify-between">
                                    <button
                                        onClick={() => setCurrentStep(2)}
                                        className="bg-gray-200 hover:bg-gray-300 text-gray-700 px-8 py-3 rounded-xl font-semibold transition-colors"
                                    >
                                        Back to Payment
                                    </button>
                                    <button
                                        onClick={handlePlaceOrder}
                                        disabled={processing}
                                        className="bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed text-white px-8 py-3 rounded-xl font-semibold transition-all transform hover:scale-105 shadow-lg"
                                    >
                                        {processing ? 'Processing...' : 'Place Order'}
                                    </button>
                                </div>
                            </div>
                        )}
                    </div>

                    {/* Sidebar */}
                    <div className="space-y-6">
                        <div className="bg-white rounded-2xl shadow-lg border border-gray-100 sticky top-24">
                            <div className="p-6 border-b border-gray-100">
                                <h3 className="text-lg font-bold text-gray-800">Price Details</h3>
                            </div>
                            <div className="p-6 space-y-3">
                                <div className="flex justify-between">
                                    <span className="text-gray-600">Price ({cartWithCustomProductIds.length} items)</span>
                                    <span className="font-medium">₹{originalTotal.toLocaleString()}</span>
                                </div>
                                
                                <div className="flex justify-between text-green-600">
                                    <span>Discount</span>
                                    <span>-₹{discount.toLocaleString()}</span>
                                </div>

                                <div className="flex justify-between">
                                    <span className="text-gray-600">Delivery</span>
                                    <span className={shipping === 0 ? 'text-green-600' : 'font-medium'}>
                                        {shipping === 0 ? 'FREE' : `₹${shipping}`}
                                    </span>
                                </div>

                                <div className="flex justify-between">
                                    <span className="text-gray-600">Tax</span>
                                    <span className="font-medium">₹{tax.toLocaleString()}</span>
                                </div>

                                <div className="border-t pt-3 mt-3">
                                    <div className="flex justify-between text-xl font-bold">
                                        <span>Total Amount</span>
                                        <span>₹{total.toLocaleString()}</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Add Address Modal */}
            {showAddAddress && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-2xl max-w-md w-full max-h-[90vh] overflow-y-auto">
                        <div className="p-6 border-b border-gray-100">
                            <div className="flex justify-between items-center">
                                <h3 className="text-xl font-bold text-gray-800">Add New Address</h3>
                                <button
                                    onClick={() => setShowAddAddress(false)}
                                    className="text-gray-400 hover:text-gray-600"
                                >
                                    <XMarkIcon className="h-6 w-6" />
                                </button>
                            </div>
                        </div>
                        <div className="p-6 space-y-4">
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">Full Name</label>
                                <input
                                    type="text"
                                    value={newAddress.name}
                                    onChange={(e) => setNewAddress({...newAddress, name: e.target.value})}
                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                                    placeholder="Enter full name"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">Phone Number</label>
                                <input
                                    type="tel"
                                    value={newAddress.phone}
                                    onChange={(e) => setNewAddress({...newAddress, phone: e.target.value})}
                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                                    placeholder="Enter phone number"
                                />
                            </div>
                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-2">Address</label>
                                <textarea
                                    value={newAddress.addressLine}
                                    onChange={(e) => setNewAddress({...newAddress, addressLine: e.target.value})}
                                    rows="3"
                                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                                    placeholder="Enter complete address"
                                />
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">City</label>
                                    <input
                                        type="text"
                                        value={newAddress.city}
                                        onChange={(e) => setNewAddress({...newAddress, city: e.target.value})}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                                        placeholder="City"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">State</label>
                                    <input
                                        type="text"
                                        value={newAddress.state}
                                        onChange={(e) => setNewAddress({...newAddress, state: e.target.value})}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                                        placeholder="State"
                                    />
                                </div>
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">Pincode</label>
                                    <input
                                        type="text"
                                        value={newAddress.pincode}
                                        onChange={(e) => setNewAddress({...newAddress, pincode: e.target.value})}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                                        placeholder="Pincode"
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-2">Address Type</label>
                                    <select
                                        value={newAddress.type}
                                        onChange={(e) => setNewAddress({...newAddress, type: e.target.value})}
                                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                                    >
                                        <option value="Home">Home</option>
                                        <option value="Office">Office</option>
                                        <option value="Other">Other</option>
                                    </select>
                                </div>
                            </div>
                            <div className="flex space-x-3 pt-4">
                                <button
                                    onClick={() => setShowAddAddress(false)}
                                    className="flex-1 bg-gray-200 hover:bg-gray-300 text-gray-700 py-3 rounded-xl font-semibold transition-colors"
                                >
                                    Cancel
                                </button>
                                <button
                                    onClick={handleAddAddress}
                                    className="flex-1 bg-purple-600 hover:bg-purple-700 text-white py-3 rounded-xl font-semibold transition-colors"
                                >
                                    Add Address
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Checkout;
