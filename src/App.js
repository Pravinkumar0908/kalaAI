// src/App.js
import React, { useState, useEffect } from 'react';
import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { ProductProvider } from './context/ProductContext';
import { OrderProvider } from './context/OrderContext';
import { ArtisanProvider } from './context/ArtisanContext';
import { TranslationProvider } from './Buyer-panel/components/TranslationWrapper';

// Import Loading Splash
import LoadingSplash from './Buyer-panel/components/LoadingSplash';

// Artisan Imports
import ArtisanSidebar from './Artisans-panel/components/layout/ArtisanSidebar';
import ArtisanNavbar from './Artisans-panel/components/layout/ArtisanNavbar';
import ArtisanDashboard from './Artisans-panel/components/layout/ArtisanDashboard';
import ArtisanLogin from './Artisans-panel/pages/Login';
import EnvTest from './Artisans-panel/components/common/EnvTest';


// Buyer Imports
import Navbar from './Buyer-panel/components/Navbar';
import BuyerDashboard from './Buyer-panel/BuyerDashboard';
import SearchResult from './Buyer-panel/pages/SearchResult';
import Cart from './Buyer-panel/pages/Cart';
import Checkout from './Buyer-panel/pages/Checkout';
import ProductDetailPage from './Buyer-panel/pages/ProductDetailPage';
import Login from './Buyer-panel/pages/Login';
import BuyerProfile from './Buyer-panel/pages/BuyerProfile';
import BuyerOrders from './Buyer-panel/pages/BuyerOrders';
import ReturnRequest from './Buyer-panel/pages/ReturnRequest';
import WriteReview from './Buyer-panel/pages/WriteReview';
import Notifications from './Buyer-panel/pages/Notifications';
import ArtisanList from './Buyer-panel/pages/ArtisanList';
import Footer from './Buyer-panel/components/Footer';

// Back to Top Button
import BackToTopButton from './Buyer-panel/components/BackToTopButton';

function App() {
    const [isLoading, setIsLoading] = useState(true);
    const [appReady, setAppReady] = useState(false);

    useEffect(() => {
        // Simulate app initialization
        const initApp = async () => {
            try {
                // Minimum loading time for better UX
                await new Promise(resolve => setTimeout(resolve, 1000));
                setAppReady(true);
            } catch (error) {
                console.error('App initialization error:', error);
                setAppReady(true); // Still show app even if initialization fails
            }
        };
        initApp();
    }, []);

    const handleLoadingComplete = () => {
        setIsLoading(false);
    };

    // Show loading splash
    if (isLoading || !appReady) {
        return (
            <TranslationProvider>
                <LoadingSplash 
                    onComplete={handleLoadingComplete}
                    duration={1000} // 1 second loading time
                />
            </TranslationProvider>
        );
    }

    // Main app after loading
    return (
        <ProductProvider>
            <OrderProvider>
                <ArtisanProvider>
                    <TranslationProvider>
                        <Router>
                            <Routes>
                                {/* Artisan Panel */}
                                <Route
                                    path="/artisan"
                                    element={<ArtisanPanel />}
                                    
                                />

                                {/* Buyer Panel Routes */}
                                <Route path="/buyer" element={<BuyerDashboard />} />
                                <Route path="/search-results" element={
                                    <div className="min-h-screen bg-white">
                                        <Navbar />
                                        <SearchResult />
                                        <Footer />
                                        <BackToTopButton />
                                    </div>
                                } />
                                <Route path="/product/:id" element={
                                    <div className="min-h-screen bg-white">
                                        <Navbar />
                                        <ProductDetailPage />
                                        <Footer />
                                        <BackToTopButton />
                                    </div>
                                } />
                                <Route path="/category/:categoryName" element={
                                    <div className="min-h-screen bg-white">
                                        <Navbar />
                                        <SearchResult />
                                        <Footer />
                                        <BackToTopButton />
                                    </div>
                                } />
                                <Route path="/cart" element={
                                    <div className="min-h-screen bg-white">
                                        <Navbar />
                                        <Cart />
                                        <EnvTest/>

                                        <Footer />
                                        <BackToTopButton />

                                    </div>
                                } />
                                <Route path="/checkout" element={
                                    <div className="min-h-screen bg-white">
                                        <Navbar />
                                        <Checkout />
                                        <Footer />
                                        <BackToTopButton />
                                    </div>
                                } />
                                <Route path="/buyer/profile" element={
                                    <div className="min-h-screen bg-white">
                                        <Navbar />
                                        <BuyerProfile />
                                        <Footer />
                                        <BackToTopButton />
                                    </div>
                                } />
                                <Route path="/buyer/orders" element={
                                    <div className="min-h-screen bg-white">
                                        <Navbar />
                                        <BuyerOrders />
                                        <Footer />
                                        <BackToTopButton />
                                    </div>
                                } />
                                <Route path="/buyer/orders/:orderId" element={
                                    <div className="min-h-screen bg-white">
                                        <Navbar />
                                        <BuyerOrders />
                                        <Footer />
                                        <BackToTopButton />
                                    </div>
                                } />
                                <Route path="/buyer/notifications" element={
                                    <div className="min-h-screen bg-white">
                                        <Navbar />
                                        <Notifications />
                                        <Footer />
                                        <BackToTopButton />
                                    </div>
                                } />
                                <Route path="/buyer/artisan" element={
                                    <div className="min-h-screen bg-white">
                                        <Navbar />
                                        <ArtisanList />
                                        <Footer />
                                        <BackToTopButton />
                                    </div>
                                } />

                                <Route path="/buyer/return-request" element={
                                    <div className="min-h-screen bg-white">
                                        <Navbar />
                                        <ReturnRequest />
                                        <Footer />
                                        <BackToTopButton />
                                    </div>
                                } />
                                <Route path="/buyer/write-review" element={
                                    <div className="min-h-screen bg-white">
                                        <Navbar />
                                        <WriteReview />
                                        <Footer />
                                        <BackToTopButton />
                                    </div>
                                } />

                                {/* Authentication Routes */}
                                <Route path="/login" element={<Login />} />
                                <Route path="/artisans-login" element={<ArtisanLogin />} />

                                {/* Default Route */}
                                <Route path="/" element={<BuyerDashboard />} />
                            </Routes>
                        </Router>
                    </TranslationProvider>
                </ArtisanProvider>
            </OrderProvider>
        </ProductProvider>
    );
}

// 🔥 Enhanced Responsive Artisan Panel Component
const ArtisanPanel = () => {
    const [isCollapsed, setIsCollapsed] = useState(false);
    const [currentPage, setCurrentPage] = useState('dashboard');
    const [isDarkMode, setIsDarkMode] = useState(true);
    const [isMobile, setIsMobile] = useState(false);

    // Detect screen size and set initial state
    useEffect(() => {
        const checkScreenSize = () => {
            const mobile = window.innerWidth <= 768;
            setIsMobile(mobile);
            
            // On mobile, always start with sidebar closed (collapsed = false for mobile menu)
            if (mobile) {
                setIsCollapsed(false);
            }
        };

        checkScreenSize();
        window.addEventListener('resize', checkScreenSize);
        return () => window.removeEventListener('resize', checkScreenSize);
    }, []);

    // Dark mode toggle function
    const toggleDarkMode = () => {
        setIsDarkMode(!isDarkMode);
        localStorage.setItem('artisan-dark-mode', (!isDarkMode).toString());
    };

    // Load dark mode preference
    useEffect(() => {
        const savedDarkMode = localStorage.getItem('artisan-dark-mode');
        if (savedDarkMode !== null) {
            setIsDarkMode(savedDarkMode === 'true');
        }
    }, []);

    return (
        <div className={`min-h-screen transition-colors duration-300 ${
            isDarkMode ? 'bg-gray-900' : 'bg-gray-100'
        }`}>
            {/* Responsive Sidebar */}
            <ArtisanSidebar
                isCollapsed={isCollapsed}
                setIsCollapsed={setIsCollapsed}
                currentPage={currentPage}
                setCurrentPage={setCurrentPage}
                isDarkMode={isDarkMode}
            />
            
            {/* Main Content Area with Responsive Margins */}
            <div className={`transition-all duration-300 ${
                isMobile 
                    ? 'ml-0' // No margin on mobile
                    : isCollapsed 
                        ? 'ml-20' // Collapsed sidebar width
                        : 'ml-64' // Full sidebar width
            }`}>
                
                {/* Optional Top Navbar for Mobile */}
                {isMobile && (
                    <div className={`${
                        isDarkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'
                    } border-b px-2 py-3 flex items-center justify-between`}>
                        <div className="flex items-center space-x-3 ml-16"> {/* Margin for hamburger button */}
                            <h1 className={`text-lg font-semibold ${
                                isDarkMode ? 'text-white' : 'text-gray-900'
                            }`}>
                                {currentPage.charAt(0).toUpperCase() + currentPage.slice(1)}
                            </h1>
                        </div>
                        
                        {/* Dark Mode Toggle */}
                        <button
                            onClick={toggleDarkMode}
                            className={`p-0 rounded-lg transition-colors ${
                                isDarkMode 
                                    ? 'bg-gray-700 text-yellow-400 hover:bg-gray-600' 
                                    : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                            }`}
                        >
                            {isDarkMode ? '🌞' : '🌙'}
                        </button>
                    </div>
                )}

                {/* Main Dashboard Content */}
                <main className={`${isMobile ? 'p-8' : 'p-8'} transition-all duration-300`}>
                    
                    {/* Desktop Header with Dark Mode Toggle */}
                    {!isMobile && (
                        <div className="flex items-center justify-between mb-6">
                            <div>
                                <h1 className={`text-2xl font-bold ${
                                    isDarkMode ? 'text-white' : 'text-gray-900'
                                } capitalize`}>
                                    {currentPage} Panel
                                </h1>
                                <p className={`text-sm ${
                                    isDarkMode ? 'text-gray-400' : 'text-gray-600'
                                } mt-1`}>
                                    Manage your artisan business with AI-powered tools
                                </p>
                            </div>
                            
                            <button
                                onClick={toggleDarkMode}
                                className={`flex items-center space-x-2 px-4 py-2 rounded-lg transition-colors ${
                                    isDarkMode 
                                        ? 'bg-gray-800 text-yellow-400 hover:bg-gray-700' 
                                        : 'bg-white text-gray-600 hover:bg-gray-50 shadow-sm border border-gray-200'
                                }`}
                            >
                                <span className="text-lg">{isDarkMode ? '🌞' : '🌙'}</span>
                                <span className="text-sm font-medium">
                                    {isDarkMode ? 'Light Mode' : 'Dark Mode'}
                                </span>
                            </button>
                        </div>
                    )}

                    {/* Dashboard Component */}
                    <div className={`${
                        isDarkMode ? 'text-white' : 'text-gray-900'
                    } transition-colors duration-300`}>
                        <ArtisanDashboard
                            currentPage={currentPage}
                            isDarkMode={isDarkMode}
                            setCurrentPage={setCurrentPage}
                        />
                    </div>
                </main>
            </div>

            {/* Mobile Bottom Padding to avoid content hiding behind bottom nav */}
            {isMobile && <div className="h-20"></div>}
        </div>
    );
};

export default App;
