import React, { useState } from 'react';
import { 
  BellIcon, 
  MagnifyingGlassIcon,
  SunIcon,
  MoonIcon,
  GlobeAltIcon,
  ChatBubbleLeftRightIcon,
  ShoppingCartIcon,
  CurrencyRupeeIcon,
  Bars3Icon,
  XMarkIcon,
  ChevronDownIcon
} from '@heroicons/react/24/outline';

const ArtisanNavbar = ({ isCollapsed, currentPage, isDarkMode, setIsDarkMode }) => {
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isProfileDropdownOpen, setIsProfileDropdownOpen] = useState(false);
  
  const getPageTitle = (page) => {
    const titles = {
      'dashboard': 'Artisan Dashboard',
      'products': 'My Craft Products',
      'orders': 'Order Management',
      'gallery': 'Craft Gallery',
      'customers': 'Customer Relations',
      'marketing': 'AI Marketing Hub',
      'analytics': 'Business Analytics',
      'stories': 'My Craft Stories',
      'global': 'Global Marketplace',
      'earnings': 'Earnings Overview',
      'settings': 'Account Settings',
      'profile': 'Artisan Profile'
    };
    return titles[page] || 'Kala AI';
  };

  // Mobile-friendly page title shortener
  const getMobilePageTitle = (page) => {
    const mobileTitles = {
      'dashboard': 'Dashboard',
      'products': 'Products',
      'orders': 'Orders',
      'gallery': 'Gallery',
      'customers': 'Customers',
      'marketing': 'Marketing',
      'analytics': 'Analytics',
      'stories': 'Stories',
      'global': 'Global',
      'earnings': 'Earnings',
      'settings': 'Settings',
      'profile': 'Profile'
    };
    return mobileTitles[page] || 'Kala AI';
  };

  const toggleMobileMenu = () => {
    setIsMobileMenuOpen(!isMobileMenuOpen);
    // Prevent body scroll when menu is open
    document.body.style.overflow = !isMobileMenuOpen ? 'hidden' : 'auto';
  };

  const toggleSearch = () => {
    setIsSearchOpen(!isSearchOpen);
  };

  return (
    <>
      <header className={`${isDarkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'} border-b transition-all duration-300 sticky top-0 z-50`}>
        <div className="px-3 sm:px-4 md:px-6 py-3 sm:py-4">
          <div className="flex items-center justify-between">
            
            {/* Mobile Menu Button & Logo */}
            <div className="flex items-center space-x-2 sm:space-x-3">
              <button
                onClick={toggleMobileMenu}
                className={`lg:hidden p-2 rounded-lg ${isDarkMode ? 'hover:bg-gray-700' : 'hover:bg-gray-100'} transition-colors`}
                aria-label="Toggle menu"
              >
                {isMobileMenuOpen ? (
                  <XMarkIcon className="w-6 h-6 text-gray-500" />
                ) : (
                  <Bars3Icon className="w-6 h-6 text-gray-500" />
                )}
              </button>

              {/* Logo & Title - Responsive */}
              <div className="flex-1">
                {/* Breadcrumb - Hidden on very small screens */}
                <div className="hidden sm:flex items-center space-x-2 text-xs sm:text-sm text-gray-500 mb-1">
                  <span>Kala AI</span>
                  <span>/</span>
                  <span className="text-pink-500">{currentPage}</span>
                </div>
                
                {/* Page Title - Responsive sizing */}
                <h1 className={`text-lg sm:text-xl md:text-2xl font-bold ${isDarkMode ? 'text-white' : 'text-gray-900'} truncate`}>
                  <span className="sm:hidden">{getMobilePageTitle(currentPage)}</span>
                  <span className="hidden sm:block">{getPageTitle(currentPage)}</span>
                </h1>
              </div>
            </div>

            {/* Right Section - Responsive */}
            <div className="flex items-center space-x-1 sm:space-x-2 md:space-x-4">
              
              {/* Quick Stats - Hidden on small screens, visible on large */}
              <div className="hidden xl:flex items-center space-x-4 lg:space-x-6">
                <div className="flex items-center space-x-2">
                  <ShoppingCartIcon className="w-5 h-5 text-green-500" />
                  <div className="text-sm">
                    <span className={`${isDarkMode ? 'text-white' : 'text-gray-900'} font-medium`}>12</span>
                    <span className="text-gray-500 ml-1">Orders</span>
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  <CurrencyRupeeIcon className="w-5 h-5 text-blue-500" />
                  <div className="text-sm">
                    <span className={`${isDarkMode ? 'text-white' : 'text-gray-900'} font-medium`}>₹48,750</span>
                    <span className="text-gray-500 ml-1">Revenue</span>
                  </div>
                </div>
              </div>

              {/* Search - Responsive with toggle for mobile */}
              <div className="relative">
                {/* Desktop Search - Always visible on md+ */}
                <div className="hidden md:block relative">
                  <MagnifyingGlassIcon className="w-5 h-5 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                  <input
                    type="text"
                    placeholder="Search products, orders..."
                    className={`pl-10 pr-4 py-2 rounded-lg border w-48 lg:w-64 ${
                      isDarkMode 
                        ? 'bg-gray-700 border-gray-600 text-white placeholder-gray-400' 
                        : 'bg-gray-50 border-gray-300 text-gray-900 placeholder-gray-500'
                    } focus:ring-2 focus:ring-pink-500 focus:border-transparent transition-colors`}
                  />
                </div>

                {/* Mobile Search Toggle Button */}
                <button
                  onClick={toggleSearch}
                  className={`md:hidden p-2 rounded-lg ${isDarkMode ? 'hover:bg-gray-700' : 'hover:bg-gray-100'} transition-colors`}
                  aria-label="Toggle search"
                >
                  <MagnifyingGlassIcon className="w-5 h-5 text-gray-500" />
                </button>
              </div>

              {/* Action Buttons - Responsive sizing */}
              <div className="flex items-center space-x-1 sm:space-x-2">
                
                {/* Language - Hidden on small screens */}
                <button className={`hidden sm:block p-2 rounded-lg ${isDarkMode ? 'hover:bg-gray-700' : 'hover:bg-gray-100'} transition-colors`}>
                  <GlobeAltIcon className="w-5 h-5 text-gray-500" />
                </button>

                {/* Messages */}
                <button className={`p-2 rounded-lg ${isDarkMode ? 'hover:bg-gray-700' : 'hover:bg-gray-100'} transition-colors relative`}>
                  <ChatBubbleLeftRightIcon className="w-5 h-5 text-gray-500" />
                  <span className="absolute -top-1 -right-1 bg-pink-500 text-white text-xs rounded-full w-4 h-4 sm:w-5 sm:h-5 flex items-center justify-center text-xs">
                    3
                  </span>
                </button>

                {/* Notifications */}
                <button className={`p-2 rounded-lg ${isDarkMode ? 'hover:bg-gray-700' : 'hover:bg-gray-100'} transition-colors relative`}>
                  <BellIcon className="w-5 h-5 text-gray-500" />
                  <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full w-4 h-4 sm:w-5 sm:h-5 flex items-center justify-center text-xs">
                    5
                  </span>
                </button>

                {/* Theme Toggle */}
                <button
                  onClick={() => setIsDarkMode(!isDarkMode)}
                  className={`p-2 rounded-lg ${isDarkMode ? 'hover:bg-gray-700' : 'hover:bg-gray-100'} transition-colors`}
                >
                  {isDarkMode ? (
                    <SunIcon className="w-5 h-5 text-yellow-400" />
                  ) : (
                    <MoonIcon className="w-5 h-5 text-gray-600" />
                  )}
                </button>
              </div>

              {/* Profile Section - Responsive */}
              <div className="relative">
                <button
                  onClick={() => setIsProfileDropdownOpen(!isProfileDropdownOpen)}
                  className="flex items-center space-x-2 sm:space-x-3 focus:outline-none"
                >
                  <img 
                    src="/api/placeholder/32/32" 
                    alt="Profile"
                    className="w-8 h-8 sm:w-9 sm:h-9 rounded-full border-2 border-pink-400"
                  />
                  {/* Profile Info - Hidden on small screens */}
                  <div className="hidden md:block text-right">
                    <p className={`text-sm font-medium ${isDarkMode ? 'text-white' : 'text-gray-900'} truncate`}>
                      राज कुमार शर्मा
                    </p>
                    <p className="text-xs text-pink-500 truncate">Blue Pottery Artist</p>
                  </div>
                  <ChevronDownIcon className="hidden md:block w-4 h-4 text-gray-500" />
                </button>

                {/* Profile Dropdown - Mobile Friendly */}
                {isProfileDropdownOpen && (
                  <div className={`absolute right-0 mt-2 w-48 sm:w-56 rounded-lg shadow-lg border z-50 ${
                    isDarkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'
                  }`}>
                    <div className="py-2">
                      {/* Profile Info for Mobile */}
                      <div className="md:hidden px-4 py-2 border-b border-gray-200 dark:border-gray-700">
                        <p className={`text-sm font-medium ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                          राज कुमार शर्मा
                        </p>
                        <p className="text-xs text-pink-500">Blue Pottery Artist</p>
                      </div>
                      
                      <a href="#profile" className={`block px-4 py-2 text-sm ${isDarkMode ? 'text-gray-300 hover:bg-gray-700' : 'text-gray-700 hover:bg-gray-100'}`}>
                        View Profile
                      </a>
                      <a href="#settings" className={`block px-4 py-2 text-sm ${isDarkMode ? 'text-gray-300 hover:bg-gray-700' : 'text-gray-700 hover:bg-gray-100'}`}>
                        Settings
                      </a>
                      <a href="#logout" className={`block px-4 py-2 text-sm ${isDarkMode ? 'text-gray-300 hover:bg-gray-700' : 'text-gray-700 hover:bg-gray-100'}`}>
                        Logout
                      </a>
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Mobile Search Bar - Expandable */}
          {isSearchOpen && (
            <div className="md:hidden mt-3 relative">
              <MagnifyingGlassIcon className="w-5 h-5 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
              <input
                type="text"
                placeholder="Search products, orders..."
                className={`w-full pl-10 pr-4 py-3 rounded-lg border ${
                  isDarkMode 
                    ? 'bg-gray-700 border-gray-600 text-white placeholder-gray-400' 
                    : 'bg-gray-50 border-gray-300 text-gray-900 placeholder-gray-500'
                } focus:ring-2 focus:ring-pink-500 focus:border-transparent transition-colors`}
                autoFocus
              />
            </div>
          )}
        </div>
      </header>

      {/* Mobile Menu Overlay */}
      {isMobileMenuOpen && (
        <>
          {/* Backdrop */}
          <div 
            className="lg:hidden fixed inset-0 bg-black bg-opacity-50 z-40"
            onClick={toggleMobileMenu}
          />
          
          {/* Mobile Menu */}
          <div className={`lg:hidden fixed top-0 left-0 w-80 max-w-xs h-full z-50 transform transition-transform duration-300 ease-in-out ${
            isMobileMenuOpen ? 'translate-x-0' : '-translate-x-full'
          } ${isDarkMode ? 'bg-gray-800' : 'bg-white'} shadow-xl`}>
            
            {/* Mobile Menu Header */}
            <div className="flex items-center justify-between p-4 border-b border-gray-200 dark:border-gray-700">
              <h2 className={`text-lg font-semibold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                Kala AI Menu
              </h2>
              <button
                onClick={toggleMobileMenu}
                className={`p-2 rounded-lg ${isDarkMode ? 'hover:bg-gray-700' : 'hover:bg-gray-100'}`}
              >
                <XMarkIcon className="w-6 h-6 text-gray-500" />
              </button>
            </div>

            {/* Mobile Menu Content */}
            <div className="p-4 space-y-4">
              
              {/* Quick Stats for Mobile */}
              <div className="space-y-3">
                <h3 className={`text-sm font-medium ${isDarkMode ? 'text-gray-300' : 'text-gray-600'} uppercase tracking-wide`}>
                  Quick Stats
                </h3>
                
                <div className={`flex items-center justify-between p-3 rounded-lg ${isDarkMode ? 'bg-gray-700' : 'bg-gray-50'}`}>
                  <div className="flex items-center space-x-3">
                    <ShoppingCartIcon className="w-6 h-6 text-green-500" />
                    <div>
                      <p className={`text-lg font-semibold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>12</p>
                      <p className="text-sm text-gray-500">Active Orders</p>
                    </div>
                  </div>
                </div>

                <div className={`flex items-center justify-between p-3 rounded-lg ${isDarkMode ? 'bg-gray-700' : 'bg-gray-50'}`}>
                  <div className="flex items-center space-x-3">
                    <CurrencyRupeeIcon className="w-6 h-6 text-blue-500" />
                    <div>
                      <p className={`text-lg font-semibold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>₹48,750</p>
                      <p className="text-sm text-gray-500">Monthly Revenue</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Language Selector for Mobile */}
              <div className="pt-4 border-t border-gray-200 dark:border-gray-700">
                <button className={`w-full flex items-center space-x-3 p-3 rounded-lg ${isDarkMode ? 'hover:bg-gray-700' : 'hover:bg-gray-100'} transition-colors`}>
                  <GlobeAltIcon className="w-6 h-6 text-gray-500" />
                  <span className={`${isDarkMode ? 'text-white' : 'text-gray-900'}`}>Language Settings</span>
                </button>
              </div>
            </div>
          </div>
        </>
      )}

      {/* Click outside to close dropdowns */}
      {(isProfileDropdownOpen || isSearchOpen) && (
        <div 
          className="fixed inset-0 z-30"
          onClick={() => {
            setIsProfileDropdownOpen(false);
            setIsSearchOpen(false);
          }}
        />
      )}
    </>
  );
};

export default ArtisanNavbar;
