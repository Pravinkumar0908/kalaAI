import React, { useState, useEffect } from 'react';
import {
  CurrencyRupeeIcon,
  ChartBarIcon,
  ArrowTrendingDownIcon,
  ArrowDownTrayIcon,
  EyeIcon,
  CalendarDaysIcon,
  ShoppingBagIcon,
  UserGroupIcon,
  BanknotesIcon,
  ClockIcon,
  CheckCircleIcon,
  ExclamationTriangleIcon,
  ArrowPathIcon,
  GiftIcon,
  StarIcon,
  FireIcon,
  HeartIcon,
  SparklesIcon,
  ArrowRightIcon,
  DocumentTextIcon,
  CreditCardIcon,
  WalletIcon,
  BuildingLibraryIcon,
  PhoneIcon,
  EnvelopeIcon,
  MapPinIcon,
  PlusIcon,
  MinusIcon,
  AdjustmentsHorizontalIcon,
  Bars3Icon,
  XMarkIcon,
  ChevronLeftIcon,
  ChevronRightIcon
} from '@heroicons/react/24/outline';

const Earnings = ({ isDarkMode, setCurrentPage }) => {
  // State Management
  const [earningsData, setEarningsData] = useState({
    totalEarnings: 125840,
    thisMonth: 28560,
    lastMonth: 31240,
    pendingPayments: 8500,
    availableBalance: 117340,
    totalOrders: 156,
    avgOrderValue: 807,
    topProducts: [],
    monthlyTrends: [],
    paymentHistory: [],
    recentTransactions: []
  });

  const [selectedPeriod, setSelectedPeriod] = useState('thisMonth');
  const [selectedView, setSelectedView] = useState('overview');
  const [loading, setLoading] = useState(false);
  const [withdrawalAmount, setWithdrawalAmount] = useState('');
  const [showWithdrawModal, setShowWithdrawModal] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [isTablet, setIsTablet] = useState(false);
  const [showMobileFilters, setShowMobileFilters] = useState(false);

  const [bankDetails, setBankDetails] = useState({
    accountNumber: '**** **** **** 4567',
    ifscCode: 'SBIN0001234',
    bankName: 'State Bank of India',
    accountHolder: 'Ram Singh Artisan'
  });

  // Screen Size Detection
  useEffect(() => {
    const checkScreenSize = () => {
      const width = window.innerWidth;
      setIsMobile(width <= 768);
      setIsTablet(width > 768 && width <= 1024);
    };

    checkScreenSize();
    window.addEventListener('resize', checkScreenSize);
    return () => window.removeEventListener('resize', checkScreenSize);
  }, []);

  // Load Sample Data
  useEffect(() => {
    setLoading(true);
    setTimeout(() => {
      setEarningsData(prev => ({
        ...prev,
        monthlyTrends: [
          { month: 'Jan', earnings: 18500, orders: 23 },
          { month: 'Feb', earnings: 22300, orders: 29 },
          { month: 'Mar', earnings: 25600, orders: 32 },
          { month: 'Apr', earnings: 31240, orders: 38 },
          { month: 'May', earnings: 28560, orders: 35 },
          { month: 'Jun', earnings: 19840, orders: 25 }
        ],
        topProducts: [
          { id: 1, name: 'राजस्थानी कुल्हड़', earnings: 15600, sales: 78, image: '🏺' },
          { id: 2, name: 'हस्तनिर्मित चादर', earnings: 12300, sales: 41, image: '🧵' },
          { id: 3, name: 'पारंपरिक आभूषण', earnings: 9800, sales: 14, image: '💍' },
          { id: 4, name: 'लकड़ी की मूर्ति', earnings: 7200, sales: 12, image: '🪵' },
          { id: 5, name: 'धातु की कलाकृति', earnings: 5400, sales: 9, image: '⚒️' }
        ],
        paymentHistory: [
          { id: 1, date: '2025-08-15', amount: 25600, status: 'completed', method: 'Bank Transfer' },
          { id: 2, date: '2025-07-15', amount: 22300, status: 'completed', method: 'UPI' },
          { id: 3, date: '2025-06-15', amount: 18500, status: 'completed', method: 'Bank Transfer' },
          { id: 4, date: '2025-05-15', amount: 31240, status: 'completed', method: 'Bank Transfer' }
        ],
        recentTransactions: [
          { id: 1, productName: 'राजस्थानी कुल्हड़', amount: 450, date: '2025-08-20', buyer: 'अनिल शर्मा' },
          { id: 2, productName: 'हस्तनिर्मित चादर', amount: 1200, date: '2025-08-19', buyer: 'प्रिया गुप्ता' },
          { id: 3, productName: 'पारंपरिक आभूषण', amount: 2500, date: '2025-08-18', buyer: 'राज कुमार' },
          { id: 4, productName: 'लकड़ी की मूर्ति', amount: 800, date: '2025-08-17', buyer: 'सुनीता देवी' },
          { id: 5, productName: 'धातु की कलाकृति', amount: 650, date: '2025-08-16', buyer: 'विकास सिंह' }
        ]
      }));
      setLoading(false);
    }, 1500);
  }, []);

  // Handle Withdrawal
  const handleWithdrawal = () => {
    if (!withdrawalAmount || parseFloat(withdrawalAmount) <= 0) {
      alert('कृपया सही राशि दर्ज करें / Please enter valid amount');
      return;
    }
    
    if (parseFloat(withdrawalAmount) > earningsData.availableBalance) {
      alert('अपर्याप्त बैलेंस / Insufficient balance');
      return;
    }

    setLoading(true);
    setTimeout(() => {
      setEarningsData(prev => ({
        ...prev,
        availableBalance: prev.availableBalance - parseFloat(withdrawalAmount),
        pendingPayments: prev.pendingPayments + parseFloat(withdrawalAmount)
      }));
      setWithdrawalAmount('');
      setShowWithdrawModal(false);
      setLoading(false);
      alert(`₹${withdrawalAmount} withdrawal request submitted! / निकासी अनुरोध सबमिट किया गया!`);
    }, 2000);
  };

  // Download Report
  const downloadEarningsReport = () => {
    const csvData = [
      ['Date', 'Product', 'Amount', 'Buyer', 'Status'],
      ...earningsData.recentTransactions.map(transaction => [
        transaction.date,
        transaction.productName,
        transaction.amount,
        transaction.buyer,
        'Completed'
      ])
    ];
    
    const csvContent = csvData.map(row => row.join(',')).join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'earnings-report.csv';
    a.click();
  };

  // Mobile Tab Component
  const MobileTabs = () => (
    <div className="px-4 mb-6">
      <div className="flex space-x-1 bg-gray-200 dark:bg-gray-800 p-1 rounded-xl">
        {[
          { id: 'overview', label: '📊', fullLabel: 'Overview', icon: ChartBarIcon },
          { id: 'products', label: '🛍️', fullLabel: 'Products', icon: ShoppingBagIcon },
          { id: 'payments', label: '💳', fullLabel: 'Payments', icon: CreditCardIcon },
          { id: 'analytics', label: '📈', fullLabel: 'Analytics', icon: ChartBarIcon }
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setSelectedView(tab.id)}
            className={`flex-1 flex flex-col items-center justify-center space-y-1 py-3 px-2 rounded-lg transition-all duration-200 ${
              selectedView === tab.id
                ? isDarkMode
                  ? 'bg-gray-700 text-white shadow-lg'
                  : 'bg-white text-gray-900 shadow-lg'
                : isDarkMode
                  ? 'text-gray-400 hover:text-gray-200'
                  : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            <span className="text-lg">{tab.label}</span>
            <span className="text-xs font-medium">{isMobile ? tab.label : tab.fullLabel}</span>
          </button>
        ))}
      </div>
    </div>
  );

  // Desktop Tabs Component
  const DesktopTabs = () => (
    <div className="mb-8">
      <div className="flex space-x-1 bg-gray-200 dark:bg-gray-800 p-1 rounded-xl max-w-4xl mx-auto">
        {[
          { id: 'overview', label: '📊 Overview', icon: ChartBarIcon },
          { id: 'products', label: '🛍️ Products', icon: ShoppingBagIcon },
          { id: 'payments', label: '💳 Payments', icon: CreditCardIcon },
          { id: 'analytics', label: '📈 Analytics', icon: ChartBarIcon }
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => setSelectedView(tab.id)}
            className={`flex-1 flex items-center justify-center space-x-2 py-3 px-6 rounded-lg transition-all duration-200 ${
              selectedView === tab.id
                ? isDarkMode
                  ? 'bg-gray-700 text-white shadow-lg'
                  : 'bg-white text-gray-900 shadow-lg'
                : isDarkMode
                  ? 'text-gray-400 hover:text-gray-200'
                  : 'text-gray-600 hover:text-gray-900'
            }`}
          >
            <tab.icon className="w-5 h-5" />
            <span className="text-sm font-medium">{tab.label}</span>
          </button>
        ))}
      </div>
    </div>
  );

  // Loading Screen
  if (loading && !earningsData.totalEarnings) {
    return (
      <div className={`${isDarkMode ? 'bg-gray-900' : 'bg-gray-50'} min-h-screen flex items-center justify-center p-4`}>
        <div className="text-center">
          <ArrowPathIcon className="w-12 h-12 md:w-16 md:h-16 text-green-600 animate-spin mx-auto mb-4" />
          <h3 className={`text-xl md:text-2xl font-bold ${isDarkMode ? 'text-white' : 'text-gray-900'} mb-2`}>
            Loading Earnings Data
          </h3>
          <p className="text-gray-500 text-sm md:text-base">कमाई की जानकारी लोड हो रही है...</p>
        </div>
      </div>
    );
  }

  return (
    <div className={`${isDarkMode ? 'bg-gray-900' : 'bg-gradient-to-br from-green-50 via-blue-50 to-purple-50'} min-h-screen transition-all duration-500`}>
      
      {/* Mobile Header */}
      {isMobile && (
        <div className={`sticky top-0 z-50 backdrop-blur-md ${isDarkMode ? 'bg-gray-900/90' : 'bg-white/90'} border-b ${isDarkMode ? 'border-gray-700' : 'border-gray-200'}`}>
          <div className="px-4 py-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-3 ml-12"> {/* Space for hamburger menu */}
                <div className="p-2 bg-green-100 dark:bg-green-900/30 rounded-xl">
                  <CurrencyRupeeIcon className="w-6 h-6 text-green-600" />
                </div>
                <div>
                  <h1 className={`text-xl font-bold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                    Earnings
                  </h1>
                  <p className="text-xs text-gray-500">कमाई का ब्यौरा</p>
                </div>
              </div>
              
              <div className="flex items-center space-x-2">
                <button
                  onClick={() => setShowMobileFilters(!showMobileFilters)}
                  className={`p-2 rounded-lg ${isDarkMode ? 'bg-gray-800' : 'bg-gray-100'}`}
                >
                  <AdjustmentsHorizontalIcon className="w-5 h-5" />
                </button>
                <button
                  onClick={downloadEarningsReport}
                  className="p-2 bg-green-600 text-white rounded-lg"
                >
                  <ArrowDownTrayIcon className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Mobile Filters */}
            {showMobileFilters && (
              <div className={`mt-4 p-4 rounded-xl ${isDarkMode ? 'bg-gray-800' : 'bg-gray-100'}`}>
                <div className="flex items-center justify-between">
                  <span className="text-sm font-medium">Period:</span>
                  <select
                    value={selectedPeriod}
                    onChange={(e) => setSelectedPeriod(e.target.value)}
                    className={`px-3 py-2 rounded-lg border text-sm ${
                      isDarkMode ? 'bg-gray-700 border-gray-600 text-white' : 'bg-white border-gray-300'
                    }`}
                  >
                    <option value="thisMonth">This Month</option>
                    <option value="lastMonth">Last Month</option>
                    <option value="last3Months">Last 3 Months</option>
                    <option value="thisYear">This Year</option>
                  </select>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Desktop Header */}
      {!isMobile && (
        <div className="sticky top-0 z-50 backdrop-blur-md bg-white/75 dark:bg-gray-800/75 border-b border-gray-200 dark:border-gray-700">
          <div className="max-w-7xl mx-auto px-6 py-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4">
                <div className="flex items-center space-x-3">
                  <div className="p-2 bg-green-100 dark:bg-green-900/30 rounded-xl">
                    <CurrencyRupeeIcon className="w-8 h-8 text-green-600" />
                  </div>
                  <div>
                    <h1 className={`text-2xl font-bold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                      Earnings Dashboard
                    </h1>
                    <p className="text-gray-500">Manage your revenue and payouts</p>
                  </div>
                </div>
              </div>
              
              <div className="flex items-center space-x-3">
                <select
                  value={selectedPeriod}
                  onChange={(e) => setSelectedPeriod(e.target.value)}
                  className={`px-4 py-2 rounded-lg border ${
                    isDarkMode ? 'bg-gray-700 border-gray-600 text-white' : 'bg-white border-gray-300'
                  }`}
                >
                  <option value="thisMonth">This Month</option>
                  <option value="lastMonth">Last Month</option>
                  <option value="last3Months">Last 3 Months</option>
                  <option value="thisYear">This Year</option>
                </select>
                
                <button
                  onClick={downloadEarningsReport}
                  className="flex items-center space-x-2 px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition-colors"
                >
                  <ArrowDownTrayIcon className="w-4 h-4" />
                  <span>Download Report</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      <div className={`${isMobile ? '' : 'max-w-7xl mx-auto'} ${isMobile ? 'px-4' : 'px-6'} ${isMobile ? 'py-4' : 'py-8'}`}>
        
        {/* Responsive Stats Cards */}
        <div className={`grid ${isMobile ? 'grid-cols-2' : isTablet ? 'grid-cols-3' : 'grid-cols-4'} gap-4 md:gap-6 mb-6 md:mb-8`}>
          
          {/* Total Earnings */}
          <div className={`${isDarkMode ? 'bg-gray-800' : 'bg-white'} rounded-2xl p-4 md:p-6 shadow-xl border ${isDarkMode ? 'border-gray-700' : 'border-gray-100'} ${isMobile ? 'col-span-2' : ''}`}>
            <div className="flex items-center justify-between">
              <div className="flex-1">
                <p className="text-gray-500 text-xs md:text-sm font-medium">Total Earnings</p>
                <h3 className={`${isMobile ? 'text-xl' : 'text-2xl md:text-3xl'} font-bold ${isDarkMode ? 'text-white' : 'text-gray-900'} mt-1`}>
                  ₹{isMobile ? `${(earningsData.totalEarnings/1000).toFixed(0)}K` : earningsData.totalEarnings.toLocaleString()}
                </h3>
                <div className="flex items-center mt-1 md:mt-2">
                  <ChartBarIcon className="w-3 h-3 md:w-4 md:h-4 text-green-500 mr-1" />
                  <span className="text-green-500 text-xs md:text-sm font-medium">
                    +12.5%
                  </span>
                </div>
              </div>
              <div className="p-2 md:p-3 bg-green-100 dark:bg-green-900/30 rounded-full ml-2">
                <BanknotesIcon className="w-5 h-5 md:w-8 md:h-8 text-green-600" />
              </div>
            </div>
          </div>

          {/* This Month */}
          <div className={`${isDarkMode ? 'bg-gray-800' : 'bg-white'} rounded-2xl p-4 md:p-6 shadow-xl border ${isDarkMode ? 'border-gray-700' : 'border-gray-100'}`}>
            <div className="flex items-center justify-between">
              <div className="flex-1">
                <p className="text-gray-500 text-xs md:text-sm font-medium">This Month</p>
                <h3 className={`${isMobile ? 'text-lg' : 'text-2xl md:text-3xl'} font-bold ${isDarkMode ? 'text-white' : 'text-gray-900'} mt-1`}>
                  ₹{isMobile ? `${(earningsData.thisMonth/1000).toFixed(0)}K` : earningsData.thisMonth.toLocaleString()}
                </h3>
                <div className="flex items-center mt-1 md:mt-2">
                  <ArrowTrendingDownIcon className="w-3 h-3 md:w-4 md:h-4 text-red-500 mr-1" />
                  <span className="text-red-500 text-xs md:text-sm font-medium">-8.6%</span>
                </div>
              </div>
              <div className="p-2 md:p-3 bg-blue-100 dark:bg-blue-900/30 rounded-full ml-2">
                <CalendarDaysIcon className="w-5 h-5 md:w-8 md:h-8 text-blue-600" />
              </div>
            </div>
          </div>

          {/* Available Balance */}
          <div className={`${isDarkMode ? 'bg-gray-800' : 'bg-white'} rounded-2xl p-4 md:p-6 shadow-xl border ${isDarkMode ? 'border-gray-700' : 'border-gray-100'}`}>
            <div className="flex items-center justify-between">
              <div className="flex-1">
                <p className="text-gray-500 text-xs md:text-sm font-medium">Available</p>
                <h3 className={`${isMobile ? 'text-lg' : 'text-2xl md:text-3xl'} font-bold ${isDarkMode ? 'text-white' : 'text-gray-900'} mt-1`}>
                  ₹{isMobile ? `${(earningsData.availableBalance/1000).toFixed(0)}K` : earningsData.availableBalance.toLocaleString()}
                </h3>
                <button
                  onClick={() => setShowWithdrawModal(true)}
                  className="mt-1 md:mt-2 text-green-600 hover:text-green-800 text-xs md:text-sm font-medium flex items-center"
                >
                  <WalletIcon className="w-3 h-3 md:w-4 md:h-4 mr-1" />
                  Withdraw
                </button>
              </div>
              <div className="p-2 md:p-3 bg-purple-100 dark:bg-purple-900/30 rounded-full ml-2">
                <WalletIcon className="w-5 h-5 md:w-8 md:h-8 text-purple-600" />
              </div>
            </div>
          </div>

          {/* Total Orders */}
          <div className={`${isDarkMode ? 'bg-gray-800' : 'bg-white'} rounded-2xl p-4 md:p-6 shadow-xl border ${isDarkMode ? 'border-gray-700' : 'border-gray-100'}`}>
            <div className="flex items-center justify-between">
              <div className="flex-1">
                <p className="text-gray-500 text-xs md:text-sm font-medium">Total Orders</p>
                <h3 className={`${isMobile ? 'text-lg' : 'text-2xl md:text-3xl'} font-bold ${isDarkMode ? 'text-white' : 'text-gray-900'} mt-1`}>
                  {earningsData.totalOrders}
                </h3>
                <div className="mt-1 md:mt-2">
                  <span className="text-gray-500 text-xs md:text-sm">
                    Avg: ₹{earningsData.avgOrderValue}
                  </span>
                </div>
              </div>
              <div className="p-2 md:p-3 bg-orange-100 dark:bg-orange-900/30 rounded-full ml-2">
                <ShoppingBagIcon className="w-5 h-5 md:w-8 md:h-8 text-orange-600" />
              </div>
            </div>
          </div>
        </div>

        {/* Responsive Navigation Tabs */}
        {isMobile ? <MobileTabs /> : <DesktopTabs />}

        {/* Content Based on Selected View */}
        {selectedView === 'overview' && (
          <div className={`grid ${isMobile ? 'grid-cols-1 gap-6' : 'lg:grid-cols-3 gap-8'}`}>
            
            {/* Monthly Trends Chart */}
            <div className={`${isMobile ? 'order-2' : 'lg:col-span-2'}`}>
              <div className={`${isDarkMode ? 'bg-gray-800' : 'bg-white'} rounded-2xl p-4 md:p-6 shadow-xl border ${isDarkMode ? 'border-gray-700' : 'border-gray-100'}`}>
                <div className="flex items-center justify-between mb-4 md:mb-6">
                  <h3 className={`text-lg md:text-xl font-bold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                    📈 Monthly Earnings Trend
                  </h3>
                  {!isMobile && (
                    <select
                      className={`px-3 py-2 rounded-lg border text-sm ${
                        isDarkMode ? 'bg-gray-700 border-gray-600 text-white' : 'bg-white border-gray-300'
                      }`}
                    >
                      <option>Last 6 Months</option>
                      <option>Last 12 Months</option>
                      <option>This Year</option>
                    </select>
                  )}
                </div>
                
                <div className="space-y-3 md:space-y-4">
                  {earningsData.monthlyTrends.map((month, index) => {
                    const maxEarnings = Math.max(...earningsData.monthlyTrends.map(m => m.earnings));
                    const widthPercent = (month.earnings / maxEarnings) * 100;
                    
                    return (
                      <div key={index} className="space-y-2">
                        <div className="flex items-center justify-between">
                          <span className={`font-medium text-sm md:text-base ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                            {month.month}
                          </span>
                          <div className="text-right">
                            <span className={`font-bold text-sm md:text-base ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                              ₹{isMobile ? `${(month.earnings/1000).toFixed(0)}K` : month.earnings.toLocaleString()}
                            </span>
                            <div className="text-xs md:text-sm text-gray-500">{month.orders} orders</div>
                          </div>
                        </div>
                        <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2 md:h-3">
                          <div 
                            className="bg-gradient-to-r from-green-500 to-blue-500 h-2 md:h-3 rounded-full transition-all duration-1000"
                            style={{ width: `${widthPercent}%` }}
                          ></div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Recent Transactions */}
            <div className={`${isMobile ? 'order-1' : ''}`}>
              <div className={`${isDarkMode ? 'bg-gray-800' : 'bg-white'} rounded-2xl p-4 md:p-6 shadow-xl border ${isDarkMode ? 'border-gray-700' : 'border-gray-100'}`}>
                <div className="flex items-center justify-between mb-4">
                  <h3 className={`text-lg md:text-xl font-bold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                    🔄 Recent Transactions
                  </h3>
                  <button className="text-green-600 hover:text-green-800 text-xs md:text-sm font-medium">
                    View All
                  </button>
                </div>
                
                <div className={`space-y-3 md:space-y-4 ${isMobile ? 'max-h-64' : 'max-h-96'} overflow-y-auto`}>
                  {earningsData.recentTransactions.map((transaction) => (
                    <div key={transaction.id} className={`p-3 md:p-4 rounded-lg border ${
                      isDarkMode ? 'bg-gray-700 border-gray-600' : 'bg-gray-50 border-gray-200'
                    }`}>
                      <div className="flex items-center justify-between">
                        <div className="flex-1 min-w-0">
                          <h4 className={`font-medium text-xs md:text-sm ${isDarkMode ? 'text-white' : 'text-gray-900'} truncate`}>
                            {transaction.productName}
                          </h4>
                          <p className="text-xs text-gray-500 truncate">by {transaction.buyer}</p>
                          <p className="text-xs text-gray-500">{transaction.date}</p>
                        </div>
                        <div className="text-right ml-2">
                          <span className="text-green-600 font-bold text-sm">
                            +₹{transaction.amount}
                          </span>
                          <CheckCircleIcon className="w-3 h-3 md:w-4 md:h-4 text-green-500 ml-1 inline" />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {selectedView === 'products' && (
          <div className="space-y-6">
            <div className={`${isDarkMode ? 'bg-gray-800' : 'bg-white'} rounded-2xl p-4 md:p-6 shadow-xl border ${isDarkMode ? 'border-gray-700' : 'border-gray-100'}`}>
              <h3 className={`text-lg md:text-xl font-bold ${isDarkMode ? 'text-white' : 'text-gray-900'} mb-4 md:mb-6`}>
                🏆 Top Performing Products
              </h3>
              
              <div className={`grid ${isMobile ? 'grid-cols-1' : isTablet ? 'grid-cols-2' : 'grid-cols-3'} gap-4 md:gap-6`}>
                {earningsData.topProducts.map((product, index) => (
                  <div 
                    key={product.id} 
                    className={`p-4 md:p-6 rounded-xl border transition-all duration-200 ${isMobile ? '' : 'hover:scale-105'} ${
                      index === 0 
                        ? 'bg-gradient-to-br from-yellow-50 to-yellow-100 border-yellow-200 dark:from-yellow-900/20 dark:to-yellow-800/20 dark:border-yellow-700' 
                        : isDarkMode 
                          ? 'bg-gray-700 border-gray-600 hover:bg-gray-600' 
                          : 'bg-gray-50 border-gray-200 hover:bg-gray-100'
                    }`}
                  >
                    <div className="flex items-center justify-between mb-4">
                      <div className="text-3xl md:text-4xl">{product.image}</div>
                      {index === 0 && <StarIcon className="w-5 h-5 md:w-6 md:h-6 text-yellow-500" />}
                      {index === 1 && <FireIcon className="w-5 h-5 md:w-6 md:h-6 text-orange-500" />}
                      {index === 2 && <HeartIcon className="w-5 h-5 md:w-6 md:h-6 text-red-500" />}
                    </div>
                    
                    <h4 className={`font-bold text-base md:text-lg ${isDarkMode ? 'text-white' : 'text-gray-900'} mb-2`}>
                      {product.name}
                    </h4>
                    
                    <div className="space-y-2">
                      <div className="flex justify-between">
                        <span className="text-gray-500 text-xs md:text-sm">Total Earnings:</span>
                        <span className={`font-bold text-sm md:text-base ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                          ₹{isMobile ? `${(product.earnings/1000).toFixed(0)}K` : product.earnings.toLocaleString()}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-500 text-xs md:text-sm">Units Sold:</span>
                        <span className="font-medium text-blue-600 text-sm">{product.sales}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-gray-500 text-xs md:text-sm">Avg per Sale:</span>
                        <span className="font-medium text-green-600 text-sm">
                          ₹{Math.round(product.earnings / product.sales)}
                        </span>
                      </div>
                    </div>

                    <div className={`mt-4 pt-4 border-t ${isDarkMode ? 'border-gray-600' : 'border-gray-300'}`}>
                      <button className="w-full text-center text-purple-600 hover:text-purple-800 font-medium text-sm">
                        View Details →
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}

        {selectedView === 'payments' && (
          <div className="space-y-6">
            
            {/* Payment Status Cards */}
            <div className={`grid ${isMobile ? 'grid-cols-1' : 'grid-cols-2'} gap-4 md:gap-6`}>
              
              {/* Payment Status */}
              <div className={`${isDarkMode ? 'bg-gray-800' : 'bg-white'} rounded-2xl p-4 md:p-6 shadow-xl border ${isDarkMode ? 'border-gray-700' : 'border-gray-100'}`}>
                <h3 className={`text-lg font-bold ${isDarkMode ? 'text-white' : 'text-gray-900'} mb-4`}>
                  💳 Payment Status
                </h3>
                
                <div className="space-y-4">
                  <div className="flex items-center justify-between p-3 md:p-4 bg-green-50 dark:bg-green-900/20 rounded-lg">
                    <div className="flex items-center space-x-3">
                      <CheckCircleIcon className="w-5 h-5 md:w-6 md:h-6 text-green-600" />
                      <div>
                        <p className="font-medium text-green-800 dark:text-green-400 text-sm md:text-base">Available to Withdraw</p>
                        <p className="text-xs md:text-sm text-green-600 dark:text-green-500">Ready for payout</p>
                      </div>
                    </div>
                    <span className="font-bold text-green-800 dark:text-green-400 text-sm md:text-base">
                      ₹{isMobile ? `${(earningsData.availableBalance/1000).toFixed(0)}K` : earningsData.availableBalance.toLocaleString()}
                    </span>
                  </div>

                  <div className="flex items-center justify-between p-3 md:p-4 bg-yellow-50 dark:bg-yellow-900/20 rounded-lg">
                    <div className="flex items-center space-x-3">
                      <ClockIcon className="w-5 h-5 md:w-6 md:h-6 text-yellow-600" />
                      <div>
                        <p className="font-medium text-yellow-800 dark:text-yellow-400 text-sm md:text-base">Pending Payments</p>
                        <p className="text-xs md:text-sm text-yellow-600 dark:text-yellow-500">Processing</p>
                      </div>
                    </div>
                    <span className="font-bold text-yellow-800 dark:text-yellow-400 text-sm md:text-base">
                      ₹{isMobile ? `${(earningsData.pendingPayments/1000).toFixed(0)}K` : earningsData.pendingPayments.toLocaleString()}
                    </span>
                  </div>
                </div>

                <button
                  onClick={() => setShowWithdrawModal(true)}
                  className="w-full mt-6 bg-gradient-to-r from-green-500 to-blue-500 text-white font-bold py-3 px-6 rounded-xl hover:shadow-lg transition-all duration-300"
                >
                  💰 Request Withdrawal
                </button>
              </div>

              {/* Bank Details */}
              <div className={`${isDarkMode ? 'bg-gray-800' : 'bg-white'} rounded-2xl p-4 md:p-6 shadow-xl border ${isDarkMode ? 'border-gray-700' : 'border-gray-100'}`}>
                <h3 className={`text-lg font-bold ${isDarkMode ? 'text-white' : 'text-gray-900'} mb-4`}>
                  🏦 Bank Details
                </h3>
                
                <div className="space-y-4">
                  <div className="flex items-center space-x-3">
                    <BuildingLibraryIcon className="w-4 h-4 md:w-5 md:h-5 text-gray-500" />
                    <div>
                      <p className="text-xs md:text-sm text-gray-500">Bank Name</p>
                      <p className={`font-medium text-sm md:text-base ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                        {bankDetails.bankName}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center space-x-3">
                    <CreditCardIcon className="w-4 h-4 md:w-5 md:h-5 text-gray-500" />
                    <div>
                      <p className="text-xs md:text-sm text-gray-500">Account Number</p>
                      <p className={`font-medium text-sm md:text-base ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                        {bankDetails.accountNumber}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center space-x-3">
                    <DocumentTextIcon className="w-4 h-4 md:w-5 md:h-5 text-gray-500" />
                    <div>
                      <p className="text-xs md:text-sm text-gray-500">IFSC Code</p>
                      <p className={`font-medium text-sm md:text-base ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                        {bankDetails.ifscCode}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center space-x-3">
                    <UserGroupIcon className="w-4 h-4 md:w-5 md:h-5 text-gray-500" />
                    <div>
                      <p className="text-xs md:text-sm text-gray-500">Account Holder</p>
                      <p className={`font-medium text-sm md:text-base ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                        {bankDetails.accountHolder}
                      </p>
                    </div>
                  </div>
                </div>

                <button className={`w-full mt-6 py-2 px-4 rounded-lg font-medium transition-colors ${
                  isDarkMode ? 'bg-gray-700 text-gray-300 hover:bg-gray-600' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                }`}>
                  ✏️ Update Bank Details
                </button>
              </div>
            </div>

            {/* Payment History Table */}
            <div className={`${isDarkMode ? 'bg-gray-800' : 'bg-white'} rounded-2xl p-4 md:p-6 shadow-xl border ${isDarkMode ? 'border-gray-700' : 'border-gray-100'}`}>
              <h3 className={`text-lg md:text-xl font-bold ${isDarkMode ? 'text-white' : 'text-gray-900'} mb-4 md:mb-6`}>
                📋 Payment History
              </h3>
              
              <div className="overflow-x-auto">
                <table className="w-full min-w-full">
                  <thead>
                    <tr className={`border-b ${isDarkMode ? 'border-gray-700' : 'border-gray-200'}`}>
                      <th className={`text-left py-2 md:py-3 px-2 md:px-4 font-medium text-xs md:text-sm ${isDarkMode ? 'text-gray-300' : 'text-gray-600'}`}>Date</th>
                      <th className={`text-left py-2 md:py-3 px-2 md:px-4 font-medium text-xs md:text-sm ${isDarkMode ? 'text-gray-300' : 'text-gray-600'}`}>Amount</th>
                      <th className={`text-left py-2 md:py-3 px-2 md:px-4 font-medium text-xs md:text-sm ${isDarkMode ? 'text-gray-300' : 'text-gray-600'}`}>Method</th>
                      <th className={`text-left py-2 md:py-3 px-2 md:px-4 font-medium text-xs md:text-sm ${isDarkMode ? 'text-gray-300' : 'text-gray-600'}`}>Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {earningsData.paymentHistory.map((payment) => (
                      <tr key={payment.id} className={`border-b ${isDarkMode ? 'border-gray-700' : 'border-gray-100'}`}>
                        <td className={`py-3 md:py-4 px-2 md:px-4 text-xs md:text-sm ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                          {new Date(payment.date).toLocaleDateString('hi-IN')}
                        </td>
                        <td className={`py-3 md:py-4 px-2 md:px-4 font-bold text-xs md:text-sm ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                          ₹{isMobile ? `${(payment.amount/1000).toFixed(0)}K` : payment.amount.toLocaleString()}
                        </td>
                        <td className={`py-3 md:py-4 px-2 md:px-4 text-xs md:text-sm ${isDarkMode ? 'text-gray-300' : 'text-gray-600'}`}>
                          {payment.method}
                        </td>
                        <td className="py-3 md:py-4 px-2 md:px-4">
                          <span className={`px-2 md:px-3 py-1 rounded-full text-xs font-medium ${
                            payment.status === 'completed' 
                              ? 'bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400'
                              : 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400'
                          }`}>
                            {payment.status === 'completed' ? '✅' : '⏳'}
                            <span className="ml-1 hidden md:inline">
                              {payment.status === 'completed' ? 'Completed' : 'Pending'}
                            </span>
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {selectedView === 'analytics' && (
          <div className={`grid ${isMobile ? 'grid-cols-1' : 'lg:grid-cols-2'} gap-6 md:gap-8`}>
            
            {/* Performance Metrics */}
            <div className={`${isDarkMode ? 'bg-gray-800' : 'bg-white'} rounded-2xl p-4 md:p-6 shadow-xl border ${isDarkMode ? 'border-gray-700' : 'border-gray-100'}`}>
              <h3 className={`text-lg md:text-xl font-bold ${isDarkMode ? 'text-white' : 'text-gray-900'} mb-4 md:mb-6`}>
                📊 Performance Metrics
              </h3>
              
              <div className="space-y-6">
                <div className={`grid ${isMobile ? 'grid-cols-2' : 'grid-cols-2'} gap-3 md:gap-4`}>
                  <div className="text-center p-3 md:p-4 bg-blue-50 dark:bg-blue-900/20 rounded-xl">
                    <div className="text-xl md:text-2xl font-bold text-blue-600">
                      {((earningsData.thisMonth / earningsData.lastMonth - 1) * 100).toFixed(1)}%
                    </div>
                    <div className="text-xs md:text-sm text-blue-600">Monthly Growth</div>
                  </div>
                  
                  <div className="text-center p-3 md:p-4 bg-green-50 dark:bg-green-900/20 rounded-xl">
                    <div className="text-xl md:text-2xl font-bold text-green-600">
                      ₹{earningsData.avgOrderValue}
                    </div>
                    <div className="text-xs md:text-sm text-green-600">Avg Order Value</div>
                  </div>
                </div>

                <div>
                  <h4 className={`font-semibold ${isDarkMode ? 'text-white' : 'text-gray-900'} mb-3 text-sm md:text-base`}>
                    Revenue Distribution
                  </h4>
                  <div className="space-y-2">
                    {earningsData.topProducts.slice(0, 3).map((product, index) => {
                      const percentage = (product.earnings / earningsData.totalEarnings * 100).toFixed(1);
                      return (
                        <div key={product.id} className="flex items-center justify-between">
                          <span className={`text-xs md:text-sm ${isDarkMode ? 'text-gray-300' : 'text-gray-600'} flex-1 truncate mr-2`}>
                            {product.name}
                          </span>
                          <div className="flex items-center space-x-2">
                            <div className={`${isMobile ? 'w-16' : 'w-24'} bg-gray-200 dark:bg-gray-700 rounded-full h-2`}>
                              <div 
                                className={`h-2 rounded-full ${
                                  index === 0 ? 'bg-blue-500' : 
                                  index === 1 ? 'bg-green-500' : 'bg-purple-500'
                                }`}
                                style={{ width: `${percentage}%` }}
                              ></div>
                            </div>
                            <span className="text-xs md:text-sm font-medium w-8 text-right">{percentage}%</span>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>

            {/* Insights & Recommendations */}
            <div className={`${isDarkMode ? 'bg-gray-800' : 'bg-white'} rounded-2xl p-4 md:p-6 shadow-xl border ${isDarkMode ? 'border-gray-700' : 'border-gray-100'}`}>
              <h3 className={`text-lg md:text-xl font-bold ${isDarkMode ? 'text-white' : 'text-gray-900'} mb-4 md:mb-6`}>
                💡 Insights & Recommendations
              </h3>
              
              <div className="space-y-4">
                <div className="p-3 md:p-4 bg-green-50 dark:bg-green-900/20 rounded-lg border border-green-200 dark:border-green-800">
                  <div className="flex items-start space-x-3">
                    <SparklesIcon className="w-4 h-4 md:w-5 md:h-5 text-green-600 mt-0.5" />
                    <div className="flex-1">
                      <h4 className="font-semibold text-green-800 dark:text-green-400 text-sm md:text-base">Best Performing Product</h4>
                      <p className="text-xs md:text-sm text-green-700 dark:text-green-500 mt-1">
                        "राजस्थानी कुल्हड़" is your top earner with ₹15,600 in sales. Consider creating similar products!
                      </p>
                    </div>
                  </div>
                </div>

                <div className="p-3 md:p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg border border-blue-200 dark:border-blue-800">
                  <div className="flex items-start space-x-3">
                    <ChartBarIcon className="w-4 h-4 md:w-5 md:h-5 text-blue-600 mt-0.5" />
                    <div className="flex-1">
                      <h4 className="font-semibold text-blue-800 dark:text-blue-400 text-sm md:text-base">Growth Opportunity</h4>
                      <p className="text-xs md:text-sm text-blue-700 dark:text-blue-500 mt-1">
                        Your jewelry category shows potential. Consider expanding your collection to boost earnings.
                      </p>
                    </div>
                  </div>
                </div>

                <div className="p-3 md:p-4 bg-yellow-50 dark:bg-yellow-900/20 rounded-lg border border-yellow-200 dark:border-yellow-800">
                  <div className="flex items-start space-x-3">
                    <ExclamationTriangleIcon className="w-4 h-4 md:w-5 md:h-5 text-yellow-600 mt-0.5" />
                    <div className="flex-1">
                      <h4 className="font-semibold text-yellow-800 dark:text-yellow-400 text-sm md:text-base">Action Needed</h4>
                      <p className="text-xs md:text-sm text-yellow-700 dark:text-yellow-500 mt-1">
                        Monthly earnings decreased by 8.6%. Focus on marketing and new product launches.
                      </p>
                    </div>
                  </div>
                </div>

                <div className="p-3 md:p-4 bg-purple-50 dark:bg-purple-900/20 rounded-lg border border-purple-200 dark:border-purple-800">
                  <div className="flex items-start space-x-3">
                    <GiftIcon className="w-4 h-4 md:w-5 md:h-5 text-purple-600 mt-0.5" />
                    <div className="flex-1">
                      <h4 className="font-semibold text-purple-800 dark:text-purple-400 text-sm md:text-base">Seasonal Tip</h4>
                      <p className="text-xs md:text-sm text-purple-700 dark:text-purple-500 mt-1">
                        Festive season is approaching! Consider creating special festival collections.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Responsive Withdrawal Modal */}
      {showWithdrawModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className={`${isDarkMode ? 'bg-gray-800' : 'bg-white'} rounded-2xl p-4 md:p-8 w-full max-w-md shadow-2xl ${isMobile ? 'mx-4' : ''}`}>
            <div className="flex items-center space-x-3 mb-4 md:mb-6">
              <WalletIcon className="w-6 h-6 md:w-8 md:h-8 text-green-600" />
              <h2 className={`text-lg md:text-2xl font-bold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                💰 Withdraw Money
              </h2>
            </div>
            
            <div className="space-y-4">
              <div>
                <label className={`block text-sm font-medium mb-2 ${isDarkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                  Available Balance / उपलब्ध राशि
                </label>
                <div className={`p-3 md:p-4 rounded-lg ${isDarkMode ? 'bg-gray-700' : 'bg-gray-100'}`}>
                  <span className={`text-xl md:text-2xl font-bold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                    ₹{earningsData.availableBalance.toLocaleString()}
                  </span>
                </div>
              </div>

              <div>
                <label className={`block text-sm font-medium mb-2 ${isDarkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                  Withdrawal Amount / निकासी राशि
                </label>
                <input
                  type="number"
                  value={withdrawalAmount}
                  onChange={(e) => setWithdrawalAmount(e.target.value)}
                  placeholder="Amount to withdraw"
                  className={`w-full p-3 md:p-4 rounded-xl border text-base md:text-lg ${
                    isDarkMode 
                      ? 'bg-gray-700 border-gray-600 text-white placeholder-gray-400' 
                      : 'bg-white border-gray-300 text-gray-900'
                  }`}
                />
              </div>

              <div className={`p-3 md:p-4 rounded-lg border ${isDarkMode ? 'bg-gray-700 border-gray-600' : 'bg-blue-50 border-blue-200'}`}>
                <h4 className={`font-medium ${isDarkMode ? 'text-white' : 'text-blue-900'} mb-2 text-sm md:text-base`}>
                  Payment Details / भुगतान विवरण
                </h4>
                <div className="text-xs md:text-sm space-y-1">
                  <div className="flex justify-between">
                    <span className="text-gray-500">Bank:</span>
                    <span className={isDarkMode ? 'text-gray-300' : 'text-gray-700'}>{bankDetails.bankName}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500">Account:</span>
                    <span className={isDarkMode ? 'text-gray-300' : 'text-gray-700'}>{bankDetails.accountNumber}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500">Processing Time:</span>
                    <span className={isDarkMode ? 'text-gray-300' : 'text-gray-700'}>1-3 business days</span>
                  </div>
                </div>
              </div>
            </div>

            <div className={`flex ${isMobile ? 'flex-col space-y-3' : 'flex-row space-x-3'} mt-6 md:mt-8`}>
              <button
                onClick={() => {
                  setShowWithdrawModal(false);
                  setWithdrawalAmount('');
                }}
                disabled={loading}
                className={`${isMobile ? 'w-full' : 'flex-1'} py-3 px-6 rounded-xl font-medium transition-colors ${
                  isDarkMode 
                    ? 'bg-gray-700 text-gray-300 hover:bg-gray-600' 
                    : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                }`}
              >
                Cancel
              </button>
              <button
                onClick={handleWithdrawal}
                disabled={loading || !withdrawalAmount}
                className={`${isMobile ? 'w-full' : 'flex-1'} bg-gradient-to-r from-green-500 to-blue-500 text-white font-bold py-3 px-6 rounded-xl hover:shadow-lg transition-all duration-300 disabled:opacity-50 flex items-center justify-center space-x-2`}
              >
                {loading ? (
                  <>
                    <ArrowPathIcon className="w-4 h-4 animate-spin" />
                    <span>Processing...</span>
                  </>
                ) : (
                  <>
                    <BanknotesIcon className="w-4 h-4" />
                    <span>Withdraw Now</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Mobile Bottom Padding for Navigation */}
      {isMobile && <div className="h-20"></div>}
    </div>
  );
};

export default Earnings;
