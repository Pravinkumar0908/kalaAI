import React, { useState, useEffect, useRef } from 'react';
import {
  ShoppingBagIcon,
  CurrencyRupeeIcon,
  UserGroupIcon,
  StarIcon,
  SparklesIcon,
  GlobeAltIcon,
  PaintBrushIcon,
  ArrowPathIcon,
  ExclamationTriangleIcon,
  ChartBarIcon,
  EyeIcon,
  SpeakerWaveIcon,
  SpeakerXMarkIcon,
  PlayIcon,
  PauseIcon
} from '@heroicons/react/24/outline';
import { ArrowTrendingUpIcon } from '@heroicons/react/24/solid';
import {
  getFirestore,
  collection,
  getDocs,
  query,
  where
} from 'firebase/firestore';
import { getAuth } from 'firebase/auth';
import { app } from '../../../config/firebase';

// Import your actual page components
const ProductsPage = React.lazy(() => import('../../pages/ProductsPage'));
const OrdersPage = React.lazy(() => import('../../pages/OrdersPage'));
const ReturnRequests = React.lazy(() => import('../../pages/ReturnRequests'));
const AnalyticsPage = React.lazy(() => import('../../pages/AnalyticsPage'));
const ProfilePage = React.lazy(() => import('../../pages/ProfilePage'));
const Gallery = React.lazy(() => import('../../pages/Gallery'));
const PostGenerator = React.lazy(() => import('../../pages/PostGenerator'));
const Earnings = React.lazy(() => import('../../pages/Earnings'));

// Hindi Text-to-Speech Hook
const useHindiTTS = () => {
  const [isEnabled, setIsEnabled] = useState(() => {
    return localStorage.getItem('hindi-tts-enabled') === 'true';
  });
  const [isSpeaking, setIsSpeaking] = useState(false);
  const speechSynthesis = useRef(window.speechSynthesis);
  const currentUtterance = useRef(null);

  // Hindi voice setup
  const getHindiVoice = () => {
    const voices = speechSynthesis.current.getVoices();
    const hindiVoice = voices.find(voice => 
      voice.lang.includes('hi') || 
      voice.name.includes('Hindi') ||
      voice.name.includes('Lekha') ||
      voice.name.includes('Kalpana')
    );
    return hindiVoice || voices[0]; // Fallback to default if no Hindi voice
  };

  const speak = (text) => {
    if (!isEnabled || !text) return;
    
    // Stop any ongoing speech
    stop();
    
    const utterance = new SpeechSynthesisUtterance(text);
    const hindiVoice = getHindiVoice();
    
    utterance.voice = hindiVoice;
    utterance.lang = 'hi-IN';
    utterance.rate = 0.8; // Slightly slower for clarity
    utterance.pitch = 1;
    utterance.volume = 0.8;
    
    utterance.onstart = () => setIsSpeaking(true);
    utterance.onend = () => {
      setIsSpeaking(false);
      currentUtterance.current = null;
    };
    utterance.onerror = () => {
      setIsSpeaking(false);
      currentUtterance.current = null;
      console.error('Speech synthesis error');
    };
    
    currentUtterance.current = utterance;
    speechSynthesis.current.speak(utterance);
  };

  const stop = () => {
    speechSynthesis.current.cancel();
    setIsSpeaking(false);
    currentUtterance.current = null;
  };

  const toggle = () => {
    if (isSpeaking) {
      stop();
    }
  };

  const toggleEnabled = () => {
    const newState = !isEnabled;
    setIsEnabled(newState);
    localStorage.setItem('hindi-tts-enabled', newState.toString());
    if (!newState && isSpeaking) {
      stop();
    }
  };

  // Load voices when they're ready
  useEffect(() => {
    const loadVoices = () => {
      speechSynthesis.current.getVoices();
    };
    
    loadVoices();
    speechSynthesis.current.addEventListener('voiceschanged', loadVoices);
    
    return () => {
      speechSynthesis.current.removeEventListener('voiceschanged', loadVoices);
      stop();
    };
  }, []);

  return {
    speak,
    stop,
    toggle,
    toggleEnabled,
    isEnabled,
    isSpeaking
  };
};

// Hindi Text Generator for Statistics
const generateHindiAnnouncement = (stats, currentArtisan, recentOrders) => {
  const artisanName = currentArtisan?.displayName || currentArtisan?.name || 'कारीगर जी';
  
  let announcement = `नमस्कार ${artisanName}। आपके व्यापार की आज की स्थिति सुनिए।`;
  
  // Total earnings
  announcement += ` आपकी कुल कमाई ${stats.totalEarnings.toLocaleString()} रुपये है।`;
  
  // Monthly earnings
  if (stats.monthlyEarnings > 0) {
    announcement += ` इस महीने आपने ${stats.monthlyEarnings.toLocaleString()} रुपये कमाए हैं।`;
  }
  
  // Orders information
  if (stats.totalOrders > 0) {
    announcement += ` आप तक कुल ${stats.totalOrders} ऑर्डर आए हैं।`;
    
    if (stats.pendingOrders > 0) {
      announcement += ` इनमें से ${stats.pendingOrders} ऑर्डर अभी भी पेंडिंग हैं।`;
    }
  } else {
    announcement += ` अभी तक कोई ऑर्डर नहीं आया है।`;
  }
  
  // Return orders calculation
  const returnedOrders = recentOrders.filter(order => 
    order.status === 'returned' || order.status === 'return_requested'
  ).length;
  
  if (returnedOrders > 0) {
    announcement += ` ${returnedOrders} ऑर्डर वापस हुए हैं।`;
    const returnLoss = recentOrders
      .filter(order => order.status === 'returned')
      .reduce((total, order) => total + order.total, 0);
    
    if (returnLoss > 0) {
      announcement += ` रिटर्न से आपको ${returnLoss.toLocaleString()} रुपये का नुकसान हुआ है।`;
    }
  } else {
    announcement += ` कोई ऑर्डर वापस नहीं हुआ है।`;
  }
  
  // Customer satisfaction
  if (stats.totalCustomers > 0) {
    announcement += ` ${stats.totalCustomers} खुश ग्राहक आपसे जुड़े हैं।`;
    
    if (stats.avgRating >= 4) {
      announcement += ` आपकी औसत रेटिंग ${stats.avgRating.toFixed(1)} स्टार है, जो बहुत अच्छी है।`;
    } else if (stats.avgRating >= 3) {
      announcement += ` आपकी औसत रेटिंग ${stats.avgRating.toFixed(1)} स्टार है, इसे और बेहतर बनाया जा सकता है।`;
    }
  }
  
  // Products information
  if (stats.totalProducts > 0) {
    announcement += ` आपके ${stats.totalProducts} उत्पाद बिक्री के लिए उपलब्ध हैं।`;
  } else {
    announcement += ` अभी तक कोई उत्पाद अपलोड नहीं किया गया है।`;
  }
  
  // Motivational ending
  if (stats.monthlyEarnings > 1000) {
    announcement += ` बहुत बढ़िया! आप अच्छा काम कर रहे हैं।`;
  } else {
    announcement += ` मेहनत जारी रखें, सफलता जरूर मिलेगी।`;
  }
  
  announcement += ` धन्यवाद।`;
  
  return announcement;
};

// Voice Control Component
const VoiceControl = ({ hindiTTS, onAnnounce, isDarkMode }) => {
  return (
    <div className="flex items-center space-x-2">
      {/* TTS Enable/Disable Toggle */}
      <button
        onClick={hindiTTS.toggleEnabled}
        className={`flex items-center space-x-2 px-4 py-2 rounded-xl font-medium transition-all duration-300 ${
          hindiTTS.isEnabled
            ? 'bg-green-600 hover:bg-green-700 text-white shadow-lg'
            : `${isDarkMode ? 'bg-gray-700 hover:bg-gray-600' : 'bg-gray-200 hover:bg-gray-300'} text-gray-600`
        }`}
        title={hindiTTS.isEnabled ? 'हिंदी आवाज़ चालू है' : 'हिंदी आवाज़ बंद है'}
      >
        {hindiTTS.isEnabled ? (
          <SpeakerWaveIcon className="w-5 h-5" />
        ) : (
          <SpeakerXMarkIcon className="w-5 h-5" />
        )}
        <span className="hidden sm:inline">
          हिंदी आवाज़ {hindiTTS.isEnabled ? 'चालू' : 'बंद'}
        </span>
      </button>

      {/* Play/Pause Announcement Button */}
      {hindiTTS.isEnabled && (
        <button
          onClick={hindiTTS.isSpeaking ? hindiTTS.toggle : onAnnounce}
          className={`flex items-center space-x-2 px-4 py-2 rounded-xl font-medium transition-all duration-300 ${
            hindiTTS.isSpeaking
              ? 'bg-red-600 hover:bg-red-700 text-white animate-pulse'
              : 'bg-blue-600 hover:bg-blue-700 text-white shadow-lg hover:shadow-xl'
          }`}
          title={hindiTTS.isSpeaking ? 'आवाज़ रोकें' : 'रिपोर्ट सुनें'}
        >
          {hindiTTS.isSpeaking ? (
            <PauseIcon className="w-5 h-5" />
          ) : (
            <PlayIcon className="w-5 h-5" />
          )}
          <span className="hidden sm:inline">
            {hindiTTS.isSpeaking ? 'रोकें' : 'रिपोर्ट सुनें'}
          </span>
        </button>
      )}

      {/* Speaking Indicator */}
      {hindiTTS.isSpeaking && (
        <div className="flex items-center space-x-2 px-3 py-2 bg-red-100 text-red-700 rounded-xl">
          <div className="flex space-x-1">
            <div className="w-2 h-2 bg-red-500 rounded-full animate-bounce"></div>
            <div className="w-2 h-2 bg-red-500 rounded-full animate-bounce" style={{animationDelay: '0.1s'}}></div>
            <div className="w-2 h-2 bg-red-500 rounded-full animate-bounce" style={{animationDelay: '0.2s'}}></div>
          </div>
          <span className="text-sm font-medium hidden sm:inline">बोल रहे हैं...</span>
        </div>
      )}
    </div>
  );
};

const ArtisanDashboard = ({ currentPage, isDarkMode, setCurrentPage }) => {
  const [dashboardData, setDashboardData] = useState({
    stats: {
      totalEarnings: 0,
      monthlyEarnings: 0,
      totalOrders: 0,
      pendingOrders: 0,
      totalProducts: 0,
      totalCustomers: 0,
      avgRating: 0,
      totalReviews: 0
    },
    recentOrders: [],
    topProducts: [],
    aiInsights: []
  });

  const [loading, setLoading] = useState(true);
  const [currentArtisan, setCurrentArtisan] = useState(null);
  const [error, setError] = useState(null);
  const hindiTTS = useHindiTTS();

  const firestore = getFirestore(app);
  const auth = getAuth(app);

  // Handle Hindi announcement
  const handleAnnouncement = () => {
    if (!hindiTTS.isEnabled) {
      hindiTTS.toggleEnabled();
      // Wait a bit for the toggle to process
      setTimeout(() => {
        const announcement = generateHindiAnnouncement(
          dashboardData.stats,
          currentArtisan,
          dashboardData.recentOrders
        );
        hindiTTS.speak(announcement);
      }, 500);
    } else {
      const announcement = generateHindiAnnouncement(
        dashboardData.stats,
        currentArtisan,
        dashboardData.recentOrders
      );
      hindiTTS.speak(announcement);
    }
  };

  // Auto-announce when data loads (if enabled)
  useEffect(() => {
    if (!loading && hindiTTS.isEnabled && currentArtisan && dashboardData.stats.totalOrders >= 0) {
      const timer = setTimeout(() => {
        const announcement = `नमस्कार ${currentArtisan?.displayName || 'कारीगर जी'}। आपका डैशबोर्ड तैयार है।`;
        hindiTTS.speak(announcement);
      }, 2000);
      
      return () => clearTimeout(timer);
    }
  }, [loading, hindiTTS.isEnabled, currentArtisan, dashboardData.stats.totalOrders]);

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

      return null;
    } catch (error) {
      console.error('❌ Error fetching artisan:', error);
      return null;
    }
  };

  // 🛒 Fetch Artisan Orders with Return Status
  const fetchArtisanOrders = async (artisanId) => {
    try {
      const ordersRef = collection(firestore, 'orders');
      const ordersSnapshot = await getDocs(ordersRef);

      const artisanOrders = [];
      const customerSet = new Set();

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

            const artisanRevenue = artisanItems.reduce((sum, item) =>
              sum + (item.price * item.quantity), 0
            );

            artisanOrders.push({
              ...orderData,
              artisanItems: artisanItems,
              artisanRevenue: artisanRevenue
            });

            if (orderData.buyerEmail || orderData.buyerId) {
              customerSet.add(orderData.buyerEmail || orderData.buyerId);
            }
          }
        }
      });

      return {
        orders: artisanOrders,
        uniqueCustomers: customerSet.size
      };
    } catch (error) {
      console.error('❌ Error fetching orders:', error);
      return { orders: [], uniqueCustomers: 0 };
    }
  };

  // 📦 Fetch Artisan Products
  const fetchArtisanProducts = async (artisanId) => {
    try {
      const productsRef = collection(firestore, 'products');
      const productsQuery = query(
        productsRef,
        where('artisanId', '==', artisanId)
      );
      const productsSnapshot = await getDocs(productsQuery);

      const products = [];
      productsSnapshot.forEach((doc) => {
        const productData = {
          id: doc.id,
          ...doc.data()
        };
        products.push(productData);
      });

      return products;
    } catch (error) {
      console.error('❌ Error fetching products:', error);
      return [];
    }
  };

  // 🤖 Generate AI Insights with Return Analysis
  const generateAIInsights = (stats, products, orders) => {
    const insights = [];
    const returnedOrders = orders.filter(order => 
      order.status === 'returned' || order.status === 'return_requested'
    ).length;
    const returnRate = orders.length > 0 ? (returnedOrders / orders.length) * 100 : 0;

    // Return rate analysis
    if (returnRate > 15) {
      insights.push({
        type: 'warning',
        title: 'High Return Rate Alert! ⚠️',
        description: `${returnRate.toFixed(1)}% of orders are being returned. Consider improving product quality or descriptions.`,
        icon: 'ExclamationTriangleIcon',
        color: 'text-red-400'
      });
    } else if (returnRate > 0 && returnRate <= 10) {
      insights.push({
        type: 'good',
        title: 'Healthy Return Rate ✅',
        description: `Only ${returnRate.toFixed(1)}% return rate. Good quality control!`,
        icon: 'StarIcon',
        color: 'text-green-400'
      });
    }

    if (stats.monthlyEarnings > stats.totalEarnings * 0.3) {
      insights.push({
        type: 'growth',
        title: 'Excellent Sales Growth! 📈',
        description: `Your monthly earnings are ₹${stats.monthlyEarnings.toLocaleString()}. You're on track for great growth!`,
        icon: 'ArrowTrendingUpIcon',
        color: 'text-green-400'
      });
    }

    if (products.length > 0) {
      const avgRating = products.reduce((sum, p) => sum + parseFloat(p.rating || 0), 0) / products.length;
      if (avgRating > 4.5) {
        insights.push({
          type: 'quality',
          title: 'Outstanding Product Quality! ⭐',
          description: `Your products have an average rating of ${avgRating.toFixed(1)}. Customers love your craftsmanship!`,
          icon: 'StarIcon',
          color: 'text-yellow-400'
        });
      }
    }

    if (stats.totalProducts > 10) {
      insights.push({
        type: 'marketing',
        title: 'Expand Your Reach 🌍',
        description: 'With your diverse product range, consider expanding to new markets and social media platforms.',
        icon: 'GlobeAltIcon',
        color: 'text-blue-400'
      });
    }

    if (insights.length === 0) {
      insights.push({
        type: 'general',
        title: 'Keep Creating! 🎨',
        description: 'Your artisan journey is just beginning. Keep adding products and engaging with customers.',
        icon: 'SparklesIcon',
        color: 'text-purple-400'
      });
    }

    return insights;
  };

  // 🔄 Load Dashboard Data
  const loadDashboardData = async () => {
    try {
      setLoading(true);
      setError(null);

      const artisan = await fetchCurrentArtisan();
      if (!artisan) {
        setError('Artisan profile not found');
        setLoading(false);
        return;
      }

      setCurrentArtisan(artisan);

      const [ordersData, products] = await Promise.all([
        fetchArtisanOrders(artisan.artisanId),
        fetchArtisanProducts(artisan.artisanId)
      ]);

      const { orders, uniqueCustomers } = ordersData;

      // Calculate stats including returns
      const now = new Date();
      const currentMonth = now.getMonth();
      const currentYear = now.getFullYear();

      let totalEarnings = 0;
      let monthlyEarnings = 0;
      let pendingOrders = 0;

      orders.forEach(order => {
        // Don't count returned orders in earnings
        if (order.status !== 'returned') {
          totalEarnings += order.artisanRevenue || 0;
        }

        if (order.createdAt && order.createdAt.seconds) {
          const orderDate = new Date(order.createdAt.seconds * 1000);
          if (orderDate.getMonth() === currentMonth && orderDate.getFullYear() === currentYear) {
            if (order.status !== 'returned') {
              monthlyEarnings += order.artisanRevenue || 0;
            }
          }
        }

        const status = order.status?.toLowerCase();
        if (status === 'processing' || status === 'confirmed' || status === 'pending') {
          pendingOrders++;
        }
      });

      // Get recent orders with proper avatars and return status
      const recentOrders = orders
        .sort((a, b) => {
          const dateA = a.createdAt?.seconds || 0;
          const dateB = b.createdAt?.seconds || 0;
          return dateB - dateA;
        })
        .slice(0, 5)
        .map(order => ({
          id: order.id,
          customer: {
            name: order.buyerName || 'Unknown Customer',
            avatar: order.buyerAvatar || 'https://ui-avatars.com/api/?name=' + encodeURIComponent(order.buyerName || 'User') + '&background=e11d48&color=fff&size=40'
          },
          products: order.artisanItems?.map(item => ({
            name: item.name
          })) || [],
          total: order.artisanRevenue || 0,
          status: order.status || 'Processing',
          orderDate: order.createdAt?.seconds
            ? new Date(order.createdAt.seconds * 1000).toLocaleDateString()
            : 'Unknown'
        }));

      const stats = {
        totalEarnings,
        monthlyEarnings,
        totalOrders: orders.length,
        pendingOrders,
        totalProducts: products.length,
        totalCustomers: uniqueCustomers,
        avgRating: products.reduce((sum, p) => sum + parseFloat(p.rating || 0), 0) / Math.max(products.length, 1),
        totalReviews: products.reduce((sum, p) => sum + parseInt(p.reviews || 0), 0)
      };

      const aiInsights = generateAIInsights(stats, products, orders);

      setDashboardData({
        stats,
        recentOrders,
        topProducts: products.slice(0, 3),
        aiInsights
      });

    } catch (error) {
      console.error('❌ Error loading dashboard data:', error);
      setError('Failed to load dashboard data');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboardData();
  }, []);

  // 🔥 Fixed Page Rendering with Navigation
  const renderPage = () => {
    const pageProps = { isDarkMode, setCurrentPage };

    switch (currentPage) {
      case 'products':
        return (
          <React.Suspense fallback={<PageLoader isDarkMode={isDarkMode} title="Loading Products..." />}>
            <ProductsPage {...pageProps} />
          </React.Suspense>
        );
      case 'orders':
        return (
          <React.Suspense fallback={<PageLoader isDarkMode={isDarkMode} title="Loading Orders..." />}>
            <OrdersPage {...pageProps} />
          </React.Suspense>
        );

      case 'return':
        return (
          <React.Suspense fallback={<PageLoader isDarkMode={isDarkMode} title="Loading Returns..." />}>
            <ReturnRequests {...pageProps} />
          </React.Suspense>
        );
      case 'analytics':
        return (
          <React.Suspense fallback={<PageLoader isDarkMode={isDarkMode} title="Loading Analytics..." />}>
            <AnalyticsPage {...pageProps} />
          </React.Suspense>
        );
      case 'profile':
        return (
          <React.Suspense fallback={<PageLoader isDarkMode={isDarkMode} title="Loading Profile..." />}>
            <ProfilePage {...pageProps} />
          </React.Suspense>
        );
      case 'gallery':
        return (
          <React.Suspense fallback={<PageLoader isDarkMode={isDarkMode} title="Loading Profile..." />}>
            <Gallery {...pageProps} />
          </React.Suspense>
        );
      case 'marketing':
        return (
          <React.Suspense fallback={<PageLoader isDarkMode={isDarkMode} title="Loading Profile..." />}>
            <PostGenerator {...pageProps} />
          </React.Suspense>
        );
      case 'earnings':
        return (
          <React.Suspense fallback={<PageLoader isDarkMode={isDarkMode} title="Loading Profile..." />}>
            <Earnings {...pageProps} />
          </React.Suspense>
        );
      case 'settings':
        return <PlaceholderPage title={currentPage} isDarkMode={isDarkMode} setCurrentPage={setCurrentPage} />;
      case 'dashboard':
      default:
        return (
          <DashboardHome
            isDarkMode={isDarkMode}
            dashboardData={dashboardData}
            currentArtisan={currentArtisan}
            loading={loading}
            error={error}
            onRefresh={loadDashboardData}
            setCurrentPage={setCurrentPage}
            hindiTTS={hindiTTS}
            onAnnounce={handleAnnouncement}
          />
        );
    }
  };

  return <div>{renderPage()}</div>;
};

// 🔥 Page Loader Component
const PageLoader = ({ isDarkMode, title }) => (
  <div className={`${isDarkMode ? 'bg-gray-900' : 'bg-gray-50'} min-h-screen flex items-center justify-center`}>
    <div className="text-center">
      <ArrowPathIcon className="w-12 h-12 text-purple-600 animate-spin mx-auto mb-4" />
      <h3 className={`text-xl font-bold ${isDarkMode ? 'text-white' : 'text-gray-900'} mb-2`}>
        {title}
      </h3>
      <p className="text-gray-500">Please wait...</p>
    </div>
  </div>
);

// 🔥 Enhanced Dashboard Home Component with Hindi TTS
const DashboardHome = ({ isDarkMode, dashboardData, currentArtisan, loading, error, onRefresh, setCurrentPage, hindiTTS, onAnnounce }) => {
  // Calculate return statistics
  const returnedOrders = dashboardData.recentOrders.filter(order => 
    order.status === 'returned' || order.status === 'return_requested'
  ).length;
  
  const returnLoss = dashboardData.recentOrders
    .filter(order => order.status === 'returned')
    .reduce((total, order) => total + order.total, 0);

  // 🔥 Safe Icon Component with Fixed Icons
  const SafeIcon = ({ iconName, className }) => {
    const iconMap = {
      CurrencyRupeeIcon: CurrencyRupeeIcon,
      ShoppingBagIcon: ShoppingBagIcon,
      UserGroupIcon: UserGroupIcon,
      StarIcon: StarIcon,
      ArrowTrendingUpIcon: ArrowTrendingUpIcon,
      SparklesIcon: SparklesIcon,
      GlobeAltIcon: GlobeAltIcon,
      ChartBarIcon: ChartBarIcon,
      ExclamationTriangleIcon: ExclamationTriangleIcon
    };

    const IconComponent = iconMap[iconName] || ChartBarIcon;
    return <IconComponent className={className} />;
  };

  const StatCard = ({ title, value, subtitle, iconName, colorClass, isLoading, onClick, isClickable }) => (
    <div 
      className={`${isDarkMode ? 'bg-gray-800' : 'bg-white'} rounded-2xl p-6 shadow-lg hover:shadow-xl transition-all duration-300 ${
        isClickable ? 'cursor-pointer hover:scale-105' : ''
      }`}
      onClick={onClick}
    >
      <div className="flex items-center justify-between">
        <div>
          <p className="text-gray-500 text-sm">{title}</p>
          {isLoading ? (
            <div className="animate-pulse">
              <div className="h-8 bg-gray-200 rounded w-24 mb-2"></div>
              <div className="h-4 bg-gray-200 rounded w-16"></div>
            </div>
          ) : (
            <>
              <h3 className={`text-2xl font-bold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                {typeof value === 'number' && title.includes('Earnings') ? `₹${value.toLocaleString()}` : value}
              </h3>
              <p className={`text-sm ${colorClass}`}>{subtitle}</p>
            </>
          )}
        </div>
        <div className="bg-gray-100 p-3 rounded-full">
          {isLoading ? (
            <div className="w-6 h-6 bg-gray-200 rounded animate-pulse"></div>
          ) : (
            <SafeIcon iconName={iconName} className="w-6 h-6 text-gray-600" />
          )}
        </div>
      </div>
    </div>
  );

  if (error) {
    return (
      <div className={`${isDarkMode ? 'bg-gray-900' : 'bg-gray-50'} min-h-screen flex items-center justify-center`}>
        <div className="text-center">
          <ExclamationTriangleIcon className="w-16 h-16 text-red-500 mx-auto mb-4" />
          <h3 className={`text-xl font-bold ${isDarkMode ? 'text-white' : 'text-gray-900'} mb-2`}>
            Error Loading Dashboard
          </h3>
          <p className="text-gray-500 mb-6">{error}</p>
          <button
            onClick={onRefresh}
            className="flex items-center space-x-2 px-6 py-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700 mx-auto"
          >
            <ArrowPathIcon className="w-4 h-4" />
            <span>Try Again</span>
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className={`${isDarkMode ? 'bg-gray-900' : 'bg-gray-50'} min-h-screen p-6`}>
      {/* Welcome Banner with Voice Control */}
      <div className="bg-gradient-to-r from-pink-500 to-violet-600 rounded-2xl p-8 mb-8 text-white">
        <div className="flex items-center justify-between">
          <div>
            {loading ? (
              <div className="animate-pulse">
                <div className="h-8 bg-pink-400 rounded w-64 mb-4"></div>
                <div className="h-4 bg-pink-300 rounded w-48 mb-4"></div>
                <div className="h-4 bg-pink-300 rounded w-32"></div>
              </div>
            ) : (
              <>
               <h1 className="text-xl font-bold mb-2 truncate overflow-hidden text-ellipsis whitespace-nowrap max-w-[200px]">
  नमस्ते {currentArtisan?.displayName || currentArtisan?.name || 'कारीगर'} जी! 🙏
</h1>

                <p className="text-pink-100 mb-4">Welcome to your dashboard</p>
                <div className="flex items-center space-x-6">
                  <div className="flex items-center">
                    <StarIcon className="w-5 h-5 text-yellow-300 mr-1" />
                    <span>{dashboardData.stats.avgRating.toFixed(1)} Rating</span>
                  </div>
                  <div className="flex items-center">
                    <ArrowTrendingUpIcon className="w-5 h-5 mr-1" />
                    <span>₹{dashboardData.stats.monthlyEarnings.toLocaleString()} This Month</span>
                  </div>
                  {returnedOrders > 0 && (
                    <div className="flex items-center bg-red-500 bg-opacity-20 px-3 py-1 rounded-full">
                      <span className="text-sm">{returnedOrders} Returns</span>
                    </div>
                  )}
                
                </div>
              </>
            )}
          </div>
          <div className="hidden md:block">
            <PaintBrushIcon className="w-24 h-24 text-pink-200 opacity-50" />
          </div>
        </div>
      </div>

      {/* 🔥 Navigation Buttons with Voice Control */}
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center mb-6 gap-4">
        <div className="flex flex-wrap gap-3">
          <button
            onClick={() => setCurrentPage('orders')}
            className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
          >
            <ShoppingBagIcon className="w-4 h-4" />
            <span>View All Orders</span>
          </button>
          <button
            onClick={() => setCurrentPage('products')}
            className="flex items-center space-x-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
          >
            <ChartBarIcon className="w-4 h-4" />
            <span>Manage Products</span>
          </button>
          <button
            onClick={() => setCurrentPage('return')}
            className="flex items-center space-x-2 px-4 py-2 bg-orange-600 text-white rounded-lg hover:bg-orange-700 transition-colors"
          >
            <ArrowPathIcon className="w-4 h-4" />
            <span>Returns ({returnedOrders})</span>
          </button>
          <button
            onClick={() => setCurrentPage('analytics')}
            className="flex items-center space-x-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
          >
            <ArrowTrendingUpIcon className="w-4 h-4" />
            <span>Analytics</span>
          </button>
        </div>

        <div className="flex items-center space-x-3">
          {/* Voice Control Component */}
          <VoiceControl 
            hindiTTS={hindiTTS} 
            onAnnounce={onAnnounce} 
            isDarkMode={isDarkMode}
          />

          <button
            onClick={onRefresh}
            disabled={loading}
            className="flex items-center space-x-2 px-4 py-2 bg-purple-600 text-white rounded-lg hover:bg-purple-700 disabled:opacity-50 transition-colors"
          >
            <ArrowPathIcon className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            <span>Refresh Data</span>
          </button>
        </div>
      </div>

      {/* Enhanced Stats Grid with Return Information */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <StatCard
          title="Total Earnings"
          value={dashboardData.stats.totalEarnings}
          subtitle={`+₹${dashboardData.stats.monthlyEarnings.toLocaleString()} this month`}
          iconName="CurrencyRupeeIcon"
          colorClass="text-green-500"
          isLoading={loading}
          onClick={onAnnounce}
          isClickable={hindiTTS.isEnabled}
        />
        <StatCard
          title="Total Orders"
          value={dashboardData.stats.totalOrders}
          subtitle={`${dashboardData.stats.pendingOrders} pending`}
          iconName="ShoppingBagIcon"
          colorClass="text-blue-500"
          isLoading={loading}
          onClick={onAnnounce}
          isClickable={hindiTTS.isEnabled}
        />
        <StatCard
          title="Happy Customers"
          value={dashboardData.stats.totalCustomers}
          subtitle="Unique buyers"
          iconName="UserGroupIcon"
          colorClass="text-purple-500"
          isLoading={loading}
          onClick={onAnnounce}
          isClickable={hindiTTS.isEnabled}
        />
        <StatCard
          title="Average Rating"
          value={dashboardData.stats.avgRating.toFixed(1)}
          subtitle={`${dashboardData.stats.totalReviews} reviews`}
          iconName="StarIcon"
          colorClass="text-yellow-500"
          isLoading={loading}
          onClick={onAnnounce}
          isClickable={hindiTTS.isEnabled}
        />
        
      </div>

      {/* Return Loss Alert */}
      {returnLoss > 0 && (
        <div className="bg-red-50 border-l-4 border-red-400 p-4 mb-8 rounded-lg">
          <div className="flex items-center">
            <ExclamationTriangleIcon className="w-6 h-6 text-red-400 mr-3" />
            <div>
              <h3 className="text-red-800 font-semibold">Return Loss Alert</h3>
              <p className="text-red-700">
                आपको रिटर्न से ₹{returnLoss.toLocaleString()} का नुकसान हुआ है। ({returnedOrders} orders returned)
              </p>
              <button
                onClick={() => {
                  const message = `चेतावनी! आपको रिटर्न से ${returnLoss.toLocaleString()} रुपये का नुकसान हुआ है। ${returnedOrders} ऑर्डर वापस हुए हैं। कृपया उत्पाद की गुणवत्ता पर ध्यान दें।`;
                  hindiTTS.speak(message);
                }}
                className="mt-2 text-red-600 hover:text-red-800 font-medium text-sm flex items-center space-x-1"
              >
                <SpeakerWaveIcon className="w-4 h-4" />
                <span>सुनें</span>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Recent Orders with Fixed Avatars and Return Status */}
        <div className={`lg:col-span-2 ${isDarkMode ? 'bg-gray-800' : 'bg-white'} rounded-2xl p-6 shadow-lg`}>
          <div className="flex items-center justify-between mb-6">
            <h2 className={`text-xl font-bold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
              Recent Orders ({dashboardData.recentOrders.length})
            </h2>
            <div className="flex items-center space-x-3">
              {hindiTTS.isEnabled && (
                <button
                  onClick={() => {
                    const message = `आपके पास ${dashboardData.recentOrders.length} हाल के ऑर्डर हैं।`;
                    hindiTTS.speak(message);
                  }}
                  className="text-purple-500 hover:text-purple-600 text-sm"
                >
                  <SpeakerWaveIcon className="w-4 h-4" />
                </button>
              )}
              <button
                onClick={() => setCurrentPage('orders')}
                className="text-pink-500 hover:text-pink-600 text-sm font-medium"
              >
                View All
              </button>
            </div>
          </div>
          <div className="space-y-4">
            {loading ? (
              Array(3).fill().map((_, index) => (
                <div key={index} className={`${isDarkMode ? 'bg-gray-700' : 'bg-gray-50'} rounded-xl p-4 animate-pulse`}>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-4">
                      <div className="w-12 h-12 bg-gray-300 rounded-lg"></div>
                      <div>
                        <div className="h-4 bg-gray-300 rounded w-32 mb-2"></div>
                        <div className="h-3 bg-gray-300 rounded w-24"></div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="h-4 bg-gray-300 rounded w-16 mb-2"></div>
                      <div className="h-3 bg-gray-300 rounded w-12"></div>
                    </div>
                  </div>
                </div>
              ))
            ) : dashboardData.recentOrders.length > 0 ? (
              dashboardData.recentOrders.map((order) => (
                <div key={order.id} className={`${isDarkMode ? 'bg-gray-700' : 'bg-gray-50'} rounded-xl p-4 ${
                  (order.status === 'returned' || order.status === 'return_requested') ? 'border-l-4 border-red-400' : ''
                }`}>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-4">
                      {/* 🔥 Fixed Avatar with Fallback */}
                      <img
                        src={order.customer.avatar}
                        alt={order.customer.name}
                        className="w-12 h-12 rounded-lg object-cover"
                        onError={(e) => {
                          e.target.src = 'https://ui-avatars.com/api/?name=' + encodeURIComponent(order.customer.name) + '&background=6366f1&color=fff&size=48';
                        }}
                      />
                      <div>
                        <h4 className={`font-medium ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                          {order.products[0]?.name || 'Order Items'}
                        </h4>
                        <p className="text-gray-500 text-sm">
                          {order.customer.name} • {order.orderDate}
                        </p>
                        {(order.status === 'returned' || order.status === 'return_requested') && (
                          <p className="text-red-600 text-xs font-medium">
                            {order.status === 'returned' ? 'Returned - Loss' : 'Return Requested'}
                          </p>
                        )}
                      </div>
                    </div>
                    <div className="text-right">
                      <p className={`font-bold ${isDarkMode ? 'text-white' : 'text-gray-900'} ${
                        order.status === 'returned' ? 'line-through text-red-500' : ''
                      }`}>
                        ₹{order.total.toLocaleString()}
                      </p>
                      <span className={`inline-block px-3 py-1 rounded-full text-xs ${
                        order.status === 'Completed' || order.status === 'delivered'
                          ? 'bg-green-100 text-green-800'
                          : order.status === 'shipped'
                            ? 'bg-blue-100 text-blue-800'
                            : order.status === 'returned'
                              ? 'bg-red-100 text-red-800'
                              : order.status === 'return_requested'
                                ? 'bg-orange-100 text-orange-800'
                                : 'bg-yellow-100 text-yellow-800'
                      }`}>
                        {order.status}
                      </span>
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center py-8">
                <ShoppingBagIcon className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                <p className="text-gray-500">No recent orders found</p>
                <button
                  onClick={() => setCurrentPage('orders')}
                  className="mt-4 text-purple-600 hover:text-purple-800 font-medium"
                >
                  View All Orders →
                </button>
              </div>
            )}
          </div>
        </div>

        {/* AI Insights with Voice */}
        <div className={`${isDarkMode ? 'bg-gray-800' : 'bg-white'} rounded-2xl p-6 shadow-lg`}>
          <h2 className={`text-xl font-bold ${isDarkMode ? 'text-white' : 'text-gray-900'} mb-6 flex items-center`}>
            <SparklesIcon className="w-6 h-6 text-pink-500 mr-2" />
            AI Insights
            {hindiTTS.isEnabled && (
              <button
                onClick={() => {
                  const insights = dashboardData.aiInsights.map(insight => insight.description).join('. ');
                  hindiTTS.speak(`AI सुझाव: ${insights}`);
                }}
                className="ml-auto text-purple-500 hover:text-purple-600"
              >
                <SpeakerWaveIcon className="w-4 h-4" />
              </button>
            )}
          </h2>
          <div className="space-y-4">
            {loading ? (
              Array(2).fill().map((_, index) => (
                <div key={index} className={`${isDarkMode ? 'bg-gray-700' : 'bg-gray-50'} rounded-xl p-4 animate-pulse`}>
                  <div className="flex items-start space-x-3">
                    <div className="w-6 h-6 bg-gray-300 rounded"></div>
                    <div className="flex-1">
                      <div className="h-4 bg-gray-300 rounded w-32 mb-2"></div>
                      <div className="h-3 bg-gray-300 rounded w-full"></div>
                    </div>
                  </div>
                </div>
              ))
            ) : dashboardData.aiInsights.length > 0 ? (
              dashboardData.aiInsights.map((insight, index) => (
                <div key={index} className={`${isDarkMode ? 'bg-gray-700' : 'bg-gray-50'} rounded-xl p-4`}>
                  <div className="flex items-start space-x-3">
                    <SafeIcon iconName={insight.icon} className={`w-6 h-6 ${insight.color} flex-shrink-0 mt-1`} />
                    <div>
                      <h4 className={`font-medium ${isDarkMode ? 'text-white' : 'text-gray-900'} mb-1`}>
                        {insight.title}
                      </h4>
                      <p className="text-gray-500 text-sm">{insight.description}</p>
                      <div className="flex items-center space-x-2 mt-2">
                        <button
                          onClick={() => setCurrentPage('analytics')}
                          className="text-pink-500 hover:text-pink-600 text-sm font-medium"
                        >
                          Learn More →
                        </button>
                        {hindiTTS.isEnabled && (
                          <button
                            onClick={() => hindiTTS.speak(insight.description)}
                            className="text-purple-500 hover:text-purple-600 text-sm"
                          >
                            <SpeakerWaveIcon className="w-3 h-3" />
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center py-4">
                <SparklesIcon className="w-8 h-8 text-gray-400 mx-auto mb-2" />
                <p className="text-gray-500 text-sm">AI insights will appear here</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

// 🔥 Enhanced Placeholder Page with Navigation
const PlaceholderPage = ({ title, isDarkMode, setCurrentPage }) => (
  <div className={`${isDarkMode ? 'bg-gray-900 text-white' : 'bg-gray-50 text-gray-900'} min-h-screen p-6`}>
    <div className="max-w-4xl mx-auto text-center">
      <div className={`${isDarkMode ? 'bg-gray-800' : 'bg-white'} rounded-2xl p-12 shadow-xl`}>
        {/* Back to Dashboard Button */}
        <div className="flex justify-start mb-8">
          <button
            onClick={() => setCurrentPage('dashboard')}
            className="flex items-center space-x-2 text-purple-600 hover:text-purple-800 font-medium"
          >
            <ArrowPathIcon className="w-4 h-4" />
            <span>Back to Dashboard</span>
          </button>
        </div>

        <PaintBrushIcon className="w-16 h-16 text-pink-500 mx-auto mb-6" />
        <h2 className="text-3xl font-bold mb-4 capitalize">{title} Page</h2>
        <p className="text-gray-500 mb-8">This page is under development</p>
        <div className="text-pink-500 text-sm mb-6">Coming Soon with AI-powered features!</div>

        {/* Quick Navigation */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mt-8">
          <button
            onClick={() => setCurrentPage('dashboard')}
            className="p-4 bg-purple-100 text-purple-800 rounded-xl hover:bg-purple-200 transition-colors"
          >
            Dashboard
          </button>
          <button
            onClick={() => setCurrentPage('orders')}
            className="p-4 bg-blue-100 text-blue-800 rounded-xl hover:bg-blue-200 transition-colors"
          >
            Orders
          </button>
          <button
            onClick={() => setCurrentPage('products')}
            className="p-4 bg-green-100 text-green-800 rounded-xl hover:bg-green-200 transition-colors"
          >
            Products
          </button>
          <button
            onClick={() => setCurrentPage('analytics')}
            className="p-4 bg-indigo-100 text-indigo-800 rounded-xl hover:bg-indigo-200 transition-colors"
          >
            Analytics
          </button>
        </div>
      </div>
    </div>
  </div>
);

export default ArtisanDashboard;
