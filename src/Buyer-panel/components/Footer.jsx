// src/Buyer-panel/components/Footer.jsx
import React from 'react';
import { TranslateText } from './TranslationWrapper';

// React Icons imports
import { 
  FaFacebookF, 
  FaTwitter, 
  FaInstagram, 
  FaLinkedinIn, 
  FaYoutube,
  FaCreditCard,
  FaPaypal,
  FaCcVisa,
  FaCcMastercard,
  FaGooglePay,
  FaApplePay
} from 'react-icons/fa';

import { 
  MdLocationOn, 
  MdPhone, 
  MdEmail, 
  MdAccessTime,
  MdShoppingBag,
  MdLocalShipping,
  MdSecurity,
  MdFavorite,
  MdChat,
  MdDescription,
  MdGroup,
  MdHome,
  MdInfo,
  MdHelpOutline,
  MdBusiness,
  MdCardGiftcard,
  MdStar,
  MdCheckCircle,
  MdVerifiedUser
} from 'react-icons/md';

import { 
  BsShieldCheck,
  BsTruck,
  BsHeart,
  BsChatDots,
  BsQuestionCircle
} from 'react-icons/bs';

import { 
  HiOutlineShoppingBag,
  HiOutlineTruck,
  HiOutlineShieldCheck,
  HiOutlineHeart,
  HiOutlineChatBubbleLeftRight,
  HiOutlineDocumentText,
  HiOutlineUserGroup,
  HiOutlineHome,
  HiOutlineInformationCircle,
  HiOutlineQuestionMarkCircle,
  HiOutlineGift,
  HiOutlineStar
} from 'react-icons/hi2';

import { IoCheckmarkCircle } from 'react-icons/io5';
import { AiOutlineGift } from 'react-icons/ai';

const Footer = () => {
  const quickLinks = [
    { name: 'About Us', href: '/about', icon: HiOutlineInformationCircle },
    { name: 'Contact Us', href: '/contact', icon: HiOutlineChatBubbleLeftRight },
    { name: 'FAQ', href: '/faq', icon: HiOutlineQuestionMarkCircle },
    { name: 'Shipping Info', href: '/shipping', icon: HiOutlineTruck },
    { name: 'Returns & Exchanges', href: '/returns', icon: HiOutlineShoppingBag },
    { name: 'Size Guide', href: '/size-guide', icon: HiOutlineDocumentText }
  ];

  const categories = [
    { name: 'Handicrafts', href: '/category/handicrafts', icon: HiOutlineGift },
    { name: 'Traditional Jewelry', href: '/category/jewelry', icon: HiOutlineStar },
    { name: 'Handloom Textiles', href: '/category/textiles', icon: MdDescription },
    { name: 'Home Décor', href: '/category/home-decor', icon: HiOutlineHome },
    { name: 'Art & Paintings', href: '/category/art', icon: HiOutlineDocumentText },
    { name: 'Pottery & Ceramics', href: '/category/pottery', icon: AiOutlineGift }
  ];

  const supportLinks = [
    { name: 'Help Center', href: '/help' },
    { name: 'Order Tracking', href: '/track-order' },
    { name: 'Live Chat', href: '/chat' },
    { name: 'Customer Reviews', href: '/reviews' },
    { name: 'Report an Issue', href: '/report' },
    { name: 'Bulk Orders', href: '/bulk-orders' }
  ];

  const companyLinks = [
    { name: 'Our Story', href: '/story' },
    { name: 'Careers', href: '/careers' },
    { name: 'Press & Media', href: '/press' },
    { name: 'Sustainability', href: '/sustainability' },
    { name: 'Community', href: '/community' },
    { name: 'Blog', href: '/blog' }
  ];

  const paymentMethods = [
    { name: 'Visa', icon: FaCcVisa, color: 'text-blue-600' },
    { name: 'Mastercard', icon: FaCcMastercard, color: 'text-red-600' },
    { name: 'PayPal', icon: FaPaypal, color: 'text-blue-500' },
    { name: 'Google Pay', icon: FaGooglePay, color: 'text-green-600' },
    { name: 'Apple Pay', icon: FaApplePay, color: 'text-gray-800' },
    { name: 'Credit Card', icon: FaCreditCard, color: 'text-gray-600' }
  ];

  const certifications = [
    { name: 'SSL Secured', icon: HiOutlineShieldCheck, color: 'text-green-600' },
    { name: 'Verified Store', icon: IoCheckmarkCircle, color: 'text-blue-600' },
    { name: 'Quality Assured', icon: MdVerifiedUser, color: 'text-purple-600' }
  ];

  const socialMedia = [
    { 
      name: 'Facebook', 
      icon: FaFacebookF, 
      href: 'https://facebook.com', 
      color: 'hover:bg-blue-600',
      bgColor: 'bg-blue-50 hover:bg-blue-600 text-blue-600 hover:text-white'
    },
    { 
      name: 'Instagram', 
      icon: FaInstagram, 
      href: 'https://instagram.com', 
      color: 'hover:bg-pink-600',
      bgColor: 'bg-pink-50 hover:bg-pink-600 text-pink-600 hover:text-white'
    },
    { 
      name: 'Twitter', 
      icon: FaTwitter, 
      href: 'https://twitter.com', 
      color: 'hover:bg-blue-400',
      bgColor: 'bg-blue-50 hover:bg-blue-400 text-blue-400 hover:text-white'
    },
    { 
      name: 'YouTube', 
      icon: FaYoutube, 
      href: 'https://youtube.com', 
      color: 'hover:bg-red-600',
      bgColor: 'bg-red-50 hover:bg-red-600 text-red-600 hover:text-white'
    },
    { 
      name: 'LinkedIn', 
      icon: FaLinkedinIn, 
      href: 'https://linkedin.com', 
      color: 'hover:bg-blue-700',
      bgColor: 'bg-blue-50 hover:bg-blue-700 text-blue-700 hover:text-white'
    }
  ];

  return (
    <footer className="bg-white border-t border-gray-200">
      {/* Newsletter Section */}
      <div className="bg-blue-50 border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="text-center">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">
              <TranslateText>Stay Connected with Kala AI</TranslateText>
            </h2>
            <p className="text-lg text-gray-600 mb-8 max-w-2xl mx-auto">
              <TranslateText>Get the latest updates on new arrivals, exclusive offers, and artisan stories delivered to your inbox</TranslateText>
            </p>
            <div className="flex flex-col sm:flex-row justify-center items-center space-y-4 sm:space-y-0 sm:space-x-4 max-w-md mx-auto">
              <div className="relative w-full">
                <MdEmail className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 text-xl" />
                <input
                  type="email"
                  placeholder="Enter your email address"
                  className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 transition-colors"
                />
              </div>
              <button className="w-full sm:w-auto bg-blue-600 hover:bg-blue-700 text-white px-8 py-3 rounded-lg font-semibold transition-colors duration-200 whitespace-nowrap flex items-center justify-center space-x-2">
                <MdEmail className="text-lg" />
                <span><TranslateText>Subscribe Now</TranslateText></span>
              </button>
            </div>
            <p className="text-sm text-gray-500 mt-4">
              <TranslateText>Join 50,000+ happy customers. Unsubscribe anytime.</TranslateText>
            </p>
          </div>
        </div>
      </div>

      {/* Main Footer Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-8">
          
          {/* Company Info */}
          <div className="lg:col-span-2 space-y-6">
            <div>
              <h3 className="text-2xl font-bold text-blue-600 mb-4 flex items-center space-x-2">
                <MdStar className="text-3xl text-orange-500" />
                <span><TranslateText>Kala AI</TranslateText></span>
              </h3>
              <p className="text-gray-600 text-base leading-relaxed mb-6">
                <TranslateText>Connecting you with authentic Indian artisans and their beautiful handcrafted products. Supporting traditional craftsmanship and empowering rural communities through technology.</TranslateText>
              </p>
            </div>

            {/* Contact Information */}
            <div className="space-y-4">
              <h4 className="text-lg font-semibold text-gray-900 mb-4 flex items-center space-x-2">
                <MdPhone className="text-xl text-blue-600" />
                <span><TranslateText>Get in Touch</TranslateText></span>
              </h4>
              <div className="space-y-3">
                <div className="flex items-center space-x-3 text-gray-600">
                  <div className="bg-blue-100 p-2 rounded-lg">
                    <MdLocationOn className="w-5 h-5 text-blue-600" />
                  </div>
                  <div>
                    <p className="font-medium">
                      <TranslateText>Gudha, Rajasthan, India</TranslateText>
                    </p>
                    <p className="text-sm text-gray-500">
                      <TranslateText>PIN: 342024</TranslateText>
                    </p>
                  </div>
                </div>
                <div className="flex items-center space-x-3 text-gray-600">
                  <div className="bg-green-100 p-2 rounded-lg">
                    <MdPhone className="w-5 h-5 text-green-600" />
                  </div>
                  <div>
                    <p className="font-medium">+91 9876543210</p>
                    <p className="text-sm text-gray-500">
                      <TranslateText>Customer Support</TranslateText>
                    </p>
                  </div>
                </div>
                <div className="flex items-center space-x-3 text-gray-600">
                  <div className="bg-purple-100 p-2 rounded-lg">
                    <MdEmail className="w-5 h-5 text-purple-600" />
                  </div>
                  <div>
                    <p className="font-medium">hello@kalaai.com</p>
                    <p className="text-sm text-gray-500">
                      <TranslateText>General Inquiries</TranslateText>
                    </p>
                  </div>
                </div>
                <div className="flex items-center space-x-3 text-gray-600">
                  <div className="bg-orange-100 p-2 rounded-lg">
                    <MdAccessTime className="w-5 h-5 text-orange-600" />
                  </div>
                  <div>
                    <p className="font-medium">
                      <TranslateText>Mon-Sat: 9AM-7PM</TranslateText>
                    </p>
                    <p className="text-sm text-gray-500">
                      <TranslateText>Sunday: 10AM-6PM</TranslateText>
                    </p>
                  </div>
                </div>
              </div>
            </div>

            {/* Social Media */}
            <div>
              <h4 className="text-lg font-semibold text-gray-900 mb-4 flex items-center space-x-2">
                <FaInstagram className="text-xl text-pink-600" />
                <span><TranslateText>Follow Us</TranslateText></span>
              </h4>
              <div className="flex space-x-3">
                {socialMedia.map((social) => (
                  <a
                    key={social.name}
                    href={social.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`w-12 h-12 ${social.bgColor} rounded-lg flex items-center justify-center transition-all duration-200 transform hover:scale-110 shadow-sm hover:shadow-md`}
                    title={social.name}
                  >
                    <social.icon className="text-lg" />
                  </a>
                ))}
              </div>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h4 className="text-lg font-semibold text-gray-900 mb-6 flex items-center space-x-2">
              <HiOutlineInformationCircle className="text-xl text-blue-600" />
              <span><TranslateText>Quick Links</TranslateText></span>
            </h4>
            <ul className="space-y-3">
              {quickLinks.map((link) => (
                <li key={link.name}>
                  <a
                    href={link.href}
                    className="flex items-center space-x-3 text-gray-600 hover:text-blue-600 transition-colors duration-200 group"
                  >
                    <link.icon className="w-4 h-4 text-gray-400 group-hover:text-blue-600 transition-colors" />
                    <span><TranslateText>{link.name}</TranslateText></span>
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Categories */}
          <div>
            <h4 className="text-lg font-semibold text-gray-900 mb-6 flex items-center space-x-2">
              <MdShoppingBag className="text-xl text-green-600" />
              <span><TranslateText>Shop Categories</TranslateText></span>
            </h4>
            <ul className="space-y-3">
              {categories.map((category) => (
                <li key={category.name}>
                  <a
                    href={category.href}
                    className="flex items-center space-x-3 text-gray-600 hover:text-blue-600 transition-colors duration-200 group"
                  >
                    <category.icon className="w-4 h-4 text-gray-400 group-hover:text-blue-600 transition-colors" />
                    <span><TranslateText>{category.name}</TranslateText></span>
                  </a>
                </li>
              ))}
            </ul>
          </div>

          {/* Support & Company */}
          <div>
            <h4 className="text-lg font-semibold text-gray-900 mb-6 flex items-center space-x-2">
              <MdChat className="text-xl text-purple-600" />
              <span><TranslateText>Customer Support</TranslateText></span>
            </h4>
            <ul className="space-y-3 mb-8">
              {supportLinks.map((link) => (
                <li key={link.name}>
                  <a
                    href={link.href}
                    className="text-gray-600 hover:text-blue-600 transition-colors duration-200 flex items-center space-x-2"
                  >
                    <MdHelpOutline className="w-4 h-4" />
                    <span><TranslateText>{link.name}</TranslateText></span>
                  </a>
                </li>
              ))}
            </ul>

            <h4 className="text-lg font-semibold text-gray-900 mb-6 flex items-center space-x-2">
              <MdBusiness className="text-xl text-orange-600" />
              <span><TranslateText>Company</TranslateText></span>
            </h4>
            <ul className="space-y-3">
              {companyLinks.map((link) => (
                <li key={link.name}>
                  <a
                    href={link.href}
                    className="text-gray-600 hover:text-blue-600 transition-colors duration-200 flex items-center space-x-2"
                  >
                    <MdInfo className="w-4 h-4" />
                    <span><TranslateText>{link.name}</TranslateText></span>
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Features Section */}
        <div className="mt-16 pt-12 border-t border-gray-200">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            {[
              {
                icon: BsTruck,
                title: 'Free Shipping',
                description: 'On orders over ₹999',
                color: 'text-green-600',
                bgColor: 'bg-green-100'
              },
              {
                icon: BsShieldCheck,
                title: 'Secure Payment',
                description: '100% protected payments',
                color: 'text-blue-600',
                bgColor: 'bg-blue-100'
              },
              {
                icon: BsHeart,
                title: 'Handcrafted',
                description: 'Authentic artisan products',
                color: 'text-pink-600',
                bgColor: 'bg-pink-100'
              },
              {
                icon: BsChatDots,
                title: '24/7 Support',
                description: 'Dedicated customer care',
                color: 'text-purple-600',
                bgColor: 'bg-purple-100'
              }
            ].map((feature, index) => (
              <div key={index} className="text-center">
                <div className={`${feature.bgColor} w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4`}>
                  <feature.icon className={`text-2xl ${feature.color}`} />
                </div>
                <h5 className="font-semibold text-gray-900 mb-2">
                  <TranslateText>{feature.title}</TranslateText>
                </h5>
                <p className="text-sm text-gray-600">
                  <TranslateText>{feature.description}</TranslateText>
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Payment & Security */}
        <div className="mt-12 pt-8 border-t border-gray-200">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between space-y-6 lg:space-y-0">
            
            {/* Payment Methods */}
            <div>
              <h5 className="font-semibold text-gray-900 mb-4 flex items-center space-x-2">
                <FaCreditCard className="text-lg text-blue-600" />
                <span><TranslateText>Accepted Payment Methods</TranslateText></span>
              </h5>
              <div className="flex flex-wrap items-center gap-1">
                {paymentMethods.map((method) => (
                  <div
                    key={method.name}
                    className="flex items-center space-x-2 bg-gray-50 hover:bg-gray-100 px-3 py-2 rounded-lg border border-gray-200 transition-colors"
                  >
                    <method.icon className={`text-xl ${method.color}`} />
                    <span className="text-sm font-medium text-gray-700">{method.name}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Certifications */}
            <div>
              <h5 className="font-semibold text-gray-900 mb-4 flex items-center space-x-2">
                <MdSecurity className="text-lg text-green-600" />
                <span><TranslateText>Trust & Security</TranslateText></span>
              </h5>
              <div className="flex flex-wrap gap-3">
                {certifications.map((cert) => (
                  <div
                    key={cert.name}
                    className="flex items-center space-x-2 bg-green-50 hover:bg-green-100 px-3 py-2 rounded-lg border border-green-200 transition-colors"
                  >
                    <cert.icon className={`text-lg ${cert.color}`} />
                    <span className="text-sm font-medium text-green-800">
                      <TranslateText>{cert.name}</TranslateText>
                    </span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Bottom Footer */}
      <div className="bg-gray-50 border-t border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between space-y-4 lg:space-y-0">
            <div className="flex flex-col sm:flex-row sm:items-center space-y-2 sm:space-y-0 sm:space-x-6">
              <p className="text-gray-600 flex items-center space-x-2">
                <MdCheckCircle className="text-green-600" />
                <span>© 2025 <strong>Kala AI</strong>. <TranslateText>All rights reserved</TranslateText>.</span>
              </p>
              <div className="flex space-x-6 text-sm">
                <a href="/privacy" className="text-gray-500 hover:text-blue-600 transition-colors flex items-center space-x-1">
                  <MdDescription className="text-sm" />
                  <span><TranslateText>Policy</TranslateText></span>
                </a>
                <a href="/terms" className="text-gray-500 hover:text-blue-600 transition-colors flex items-center space-x-1">
                  <MdDescription className="text-sm" />
                  <span><TranslateText>Terms</TranslateText></span>
                </a>
                <a href="/cookies" className="text-gray-500 hover:text-blue-600 transition-colors flex items-center space-x-1">
                  <MdDescription className="text-sm" />
                  <span><TranslateText>Cookie</TranslateText></span>
                </a>
              </div>
            </div>
            <div className="flex items-center space-x-4 text-sm text-gray-500">
              <span className="flex items-center space-x-2">
                <MdFavorite className="text-red-500" />
                <span><TranslateText>Made in India</TranslateText></span>
              </span>
              <span>|</span>
              <span className="flex items-center space-x-2">
                <MdGroup className="text-blue-600" />
                <span><TranslateText>Supporting</TranslateText> 10,000+ <TranslateText>Artisans</TranslateText></span>
              </span>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
