// src/context/ProductContext.js
import React, { createContext, useContext, useState, useEffect } from "react";
import { 
    getFirestore, 
    collection, 
    getDocs, 
    query, 
    where, 
    addDoc, 
    updateDoc, 
    deleteDoc, 
    doc,
    getDoc,
    setDoc,
    onSnapshot 
} from 'firebase/firestore';
import { getAuth, onAuthStateChanged } from 'firebase/auth';
import { app } from '../config/firebase';

const ProductContext = createContext();

export const ProductProvider = ({ children }) => {
    const [products, setProducts] = useState([]);
    const [loading, setLoading] = useState(true);
    const [cart, setCart] = useState([]);
    const [wishlist, setWishlist] = useState([]);
    const [user, setUser] = useState(null);
    const [authLoading, setAuthLoading] = useState(true);
    const [cartLoading, setCartLoading] = useState(false);
    
    // 🆕 Product View Modal States
    const [selectedProduct, setSelectedProduct] = useState(null);
    const [isProductViewOpen, setIsProductViewOpen] = useState(false);

    const firestore = getFirestore(app);
    const auth = getAuth(app);

    // Listen to auth state changes
    useEffect(() => {
        setAuthLoading(true);
        const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
            console.log('🔍 Auth state changed:', currentUser ? 'User logged in' : 'No user');
            setUser(currentUser);
            setAuthLoading(false);
            
            if (currentUser) {
                // Fetch cart when user logs in
                fetchCartFromFirestore(currentUser.uid);
            } else {
                // Clear cart when user logs out
                setCart([]);
            }
        });

        return () => unsubscribe();
    }, []);

    // 🔥 Fetch Products from Firestore
    const fetchProducts = async () => {
        try {
            setLoading(true);
            console.log('🔍 Fetching products from Firestore...');

            const productsQuery = query(
                collection(firestore, 'products'),
                where('isActive', '==', true)
            );

            const querySnapshot = await getDocs(productsQuery);
            const fetchedProducts = [];

            querySnapshot.forEach((doc) => {
                const data = doc.data();
                
                const transformedProduct = {
                    id: doc.id,
                    name: data.name || data.title || 'Unnamed Product',
                    title: data.title || data.name || 'Unnamed Product',
                    price: `₹${data.price?.toLocaleString() || '0'}`,
                    originalPrice: `₹${Math.floor((data.price || 0) * 1.2).toLocaleString()}`,
                    numericPrice: data.price || 0,
                    
                    image: data.imageUrl || data.image || 'https://via.placeholder.com/500x500?text=No+Image',
                    images: data.images || [data.imageUrl || data.image] || ['https://via.placeholder.com/500x500?text=No+Image'],
                    
                    rating: data.rating || (4.2 + Math.random() * 0.8).toFixed(1),
                    reviews: data.reviews || Math.floor(Math.random() * 200) + 10,
                    
                    category: data.category || 'Handmade Crafts',
                    artisan: data.artisanName || data.artisanEmail?.split('@')[0] || 'Unknown Artisan',
                    
                    discount: data.originalPrice && data.price ? 
                        `${Math.round(((data.originalPrice - data.price) / data.originalPrice) * 100)}% OFF` : 
                        `${Math.floor(Math.random() * 20) + 5}% OFF`,
                    
                    description: data.description || 'Handcrafted with love from Gudha, Rajasthan',
                    fullDescription: data.story || data.description || 'Beautiful handcrafted item made by skilled artisans.',
                    
                    tags: Array.isArray(data.tags) ? data.tags : 
                          data.tags ? [data.tags] : 
                          ['handmade', 'traditional', 'authentic'],
                    
                    inStock: data.inStock !== false && (data.quantity || 0) > 0,
                    featured: data.featured || false,
                    freeShipping: data.price >= 1000,
                    handmade: true,
                    newArrival: data.createdAt ? 
                        (new Date() - (data.createdAt.seconds * 1000)) < (30 * 24 * 60 * 60 * 1000) :
                        Math.random() > 0.7,
                    bestSeller: data.featured || Math.random() > 0.8,
                    
                    sku: doc.id.substring(0, 8).toUpperCase(),
                    weight: data.weight || '0.5 kg',
                    dimensions: data.dimensions || 'Standard size',
                    material: data.materials || 'Mixed materials',
                    careInstructions: data.careInstructions || 'Handle with care, keep away from moisture',
                    origin: data.location || '',
                    
                    artisanId: data.artisanId,
                    artisanEmail: data.artisanEmail,
                    craftTime: data.craftTime || '3-5 days',
                    story: data.story,
                    quantity: data.quantity || 0,
                    createdAt: data.createdAt,
                    updatedAt: data.updatedAt,
                    location: data.location || ''
                };

                fetchedProducts.push(transformedProduct);
            });

            console.log(`✅ Fetched ${fetchedProducts.length} products from Firestore`);
            setProducts(fetchedProducts);

        } catch (error) {
            console.error('❌ Error fetching products:', error);
            setProducts([]);
        } finally {
            setLoading(false);
        }
    };

    // 🛒 Fetch Cart from Firestore
    const fetchCartFromFirestore = async (buyerId) => {
        try {
            setCartLoading(true);
            console.log('🛒 Fetching cart from Firestore for buyer:', buyerId);

            const cartQuery = query(
                collection(firestore, 'cart'),
                where('buyerId', '==', buyerId)
            );

            // Real-time listener for cart changes
            const unsubscribe = onSnapshot(cartQuery, (querySnapshot) => {
                const cartItems = [];
                querySnapshot.forEach((doc) => {
                    cartItems.push({
                        id: doc.id,
                        ...doc.data()
                    });
                });
                
                console.log(`✅ Fetched ${cartItems.length} cart items from Firestore`);
                setCart(cartItems);
                setCartLoading(false);
            });

            return unsubscribe;

        } catch (error) {
            console.error('❌ Error fetching cart:', error);
            setCart([]);
            setCartLoading(false);
        }
    };

    // 🛒 Add to Cart (Database)
    const addToCart = async (productId, quantity = 1) => {
        if (!user) {
            alert('Please login to add items to cart');
            return;
        }

        try {
            console.log('🛒 Adding to cart:', { productId, quantity, buyerId: user.uid });

            // Check if item already exists in cart
            const existingCartQuery = query(
                collection(firestore, 'cart'),
                where('buyerId', '==', user.uid),
                where('productId', '==', productId)
            );

            const existingCartSnapshot = await getDocs(existingCartQuery);

            if (!existingCartSnapshot.empty) {
                // Update existing cart item
                const existingDoc = existingCartSnapshot.docs[0];
                const existingData = existingDoc.data();
                
                await updateDoc(doc(firestore, 'cart', existingDoc.id), {
                    quantity: existingData.quantity + quantity,
                    updatedAt: new Date()
                });

                console.log('✅ Updated existing cart item');
            } else {
                // Get buyer details
                const buyerQuery = query(
                    collection(firestore, 'buyers'),
                    where('uid', '==', user.uid)
                );
                const buyerSnapshot = await getDocs(buyerQuery);
                
                let buyerData = {};
                if (!buyerSnapshot.empty) {
                    buyerData = buyerSnapshot.docs[0].data();
                }

                // Add new cart item
                await addDoc(collection(firestore, 'cart'), {
                    buyerId: user.uid,
                    buyerEmail: user.email,
                    buyerName: buyerData.name || user.displayName || 'Guest User',
                    buyerPhone: buyerData.phone || '',
                    productId: productId,
                    quantity: quantity,
                    createdAt: new Date(),
                    updatedAt: new Date()
                });

                console.log('✅ Added new item to cart');
            }

        } catch (error) {
            console.error('❌ Error adding to cart:', error);
            alert('Failed to add item to cart. Please try again.');
        }
    };

    // 🛒 Remove from Cart (Database)
    const removeFromCart = async (productId) => {
        if (!user) return;

        try {
            console.log('🗑️ Removing from cart:', { productId, buyerId: user.uid });

            const cartQuery = query(
                collection(firestore, 'cart'),
                where('buyerId', '==', user.uid),
                where('productId', '==', productId)
            );

            const cartSnapshot = await getDocs(cartQuery);
            
            if (!cartSnapshot.empty) {
                const cartDoc = cartSnapshot.docs[0];
                await deleteDoc(doc(firestore, 'cart', cartDoc.id));
                console.log('✅ Removed item from cart');
            }

        } catch (error) {
            console.error('❌ Error removing from cart:', error);
            alert('Failed to remove item from cart. Please try again.');
        }
    };

    // 🛒 Update Cart Quantity (Database)
    const updateCartQuantity = async (productId, quantity) => {
        if (!user) return;

        if (quantity <= 0) {
            removeFromCart(productId);
            return;
        }

        try {
            console.log('📝 Updating cart quantity:', { productId, quantity, buyerId: user.uid });

            const cartQuery = query(
                collection(firestore, 'cart'),
                where('buyerId', '==', user.uid),
                where('productId', '==', productId)
            );

            const cartSnapshot = await getDocs(cartQuery);
            
            if (!cartSnapshot.empty) {
                const cartDoc = cartSnapshot.docs[0];
                await updateDoc(doc(firestore, 'cart', cartDoc.id), {
                    quantity: quantity,
                    updatedAt: new Date()
                });
                console.log('✅ Updated cart quantity');
            }

        } catch (error) {
            console.error('❌ Error updating cart quantity:', error);
            alert('Failed to update quantity. Please try again.');
        }
    };

    // 🛒 Clear Cart (Database)
    const clearCart = async () => {
        if (!user) return;

        try {
            console.log('🗑️ Clearing cart for buyer:', user.uid);

            const cartQuery = query(
                collection(firestore, 'cart'),
                where('buyerId', '==', user.uid)
            );

            const cartSnapshot = await getDocs(cartQuery);
            
            const deletePromises = cartSnapshot.docs.map(cartDoc => 
                deleteDoc(doc(firestore, 'cart', cartDoc.id))
            );

            await Promise.all(deletePromises);
            console.log('✅ Cart cleared successfully');

        } catch (error) {
            console.error('❌ Error clearing cart:', error);
            alert('Failed to clear cart. Please try again.');
        }
    };

    // 📍 ADDRESS MANAGEMENT FUNCTIONS
    const getUserAddresses = async (userId) => {
        try {
            console.log('📍 Fetching addresses for user:', userId);
            
            // Get user document from buyers collection
            const userDocRef = doc(firestore, 'buyers', userId);
            const userDoc = await getDoc(userDocRef);
            
            if (userDoc.exists()) {
                const userData = userDoc.data();
                console.log('👤 User data found:', userData.fullName || userData.email);
                
                // Return addresses array from user document
                const addresses = userData.addresses || [];
                console.log('📍 Found addresses:', addresses.length);
                
                return addresses;
            } else {
                console.log('❌ User document not found in buyers collection');
                return [];
            }
        } catch (error) {
            console.error('❌ Error fetching user addresses:', error);
            return [];
        }
    };

    const addUserAddress = async (userId, addressData) => {
        try {
            console.log('➕ Adding address for user:', userId);
            
            const userDocRef = doc(firestore, 'buyers', userId);
            const userDoc = await getDoc(userDocRef);
            
            if (userDoc.exists()) {
                const userData = userDoc.data();
                const currentAddresses = userData.addresses || [];
                
                // If this is set as default, remove default from other addresses
                if (addressData.isDefault) {
                    currentAddresses.forEach(addr => {
                        addr.isDefault = false;
                    });
                }
                
                // Add new address with unique ID
                const newAddress = {
                    ...addressData,
                    id: Date.now(), // Generate unique ID
                    createdAt: new Date().toISOString(),
                    updatedAt: new Date().toISOString()
                };
                
                currentAddresses.push(newAddress);
                
                // Update user document
                await updateDoc(userDocRef, {
                    addresses: currentAddresses,
                    updatedAt: new Date()
                });
                
                console.log('✅ Address added successfully');
                return newAddress;
            } else {
                throw new Error('User document not found');
            }
        } catch (error) {
            console.error('❌ Error adding address:', error);
            throw error;
        }
    };

    const updateUserAddress = async (userId, addressId, addressData) => {
        try {
            console.log('📝 Updating address:', userId, addressId);
            
            const userDocRef = doc(firestore, 'buyers', userId);
            const userDoc = await getDoc(userDocRef);
            
            if (userDoc.exists()) {
                const userData = userDoc.data();
                let currentAddresses = userData.addresses || [];
                
                // If this is set as default, remove default from other addresses
                if (addressData.isDefault) {
                    currentAddresses.forEach(addr => {
                        if (addr.id !== addressId) {
                            addr.isDefault = false;
                        }
                    });
                }
                
                // Update the specific address
                currentAddresses = currentAddresses.map(addr => {
                    if (addr.id === addressId) {
                        return {
                            ...addr,
                            ...addressData,
                            id: addressId, // Keep the same ID
                            updatedAt: new Date().toISOString()
                        };
                    }
                    return addr;
                });
                
                // Update user document
                await updateDoc(userDocRef, {
                    addresses: currentAddresses,
                    updatedAt: new Date()
                });
                
                console.log('✅ Address updated successfully');
            } else {
                throw new Error('User document not found');
            }
        } catch (error) {
            console.error('❌ Error updating address:', error);
            throw error;
        }
    };

    const deleteUserAddress = async (userId, addressId) => {
        try {
            console.log('🗑️ Deleting address:', userId, addressId);
            
            const userDocRef = doc(firestore, 'buyers', userId);
            const userDoc = await getDoc(userDocRef);
            
            if (userDoc.exists()) {
                const userData = userDoc.data();
                let currentAddresses = userData.addresses || [];
                
                // Remove the address
                currentAddresses = currentAddresses.filter(addr => addr.id !== addressId);
                
                // If we deleted the default address, make the first remaining address default
                if (currentAddresses.length > 0 && !currentAddresses.some(addr => addr.isDefault)) {
                    currentAddresses[0].isDefault = true;
                }
                
                // Update user document
                await updateDoc(userDocRef, {
                    addresses: currentAddresses,
                    updatedAt: new Date()
                });
                
                console.log('✅ Address deleted successfully');
            } else {
                throw new Error('User document not found');
            }
        } catch (error) {
            console.error('❌ Error deleting address:', error);
            throw error;
        }
    };

    // Fetch products when component mounts
    useEffect(() => {
        fetchProducts();
    }, []);

    // 💖 Wishlist functions (keeping as local state for now)
    const addToWishlist = (productId) => {
        setWishlist(prev => {
            if (prev.includes(productId)) return prev;
            return [...prev, productId];
        });
    };

    const removeFromWishlist = (productId) => {
        setWishlist(prev => prev.filter(id => id !== productId));
    };

    // 🆕 Product View Modal Functions
    const openProductView = (product) => {
        console.log('👁️ Opening product view for:', product.name);
        setSelectedProduct(product);
        setIsProductViewOpen(true);
    };

    const closeProductView = () => {
        console.log('❌ Closing product view');
        setSelectedProduct(null);
        setIsProductViewOpen(false);
    };

    // Helper functions
    const getProductById = (id) => {
        return products.find(product => product.id === id || product.id === parseInt(id));
    };

    const getCartItems = () => {
        return cart.map(cartItem => {
            const product = getProductById(cartItem.productId);
            return {
                ...product,
                cartQuantity: cartItem.quantity,
                cartTotal: (product?.numericPrice || 0) * cartItem.quantity,
                cartId: cartItem.id
            };
        }).filter(item => item.id); // Filter out items where product wasn't found
    };

    const getCartTotal = () => {
        return cart.reduce((total, cartItem) => {
            const product = getProductById(cartItem.productId);
            return total + ((product?.numericPrice || 0) * cartItem.quantity);
        }, 0);
    };

    const getCartItemCount = () => {
        return cart.reduce((count, item) => count + item.quantity, 0);
    };

    // 🔍 Enhanced Multilingual Search Products Function
    const searchProducts = (searchQuery, filters = {}) => {
        console.log('🔍 Searching products:', { searchQuery, filters, totalProducts: products.length });
        
        if (!searchQuery && Object.keys(filters).length === 0) {
            return products;
        }

        let filteredProducts = products.filter(product => {
            let matchesQuery = true;
            
            if (searchQuery && searchQuery.trim() !== '') {
                const searchTerm = searchQuery.toLowerCase().trim();
                const searchWords = searchTerm.split(/[\s,]+/).filter(word => word.length > 1);
                
                // Create searchable text from all product fields
                const searchableFields = [
                    product.name || '',
                    product.title || '',
                    product.description || '',
                    product.category || '',
                    product.artisan || '',
                    ...(Array.isArray(product.tags) ? product.tags : [])
                ];
                
                const searchableText = searchableFields.join(' ').toLowerCase();
                
                // Check if any search word matches
                matchesQuery = searchWords.some(word => {
                    if (word.length >= 2) {
                        return searchableText.includes(word) || 
                               searchableFields.some(field => 
                                   field && field.toString().toLowerCase().includes(word)
                               );
                    }
                    return false;
                });
                
                // If no direct match, try partial matching
                if (!matchesQuery) {
                    matchesQuery = searchWords.some(word => {
                        return searchableFields.some(field => {
                            if (field && typeof field === 'string') {
                                const fieldWords = field.toLowerCase().split(/[\s,।]+/);
                                return fieldWords.some(fieldWord => 
                                    fieldWord.includes(word) || word.includes(fieldWord)
                                );
                            }
                            return false;
                        });
                    });
                }
            }

            // Apply category filter
            let matchesFilters = true;
            if (filters.category && filters.category !== 'All Categories') {
                matchesFilters = matchesFilters && product.category === filters.category;
            }
            
            // Apply price range filter
            if (filters.priceRange && Array.isArray(filters.priceRange) && filters.priceRange.length === 2) {
                matchesFilters = matchesFilters && 
                    product.numericPrice >= filters.priceRange[0] && 
                    product.numericPrice <= filters.priceRange[1];
            }
            
            // Apply rating filter
            if (filters.rating) {
                matchesFilters = matchesFilters && parseFloat(product.rating) >= filters.rating;
            }
            
            // Apply stock filter
            if (filters.inStock) {
                matchesFilters = matchesFilters && product.inStock;
            }

            return matchesQuery && matchesFilters;
        });

        console.log(`✅ Search completed: ${filteredProducts.length} products found`);
        return filteredProducts;
    };

    const value = {
        products,
        loading,
        cart,
        cartLoading,
        wishlist,
        user,
        authLoading,
        addToCart,
        removeFromCart,
        updateCartQuantity,
        addToWishlist,
        removeFromWishlist,
        getProductById,
        getCartItems,
        getCartTotal,
        getCartItemCount,
        clearCart,
        searchProducts,
        fetchProducts,
        fetchCartFromFirestore,
        // Address management functions
        getUserAddresses,
        addUserAddress,
        updateUserAddress,
        deleteUserAddress,
        // 🆕 Product View Modal functions
        selectedProduct,
        isProductViewOpen,
        openProductView,
        closeProductView
    };

    return (
        <ProductContext.Provider value={value}>
            {children}
        </ProductContext.Provider>
    );
};

export const useProducts = () => {
    const context = useContext(ProductContext);
    if (!context) {
        throw new Error('useProducts must be used within a ProductProvider');
    }
    return context;
};

export default ProductContext;
