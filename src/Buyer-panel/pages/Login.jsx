// src/Buyer-panel/pages/Login.jsx
import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import {
    EyeIcon,
    EyeSlashIcon,
    UserIcon,
    LockClosedIcon,
    EnvelopeIcon,
    ExclamationCircleIcon,
    CheckCircleIcon,
    ArrowRightIcon,
    ShoppingBagIcon,
    PhoneIcon,
    UserPlusIcon,
    SparklesIcon
} from '@heroicons/react/24/outline';

// Firebase imports
import { 
    createUserWithEmailAndPassword, 
    signInWithEmailAndPassword,
    GoogleAuthProvider,
    signInWithPopup,
    updateProfile
} from 'firebase/auth';
import { 
    doc, 
    setDoc, 
    getDoc, 
    collection, 
    serverTimestamp 
} from 'firebase/firestore';
import { auth, db } from '../../config/firebase';

const Login = () => {
    const navigate = useNavigate();
    const [isLogin, setIsLogin] = useState(true);
    const [formData, setFormData] = useState({
        email: '',
        password: '',
        confirmPassword: '',
        firstName: '',
        lastName: '',
        phone: '',
        rememberMe: false,
        agreeToTerms: false
    });

    const [errors, setErrors] = useState({});
    const [loading, setLoading] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    const [showConfirmPassword, setShowConfirmPassword] = useState(false);
    const [focusedField, setFocusedField] = useState('');
    const [actionSuccess, setActionSuccess] = useState(false);

    // Your image URL
    const heroImageUrl = "https://res.cloudinary.com/dynzrbflv/image/upload/v1755577868/dzuxbu9ev1obyqech8us.jpg";

    // Validation functions
    const validateEmail = (email) => {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        if (!email) return 'Email is required';
        if (!emailRegex.test(email)) return 'Please enter a valid email';
        return '';
    };

    const validatePassword = (password) => {
        if (!password) return 'Password is required';
        if (password.length < 6) return 'Password must be at least 6 characters';
        return '';
    };

    const validatePhone = (phone) => {
        const phoneRegex = /^[6-9]\d{9}$/;
        if (!isLogin) {
            if (!phone) return 'Phone number is required';
            if (!phoneRegex.test(phone)) return 'Please enter a valid 10-digit phone number';
        }
        return '';
    };

    const validateName = (name, field) => {
        if (!isLogin && !name) return `${field} is required`;
        if (!isLogin && name && name.length < 2) return `${field} must be at least 2 characters`;
        return '';
    };

    // Generate unique buyer ID
    const generateBuyerId = () => {
        return 'BUYER_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
    };

    // Save buyer data to Firestore
    const saveBuyerToFirestore = async (user, additionalData) => {
        try {
            const buyerId = generateBuyerId();
            const buyerData = {
                buyerId: buyerId,
                uid: user.uid,
                email: user.email,
                firstName: additionalData.firstName,
                lastName: additionalData.lastName,
                phone: additionalData.phone,
                fullName: `${additionalData.firstName} ${additionalData.lastName}`,
                createdAt: serverTimestamp(),
                updatedAt: serverTimestamp(),
                isActive: true,
                role: 'buyer'
            };

            // Save to buyers collection
            await setDoc(doc(db, 'buyers', user.uid), buyerData);
            
            console.log('Buyer data saved successfully with ID:', buyerId);
            return { success: true, buyerId };
        } catch (error) {
            console.error('Error saving buyer data:', error);
            throw new Error('Failed to save buyer information');
        }
    };

    // Handle user registration
    const handleRegister = async (userData) => {
        try {
            // Create user with email and password
            const userCredential = await createUserWithEmailAndPassword(
                auth, 
                userData.email, 
                userData.password
            );
            
            const user = userCredential.user;

            // Update user profile
            await updateProfile(user, {
                displayName: `${userData.firstName} ${userData.lastName}`
            });

            // Save additional buyer data to Firestore
            const result = await saveBuyerToFirestore(user, {
                firstName: userData.firstName,
                lastName: userData.lastName,
                phone: userData.phone
            });

            return { success: true, user, buyerId: result.buyerId };
        } catch (error) {
            console.error('Registration error:', error);
            
            // Handle specific Firebase errors
            switch (error.code) {
                case 'auth/email-already-in-use':
                    throw new Error('Email is already registered. Please use a different email or try logging in.');
                case 'auth/weak-password':
                    throw new Error('Password is too weak. Please choose a stronger password.');
                case 'auth/invalid-email':
                    throw new Error('Invalid email address format.');
                default:
                    throw new Error('Registration failed. Please try again.');
            }
        }
    };

    // Handle user login
    const handleLogin = async (credentials) => {
        try {
            const userCredential = await signInWithEmailAndPassword(
                auth,
                credentials.email,
                credentials.password
            );
            
            const user = userCredential.user;

            // Check if buyer data exists in Firestore
            const buyerDoc = await getDoc(doc(db, 'buyers', user.uid));
            
            if (!buyerDoc.exists()) {
                throw new Error('Buyer profile not found. Please contact support.');
            }

            const buyerData = buyerDoc.data();
            console.log('Login successful for buyer:', buyerData.buyerId);

            return { success: true, user, buyerData };
        } catch (error) {
            console.error('Login error:', error);
            
            // Handle specific Firebase errors
            switch (error.code) {
                case 'auth/user-not-found':
                    throw new Error('No account found with this email. Please sign up first.');
                case 'auth/wrong-password':
                    throw new Error('Incorrect password. Please try again.');
                case 'auth/invalid-email':
                    throw new Error('Invalid email address format.');
                case 'auth/user-disabled':
                    throw new Error('This account has been disabled. Please contact support.');
                case 'auth/too-many-requests':
                    throw new Error('Too many failed attempts. Please try again later.');
                default:
                    throw new Error(error.message || 'Login failed. Please try again.');
            }
        }
    };

    // Handle Google Sign-In
    const handleGoogleSignIn = async () => {
        setLoading(true);
        try {
            const provider = new GoogleAuthProvider();
            const result = await signInWithPopup(auth, provider);
            const user = result.user;

            // Check if buyer already exists
            const buyerDoc = await getDoc(doc(db, 'buyers', user.uid));
            
            if (!buyerDoc.exists()) {
                // Create new buyer profile for Google user
                const names = user.displayName ? user.displayName.split(' ') : ['', ''];
                const firstName = names[0] || '';
                const lastName = names.slice(1).join(' ') || '';

                await saveBuyerToFirestore(user, {
                    firstName,
                    lastName,
                    phone: '' // Phone will be empty for Google sign-in
                });
            }

            setActionSuccess(true);
            setTimeout(() => {
                navigate('/buyer');
            }, 1500);

        } catch (error) {
            console.error('Google sign-in error:', error);
            setErrors({ submit: 'Google sign-in failed. Please try again.' });
        } finally {
            setLoading(false);
        }
    };

    // Handle input change
    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;
        const fieldValue = type === 'checkbox' ? checked : value;

        setFormData(prev => ({
            ...prev,
            [name]: fieldValue
        }));

        if (errors[name]) {
            setErrors(prev => ({
                ...prev,
                [name]: ''
            }));
        }
    };

    // Handle form submission
    const handleSubmit = async (e) => {
        e.preventDefault();

        const newErrors = {};
        newErrors.email = validateEmail(formData.email);
        newErrors.password = validatePassword(formData.password);

        if (!isLogin) {
            newErrors.firstName = validateName(formData.firstName, 'First name');
            newErrors.lastName = validateName(formData.lastName, 'Last name');
            newErrors.phone = validatePhone(formData.phone);

            if (formData.password !== formData.confirmPassword) {
                newErrors.confirmPassword = 'Passwords do not match';
            }

            if (!formData.agreeToTerms) {
                newErrors.agreeToTerms = 'Please agree to terms and conditions';
            }
        }

        Object.keys(newErrors).forEach(key => {
            if (!newErrors[key]) delete newErrors[key];
        });

        setErrors(newErrors);

        if (Object.keys(newErrors).length === 0) {
            setLoading(true);

            try {
                if (isLogin) {
                    // Handle login
                    const result = await handleLogin({
                        email: formData.email,
                        password: formData.password
                    });

                    if (result.success) {
                        setActionSuccess(true);
                        setTimeout(() => {
                            navigate('/buyer');
                        }, 1500);
                    }
                } else {
                    // Handle registration
                    const result = await handleRegister({
                        email: formData.email,
                        password: formData.password,
                        firstName: formData.firstName,
                        lastName: formData.lastName,
                        phone: formData.phone
                    });

                    if (result.success) {
                        setActionSuccess(true);
                        setTimeout(() => {
                            setIsLogin(true);
                            setActionSuccess(false);
                            setFormData({
                                email: formData.email,
                                password: '',
                                confirmPassword: '',
                                firstName: '',
                                lastName: '',
                                phone: '',
                                rememberMe: false,
                                agreeToTerms: false
                            });
                        }, 1500);
                    }
                }

            } catch (error) {
                setErrors({ submit: error.message });
            } finally {
                setLoading(false);
            }
        }
    };

    // Animated background elements
    const [animatedElements, setAnimatedElements] = useState([]);

    useEffect(() => {
        const elements = Array.from({ length: 15 }, (_, i) => ({
            id: i,
            x: Math.random() * 100,
            y: Math.random() * 100,
            delay: Math.random() * 5,
            duration: 3 + Math.random() * 4,
            size: 0.5 + Math.random() * 1.5
        }));
        setAnimatedElements(elements);
    }, []);

    return (
        <div className="h-screen bg-gradient-to-br from-orange-50 via-white to-red-50 flex overflow-hidden">
            {/* Animated Background Elements */}
            <div className="absolute inset-0 overflow-hidden pointer-events-none z-0">
                {animatedElements.map((element) => (
                    <div
                        key={element.id}
                        className="absolute rounded-full bg-gradient-to-r from-orange-400 to-red-400 opacity-10 animate-bounce"
                        style={{
                            left: `${element.x}%`,
                            top: `${element.y}%`,
                            width: `${element.size}rem`,
                            height: `${element.size}rem`,
                            animationDelay: `${element.delay}s`,
                            animationDuration: `${element.duration}s`
                        }}
                    />
                ))}
            </div>

            {/* Left Side - Hero Image */}
            <div className="hidden lg:flex lg:w-[800px] lg:h-[890px] relative overflow-hidden">
                <div
                    className="absolute inset-0 bg-cover bg-center bg-no-repeat"
                    style={{
                        backgroundImage: `url('${heroImageUrl}')`
                    }}
                />
                <div className="absolute top-10 right-10 w-16 h-16 bg-white/10 rounded-full animate-pulse" />
                <div className="absolute bottom-10 left-10 w-12 h-12 bg-white/10 rounded-full animate-pulse" style={{ animationDelay: '1s' }} />
            </div>

            {/* Right Side - Compact Auth Form */}
            <div className="flex-1 lg:w-2/5 flex items-center justify-center p-6 relative z-10">
                <div className="w-full max-w-md">
                    {/* Compact Header */}
                    <div className="text-center mb-6">
                        <div className="lg:hidden inline-flex items-center justify-center w-16 h-16 bg-gradient-to-r from-orange-500 to-red-500 rounded-full mb-4 shadow-xl">
                            <ShoppingBagIcon className="w-8 h-8 text-white" />
                        </div>

                        <div className="flex items-center justify-center mb-3">
                            <h2 className="text-3xl font-bold bg-gradient-to-r from-orange-600 to-red-600 bg-clip-text text-transparent">
                                {isLogin ? 'Welcome Back!' : 'Join Us!'}
                            </h2>
                            <SparklesIcon className="w-6 h-6 text-orange-500 ml-2 animate-pulse" />
                        </div>

                        <p className="text-gray-600">
                            {isLogin
                                ? 'Sign in to continue shopping'
                                : 'Create account to explore crafts'
                            }
                        </p>
                    </div>

                    {/* Mode Toggle */}
                    <div className="flex bg-gray-100 p-1 rounded-xl mb-6">
                        <button
                            onClick={() => setIsLogin(true)}
                            className={`flex-1 py-2 px-3 rounded-lg font-medium text-sm transition-all duration-300 ${isLogin
                                ? 'bg-white text-orange-600 shadow-md'
                                : 'text-gray-600 hover:text-gray-800'
                            }`}
                        >
                            Sign In
                        </button>
                        <button
                            onClick={() => setIsLogin(false)}
                            className={`flex-1 py-2 px-3 rounded-lg font-medium text-sm transition-all duration-300 ${!isLogin
                                ? 'bg-white text-orange-600 shadow-md'
                                : 'text-gray-600 hover:text-gray-800'
                            }`}
                        >
                            Sign Up
                        </button>
                    </div>

                    {/* Success Message */}
                    {actionSuccess && (
                        <div className="mb-4 bg-green-50 border border-green-200 rounded-xl p-3 flex items-center space-x-2">
                            <CheckCircleIcon className="w-5 h-5 text-green-600 flex-shrink-0" />
                            <div>
                                <p className="text-green-800 font-semibold text-sm">
                                    {isLogin ? 'Login Successful!' : 'Registration Successful!'}
                                </p>
                                <p className="text-green-600 text-xs">
                                    {isLogin ? 'Redirecting...' : 'You can now sign in'}
                                </p>
                            </div>
                        </div>
                    )}

                    {/* Compact Auth Form */}
                    <div className="bg-white/80 backdrop-blur-lg rounded-2xl shadow-xl border border-gray-200 p-6">
                        <form onSubmit={handleSubmit} className="space-y-4">
                            {/* Name Fields (Sign Up Only) - Inline */}
                            {!isLogin && (
                                <div className="grid grid-cols-2 gap-3">
                                    <div>
                                        <label className="block text-xs font-semibold text-gray-700 mb-1">First Name</label>
                                        <input
                                            name="firstName"
                                            type="text"
                                            value={formData.firstName}
                                            onChange={handleChange}
                                            className={`w-full px-3 py-2 border rounded-lg text-sm focus:outline-none transition-all duration-200 ${errors.firstName
                                                ? 'border-red-300 focus:border-red-500 focus:ring-1 focus:ring-red-200'
                                                : 'border-gray-300 focus:border-orange-500 focus:ring-1 focus:ring-orange-200'
                                            }`}
                                            placeholder="First name"
                                        />
                                        {errors.firstName && <p className="mt-1 text-xs text-red-600">{errors.firstName}</p>}
                                    </div>

                                    <div>
                                        <label className="block text-xs font-semibold text-gray-700 mb-1">Last Name</label>
                                        <input
                                            name="lastName"
                                            type="text"
                                            value={formData.lastName}
                                            onChange={handleChange}
                                            className={`w-full px-3 py-2 border rounded-lg text-sm focus:outline-none transition-all duration-200 ${errors.lastName
                                                ? 'border-red-300 focus:border-red-500 focus:ring-1 focus:ring-red-200'
                                                : 'border-gray-300 focus:border-orange-500 focus:ring-1 focus:ring-orange-200'
                                            }`}
                                            placeholder="Last name"
                                        />
                                        {errors.lastName && <p className="mt-1 text-xs text-red-600">{errors.lastName}</p>}
                                    </div>
                                </div>
                            )}

                            {/* Email Field */}
                            <div>
                                <label className="block text-xs font-semibold text-gray-700 mb-1">Email Address</label>
                                <div className="relative">
                                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                        <EnvelopeIcon className={`h-4 w-4 transition-colors ${focusedField === 'email' ? 'text-orange-500' : 'text-gray-400'
                                            }`} />
                                    </div>
                                    <input
                                        name="email"
                                        type="email"
                                        value={formData.email}
                                        onChange={handleChange}
                                        onFocus={() => setFocusedField('email')}
                                        onBlur={() => setFocusedField('')}
                                        className={`block w-full pl-9 pr-3 py-2 border rounded-lg text-sm focus:outline-none transition-all duration-200 ${errors.email
                                            ? 'border-red-300 focus:border-red-500 focus:ring-1 focus:ring-red-200'
                                            : 'border-gray-300 focus:border-orange-500 focus:ring-1 focus:ring-orange-200'
                                        }`}
                                        placeholder="Enter your email"
                                    />
                                </div>
                                {errors.email && <p className="mt-1 text-xs text-red-600">{errors.email}</p>}
                            </div>

                            {/* Phone Field (Sign Up Only) */}
                            {!isLogin && (
                                <div>
                                    <label className="block text-xs font-semibold text-gray-700 mb-1">Phone Number</label>
                                    <div className="relative">
                                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                            <PhoneIcon className={`h-4 w-4 transition-colors ${focusedField === 'phone' ? 'text-orange-500' : 'text-gray-400'
                                                }`} />
                                        </div>
                                        <input
                                            name="phone"
                                            type="tel"
                                            value={formData.phone}
                                            onChange={handleChange}
                                            onFocus={() => setFocusedField('phone')}
                                            onBlur={() => setFocusedField('')}
                                            className={`block w-full pl-9 pr-3 py-2 border rounded-lg text-sm focus:outline-none transition-all duration-200 ${errors.phone
                                                ? 'border-red-300 focus:border-red-500 focus:ring-1 focus:ring-red-200'
                                                : 'border-gray-300 focus:border-orange-500 focus:ring-1 focus:ring-orange-200'
                                            }`}
                                            placeholder="10-digit phone number"
                                        />
                                    </div>
                                    {errors.phone && <p className="mt-1 text-xs text-red-600">{errors.phone}</p>}
                                </div>
                            )}

                            {/* Password Field */}
                            <div>
                                <label className="block text-xs font-semibold text-gray-700 mb-1">Password</label>
                                <div className="relative">
                                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                        <LockClosedIcon className={`h-4 w-4 transition-colors ${focusedField === 'password' ? 'text-orange-500' : 'text-gray-400'
                                            }`} />
                                    </div>
                                    <input
                                        name="password"
                                        type={showPassword ? 'text' : 'password'}
                                        value={formData.password}
                                        onChange={handleChange}
                                        onFocus={() => setFocusedField('password')}
                                        onBlur={() => setFocusedField('')}
                                        className={`block w-full pl-9 pr-9 py-2 border rounded-lg text-sm focus:outline-none transition-all duration-200 ${errors.password
                                            ? 'border-red-300 focus:border-red-500 focus:ring-1 focus:ring-red-200'
                                            : 'border-gray-300 focus:border-orange-500 focus:ring-1 focus:ring-orange-200'
                                        }`}
                                        placeholder={isLogin ? "Your password" : "Create password"}
                                    />
                                    <button
                                        type="button"
                                        onClick={() => setShowPassword(!showPassword)}
                                        className="absolute inset-y-0 right-0 pr-3 flex items-center"
                                    >
                                        {showPassword ? (
                                            <EyeSlashIcon className="h-4 w-4 text-gray-400 hover:text-orange-600" />
                                        ) : (
                                            <EyeIcon className="h-4 w-4 text-gray-400 hover:text-orange-600" />
                                        )}
                                    </button>
                                </div>
                                {errors.password && <p className="mt-1 text-xs text-red-600">{errors.password}</p>}
                            </div>

                            {/* Confirm Password Field (Sign Up Only) */}
                            {!isLogin && (
                                <div>
                                    <label className="block text-xs font-semibold text-gray-700 mb-1">Confirm Password</label>
                                    <div className="relative">
                                        <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                                            <LockClosedIcon className="h-4 w-4 text-gray-400" />
                                        </div>
                                        <input
                                            name="confirmPassword"
                                            type={showConfirmPassword ? 'text' : 'password'}
                                            value={formData.confirmPassword}
                                            onChange={handleChange}
                                            className={`block w-full pl-9 pr-9 py-2 border rounded-lg text-sm focus:outline-none transition-all duration-200 ${errors.confirmPassword
                                                ? 'border-red-300 focus:border-red-500 focus:ring-1 focus:ring-red-200'
                                                : 'border-gray-300 focus:border-orange-500 focus:ring-1 focus:ring-orange-200'
                                            }`}
                                            placeholder="Confirm password"
                                        />
                                        <button
                                            type="button"
                                            onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                                            className="absolute inset-y-0 right-0 pr-3 flex items-center"
                                        >
                                            {showConfirmPassword ? (
                                                <EyeSlashIcon className="h-4 w-4 text-gray-400 hover:text-orange-600" />
                                            ) : (
                                                <EyeIcon className="h-4 w-4 text-gray-400 hover:text-orange-600" />
                                            )}
                                        </button>
                                    </div>
                                    {errors.confirmPassword && <p className="mt-1 text-xs text-red-600">{errors.confirmPassword}</p>}
                                </div>
                            )}

                            {/* Remember Me (Login Only) */}
                            {isLogin && (
                                <div className="flex items-center justify-between">
                                    <div className="flex items-center">
                                        <input
                                            id="rememberMe"
                                            name="rememberMe"
                                            type="checkbox"
                                            checked={formData.rememberMe}
                                            onChange={handleChange}
                                            className="w-4 h-4 text-orange-600 bg-gray-100 border-gray-300 rounded focus:ring-orange-500"
                                        />
                                        <label htmlFor="rememberMe" className="ml-2 text-xs text-gray-700 font-medium">
                                            Remember me
                                        </label>
                                    </div>
                                    <Link to="/forgot-password" className="text-xs text-orange-600 hover:text-orange-500 font-semibold">
                                        Forgot password?
                                    </Link>
                                </div>
                            )}

                            {/* Terms Agreement (Sign Up Only) */}
                            {!isLogin && (
                                <div className="flex items-start space-x-2">
                                    <input
                                        id="agreeToTerms"
                                        name="agreeToTerms"
                                        type="checkbox"
                                        checked={formData.agreeToTerms}
                                        onChange={handleChange}
                                        className="w-4 h-4 text-orange-600 bg-gray-100 border-gray-300 rounded focus:ring-orange-500 mt-0.5"
                                    />
                                    <label htmlFor="agreeToTerms" className="text-xs text-gray-700">
                                        I agree to the{' '}
                                        <Link to="/terms" className="text-orange-600 hover:text-orange-500 font-semibold">Terms</Link>
                                        {' '}and{' '}
                                        <Link to="/privacy" className="text-orange-600 hover:text-orange-500 font-semibold">Privacy Policy</Link>
                                    </label>
                                    {errors.agreeToTerms && <p className="mt-1 text-xs text-red-600">{errors.agreeToTerms}</p>}
                                </div>
                            )}

                            {/* Submit Error */}
                            {errors.submit && (
                                <div className="bg-red-50 border border-red-200 rounded-lg p-3 flex items-center space-x-2">
                                    <ExclamationCircleIcon className="w-4 h-4 text-red-600 flex-shrink-0" />
                                    <p className="text-red-700 text-xs font-medium">{errors.submit}</p>
                                </div>
                            )}

                            {/* Submit Button */}
                            <button
                                type="submit"
                                disabled={loading || actionSuccess}
                                className="w-full flex items-center justify-center px-4 py-3 border border-transparent rounded-lg shadow-lg text-white bg-gradient-to-r from-orange-600 to-red-600 hover:from-orange-700 hover:to-red-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-orange-500 font-semibold transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed transform hover:scale-105"
                            >
                                {loading ? (
                                    <div className="flex items-center space-x-2">
                                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                                        <span className="text-sm">{isLogin ? 'Signing in...' : 'Creating account...'}</span>
                                    </div>
                                ) : actionSuccess ? (
                                    <div className="flex items-center space-x-2">
                                        <CheckCircleIcon className="w-5 h-5" />
                                        <span className="text-sm">Success!</span>
                                    </div>
                                ) : (
                                    <div className="flex items-center space-x-2">
                                        <span className="text-sm">{isLogin ? 'Sign In' : 'Create Account'}</span>
                                        <ArrowRightIcon className="w-4 h-4" />
                                    </div>
                                )}
                            </button>

                            {/* Divider */}
                            <div className="relative my-4">
                                <div className="absolute inset-0 flex items-center">
                                    <div className="w-full border-t border-gray-300" />
                                </div>
                                <div className="relative flex justify-center text-xs">
                                    <span className="px-2 bg-white text-gray-500">Or continue with</span>
                                </div>
                            </div>

                            {/* Google Sign In */}
                            <button
                                type="button"
                                onClick={handleGoogleSignIn}
                                disabled={loading}
                                className="w-full flex items-center justify-center px-4 py-2 border border-gray-300 rounded-lg shadow-sm text-gray-700 bg-white hover:bg-gray-50 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-orange-500 font-medium transition-all duration-200 disabled:opacity-50 transform hover:scale-105"
                            >
                                <div className="flex items-center space-x-2">
                                    <svg className="w-4 h-4" viewBox="0 0 24 24">
                                        <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z" />
                                        <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z" />
                                        <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z" />
                                        <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z" />
                                    </svg>
                                    <span className="text-sm">Sign {isLogin ? 'in' : 'up'} with Google</span>
                                </div>
                            </button>
                        </form>
                    </div>

                    {/* Footer Links - Compact */}
                    <div className="mt-4 text-center space-y-2">
                        <div className="flex justify-center space-x-4 text-xs text-gray-500">
                            <Link to="/help" className="hover:text-orange-600 transition-colors">Help</Link>
                            <Link to="/privacy" className="hover:text-orange-600 transition-colors">Privacy</Link>
                            <Link to="/terms" className="hover:text-orange-600 transition-colors">Terms</Link>
                        </div>
                        <p className="text-xs text-gray-400">© 2025 Gudha Crafts</p>
                    </div>
                </div>
            </div>
        </div>
    );
};

export default Login;
