// src/Buyer-panel/components/Navbar.jsx
import { useState, useRef, useEffect } from 'react';
import { useNavigate } from "react-router-dom";
import { 
  ShoppingCartIcon, 
  HeartIcon, 
  UserIcon, 
  Bars3Icon,
  XMarkIcon,
  BellIcon,
  HomeIcon,
  UsersIcon,
  ClipboardDocumentListIcon,
  Cog6ToothIcon,
  ArrowRightOnRectangleIcon,
  ChevronRightIcon,
  StarIcon,
  GiftIcon,
  QuestionMarkCircleIcon,
  ShieldCheckIcon,
  ChevronDownIcon,
  GlobeAltIcon
} from '@heroicons/react/24/outline';
import { signOut } from 'firebase/auth';
import { auth } from '../../config/firebase';
import { useProducts } from '../../context/ProductContext';
import { useOrders } from '../../context/OrderContext';
import { useTranslation, TranslateText } from './TranslationWrapper';
import SearchBar from './SearchBar';

const Navbar = () => {
  const [isProfileOpen, setIsProfileOpen] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isLoggingOut, setIsLoggingOut] = useState(false);
  const [hoveredMenuItem, setHoveredMenuItem] = useState(null);
  const [isLanguageOpen, setIsLanguageOpen] = useState(false);
  const navigate = useNavigate();

  // Translation hook
  const { currentLanguage, changeLanguage, supportedLanguages, isTranslating } = useTranslation();

  // Get user data and cart info from contexts
  const { 
    user, 
    cart, 
    wishlist, 
    getCartItemCount,
    authLoading 
  } = useProducts();

  const { 
    buyerData 
  } = useOrders();

  const profileRef = useRef(null);
  const languageRef = useRef(null);

  // Get real counts
  const cartCount = getCartItemCount ? getCartItemCount() : cart?.length || 0;
  const wishlistCount = wishlist?.length || 0;
  const notificationCount = 2;

  // Navigation items
  const navigationItems = [
    { name: 'Home', href: '/buyer', icon: HomeIcon },
    { name: 'Artisans', href: '/buyer/artisan', icon: UsersIcon },
    { name: 'Offers', href: '/buyer/offers', icon: GiftIcon },
  ];

  // Enhanced Profile Menu Items
  const profileMenuItems = [
    {
      name: 'My Profile',
      href: '/buyer/profile',
      icon: UserIcon,
      description: 'Manage your account',
      color: 'blue',
      badge: null
    },
    {
      name: 'My Orders',
      href: '/buyer/orders',
      icon: ClipboardDocumentListIcon,
      description: 'Track your purchases',
      color: 'green',
      badge: '2 Active'
    },
    {
      name: 'Wishlist',
      href: '/wishlist',
      icon: HeartIcon,
      description: 'Saved for later',
      color: 'pink',
      badge: wishlistCount > 0 ? wishlistCount : null
    },
    {
      name: 'Settings',
      href: '/settings',
      icon: Cog6ToothIcon,
      description: 'Preferences & privacy',
      color: 'gray',
      badge: null
    },
    {
      name: 'Help & Support',
      href: '/support',
      icon: QuestionMarkCircleIcon,
      description: 'Get assistance',
      color: 'indigo',
      badge: null
    }
  ];

  // Handle logout
  const handleLogout = async () => {
    try {
      setIsLoggingOut(true);
      await signOut(auth);
      console.log('✅ User logged out successfully');
      navigate('/login');
    } catch (error) {
      console.error('❌ Logout error:', error);
      alert('Failed to logout. Please try again.');
    } finally {
      setIsLoggingOut(false);
      setIsProfileOpen(false);
    }
  };

  // Handle language change
  const handleLanguageChange = (langCode) => {
    changeLanguage(langCode);
    setIsLanguageOpen(false);
  };

  // Get language flag emoji
  const getLanguageFlag = (langCode) => {
    const flags = {
      'en': '🇺🇸',
      'hi': '🇮🇳',
      'ur': '🇵🇰',
      'bn': '🇧🇩',
      'es': '🇪🇸',
      'fr': '🇫🇷',
      'ar': '🇸🇦',
      'de': '🇩🇪',
      'it': '🇮🇹',
      'pt': '🇵🇹',
      'ru': '🇷🇺',
      'ja': '🇯🇵',
      'ko': '🇰🇷',
      'zh': '🇨🇳'
    };
    return flags[langCode] || '🌐';
  };

  // Get display name and email
  const getDisplayName = () => {
    if (buyerData?.firstName && buyerData?.lastName) {
      return `${buyerData.firstName} ${buyerData.lastName}`;
    } else if (buyerData?.firstName) {
      return buyerData.firstName;
    } else if (user?.displayName) {
      return user.displayName;
    } else if (user?.email) {
      return user.email.split('@')[0];
    }
    return 'User';
  };

  const getDisplayEmail = () => {
    return buyerData?.email || user?.email || '';
  };

  // Get user initials for avatar
  const getUserInitials = () => {
    const name = getDisplayName();
    return name.split(' ').map(n => n[0]).join('').toUpperCase().slice(0, 2);
  };

  // Color variants for menu items
  const getColorClasses = (color, isHovered) => {
    const baseClasses = {
      blue: 'hover:bg-blue-50 hover:text-blue-600',
      green: 'hover:bg-green-50 hover:text-green-600',
      pink: 'hover:bg-pink-50 hover:text-pink-600',
      yellow: 'hover:bg-yellow-50 hover:text-yellow-600',
      gray: 'hover:bg-gray-50 hover:text-gray-600',
      indigo: 'hover:bg-indigo-50 hover:text-indigo-600'
    };
    
    const hoveredClasses = {
      blue: 'bg-blue-50 text-blue-700',
      green: 'bg-green-50 text-green-700',
      pink: 'bg-pink-50 text-pink-700',
      yellow: 'bg-yellow-50 text-yellow-700',
      gray: 'bg-gray-50 text-gray-700',
      indigo: 'bg-indigo-50 text-indigo-700'
    };
    
    return isHovered ? hoveredClasses[color] : baseClasses[color];
  };

  // Close dropdowns when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (profileRef.current && !profileRef.current.contains(event.target)) {
        setIsProfileOpen(false);
      }
      if (languageRef.current && !languageRef.current.contains(event.target)) {
        setIsLanguageOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // Close mobile menu when screen gets larger & prevent body scroll
  useEffect(() => {
    const handleResize = () => {
      if (window.innerWidth >= 1024) {
        setIsMobileMenuOpen(false);
      }
    };

    if (isMobileMenuOpen) {
      document.body.style.overflow = 'hidden';
      document.body.style.position = 'fixed';
      document.body.style.width = '100%';
    } else {
      document.body.style.overflow = '';
      document.body.style.position = '';
      document.body.style.width = '';
    }

    window.addEventListener('resize', handleResize);
    return () => {
      window.removeEventListener('resize', handleResize);
      document.body.style.overflow = '';
      document.body.style.position = '';
      document.body.style.width = '';
    };
  }, [isMobileMenuOpen]);

  return (
    <>
      <nav className="bg-white shadow-xl sticky top-0 z-50 border-b border-orange-100 backdrop-blur-lg bg-white/95">
        {/* Translation Loading Indicator */}
        {isTranslating && (
          <div className="bg-gradient-to-r from-blue-500 to-purple-500 text-white text-center py-1 text-sm">
            🌐 <TranslateText>Translating content</TranslateText>...
          </div>
        )}

        <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center h-14 sm:h-16 lg:h-20">
            
            {/* Logo & Branding */}
            <div className="flex items-center space-x-2 flex-shrink-0">
              <div 
                className="flex items-center cursor-pointer group"
                onClick={() => navigate('/buyer')}
              >
                <div className="bg-gradient-to-r from-orange-500 via-pink-500 to-purple-500 rounded-full flex items-center justify-center shadow-lg group-hover:shadow-xl transition-all duration-300 transform group-hover:scale-105 w-8 h-8 sm:w-10 sm:h-10">
                  <span className="text-white font-bold text-xs sm:text-sm">KA</span>
                </div>
                <div className="ml-2 hidden sm:block">
                  <div className="text-lg sm:text-xl lg:text-2xl font-bold bg-gradient-to-r from-orange-600 via-pink-600 to-purple-600 bg-clip-text text-transparent">
                    <TranslateText>Kala AI</TranslateText>
                  </div>
                </div>
              </div>
            </div>

            {/* Search Bar - Hidden on mobile */}
            <div className="hidden md:block flex-1 max-w-xl mx-4 lg:max-w-2xl">
              <SearchBar />
            </div>

            {/* Desktop Navigation Links */}
            <div className="hidden lg:flex items-center space-x-4 xl:space-x-6">
              {navigationItems.map((item) => (
                <button
                  key={item.name}
                  onClick={() => navigate(item.href)}
                  className="flex items-center space-x-1 text-gray-700 hover:text-orange-600 font-medium transition-all duration-300 group px-3 py-2 rounded-xl hover:bg-gradient-to-r hover:from-orange-50 hover:to-pink-50"
                >
                  <item.icon className="h-4 w-4 xl:h-5 xl:w-5" />
                  <span className="text-sm xl:text-base">
                    <TranslateText>{item.name}</TranslateText>
                  </span>
                </button>
              ))}
            </div>

            {/* Right Side Icons */}
            <div className="flex items-center space-x-1">
              
              {/* Language Selector - Desktop */}
              <div className="hidden sm:block relative" ref={languageRef}>
                <button
                  onClick={() => setIsLanguageOpen(!isLanguageOpen)}
                  className="flex items-center space-x-1 p-2 text-gray-600 hover:text-purple-600 hover:bg-purple-50 rounded-xl transition-all duration-300"
                >
                  <span className="text-lg">{getLanguageFlag(currentLanguage)}</span>
                  <ChevronDownIcon className={`h-3 w-3 transition-transform duration-300 ${isLanguageOpen ? 'rotate-180' : ''}`} />
                </button>
                
                {/* Language Dropdown */}
                {isLanguageOpen && (
                  <div className="absolute right-0 mt-2 w-56 bg-white rounded-xl shadow-2xl border border-gray-200 overflow-hidden z-50">
                    <div className="py-2 max-h-64 overflow-y-auto">
                      {Object.entries(supportedLanguages).map(([code, name]) => (
                        <button
                          key={code}
                          onClick={() => handleLanguageChange(code)}
                          className={`w-full text-left flex items-center space-x-3 px-4 py-2 hover:bg-purple-50 transition-all duration-200 ${
                            currentLanguage === code ? 'bg-purple-100 text-purple-700' : 'text-gray-700'
                          }`}
                        >
                          <span className="text-lg">{getLanguageFlag(code)}</span>
                          <span className="font-medium text-sm">{name}</span>
                          {currentLanguage === code && (
                            <div className="w-2 h-2 bg-purple-500 rounded-full ml-auto"></div>
                          )}
                        </button>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Notifications - Desktop only */}
              <button
                onClick={() => navigate("/buyer/notifications")}
                className="hidden sm:flex relative p-2 text-gray-600 hover:text-orange-600 hover:bg-orange-50 rounded-xl transition-all duration-300"
              >
                <BellIcon className="h-5 w-5" />
                {notificationCount > 0 && (
                  <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full h-4 w-4 flex items-center justify-center">
                    {notificationCount > 9 ? '9+' : notificationCount}
                  </span>
                )}
              </button>

              {/* Wishlist */}
              <button
                onClick={() => navigate("/wishlist")}
                className="relative p-2 text-gray-600 hover:text-pink-600 hover:bg-pink-50 rounded-xl transition-all duration-300"
              >
                <HeartIcon className="h-5 w-5" />
                {wishlistCount > 0 && (
                  <span className="absolute -top-1 -right-1 bg-pink-500 text-white text-xs rounded-full h-4 w-4 flex items-center justify-center">
                    {wishlistCount > 9 ? '9+' : wishlistCount}
                  </span>
                )}
              </button>
              
              {/* Shopping Cart */}
              <button
                onClick={() => navigate("/cart")}
                className="relative p-2 text-gray-600 hover:text-green-600 hover:bg-green-50 rounded-xl transition-all duration-300"
              >
                <ShoppingCartIcon className="h-5 w-5" />
                {cartCount > 0 && (
                  <span className="absolute -top-1 -right-1 bg-green-500 text-white text-xs rounded-full h-4 w-4 flex items-center justify-center">
                    {cartCount > 9 ? '9+' : cartCount}
                  </span>
                )}
              </button>

              {/* Profile Dropdown */}
              <div className="relative" ref={profileRef}>
                <button
                  onClick={() => setIsProfileOpen(!isProfileOpen)}
                  className="flex items-center p-1 text-gray-600 hover:text-orange-600 rounded-full transition-all duration-300"
                  disabled={authLoading}
                >
                  <div className="relative w-8 h-8">
                    <div className="w-full h-full bg-gradient-to-r from-orange-500 via-pink-500 to-purple-500 rounded-full flex items-center justify-center shadow-md">
                      {authLoading ? (
                        <div className="animate-spin w-4 h-4 border-2 border-white border-t-transparent rounded-full"></div>
                      ) : (
                        <span className="text-white font-bold text-xs">
                          {getUserInitials()}
                        </span>
                      )}
                    </div>
                    <div className="absolute -bottom-0 -right-0 w-3 h-3 bg-green-400 border-2 border-white rounded-full"></div>
                  </div>
                </button>
                
                {/* Profile Dropdown Menu */}
                {isProfileOpen && (
                  <div className="absolute right-0 mt-2 w-80 bg-white rounded-xl shadow-2xl border border-gray-200 overflow-hidden z-50">
                    {user ? (
                      <>
                        {/* User Info Header */}
                        <div className="px-4 py-4 bg-gradient-to-r from-orange-50 to-purple-50 border-b border-gray-200">
                          <div className="flex items-center space-x-3">
                            <div className="w-12 h-12 bg-gradient-to-r from-orange-400 to-purple-400 rounded-full flex items-center justify-center">
                              <span className="text-white font-bold">
                                {getUserInitials()}
                              </span>
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className="font-bold text-gray-900 truncate">
                                {getDisplayName()}
                              </div>
                              <div className="text-sm text-gray-600 truncate">
                                {getDisplayEmail()}
                              </div>
                            </div>
                          </div>
                        </div>

                        {/* Menu Items */}
                        <div className="py-2 max-h-64 overflow-y-auto">
                          {profileMenuItems.map((item, index) => (
                            <button 
                              key={item.name}
                              onClick={() => {
                                navigate(item.href);
                                setIsProfileOpen(false);
                              }}
                              onMouseEnter={() => setHoveredMenuItem(index)}
                              onMouseLeave={() => setHoveredMenuItem(null)}
                              className={`w-full text-left flex items-center space-x-3 px-4 py-3 transition-all duration-200 ${getColorClasses(item.color, hoveredMenuItem === index)}`}
                            >
                              <div className={`p-2 rounded-lg bg-${item.color}-50`}>
                                <item.icon className="h-4 w-4" />
                              </div>
                              <div className="flex-1">
                                <div className="flex items-center justify-between">
                                  <span className="font-medium text-sm">
                                    <TranslateText>{item.name}</TranslateText>
                                  </span>
                                  {item.badge && (
                                    <span className={`px-2 py-1 text-xs rounded-full bg-${item.color}-100 text-${item.color}-700`}>
                                      <TranslateText>{item.badge}</TranslateText>
                                    </span>
                                  )}
                                </div>
                                <div className="text-xs text-gray-500">
                                  <TranslateText>{item.description}</TranslateText>
                                </div>
                              </div>
                            </button>
                          ))}
                        </div>
                        
                        {/* Logout */}
                        <div className="border-t border-gray-200">
                          <button 
                            onClick={handleLogout}
                            disabled={isLoggingOut}
                            className="w-full text-left flex items-center space-x-3 px-4 py-3 text-red-600 hover:bg-red-50 transition-all duration-200 disabled:opacity-50"
                          >
                            <div className="p-2 rounded-lg bg-red-50">
                              {isLoggingOut ? (
                                <div className="animate-spin w-4 h-4 border-2 border-red-600 border-t-transparent rounded-full"></div>
                              ) : (
                                <ArrowRightOnRectangleIcon className="h-4 w-4" />
                              )}
                            </div>
                            <span className="font-medium text-sm">
                              <TranslateText>{isLoggingOut ? 'Logging out...' : 'Logout'}</TranslateText>
                            </span>
                          </button>
                        </div>
                      </>
                    ) : (
                      <div className="p-4">
                        <button 
                          onClick={() => {
                            navigate("/login");
                            setIsProfileOpen(false);
                          }}
                          className="w-full bg-gradient-to-r from-orange-500 to-purple-500 text-white py-3 px-4 rounded-xl font-semibold"
                        >
                          <TranslateText>Login / Sign Up</TranslateText>
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Mobile Menu Button */}
              <button
                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                className="lg:hidden p-2 text-gray-600 hover:text-orange-600 hover:bg-orange-50 rounded-xl transition-all duration-300 ml-2"
              >
                {isMobileMenuOpen ? (
                  <XMarkIcon className="h-5 w-5" />
                ) : (
                  <Bars3Icon className="h-5 w-5" />
                )}
              </button>
            </div>
          </div>

          {/* Mobile Search Bar */}
          <div className="md:hidden px-2 pb-3">
            <SearchBar />
          </div>
        </div>
      </nav>

      {/* Mobile Menu Overlay */}
      {isMobileMenuOpen && (
        <div className="lg:hidden fixed inset-0 top-14 sm:top-16 z-50 bg-black bg-opacity-50">
          <div className="bg-white h-full w-full overflow-y-auto">
            <div className="p-4 space-y-1">

              {/* Mobile Language Selector */}
              <div className="bg-purple-50 rounded-xl p-3 mb-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-3">
                    <GlobeAltIcon className="h-5 w-5 text-purple-600" />
                    <div>
                      <div className="font-medium text-gray-800 text-sm">
                        <TranslateText>Language</TranslateText>
                      </div>
                      <div className="text-xs text-gray-500">{supportedLanguages[currentLanguage]}</div>
                    </div>
                  </div>
                  <select 
                    value={currentLanguage}
                    onChange={(e) => handleLanguageChange(e.target.value)}
                    className="bg-white border border-purple-200 rounded-lg px-2 py-1 text-sm"
                  >
                    {Object.entries(supportedLanguages).map(([code, name]) => (
                      <option key={code} value={code}>
                        {getLanguageFlag(code)} {name}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* User Info */}
              {user && (
                <div className="bg-orange-50 rounded-xl p-4 mb-4">
                  <div className="flex items-center space-x-3">
                    <div className="w-12 h-12 bg-gradient-to-r from-orange-400 to-purple-400 rounded-full flex items-center justify-center">
                      <span className="text-white font-bold">
                        {getUserInitials()}
                      </span>
                    </div>
                    <div className="flex-1">
                      <div className="font-bold text-gray-900">
                        {getDisplayName()}
                      </div>
                      <div className="text-sm text-gray-600">
                        {getDisplayEmail()}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Navigation Items */}
              {navigationItems.map((item) => (
                <button
                  key={item.name}
                  onClick={() => {
                    navigate(item.href);
                    setIsMobileMenuOpen(false);
                  }}
                  className="w-full flex items-center space-x-3 px-4 py-3 text-gray-700 hover:bg-orange-50 hover:text-orange-600 rounded-xl transition-all duration-200"
                >
                  <item.icon className="h-5 w-5" />
                  <span className="font-medium">
                    <TranslateText>{item.name}</TranslateText>
                  </span>
                </button>
              ))}

              {/* Quick Actions */}
              <div className="border-t border-gray-200 pt-4 mt-4 space-y-1">
                
                {/* Cart */}
                <button
                  onClick={() => {
                    navigate("/cart");
                    setIsMobileMenuOpen(false);
                  }}
                  className="w-full flex items-center justify-between px-4 py-3 text-gray-700 hover:bg-green-50 hover:text-green-600 rounded-xl transition-all duration-200"
                >
                  <div className="flex items-center space-x-3">
                    <ShoppingCartIcon className="h-5 w-5" />
                    <span className="font-medium">
                      <TranslateText>Shopping Cart</TranslateText>
                    </span>
                  </div>
                  {cartCount > 0 && (
                    <span className="bg-green-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center">
                      {cartCount > 9 ? '9+' : cartCount}
                    </span>
                  )}
                </button>

                {/* Wishlist */}
                <button
                  onClick={() => {
                    navigate("/wishlist");
                    setIsMobileMenuOpen(false);
                  }}
                  className="w-full flex items-center justify-between px-4 py-3 text-gray-700 hover:bg-pink-50 hover:text-pink-600 rounded-xl transition-all duration-200"
                >
                  <div className="flex items-center space-x-3">
                    <HeartIcon className="h-5 w-5" />
                    <span className="font-medium">
                      <TranslateText>Wishlist</TranslateText>
                    </span>
                  </div>
                  {wishlistCount > 0 && (
                    <span className="bg-pink-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center">
                      {wishlistCount > 9 ? '9+' : wishlistCount}
                    </span>
                  )}
                </button>

                {/* Notifications */}
                <button
                  onClick={() => {
                    navigate("/buyer/notifications");
                    setIsMobileMenuOpen(false);
                  }}
                  className="w-full flex items-center justify-between px-4 py-3 text-gray-700 hover:bg-orange-50 hover:text-orange-600 rounded-xl transition-all duration-200"
                >
                  <div className="flex items-center space-x-3">
                    <BellIcon className="h-5 w-5" />
                    <span className="font-medium">
                      <TranslateText>Notifications</TranslateText>
                    </span>
                  </div>
                  {notificationCount > 0 && (
                    <span className="bg-red-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center">
                      {notificationCount > 9 ? '9+' : notificationCount}
                    </span>
                  )}
                </button>
              </div>

              {/* Profile Actions */}
              {user && (
                <div className="border-t border-gray-200 pt-4 mt-4 space-y-1">
                  <button
                    onClick={() => {
                      navigate("/buyer/profile");
                      setIsMobileMenuOpen(false);
                    }}
                    className="w-full flex items-center space-x-3 px-4 py-3 text-gray-700 hover:bg-blue-50 hover:text-blue-600 rounded-xl transition-all duration-200"
                  >
                    <UserIcon className="h-5 w-5" />
                    <span className="font-medium">
                      <TranslateText>My Profile</TranslateText>
                    </span>
                  </button>

                  <button
                    onClick={() => {
                      navigate("/buyer/orders");
                      setIsMobileMenuOpen(false);
                    }}
                    className="w-full flex items-center justify-between px-4 py-3 text-gray-700 hover:bg-green-50 hover:text-green-600 rounded-xl transition-all duration-200"
                  >
                    <div className="flex items-center space-x-3">
                      <ClipboardDocumentListIcon className="h-5 w-5" />
                      <span className="font-medium">
                        <TranslateText>My Orders</TranslateText>
                      </span>
                    </div>
                    <span className="bg-green-100 text-green-700 text-xs px-2 py-1 rounded-full">
                      <TranslateText>2 Active</TranslateText>
                    </span>
                  </button>

                  <button
                    onClick={() => {
                      navigate("/settings");
                      setIsMobileMenuOpen(false);
                    }}
                    className="w-full flex items-center space-x-3 px-4 py-3 text-gray-700 hover:bg-gray-50 hover:text-gray-600 rounded-xl transition-all duration-200"
                  >
                    <Cog6ToothIcon className="h-5 w-5" />
                    <span className="font-medium">
                      <TranslateText>Settings</TranslateText>
                    </span>
                  </button>

                  {/* Mobile Logout */}
                  <button
                    onClick={() => {
                      handleLogout();
                      setIsMobileMenuOpen(false);
                    }}
                    disabled={isLoggingOut}
                    className="w-full flex items-center space-x-3 px-4 py-3 text-red-600 hover:bg-red-50 rounded-xl transition-all duration-200 disabled:opacity-50"
                  >
                    {isLoggingOut ? (
                      <div className="animate-spin w-5 h-5 border-2 border-red-600 border-t-transparent rounded-full"></div>
                    ) : (
                      <ArrowRightOnRectangleIcon className="h-5 w-5" />
                    )}
                    <span className="font-medium">
                      <TranslateText>{isLoggingOut ? 'Logging out...' : 'Logout'}</TranslateText>
                    </span>
                  </button>
                </div>
              )}

              {/* Login Button for non-logged users */}
              {!user && (
                <div className="border-t border-gray-200 pt-4 mt-4">
                  <button
                    onClick={() => {
                      navigate("/login");
                      setIsMobileMenuOpen(false);
                    }}
                    className="w-full bg-gradient-to-r from-orange-500 to-purple-500 text-white py-3 px-4 rounded-xl font-bold"
                  >
                    <TranslateText>Login / Sign Up</TranslateText>
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
};

export default Navbar;
