import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  HomeIcon,
  PaintBrushIcon,
  ShoppingBagIcon,
  ChartBarIcon,
  UserGroupIcon,
  CameraIcon,
  StarIcon,
  BanknotesIcon,
  CogIcon,
  UserIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  ArrowRightOnRectangleIcon,
  SparklesIcon,
  GlobeAltIcon,
  ChatBubbleLeftRightIcon,
  Bars3Icon,
  XMarkIcon,
} from '@heroicons/react/24/outline';

const ArtisanSidebar = ({
  isCollapsed,
  setIsCollapsed,
  currentPage,
  setCurrentPage,
  isDarkMode
}) => {
  const navigate = useNavigate();
  const [isMobile, setIsMobile] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Detect screen size
  useEffect(() => {
    const checkScreenSize = () => {
      const mobile = window.innerWidth <= 768;
      setIsMobile(mobile);
      if (mobile) {
        setIsCollapsed(false); // Always show full menu on mobile when opened
      }
    };

    checkScreenSize();
    window.addEventListener('resize', checkScreenSize);
    return () => window.removeEventListener('resize', checkScreenSize);
  }, [setIsCollapsed]);

  // Close mobile menu when clicking outside
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (isMobile && mobileMenuOpen && !event.target.closest('.mobile-sidebar')) {
        setMobileMenuOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [isMobile, mobileMenuOpen]);

  const getCurrentArtisan = () => ({
    name: 'राज कुमार शर्मा',
    craft: 'Blue Pottery Artist',
    location: 'Jaipur, Rajasthan',
    rating: 4.8,
    experience: '15 years',
    avatar: 'https://ui-avatars.com/api/?name=राज+कुमार+शर्मा&background=e11d48&color=fff&size=40'
  });

  const currentArtisan = getCurrentArtisan();

  const menuItems = [
    { id: 'dashboard', name: 'Dashboard', icon: HomeIcon, color: 'text-blue-400', description: 'Overview & Analytics' },
    { id: 'products', name: 'My Products', icon: PaintBrushIcon, color: 'text-green-400', description: 'Manage Crafts' },
    { id: 'orders', name: 'Orders', icon: ShoppingBagIcon, color: 'text-purple-400', description: 'Order Management' },
    { id: 'return', name: 'Return Request', icon: ShoppingBagIcon, color: 'text-orange-400', description: 'Return Management' },
    { id: 'gallery', name: 'Gallery', icon: CameraIcon, color: 'text-pink-400', description: 'Showcase Work' },
    { id: 'marketing', name: 'AI Marketing', icon: SparklesIcon, color: 'text-red-400', description: 'Smart Promotion' },
    { id: 'analytics', name: 'Analytics', icon: ChartBarIcon, color: 'text-teal-400', description: 'Sales Insights' },
    { id: 'earnings', name: 'Earnings', icon: BanknotesIcon, color: 'text-emerald-400', description: 'Revenue Tracking' },
    { id: 'settings', name: 'Settings', icon: CogIcon, color: 'text-gray-400', description: 'Account Settings' },
    { id: 'profile', name: 'Profile', icon: UserIcon, color: 'text-blue-400', description: 'Personal Info' },
  ];

  const handleLogout = () => {
    localStorage.removeItem('artisanToken');
    localStorage.removeItem('artisanData');
    navigate('/artisans-login');
  };

  const handleMenuClick = (itemId) => {
    setCurrentPage(itemId);
    if (isMobile) {
      setMobileMenuOpen(false); // Close mobile menu after selection
    }
  };

  // Mobile Hamburger Button
  const MobileMenuButton = () => (
    <button
      onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
      className={`fixed top-4 left-4 z-50 p-3 rounded-lg shadow-lg ${
        isDarkMode ? 'bg-gray-800 text-white' : 'bg-white text-gray-900'
      } border ${isDarkMode ? 'border-gray-700' : 'border-gray-200'} md:hidden`}
    >
      {mobileMenuOpen ? (
        <XMarkIcon className="w-6 h-6" />
      ) : (
        <Bars3Icon className="w-6 h-6" />
      )}
    </button>
  );

  // Mobile Overlay
  const MobileOverlay = () => (
    <div
      className={`fixed inset-0 bg-black transition-opacity duration-300 z-40 md:hidden ${
        mobileMenuOpen ? 'opacity-50' : 'opacity-0 pointer-events-none'
      }`}
      onClick={() => setMobileMenuOpen(false)}
    />
  );

  // Sidebar Content
  const SidebarContent = () => (
    <>
      {/* Header */}
      <div className={`flex items-center justify-between p-4 border-b ${
        isDarkMode ? 'border-gray-700' : 'border-gray-200'
      } flex-shrink-0`}>
        {(!isCollapsed || isMobile) && (
          <div className="flex items-center">
            <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-gradient-to-r from-pink-500 to-violet-500 mr-3">
              <SparklesIcon className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-xl font-bold bg-gradient-to-r from-pink-500 to-violet-500 bg-clip-text text-transparent">
                CraftMaster
              </h1>
              <p className={`text-xs ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>
                AI-Powered Platform
              </p>
            </div>
          </div>
        )}
        {!isMobile && (
          <button
            onClick={() => setIsCollapsed(!isCollapsed)}
            className={`p-2 rounded-lg transition-colors ${
              isDarkMode ? 'hover:bg-gray-700' : 'hover:bg-gray-100'
            }`}
          >
            {isCollapsed ? (
              <ChevronRightIcon className="w-5 h-5" />
            ) : (
              <ChevronLeftIcon className="w-5 h-5" />
            )}
          </button>
        )}
      </div>

      {/* User Profile - Mobile Only */}
      {isMobile && (
        <div className="p-4 border-b border-gray-200 dark:border-gray-700">
          <div className="flex items-center space-x-3">
            <img
              src={currentArtisan.avatar}
              alt={currentArtisan.name}
              className="w-12 h-12 rounded-full"
              onError={(e) => {
                e.target.src = `https://ui-avatars.com/api/?name=${encodeURIComponent(currentArtisan.name)}&background=e11d48&color=fff&size=48`;
              }}
            />
            <div>
              <h3 className={`font-semibold text-sm ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                {currentArtisan.name}
              </h3>
              <p className="text-xs text-gray-500">{currentArtisan.craft}</p>
              <div className="flex items-center mt-1">
                <StarIcon className="w-3 h-3 text-yellow-400 mr-1" />
                <span className="text-xs text-gray-500">{currentArtisan.rating}</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Navigation Menu */}
      <div className="flex-1 overflow-y-auto overflow-x-hidden">
        <nav className="mt-4">
          <ul className="space-y-1 px-3">
            {menuItems.map((item) => {
              const IconComponent = item.icon;
              const isActive = currentPage === item.id;
              
              return (
                <li key={item.id}>
                  <button
                    onClick={() => handleMenuClick(item.id)}
                    className={`w-full flex items-center p-3 rounded-xl transition-all duration-200 text-left group ${
                      isActive
                        ? 'bg-gradient-to-r from-pink-500 to-violet-600 text-white shadow-lg transform scale-105'
                        : `${isDarkMode ? 'text-gray-300 hover:bg-gray-800' : 'text-gray-600 hover:bg-gray-100'} hover:text-pink-500`
                    }`}
                    title={(isCollapsed && !isMobile) ? item.name : ''}
                  >
                    <IconComponent className={`w-5 h-5 flex-shrink-0 ${
                      isActive ? 'text-white' : item.color
                    } group-hover:scale-110 transition-transform`} />
                    {(!isCollapsed || isMobile) && (
                      <div className="ml-3 transition-opacity duration-300">
                        <span className="block text-sm font-medium">{item.name}</span>
                        {!isMobile && (
                          <span className={`text-xs ${isActive ? 'text-pink-100' : 'text-gray-400'}`}>
                            {item.description}
                          </span>
                        )}
                      </div>
                    )}
                    {isActive && (!isCollapsed || isMobile) && (
                      <div className="ml-auto">
                        <div className="w-2 h-2 bg-white rounded-full animate-pulse"></div>
                      </div>
                    )}
                  </button>
                </li>
              );
            })}
          </ul>
        </nav>

        {/* AI Assistant - Desktop Only */}
        {!isMobile && (!isCollapsed) && (
          <div className="px-4 mt-6">
            <div className={`${
              isDarkMode ? 'bg-blue-500/20 border-blue-500/30' : 'bg-blue-50 border-blue-200'
            } border rounded-xl p-4`}>
              <div className="flex items-center">
                <SparklesIcon className="w-5 h-5 text-blue-400 mr-2 animate-pulse" />
                <span className="text-sm text-blue-400 font-medium">AI Assistant</span>
              </div>
              <p className={`text-xs mt-1 ${isDarkMode ? 'text-gray-300' : 'text-gray-600'}`}>
                Get smart suggestions for your craft business
              </p>
              <button className="mt-3 w-full bg-blue-500 hover:bg-blue-600 text-white text-xs py-2 rounded-lg transition-colors">
                Ask AI Helper
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Bottom Section */}
      <div className="flex-shrink-0">
        <div className="px-3 py-4">
          <button
            onClick={handleLogout}
            className={`w-full flex items-center p-3 rounded-xl transition-all duration-200 group ${
              isDarkMode 
                ? 'text-gray-300 hover:bg-red-600 hover:text-white' 
                : 'text-gray-600 hover:bg-red-500 hover:text-white'
            }`}
            title={(isCollapsed && !isMobile) ? 'Logout' : ''}
          >
            <ArrowRightOnRectangleIcon className="w-5 h-5 flex-shrink-0 group-hover:scale-110 transition-transform" />
            {(!isCollapsed || isMobile) && <span className="ml-3">Logout</span>}
          </button>
        </div>

        {(!isCollapsed || isMobile) && (
          <div className="px-4 pb-4">
            <div className={`text-xs text-center ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>
              © 2025 CraftMaster AI Platform
              <br />
              <span className="text-pink-400">Empowering Traditional Artisans</span>
            </div>
          </div>
        )}
      </div>
    </>
  );

  return (
    <>
      {/* Mobile Menu Button */}
      {isMobile && <MobileMenuButton />}
      
      {/* Mobile Overlay */}
      {isMobile && <MobileOverlay />}

      {/* Desktop Sidebar */}
      {!isMobile && (
        <div className={`${
          isDarkMode ? 'bg-gray-900 text-white border-gray-700' : 'bg-white text-gray-900 border-gray-200'
        } transition-all duration-300 fixed h-full z-50 flex flex-col shadow-2xl border-r ${
          isCollapsed ? 'w-20' : 'w-64'
        }`}>
          <SidebarContent />
        </div>
      )}

      {/* Mobile Sidebar */}
      {isMobile && (
        <div className={`mobile-sidebar fixed top-0 left-0 h-full z-50 flex flex-col shadow-2xl transition-transform duration-300 ${
          isDarkMode ? 'bg-gray-900 text-white' : 'bg-white text-gray-900'
        } w-80 max-w-[85vw] ${
          mobileMenuOpen ? 'transform translate-x-0' : 'transform -translate-x-full'
        }`}>
          <SidebarContent />
        </div>
      )}
    </>
  );
};

export default ArtisanSidebar;
