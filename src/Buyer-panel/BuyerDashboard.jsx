import React from 'react';
import Navbar from './components/Navbar';
import HeroBanner from './components/HeroBanner';
import CategoryIcons from './components/CategoryIcons';
import FeaturedArtisans from './components/FeaturedArtisans';
import ProductCarousel from './components/ProductCarousel';
import StoryHighlights from './components/StoryHighlights';
import BestSellers from './components/BestSellers';
import CustomerReviews from './components/CustomerReviews';
import NewsletterBar from './components/NewsletterBar';
import Pottery from './components/Pottery';
import Handloom from './components/Handloom';
import Jewelry from './components/Jewelry';
import Recommended from './pages/Recommended';
import BackToTopButton from './components/BackToTopButton';



import Footer from './components/Footer';

const BuyerDashboard = () => {
  return (
    <div className="min-h-screen bg-gray-50">
      <Navbar />
      <HeroBanner />
      <CategoryIcons />
      <ProductCarousel />
      <Recommended />
      <Pottery />
      <Handloom/>
      <Jewelry/>
      <StoryHighlights />
      <BestSellers />
      <CustomerReviews />
      <NewsletterBar />
      <Footer />
      <BackToTopButton/>
    </div>
  );
};

export default BuyerDashboard;
