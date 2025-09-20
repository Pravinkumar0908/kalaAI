// src/Buyer-panel/pages/Cart.jsx
import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useProducts } from '../../context/ProductContext';
import {
    ShoppingCartIcon,
    TrashIcon,
    HeartIcon,
    PlusIcon,
    MinusIcon,
    XMarkIcon,
    CheckCircleIcon,
    TruckIcon,
    GiftIcon,
    CurrencyRupeeIcon,
    SparklesIcon,
    ClockIcon,
    ShieldCheckIcon,
    ArrowLeftIcon,
    TagIcon,
    StarIcon,
    MapPinIcon,
    PencilIcon
} from '@heroicons/react/24/outline';
import { HeartIcon as HeartSolidIcon } from '@heroicons/react/24/solid';

const Cart = () => {
    const navigate = useNavigate();
    const { 
        cart, 
        cartLoading, 
        user, 
        authLoading,
        updateCartQuantity, 
        removeFromCart, 
        addToWishlist, 
        clearCart,
        getCartItems,
        getCartTotal,
        getCartItemCount,
        getUserAddresses,
        addUserAddress,
        updateUserAddress,
        deleteUserAddress
    } = useProducts();
    
    const [removingItems, setRemovingItems] = useState(new Set());
    const [showClearConfirm, setShowClearConfirm] = useState(false);
    const [promoCode, setPromoCode] = useState('');
    const [appliedPromo, setAppliedPromo] = useState(null);
    const [selectedAddress, setSelectedAddress] = useState(0);
    
    // Address related states
    const [addresses, setAddresses] = useState([]);
    const [loadingAddresses, setLoadingAddresses] = useState(true);
    const [showAddAddress, setShowAddAddress] = useState(false);
    const [editingAddress, setEditingAddress] = useState(null);
    const [savingAddress, setSavingAddress] = useState(false);
    const [addressForm, setAddressForm] = useState({
        name: '',
        phone: '',
        addressLine: '',
        city: '',
        state: '',
        pincode: '',
        type: 'Home',
        isDefault: false
    });

    // Get cart items with product details using the context method
    const cartItems = getCartItems();

    // Load user addresses
    useEffect(() => {
        const loadAddresses = async () => {
            if (user && !authLoading) {
                try {
                    setLoadingAddresses(true);
                    console.log('🏠 Loading addresses for user:', user.uid);
                    
                    const userAddresses = await getUserAddresses(user.uid);
                    console.log('✅ Loaded addresses:', userAddresses);
                    
                    setAddresses(userAddresses || []);
                    
                    // Set default address as selected
                    const defaultAddressIndex = userAddresses?.findIndex(addr => addr.isDefault) || 0;
                    setSelectedAddress(defaultAddressIndex >= 0 ? defaultAddressIndex : 0);
                } catch (error) {
                    console.error('❌ Error loading addresses:', error);
                    setAddresses([]);
                } finally {
                    setLoadingAddresses(false);
                }
            } else if (!user && !authLoading) {
                setAddresses([]);
                setLoadingAddresses(false);
            }
        };

        loadAddresses();
    }, [user, authLoading, getUserAddresses]);

    // Check if user is logged in - BUT ONLY AFTER auth is loaded
    useEffect(() => {
        if (!authLoading && !user) {
            console.log('🔍 No user found after auth loaded, redirecting to login');
            navigate('/login', { 
                state: { 
                    from: '/cart',
                    message: 'Please login to view your cart' 
                }
            });
        }
    }, [user, authLoading, navigate]);

    // Calculate totals - Fixed price parsing
    const subtotal = cartItems.reduce((sum, item) => {
        // Handle both string with ₹ symbol and numeric values
        let price = 0;
        if (typeof item.price === 'string') {
            price = parseFloat(item.price.replace(/[₹,]/g, '')) || 0;
        } else if (typeof item.price === 'number') {
            price = item.price;
        } else if (item.numericPrice) {
            price = item.numericPrice;
        }
        return sum + (price * item.cartQuantity);
    }, 0);

    const originalTotal = cartItems.reduce((sum, item) => {
        let originalPrice = 0;
        if (typeof item.originalPrice === 'string') {
            originalPrice = parseFloat(item.originalPrice.replace(/[₹,]/g, '')) || 0;
        } else if (typeof item.originalPrice === 'number') {
            originalPrice = item.originalPrice;
        }
        
        // If no original price, use current price
        if (originalPrice === 0) {
            if (typeof item.price === 'string') {
                originalPrice = parseFloat(item.price.replace(/[₹,]/g, '')) || 0;
            } else if (typeof item.price === 'number') {
                originalPrice = item.price;
            } else if (item.numericPrice) {
                originalPrice = item.numericPrice;
            }
        }
        
        return sum + (originalPrice * item.cartQuantity);
    }, 0);

    const discount = originalTotal - subtotal;
    const promoDiscount = appliedPromo ? (subtotal * appliedPromo.discount) / 100 : 0;
    const shipping = subtotal > 499 ? 0 : 40;
    const total = subtotal - promoDiscount + shipping;

    // Promo codes
    const promoCodes = {
        'SAVE10': { discount: 10, description: '10% off on all items' },
        'FIRST20': { discount: 20, description: '20% off for first-time buyers' },
        'ARTISAN15': { discount: 15, description: '15% off on artisan products' }
    };

    // Address form handlers
    const handleAddressFormChange = (e) => {
        const { name, value, type, checked } = e.target;
        setAddressForm(prev => ({
            ...prev,
            [name]: type === 'checkbox' ? checked : value
        }));
    };

    const resetAddressForm = () => {
        setAddressForm({
            name: user?.displayName || user?.fullName || '',
            phone: user?.phone || '',
            addressLine: '',
            city: '',
            state: '',
            pincode: '',
            type: 'Home',
            isDefault: addresses.length === 0 // Make first address default
        });
    };

    const handleAddAddress = () => {
        resetAddressForm();
        setEditingAddress(null);
        setShowAddAddress(true);
    };

    const handleEditAddress = (address) => {
        setAddressForm({
            name: address.name || '',
            phone: address.phone || '',
            addressLine: address.addressLine || '',
            city: address.city || '',
            state: address.state || '',
            pincode: address.pincode || '',
            type: address.type || 'Home',
            isDefault: address.isDefault || false
        });
        setEditingAddress(address);
        setShowAddAddress(true);
    };

    const handleSaveAddress = async () => {
        // Validation
        if (!addressForm.name.trim()) {
            alert('Name is required');
            return;
        }
        if (!addressForm.phone.trim()) {
            alert('Phone number is required');
            return;
        }
        if (!addressForm.addressLine.trim()) {
            alert('Address is required');
            return;
        }

        try {
            setSavingAddress(true);
            console.log('💾 Saving address...', addressForm);

            const addressData = {
                ...addressForm,
                name: addressForm.name.trim(),
                phone: addressForm.phone.trim(),
                addressLine: addressForm.addressLine.trim(),
                city: addressForm.city.trim(),
                state: addressForm.state.trim(),
                pincode: addressForm.pincode.trim(),
                buyerId: user.uid,
                buyerEmail: user.email,
                updatedAt: new Date().toISOString()
            };

            if (editingAddress) {
                // Update existing address
                await updateUserAddress(user.uid, editingAddress.id, addressData);
                console.log('✅ Address updated successfully');
            } else {
                // Add new address
                addressData.id = Date.now();
                addressData.createdAt = new Date().toISOString();
                await addUserAddress(user.uid, addressData);
                console.log('✅ Address added successfully');
            }

            // Reload addresses
            const updatedAddresses = await getUserAddresses(user.uid);
            setAddresses(updatedAddresses || []);
            
            // If this was set as default, update selected address
            if (addressData.isDefault) {
                const newDefaultIndex = updatedAddresses?.findIndex(addr => addr.isDefault) || 0;
                setSelectedAddress(newDefaultIndex >= 0 ? newDefaultIndex : 0);
            }
            
            setShowAddAddress(false);
            setEditingAddress(null);
            resetAddressForm();

        } catch (error) {
            console.error('❌ Error saving address:', error);
            alert(`Failed to ${editingAddress ? 'update' : 'save'} address. Please try again.`);
        } finally {
            setSavingAddress(false);
        }
    };

    const handleDeleteAddress = async (addressId) => {
        if (!window.confirm('Are you sure you want to delete this address?')) {
            return;
        }

        try {
            console.log('🗑️ Deleting address:', addressId);
            await deleteUserAddress(user.uid, addressId);
            
            const updatedAddresses = await getUserAddresses(user.uid);
            setAddresses(updatedAddresses || []);
            
            // Reset selected address if deleted
            if (selectedAddress >= updatedAddresses.length) {
                setSelectedAddress(Math.max(0, updatedAddresses.length - 1));
            }
            
            console.log('✅ Address deleted successfully');
        } catch (error) {
            console.error('❌ Error deleting address:', error);
            alert('Failed to delete address. Please try again.');
        }
    };

    const handleQuantityUpdate = async (productId, newQuantity) => {
        if (newQuantity <= 0) {
            handleRemoveItem(productId);
            return;
        }
        await updateCartQuantity(productId, newQuantity);
    };

    const handleRemoveItem = async (productId) => {
        setRemovingItems(prev => new Set([...prev, productId]));
        
        try {
            await removeFromCart(productId);
        } catch (error) {
            console.error('Error removing item:', error);
        } finally {
            setTimeout(() => {
                setRemovingItems(prev => {
                    const newSet = new Set(prev);
                    newSet.delete(productId);
                    return newSet;
                });
            }, 300);
        }
    };

    const handleApplyPromo = () => {
        const code = promoCode.toUpperCase();
        if (promoCodes[code]) {
            setAppliedPromo({
                code: code,
                ...promoCodes[code]
            });
            alert(`✅ Promo code ${code} applied! ${promoCodes[code].description}`);
        } else {
            alert('❌ Invalid promo code!');
        }
        setPromoCode('');
    };

    const handleClearCart = async () => {
        try {
            await clearCart();
            setShowClearConfirm(false);
        } catch (error) {
            console.error('Error clearing cart:', error);
            alert('Failed to clear cart. Please try again.');
        }
    };

    // Show loading while auth is being determined
    if (authLoading) {
        return (
            <div className="bg-white min-h-screen">
                <div className="max-w-6xl mx-auto px-4 py-8">
                    <div className="text-center py-16">
                        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500 mx-auto mb-4"></div>
                        <p className="text-gray-600">Loading...</p>
                    </div>
                </div>
            </div>
        );
    }

    // Show loading while cart is being fetched
    if (cartLoading) {
        return (
            <div className="bg-white min-h-screen">
                <div className="max-w-6xl mx-auto px-4 py-8">
                    <div className="text-center py-16">
                        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-orange-500 mx-auto mb-4"></div>
                        <p className="text-gray-600">Loading your cart...</p>
                    </div>
                </div>
            </div>
        );
    }

    // Empty Cart Component
    const EmptyCart = () => (
        <div className="bg-white min-h-screen">
            <div className="max-w-6xl mx-auto px-4 py-8">
                <div className="text-center py-16">
                    <div className="w-48 h-48 mx-auto mb-6 bg-gray-100 rounded-lg flex items-center justify-center">
                        <ShoppingCartIcon className="h-24 w-24 text-gray-400" />
                    </div>
                    <h2 className="text-2xl font-medium text-gray-900 mb-2">Your cart is empty</h2>
                    <p className="text-gray-600 mb-6">Add items to it now.</p>
                    <Link
                        to="/"
                        className="bg-orange-500 hover:bg-orange-600 text-white px-8 py-3 rounded text-sm font-medium transition-colors"
                    >
                        Shop now
                    </Link>
                </div>
            </div>
        </div>
    );

    if (cartItems.length === 0) {
        return <EmptyCart />;
    }

    return (
        <div className="bg-gray-100 min-h-screen">
            {/* Header */}
            <div className="bg-white shadow-sm border-b">
                <div className="max-w-6xl mx-auto px-4 py-3">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-2 text-sm">
                            <Link to="/" className="text-blue-600 hover:underline">Home</Link>
                            <span className="text-gray-400">/</span>
                            <span className="text-gray-700">My Cart</span>
                        </div>
                        
                        {cartItems.length > 0 && (
                            <button
                                onClick={() => setShowClearConfirm(true)}
                                className="text-red-600 hover:text-red-800 text-sm font-medium"
                            >
                                Clear Cart
                            </button>
                        )}
                    </div>
                </div>
            </div>

            <div className="max-w-6xl mx-auto px-4 py-6">
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                    {/* Cart Items - Left Side */}
                    <div className="lg:col-span-2 space-y-4">
                        {/* User Info */}
                        {user && (
                            <div className="bg-white rounded shadow-sm border p-4">
                                <div className="flex items-center space-x-3">
                                    <div className="w-10 h-10 bg-orange-500 rounded-full flex items-center justify-center text-white font-medium">
                                        {user.displayName?.charAt(0) || user.email?.charAt(0) || 'U'}
                                    </div>
                                    <div>
                                        <p className="font-medium capitalize text-gray-900">
                                            {user.displayName || user.fullName || user.email}
                                        </p>
                                        <p className="text-sm capitalize text-gray-600">{user.email}</p>
                                    </div>
                                </div>
                            </div>
                        )}

                        {/* Delivery Address */}
                        <div className="bg-white rounded shadow-sm border">
                            <div className="px-6 py-4 border-b bg-blue-600 text-white">
                                <h3 className="font-medium flex items-center">
                                    <MapPinIcon className="h-5 w-5 mr-2" />
                                    Deliver to
                                </h3>
                            </div>
                            <div className="p-6">
                                {loadingAddresses ? (
                                    <div className="text-center py-4">
                                        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-500 mx-auto mb-2"></div>
                                        <p className="text-gray-600">Loading addresses...</p>
                                    </div>
                                ) : addresses.length > 0 ? (
                                    <div className="space-y-4">
                                        {addresses.map((addr, index) => (
                                            <div key={addr.id} className="border rounded p-4">
                                                <label className="flex items-start space-x-3 cursor-pointer">
                                                    <input
                                                        type="radio"
                                                        name="address"
                                                        checked={selectedAddress === index}
                                                        onChange={() => setSelectedAddress(index)}
                                                        className="mt-1 text-blue-600"
                                                    />
                                                    <div className="flex-1">
                                                        <div className="flex items-center justify-between mb-2">
                                                            <div className="flex items-center space-x-2">
                                                                <span className="font-medium capitalize">{addr.name}</span>
                                                                <span className="bg-gray-100 text-gray-600 text-xs px-2 py-1 rounded">
                                                                    {addr.type || 'Home'}
                                                                </span>
                                                                {addr.isDefault && (
                                                                    <span className="bg-green-100 text-green-600 text-xs px-2 py-1 rounded">
                                                                        DEFAULT
                                                                    </span>
                                                                )}
                                                            </div>
                                                            <div className="flex items-center space-x-2">
                                                                <button
                                                                    onClick={() => handleEditAddress(addr)}
                                                                    className="text-blue-600 hover:text-blue-800"
                                                                    title="Edit Address"
                                                                >
                                                                    <PencilIcon className="h-4 w-4" />
                                                                </button>
                                                                {addresses.length > 1 && (
                                                                    <button
                                                                        onClick={() => handleDeleteAddress(addr.id)}
                                                                        className="text-red-600 hover:text-red-800"
                                                                        title="Delete Address"
                                                                    >
                                                                        <TrashIcon className="h-4 w-4" />
                                                                    </button>
                                                                )}
                                                            </div>
                                                        </div>
                                                        <p className="text-gray-600 text-sm">
                                                            {addr.addressLine}
                                                            {addr.city && `, ${addr.city}`}
                                                            {addr.state && `, ${addr.state}`}
                                                            {addr.pincode && ` - ${addr.pincode}`}
                                                        </p>
                                                        {addr.phone && (
                                                            <p className="text-gray-600 text-sm">📞 {addr.phone}</p>
                                                        )}
                                                    </div>
                                                </label>
                                            </div>
                                        ))}
                                        <button
                                            onClick={handleAddAddress}
                                            className="mt-4 text-blue-600 font-medium text-sm hover:underline flex items-center"
                                        >
                                            <PlusIcon className="h-4 w-4 mr-1" />
                                            Add New Address
                                        </button>
                                    </div>
                                ) : (
                                    <div className="text-center py-8">
                                        <MapPinIcon className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                                        <p className="text-gray-600 mb-4">No delivery addresses found</p>
                                        <button
                                            onClick={handleAddAddress}
                                            className="bg-blue-600 text-white px-6 py-2 rounded font-medium hover:bg-blue-700 transition-colors"
                                        >
                                            Add Address
                                        </button>
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Cart Items */}
                        <div className="bg-white rounded shadow-sm border">
                            <div className="px-6 py-4 border-b">
                                <h3 className="font-medium text-gray-900">
                                    My Cart ({cartItems.length} item{cartItems.length !== 1 ? 's' : ''})
                                </h3>
                            </div>

                            <div className="divide-y divide-gray-200">
                                {cartItems.map((item) => (
                                    <div
                                        key={item.id}
                                        className={`p-6 transition-all duration-300 ${
                                            removingItems.has(item.id) ? 'opacity-50' : ''
                                        }`}
                                    >
                                        <div className="flex space-x-4">
                                            {/* Product Image */}
                                            <div className="flex-shrink-0">
                                                <img
                                                    src={item.image}
                                                    alt={item.name}
                                                    className="w-24 h-24 object-cover rounded border"
                                                    onError={(e) => {
                                                        e.target.src = 'https://via.placeholder.com/100x100?text=Product';
                                                    }}
                                                />
                                            </div>

                                            {/* Product Details */}
                                            <div className="flex-1 min-w-0">
                                                <h4 className="text-base font-medium text-gray-900 line-clamp-2 mb-1">
                                                    {item.name}
                                                </h4>
                                                <p className="text-sm text-gray-600 mb-2">
                                                    by {item.artisan || 'Unknown Artisan'}
                                                </p>

                                                {/* Rating */}
                                                <div className="flex items-center space-x-1 mb-3">
                                                    <div className="flex items-center">
                                                        <span className="bg-green-600 text-white text-xs px-2 py-1 rounded flex items-center">
                                                            {item.rating} <StarIcon className="h-3 w-3 ml-1" />
                                                        </span>
                                                    </div>
                                                    <span className="text-gray-500 text-sm">({item.reviews} reviews)</span>
                                                </div>

                                                {/* Price */}
                                                <div className="flex items-center space-x-2 mb-3">
                                                    <span className="text-xl font-medium text-gray-900">
                                                        ₹{typeof item.price === 'string' ? item.price.replace('₹', '') : item.price?.toLocaleString()}
                                                    </span>
                                                    {item.originalPrice && (
                                                        <>
                                                            <span className="text-gray-500 line-through">
                                                                ₹{typeof item.originalPrice === 'string' ? item.originalPrice.replace('₹', '') : item.originalPrice?.toLocaleString()}
                                                            </span>
                                                            {item.discount && (
                                                                <span className="text-green-600 text-sm font-medium">
                                                                    {item.discount}% off
                                                                </span>
                                                            )}
                                                        </>
                                                    )}
                                                </div>

                                                {/* Delivery Info */}
                                                <div className="flex items-center text-sm text-gray-600 mb-4">
                                                    <TruckIcon className="h-4 w-4 mr-1" />
                                                    <span>
                                                        {shipping === 0 ? 'Free delivery' : `₹${shipping} delivery charge`}
                                                    </span>
                                                </div>

                                                {/* Quantity and Actions */}
                                                <div className="flex items-center justify-between">
                                                    <div className="flex items-center space-x-3">
                                                        {/* Quantity */}
                                                        <div className="flex items-center border rounded">
                                                            <button
                                                                onClick={() => handleQuantityUpdate(item.id, item.cartQuantity - 1)}
                                                                className="p-2 hover:bg-gray-100 text-gray-600"
                                                                disabled={cartLoading}
                                                            >
                                                                <MinusIcon className="h-4 w-4" />
                                                            </button>
                                                            <span className="px-4 py-2 min-w-[50px] text-center font-medium">
                                                                {item.cartQuantity}
                                                            </span>
                                                            <button
                                                                onClick={() => handleQuantityUpdate(item.id, item.cartQuantity + 1)}
                                                                className="p-2 hover:bg-gray-100 text-gray-600"
                                                                disabled={cartLoading}
                                                            >
                                                                <PlusIcon className="h-4 w-4" />
                                                            </button>
                                                        </div>

                                                        {/* Save for Later */}
                                                        <button
                                                            onClick={() => addToWishlist(item.id)}
                                                            className="text-gray-600 hover:text-gray-800 text-sm font-medium"
                                                        >
                                                            SAVE FOR LATER
                                                        </button>

                                                        {/* Remove */}
                                                        <button
                                                            onClick={() => handleRemoveItem(item.id)}
                                                            className="text-gray-600 hover:text-gray-800 text-sm font-medium"
                                                            disabled={cartLoading}
                                                        >
                                                            REMOVE
                                                        </button>
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>

                            {/* Place Order Button (Mobile) */}
                            <div className="p-6 border-t bg-white lg:hidden">
                                <button
                                    onClick={() => navigate('/checkout')}
                                    className="w-full bg-orange-500 hover:bg-orange-600 text-white py-3 px-6 rounded font-medium transition-colors"
                                    disabled={cartLoading || addresses.length === 0}
                                >
                                    {cartLoading ? 'Processing...' : addresses.length === 0 ? 'Add Address to Continue' : 'PLACE ORDER'}
                                </button>
                            </div>
                        </div>
                    </div>

                    {/* Price Details - Right Side */}
                    <div className="space-y-4">
                        {/* Coupons */}
                        <div className="bg-white rounded shadow-sm border">
                            <div className="px-6 py-4 border-b">
                                <h3 className="font-medium text-gray-900 flex items-center">
                                    <TagIcon className="h-5 w-5 mr-2 text-green-600" />
                                    Apply Coupon
                                </h3>
                            </div>
                            <div className="p-6">
                                <div className="flex space-x-3">
                                    <input
                                        type="text"
                                        value={promoCode}
                                        onChange={(e) => setPromoCode(e.target.value.toUpperCase())}
                                        placeholder="Enter coupon code"
                                        className="flex-1 px-3 py-2 border rounded text-sm focus:outline-none focus:border-blue-500"
                                    />
                                    <button
                                        onClick={handleApplyPromo}
                                        className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded text-sm font-medium transition-colors"
                                        disabled={!promoCode.trim()}
                                    >
                                        APPLY
                                    </button>
                                </div>

                                {appliedPromo && (
                                    <div className="mt-3 flex items-center justify-between bg-green-50 border border-green-200 rounded p-3">
                                        <div className="flex items-center space-x-2">
                                            <CheckCircleIcon className="h-4 w-4 text-green-600" />
                                            <span className="text-green-800 text-sm font-medium">
                                                {appliedPromo.code} Applied
                                            </span>
                                        </div>
                                        <button
                                            onClick={() => setAppliedPromo(null)}
                                            className="text-green-600 hover:text-green-800"
                                        >
                                            <XMarkIcon className="h-4 w-4" />
                                        </button>
                                    </div>
                                )}

                                <div className="mt-4">
                                    <p className="text-sm text-gray-600 mb-2">Available Coupons:</p>
                                    <div className="space-y-2">
                                        {Object.entries(promoCodes).map(([code, details]) => (
                                            <button
                                                key={code}
                                                onClick={() => setPromoCode(code)}
                                                className="w-full text-left p-2 border rounded text-sm hover:bg-gray-50 transition-colors"
                                            >
                                                <div className="font-medium text-gray-900">{code}</div>
                                                <div className="text-gray-600">{details.description}</div>
                                            </button>
                                        ))}
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Price Details */}
                        <div className="bg-white rounded shadow-sm border sticky top-4">
                            <div className="px-6 py-4 border-b">
                                <h3 className="font-medium text-gray-900">PRICE DETAILS</h3>
                            </div>
                            <div className="p-6 space-y-3">
                                <div className="flex justify-between">
                                    <span className="text-gray-600">Price ({cartItems.length} item{cartItems.length !== 1 ? 's' : ''})</span>
                                    <span className="font-medium">₹{Math.round(originalTotal).toLocaleString()}</span>
                                </div>
                                
                                <div className="flex justify-between text-green-600">
                                    <span>Discount</span>
                                    <span>-₹{Math.round(discount).toLocaleString()}</span>
                                </div>

                                {appliedPromo && (
                                    <div className="flex justify-between text-green-600">
                                        <span>Coupon Discount</span>
                                        <span>-₹{Math.round(promoDiscount).toLocaleString()}</span>
                                    </div>
                                )}

                                <div className="flex justify-between">
                                    <span className="text-gray-600">Delivery Charges</span>
                                    <span className={shipping === 0 ? 'text-green-600' : 'font-medium'}>
                                        {shipping === 0 ? 'FREE' : `₹${shipping}`}
                                    </span>
                                </div>

                                {shipping === 0 && (
                                    <div className="text-green-600 text-sm">
                                        <CheckCircleIcon className="h-4 w-4 inline mr-1" />
                                        You saved ₹40 on delivery!
                                    </div>
                                )}

                                <div className="border-t pt-3 mt-3">
                                    <div className="flex justify-between text-lg font-medium">
                                        <span>Total Amount</span>
                                        <span>₹{Math.round(total).toLocaleString()}</span>
                                    </div>
                                </div>

                                {(discount + promoDiscount) > 0 && (
                                    <div className="bg-green-50 text-green-800 p-3 rounded text-sm">
                                        <SparklesIcon className="h-4 w-4 inline mr-1" />
                                        You will save ₹{Math.round(discount + promoDiscount).toLocaleString()} on this order
                                    </div>
                                )}

                                <button
                                    onClick={() => navigate('/checkout')}
                                    className="w-full bg-orange-500 hover:bg-orange-600 text-white py-3 px-6 rounded font-medium mt-6 transition-colors disabled:bg-gray-400 disabled:cursor-not-allowed"
                                    disabled={cartLoading || addresses.length === 0}
                                >
                                    {cartLoading ? 'Processing...' : addresses.length === 0 ? 'Add Address to Continue' : 'PLACE ORDER'}
                                </button>
                            </div>
                        </div>

                        {/* Safe and Secure */}
                        <div className="bg-white rounded shadow-sm border p-6">
                            <div className="flex items-center space-x-3 text-sm text-gray-600 mb-3">
                                <ShieldCheckIcon className="h-5 w-5 text-green-600" />
                                <span>Safe and Secure Payments. Easy returns.</span>
                            </div>
                            <div className="flex items-center space-x-3 text-sm text-gray-600">
                                <TruckIcon className="h-5 w-5 text-blue-600" />
                                <span>100% Authentic products</span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>

            {/* Add/Edit Address Modal */}
            {showAddAddress && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
                    <div className="bg-white rounded-lg max-w-md mx-auto w-full max-h-[90vh] overflow-y-auto">
                        <div className="sticky top-0 bg-white px-6 py-4 border-b">
                            <div className="flex items-center justify-between">
                                <h3 className="text-lg font-medium text-gray-900">
                                    {editingAddress ? 'Edit Address' : 'Add New Address'}
                                </h3>
                                <button
                                    onClick={() => setShowAddAddress(false)}
                                    className="text-gray-400 hover:text-gray-600"
                                    disabled={savingAddress}
                                >
                                    <XMarkIcon className="h-6 w-6" />
                                </button>
                            </div>
                        </div>

                        <div className="p-6 space-y-4">
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Name *</label>
                                    <input
                                        type="text"
                                        name="name"
                                        value={addressForm.name}
                                        onChange={handleAddressFormChange}
                                        className="w-full px-3 py-2 border rounded focus:outline-none focus:border-blue-500"
                                        placeholder="Full Name"
                                        required
                                        disabled={savingAddress}
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Phone *</label>
                                    <input
                                        type="tel"
                                        name="phone"
                                        value={addressForm.phone}
                                        onChange={handleAddressFormChange}
                                        className="w-full px-3 py-2 border rounded focus:outline-none focus:border-blue-500"
                                        placeholder="Phone Number"
                                        required
                                        disabled={savingAddress}
                                    />
                                </div>
                            </div>

                            <div>
                                <label className="block text-sm font-medium text-gray-700 mb-1">Address Line *</label>
                                <textarea
                                    name="addressLine"
                                    value={addressForm.addressLine}
                                    onChange={handleAddressFormChange}
                                    rows="3"
                                    className="w-full px-3 py-2 border rounded focus:outline-none focus:border-blue-500"
                                    placeholder="House/Flat/Office No, Area, Street, Landmark"
                                    required
                                    disabled={savingAddress}
                                />
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">City</label>
                                    <input
                                        type="text"
                                        name="city"
                                        value={addressForm.city}
                                        onChange={handleAddressFormChange}
                                        className="w-full px-3 py-2 border rounded focus:outline-none focus:border-blue-500"
                                        placeholder="City"
                                        disabled={savingAddress}
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">State</label>
                                    <input
                                        type="text"
                                        name="state"
                                        value={addressForm.state}
                                        onChange={handleAddressFormChange}
                                        className="w-full px-3 py-2 border rounded focus:outline-none focus:border-blue-500"
                                        placeholder="State"
                                        disabled={savingAddress}
                                    />
                                </div>
                            </div>

                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">PIN Code</label>
                                    <input
                                        type="text"
                                        name="pincode"
                                        value={addressForm.pincode}
                                        onChange={handleAddressFormChange}
                                        className="w-full px-3 py-2 border rounded focus:outline-none focus:border-blue-500"
                                        placeholder="PIN Code"
                                        disabled={savingAddress}
                                    />
                                </div>
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 mb-1">Address Type</label>
                                    <select
                                        name="type"
                                        value={addressForm.type}
                                        onChange={handleAddressFormChange}
                                        className="w-full px-3 py-2 border rounded focus:outline-none focus:border-blue-500"
                                        disabled={savingAddress}
                                    >
                                        <option value="Home">Home</option>
                                        <option value="Work">Work</option>
                                        <option value="Other">Other</option>
                                    </select>
                                </div>
                            </div>

                            <div className="flex items-center">
                                <input
                                    type="checkbox"
                                    name="isDefault"
                                    checked={addressForm.isDefault}
                                    onChange={handleAddressFormChange}
                                    className="mr-2"
                                    disabled={savingAddress}
                                />
                                <label className="text-sm text-gray-700">Make this my default address</label>
                            </div>
                        </div>

                        <div className="sticky bottom-0 bg-white px-6 py-4 border-t">
                            <div className="flex space-x-3">
                                <button
                                    onClick={() => setShowAddAddress(false)}
                                    className="flex-1 bg-gray-100 text-gray-700 py-2 px-4 rounded font-medium hover:bg-gray-200 transition-colors"
                                    disabled={savingAddress}
                                >
                                    Cancel
                                </button>
                                <button
                                    onClick={handleSaveAddress}
                                    className="flex-1 bg-blue-600 text-white py-2 px-4 rounded font-medium hover:bg-blue-700 transition-colors disabled:bg-gray-400"
                                    disabled={savingAddress}
                                >
                                    {savingAddress ? 'Saving...' : editingAddress ? 'Update Address' : 'Save Address'}
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            )}

            {/* Clear Cart Confirmation Modal */}
            {showClearConfirm && (
                <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
                    <div className="bg-white rounded-lg p-6 max-w-md mx-4">
                        <h3 className="text-lg font-medium text-gray-900 mb-4">Clear Cart?</h3>
                        <p className="text-gray-600 mb-6">Are you sure you want to remove all items from your cart?</p>
                        <div className="flex space-x-3">
                            <button
                                onClick={() => setShowClearConfirm(false)}
                                className="flex-1 bg-gray-100 text-gray-700 py-2 px-4 rounded font-medium hover:bg-gray-200 transition-colors"
                            >
                                Cancel
                            </button>
                            <button
                                onClick={handleClearCart}
                                className="flex-1 bg-red-500 text-white py-2 px-4 rounded font-medium hover:bg-red-600 transition-colors"
                                disabled={cartLoading}
                            >
                                {cartLoading ? 'Clearing...' : 'Clear Cart'}
                            </button>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
};

export default Cart;
