import React, { useState, useEffect } from "react";
import Masonry from "react-masonry-css";
import {
  MagnifyingGlassIcon,
  Squares2X2Icon,
  ListBulletIcon,
  ViewColumnsIcon,
  HeartIcon,
  ShareIcon,
  EyeIcon,
  XMarkIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  FunnelIcon,
  PhotoIcon,
  SparklesIcon,
  TagIcon
} from '@heroicons/react/24/outline';
import {
  HeartIcon as HeartSolidIcon,
  StarIcon as StarSolidIcon
} from '@heroicons/react/24/solid';

const EnhancedGallery = ({ isDarkMode, setCurrentPage }) => {
  const [searchTerm, setSearchTerm] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [layout, setLayout] = useState("masonry"); // masonry, grid, list
  const [selectedImage, setSelectedImage] = useState(null);
  const [likedImages, setLikedImages] = useState(new Set());
  const [loading, setLoading] = useState(false);
  const [viewMode, setViewMode] = useState("all"); // all, favorites
  const [sortBy, setSortBy] = useState("newest"); // newest, oldest, popular, title

  // 🎨 Enhanced Artisan Gallery Data
  const artisanWorks = [
    // Blue Pottery Category
    {
      id: 1,
      title: "हस्तनिर्मित नीली मिट्टी के बर्तन",
      description: "Traditional Jaipur Blue Pottery with intricate patterns",
      image: "https://images.unsplash.com/photo-1588854337221-4cf43b6920e3?w=800&q=80",
      category: "Blue Pottery",
      artist: "राम कुमार",
      location: "जयपुर, राजस्थान",
      year: "2024",
      price: "₹2,500",
      likes: 245,
      views: 1420,
      featured: true,
      tags: ["pottery", "blue", "traditional", "jaipur"],
      rating: 4.8
    },
    {
      id: 2,
      title: "नीली मिट्टी का फूलदान",
      description: "Elegant blue pottery vase with floral motifs",
      image: "https://images.unsplash.com/photo-1565193566173-7a0ee3dbe261?w=800&q=80",
      category: "Blue Pottery",
      artist: "सीता देवी",
      location: "जयपुर, राजस्थान",
      year: "2024",
      price: "₹1,800",
      likes: 189,
      views: 890,
      featured: false,
      tags: ["vase", "blue", "flowers", "decorative"],
      rating: 4.6
    },
    {
      id: 3,
      title: "नीले मिट्टी की प्लेट सेट",
      description: "Beautiful set of blue pottery plates",
      image: "https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=800&q=80",
      category: "Blue Pottery",
      artist: "गोपाल शर्मा",
      location: "जयपुर, राजस्थान",
      year: "2024",
      price: "₹3,200",
      likes: 156,
      views: 732,
      featured: true,
      tags: ["plates", "set", "dining", "blue"],
      rating: 4.7
    },

    // Jewelry Category
    {
      id: 4,
      title: "राजस्थानी चांदी का गहना",
      description: "Exquisite Rajasthani silver jewelry with traditional designs",
      image: "https://images.unsplash.com/photo-1600185366001-b5e47e14b9b6?w=800&q=80",
      category: "Jewelry",
      artist: "मोहन लाल सोनी",
      location: "जोधपुर, राजस्थान",
      year: "2024",
      price: "₹8,500",
      likes: 342,
      views: 2150,
      featured: true,
      tags: ["silver", "jewelry", "traditional", "necklace"],
      rating: 4.9
    },
    {
      id: 5,
      title: "चांदी की कंगन",
      description: "Handcrafted silver bangles with intricate patterns",
      image: "https://images.unsplash.com/photo-1611652022419-a9419f74343d?w=800&q=80",
      category: "Jewelry",
      artist: "सुनीता देवी",
      location: "जयपुर, राजस्थान",
      year: "2024",
      price: "₹4,200",
      likes: 278,
      views: 1680,
      featured: false,
      tags: ["bangles", "silver", "handcrafted", "patterns"],
      rating: 4.5
    },
    {
      id: 6,
      title: "राजस्थानी झुमके",
      description: "Traditional Rajasthani earrings with mirror work",
      image: "https://images.unsplash.com/photo-1630019852942-f89202989654?w=800&q=80",
      category: "Jewelry",
      artist: "कमला शर्मा",
      location: "उदयपुर, राजस्थान",
      year: "2024",
      price: "₹2,800",
      likes: 195,
      views: 950,
      featured: true,
      tags: ["earrings", "mirror", "traditional", "colorful"],
      rating: 4.6
    },

    // Textiles Category
    {
      id: 7,
      title: "हस्तकरघा साड़ी",
      description: "Beautiful handwoven saree with traditional patterns",
      image: "https://images.unsplash.com/photo-1602810318383-e3e3e1de9b7d?w=800&q=80",
      category: "Textiles",
      artist: "रमा देवी",
      location: "वाराणसी, उत्तर प्रदेश",
      year: "2024",
      price: "₹12,000",
      likes: 456,
      views: 2890,
      featured: true,
      tags: ["saree", "handwoven", "silk", "traditional"],
      rating: 4.8
    },
    {
      id: 8,
      title: "बंधनी दुपट्टा",
      description: "Traditional tie & dye dupatta from Gujarat",
      image: "https://images.unsplash.com/photo-1585158539903-4a4c87d3d1e0?w=800&q=80",
      category: "Textiles",
      artist: "गीता पटेल",
      location: "भुज, गुजरात",
      year: "2024",
      price: "₹3,500",
      likes: 234,
      views: 1450,
      featured: false,
      tags: ["bandhani", "dupatta", "tie-dye", "colorful"],
      rating: 4.4
    },
    {
      id: 9,
      title: "कश्मीरी पश्मीना शॉल",
      description: "Luxurious Kashmiri pashmina shawl",
      image: "https://images.unsplash.com/photo-1594736797933-d0b22a5cd8b5?w=800&q=80",
      category: "Textiles",
      artist: "अब्दुल रहमान",
      location: "श्रीनगर, कश्मीर",
      year: "2024",
      price: "₹25,000",
      likes: 567,
      views: 3420,
      featured: true,
      tags: ["pashmina", "shawl", "luxury", "kashmiri"],
      rating: 5.0
    },

    // Stone Carving Category
    {
      id: 10,
      title: "संगमरमर की नक्काशी",
      description: "Intricate marble carving with floral patterns",
      image: "https://images.unsplash.com/photo-1563298723-dcfebaa392e3?w=800&q=80",
      category: "Stone Carving",
      artist: "राजेश कुमार",
      location: "आगरा, उत्तर प्रदेश",
      year: "2024",
      price: "₹15,000",
      likes: 389,
      views: 2100,
      featured: true,
      tags: ["marble", "carving", "floral", "intricate"],
      rating: 4.7
    },
    {
      id: 11,
      title: "जाली का काम",
      description: "Beautiful marble jali work",
      image: "https://images.unsplash.com/photo-1571115764595-644a1f56a55c?w=800&q=80",
      category: "Stone Carving",
      artist: "अमित शर्मा",
      location: "जयपुर, राजस्थान",
      year: "2024",
      price: "₹8,900",
      likes: 156,
      views: 890,
      featured: false,
      tags: ["jali", "marble", "architectural", "pattern"],
      rating: 4.3
    },

    // Wooden Crafts Category
    {
      id: 12,
      title: "लकड़ी के खिलौने",
      description: "Eco-friendly wooden toys handcrafted with love",
      image: "https://images.unsplash.com/photo-1606813902911-c9f3e5df9b41?w=800&q=80",
      category: "Wooden Crafts",
      artist: "विनोद कुमार",
      location: "चंडीगढ़, पंजाब",
      year: "2024",
      price: "₹1,500",
      likes: 298,
      views: 1780,
      featured: false,
      tags: ["toys", "wooden", "eco-friendly", "children"],
      rating: 4.5
    },
    {
      id: 13,
      title: "लकड़ी की मूर्ति",
      description: "Hand-carved wooden sculpture",
      image: "https://images.unsplash.com/photo-1596461404969-9ae70f2830c1?w=800&q=80",
      category: "Wooden Crafts",
      artist: "रामेश्वर दास",
      location: "उदयपुर, राजस्थान",
      year: "2024",
      price: "₹6,500",
      likes: 445,
      views: 2650,
      featured: true,
      tags: ["sculpture", "carving", "wooden", "artistic"],
      rating: 4.9
    },
    {
      id: 14,
      title: "लकड़ी का फर्नीचर",
      description: "Handcrafted wooden furniture piece",
      image: "https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=800&q=80",
      category: "Wooden Crafts",
      artist: "सुरेश चंद्र",
      location: "जोधपुर, राजस्थान",
      year: "2024",
      price: "₹18,500",
      likes: 234,
      views: 1340,
      featured: false,
      tags: ["furniture", "handcrafted", "wooden", "home"],
      rating: 4.6
    },

    // Metal Work Category
    {
      id: 15,
      title: "पीतल का कलश",
      description: "Handmade brass kalash with engravings",
      image: "https://images.unsplash.com/photo-1599940824399-b87987ceb72a?w=800&q=80",
      category: "Metal Work",
      artist: "हरी ओम",
      location: "मुरादाबाद, उत्तर प्रदेश",
      year: "2024",
      price: "₹4,200",
      likes: 178,
      views: 980,
      featured: false,
      tags: ["brass", "kalash", "engraving", "religious"],
      rating: 4.4
    },
    {
      id: 16,
      title: "तांबे की थाली",
      description: "Traditional copper plate with designs",
      image: "https://images.unsplash.com/photo-1609081219090-a6d81d3085bf?w=800&q=80",
      category: "Metal Work",
      artist: "कृष्णा कुमार",
      location: "जयपुर, राजस्थान",
      year: "2024",
      price: "₹2,800",
      likes: 123,
      views: 670,
      featured: true,
      tags: ["copper", "plate", "traditional", "dining"],
      rating: 4.2
    },

    // Paintings Category
    {
      id: 17,
      title: "राजस्थानी लघु चित्रकारी",
      description: "Rajasthani miniature painting with royal themes",
      image: "https://images.unsplash.com/photo-1602526219048-0f7dfb5a7bdf?w=800&q=80",
      category: "Paintings",
      artist: "कुलदीप सिंह",
      location: "उदयपुर, राजस्थान",
      year: "2024",
      price: "₹12,500",
      likes: 456,
      views: 2890,
      featured: true,
      tags: ["miniature", "painting", "royal", "traditional"],
      rating: 4.8
    },
    {
      id: 18,
      title: "मधुबनी पेंटिंग",
      description: "Traditional Madhubani painting from Bihar",
      image: "https://images.unsplash.com/photo-1578321272176-b7bbc0679853?w=800&q=80",
      category: "Paintings",
      artist: "सुनीता झा",
      location: "मधुबनी, बिहार",
      year: "2024",
      price: "₹8,900",
      likes: 234,
      views: 1450,
      featured: false,
      tags: ["madhubani", "painting", "folk", "colorful"],
      rating: 4.6
    },
    {
      id: 19,
      title: "वारली कला",
      description: "Traditional Warli art from Maharashtra",
      image: "https://images.unsplash.com/photo-1582555172866-f73bb12a2ab3?w=800&q=80",
      category: "Paintings",
      artist: "आशा पवार",
      location: "ठाणे, महाराष्ट्र",
      year: "2024",
      price: "₹6,500",
      likes: 345,
      views: 2100,
      featured: true,
      tags: ["warli", "tribal", "painting", "traditional"],
      rating: 4.7
    },

    // Ceramics Category
    {
      id: 20,
      title: "मिट्टी के दीपक",
      description: "Traditional clay diyas for festivals",
      image: "https://images.unsplash.com/photo-1541961017774-22349e4a1262?w=800&q=80",
      category: "Ceramics",
      artist: "राधा देवी",
      year: "2024",
      price: "₹250",
      likes: 567,
      views: 3400,
      featured: true,
      tags: ["diya", "clay", "festival", "traditional"],
      rating: 4.9
    },
    {
      id: 21,
      title: "मिट्टी का मटका",
      description: "Traditional earthen water pot",
      image: "https://5.imimg.com/data5/SELLER/Default/2024/9/454125650/DE/TX/DN/105351713/mitti-ka-matka-clay-pot.jpg",
      category: "Ceramics",
      artist: "गणेश प्रसाद",
      year: "2024",
      price: "₹450",
      likes: 234,
      views: 1560,
      featured: false,
      tags: ["matka", "earthen", "water", "traditional"],
      rating: 4.3
    },

    // Leather Work Category
    {
      id: 22,
      title: "चमड़े का बैग",
      description: "Handcrafted leather bag with traditional patterns",
      image: "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=800&q=80",
      category: "Leather Work",
      artist: "इकबाल खान",
      location: "जोधपुर, राजस्थान",
      year: "2024",
      price: "₹3,500",
      likes: 189,
      views: 1200,
      featured: false,
      tags: ["bag", "leather", "handcrafted", "accessory"],
      rating: 4.4
    },
    {
      id: 23,
      title: "चमड़े के जूते",
      description: "Traditional leather mojaris",
      image: "https://seeandwear.com/cdn/shop/products/Wholecut-shoes-India_cleanup.jpg?v=1663934722&width=533",
      category: "Leather Work",
      artist: "रफीक अहमद",
      location: "जयपुर, राजस्थान",
      year: "2024",
      price: "₹2,800",
      likes: 156,
      views: 890,
      featured: true,
      tags: ["mojari", "footwear", "leather", "traditional"],
      rating: 4.5
    },

    // Glass Work Category
    {
      id: 24,
      title: "रंगीन कांच का काम",
      description: "Colorful glass artwork with mirror work",
      image: "https://images.unsplash.com/photo-1513475382585-d06e58bcb0e0?w=800&q=80",
      category: "Glass Work",
      artist: "दिनेश कुमार",
      location: "फिरोजाबाद, उत्तर प्रदेश",
      year: "2024",
      price: "₹4,500",
      likes: 278,
      views: 1680,
      featured: false,
      tags: ["glass", "colorful", "mirror", "decorative"],
      rating: 4.6
    }
  ];

  // Categories for filtering
  const categories = [
    "All",
    "Blue Pottery",
    "Jewelry", 
    "Textiles",
    "Stone Carving",
    "Wooden Crafts",
    "Metal Work",
    "Paintings",
    "Ceramics",
    "Leather Work",
    "Glass Work"
  ];

  // Layout configurations
  const masonryBreakpoints = {
    default: 4,
    1400: 4,
    1100: 3,
    800: 2,
    500: 1,
  };

  const gridBreakpoints = {
    default: 3,
    1100: 2,
    700: 1
  };

  // Filter and sort works
  const getFilteredAndSortedWorks = () => {
    let filtered = artisanWorks;

    // Filter by category
    if (selectedCategory !== "All") {
      filtered = filtered.filter(work => work.category === selectedCategory);
    }

    // Filter by search term
    if (searchTerm) {
      filtered = filtered.filter(work =>
        work.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        work.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
        work.artist.toLowerCase().includes(searchTerm.toLowerCase()) ||
        work.tags.some(tag => tag.toLowerCase().includes(searchTerm.toLowerCase()))
      );
    }

    // Filter by view mode
    if (viewMode === "favorites") {
      filtered = filtered.filter(work => likedImages.has(work.id));
    }

    // Sort
    switch (sortBy) {
      case "newest":
        filtered.sort((a, b) => b.id - a.id);
        break;
      case "oldest":
        filtered.sort((a, b) => a.id - b.id);
        break;
      case "popular":
        filtered.sort((a, b) => b.likes - a.likes);
        break;
      case "title":
        filtered.sort((a, b) => a.title.localeCompare(b.title));
        break;
      default:
        break;
    }

    return filtered;
  };

  const filteredWorks = getFilteredAndSortedWorks();

  // Handle like toggle
  const toggleLike = (workId) => {
    const newLikedImages = new Set(likedImages);
    if (newLikedImages.has(workId)) {
      newLikedImages.delete(workId);
    } else {
      newLikedImages.add(workId);
    }
    setLikedImages(newLikedImages);
  };

  // Image modal navigation
  const openImageModal = (work) => {
    setSelectedImage(work);
  };

  const closeImageModal = () => {
    setSelectedImage(null);
  };

  const navigateImage = (direction) => {
    const currentIndex = filteredWorks.findIndex(work => work.id === selectedImage.id);
    let newIndex;
    
    if (direction === 'next') {
      newIndex = (currentIndex + 1) % filteredWorks.length;
    } else {
      newIndex = currentIndex === 0 ? filteredWorks.length - 1 : currentIndex - 1;
    }
    
    setSelectedImage(filteredWorks[newIndex]);
  };

  // Render work item based on layout
  const renderWorkItem = (work) => {
    const isLiked = likedImages.has(work.id);
    
    const baseClasses = `group cursor-pointer transition-all duration-300 transform hover:scale-105 hover:shadow-xl ${
      isDarkMode ? 'bg-gray-800' : 'bg-white'
    } rounded-xl overflow-hidden shadow-lg`;

    const imageContent = (
      <div className="relative overflow-hidden">
        <img
          src={work.image}
          alt={work.title}
          className="w-full object-cover transition-transform duration-500 group-hover:scale-110"
          style={{ 
            height: layout === "list" ? "200px" : "auto"
          }}
          loading="lazy"
        />
        
        {/* Overlay on hover */}
        <div className="absolute inset-0 bg-black bg-opacity-0 group-hover:bg-opacity-40 transition-all duration-300 flex items-center justify-center">
          <div className="opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex space-x-3">
            <button
              onClick={(e) => {
                e.stopPropagation();
                openImageModal(work);
              }}
              className="p-2 bg-white text-gray-800 rounded-full hover:bg-gray-100 transition-colors"
            >
              <EyeIcon className="w-5 h-5" />
            </button>
            <button
              onClick={(e) => {
                e.stopPropagation();
                toggleLike(work.id);
              }}
              className={`p-2 rounded-full transition-colors ${
                isLiked 
                  ? 'bg-red-500 text-white' 
                  : 'bg-white text-gray-800 hover:bg-gray-100'
              }`}
            >
              {isLiked ? (
                <HeartSolidIcon className="w-5 h-5" />
              ) : (
                <HeartIcon className="w-5 h-5" />
              )}
            </button>
            <button
              onClick={(e) => {
                e.stopPropagation();
                // Share functionality
              }}
              className="p-2 bg-white text-gray-800 rounded-full hover:bg-gray-100 transition-colors"
            >
              <ShareIcon className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Featured badge */}
        {work.featured && (
          <div className="absolute top-3 left-3">
            <span className="bg-gradient-to-r from-pink-500 to-violet-600 text-white text-xs px-2 py-1 rounded-full flex items-center">
              <SparklesIcon className="w-3 h-3 mr-1" />
              Featured
            </span>
          </div>
        )}

        {/* Rating badge */}
        <div className="absolute top-3 right-3">
          <span className="bg-black bg-opacity-50 text-white text-xs px-2 py-1 rounded-full flex items-center">
            <StarSolidIcon className="w-3 h-3 text-yellow-400 mr-1" />
            {work.rating}
          </span>
        </div>
      </div>
    );

    const contentSection = (
      <div className="p-4">
        <div className="flex items-start justify-between mb-2">
          <h3 className={`font-bold text-lg line-clamp-2 ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
            {work.title}
          </h3>
          <span className="text-green-600 font-bold text-sm ml-2">
            {work.price}
          </span>
        </div>
        
        <p className={`text-sm mb-3 line-clamp-2 ${isDarkMode ? 'text-gray-300' : 'text-gray-600'}`}>
          {work.description}
        </p>
        
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center space-x-1">
            <span className={`text-xs font-medium ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>
              by {work.artist}
            </span>
          </div>
          <span className={`text-xs ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>
            {work.location}
          </span>
        </div>

        {/* Tags */}
        <div className="flex flex-wrap gap-1 mb-3">
          {work.tags.slice(0, 3).map((tag, index) => (
            <span 
              key={index}
              className="bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300 text-xs px-2 py-1 rounded"
            >
              #{tag}
            </span>
          ))}
        </div>

        {/* Stats */}
        <div className="flex items-center justify-between text-xs text-gray-500">
          <div className="flex items-center space-x-3">
            <span className="flex items-center">
              <HeartIcon className="w-4 h-4 mr-1" />
              {work.likes}
            </span>
            <span className="flex items-center">
              <EyeIcon className="w-4 h-4 mr-1" />
              {work.views}
            </span>
          </div>
          <span>{work.year}</span>
        </div>
      </div>
    );

    if (layout === "list") {
      return (
        <div key={work.id} className={`${baseClasses} mb-4`} onClick={() => openImageModal(work)}>
          <div className="flex">
            <div className="flex-shrink-0 w-64">
              {imageContent}
            </div>
            <div className="flex-1">
              {contentSection}
            </div>
          </div>
        </div>
      );
    }

    return (
      <div key={work.id} className={`${baseClasses} mb-4`} onClick={() => openImageModal(work)}>
        {imageContent}
        {contentSection}
      </div>
    );
  };

  return (
    <div className={`${isDarkMode ? 'bg-gray-900' : 'bg-gray-50'} min-h-screen p-6`}>
      {/* Header */}
      <div className="max-w-7xl mx-auto">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between mb-8">
          <div className="mb-6 lg:mb-0">
            <h1 className={`text-4xl font-bold ${isDarkMode ? 'text-white' : 'text-gray-900'} mb-2`}>
              🎨 Enhanced Artisan Gallery
            </h1>
            <p className="text-gray-500">
              Discover beautiful handcrafted artisan works from across India
            </p>
            <div className="mt-2 text-sm text-gray-400">
              {filteredWorks.length} works • {categories.length - 1} categories
            </div>
          </div>
          
          <div className="flex items-center space-x-3">
            <button
              onClick={() => setCurrentPage('dashboard')}
              className="px-4 py-2 bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors"
            >
              Back to Dashboard
            </button>
          </div>
        </div>

        {/* Search and Filters */}
        <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-lg mb-8">
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-4 mb-6">
            {/* Search */}
            <div className="relative">
              <MagnifyingGlassIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
              <input
                type="text"
                placeholder="Search artworks, artists, tags..."
                className={`w-full pl-10 pr-4 py-2 rounded-lg border ${
                  isDarkMode 
                    ? 'bg-gray-700 border-gray-600 text-white placeholder-gray-400' 
                    : 'bg-white border-gray-300 placeholder-gray-500'
                } focus:ring-2 focus:ring-purple-500 focus:border-transparent`}
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>

            {/* Category Filter */}
            <div className="relative">
              <FunnelIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className={`w-full pl-10 pr-4 py-2 rounded-lg border appearance-none ${
                  isDarkMode 
                    ? 'bg-gray-700 border-gray-600 text-white' 
                    : 'bg-white border-gray-300'
                } focus:ring-2 focus:ring-purple-500 focus:border-transparent`}
              >
                {categories.map(category => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </select>
            </div>

            {/* Sort */}
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className={`px-4 py-2 rounded-lg border ${
                isDarkMode 
                  ? 'bg-gray-700 border-gray-600 text-white' 
                  : 'bg-white border-gray-300'
              } focus:ring-2 focus:ring-purple-500 focus:border-transparent`}
            >
              <option value="newest">Newest First</option>
              <option value="oldest">Oldest First</option>
              <option value="popular">Most Popular</option>
              <option value="title">By Title</option>
            </select>

            {/* View Mode */}
            <div className="flex items-center space-x-2">
              <button
                onClick={() => setViewMode(viewMode === "all" ? "favorites" : "all")}
                className={`flex items-center space-x-2 px-4 py-2 rounded-lg transition-colors ${
                  viewMode === "favorites"
                    ? 'bg-red-500 text-white'
                    : 'bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-gray-300 dark:hover:bg-gray-600'
                }`}
              >
                <HeartIcon className="w-4 h-4" />
                <span>{viewMode === "all" ? "Show Favorites" : "Show All"}</span>
              </button>
            </div>
          </div>

          {/* Layout Controls */}
          <div className="flex items-center justify-between">
            <div className="flex items-center space-x-2">
              <span className="text-sm text-gray-500 font-medium">Layout:</span>
              <div className="flex items-center space-x-1 bg-gray-100 dark:bg-gray-700 rounded-lg p-1">
                <button
                  onClick={() => setLayout("masonry")}
                  className={`p-2 rounded-lg transition-colors ${
                    layout === "masonry" 
                      ? 'bg-purple-500 text-white' 
                      : 'text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-600'
                  }`}
                  title="Masonry Layout"
                >
                  <ViewColumnsIcon className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setLayout("grid")}
                  className={`p-2 rounded-lg transition-colors ${
                    layout === "grid" 
                      ? 'bg-purple-500 text-white' 
                      : 'text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-600'
                  }`}
                  title="Grid Layout"
                >
                  <Squares2X2Icon className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setLayout("list")}
                  className={`p-2 rounded-lg transition-colors ${
                    layout === "list" 
                      ? 'bg-purple-500 text-white' 
                      : 'text-gray-600 dark:text-gray-400 hover:bg-gray-200 dark:hover:bg-gray-600'
                  }`}
                  title="List Layout"
                >
                  <ListBulletIcon className="w-4 h-4" />
                </button>
              </div>
            </div>

            <div className="text-sm text-gray-500">
              Showing {filteredWorks.length} of {artisanWorks.length} works
            </div>
          </div>
        </div>

        {/* Gallery Content */}
        {filteredWorks.length === 0 ? (
          <div className="text-center py-16">
            <PhotoIcon className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <h3 className={`text-xl font-medium ${isDarkMode ? 'text-white' : 'text-gray-900'} mb-2`}>
              No artworks found
            </h3>
            <p className="text-gray-500 mb-6">
              Try adjusting your search or filter criteria
            </p>
            <button
              onClick={() => {
                setSearchTerm("");
                setSelectedCategory("All");
                setViewMode("all");
              }}
              className="px-6 py-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors"
            >
              Clear Filters
            </button>
          </div>
        ) : (
          <>
            {layout === "masonry" && (
              <Masonry
                breakpointCols={masonryBreakpoints}
                className="flex w-auto -ml-4"
                columnClassName="pl-4 bg-clip-padding"
              >
                {filteredWorks.map(renderWorkItem)}
              </Masonry>
            )}

            {layout === "grid" && (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {filteredWorks.map(renderWorkItem)}
              </div>
            )}

            {layout === "list" && (
              <div className="space-y-4">
                {filteredWorks.map(renderWorkItem)}
              </div>
            )}
          </>
        )}

        {/* Load More Button (if needed) */}
        {filteredWorks.length > 0 && (
          <div className="text-center mt-12">
            <button
              onClick={() => {
                // Load more functionality if needed
                setLoading(true);
                setTimeout(() => setLoading(false), 1000);
              }}
              disabled={loading}
              className="px-8 py-3 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-lg hover:from-purple-700 hover:to-pink-700 disabled:opacity-50 transition-all transform hover:scale-105 shadow-lg"
            >
              {loading ? 'Loading...' : 'Explore More Artworks'}
            </button>
          </div>
        )}
      </div>

      {/* Image Modal */}
      {selectedImage && (
        <div className="fixed inset-0 bg-black bg-opacity-90 z-50 flex items-center justify-center p-4">
          <div className="relative max-w-6xl w-full max-h-full flex items-center justify-center">
            {/* Close button */}
            <button
              onClick={closeImageModal}
              className="absolute top-4 right-4 z-10 p-2 bg-black bg-opacity-50 text-white rounded-full hover:bg-opacity-70 transition-colors"
            >
              <XMarkIcon className="w-6 h-6" />
            </button>

            {/* Navigation buttons */}
            <button
              onClick={() => navigateImage('prev')}
              className="absolute left-4 top-1/2 transform -translate-y-1/2 z-10 p-2 bg-black bg-opacity-50 text-white rounded-full hover:bg-opacity-70 transition-colors"
            >
              <ChevronLeftIcon className="w-6 h-6" />
            </button>

            <button
              onClick={() => navigateImage('next')}
              className="absolute right-4 top-1/2 transform -translate-y-1/2 z-10 p-2 bg-black bg-opacity-50 text-white rounded-full hover:bg-opacity-70 transition-colors"
            >
              <ChevronRightIcon className="w-6 h-6" />
            </button>

            {/* Main content */}
            <div className="flex flex-col lg:flex-row max-w-full max-h-full bg-white dark:bg-gray-800 rounded-xl overflow-hidden shadow-2xl">
              {/* Image */}
              <div className="lg:flex-1 flex items-center justify-center">
                <img
                  src={selectedImage.image}
                  alt={selectedImage.title}
                  className="max-w-full max-h-[70vh] object-contain"
                />
              </div>

              {/* Details */}
              <div className="lg:w-96 p-6 flex flex-col">
                <div className="flex items-start justify-between mb-4">
                  <h2 className={`text-2xl font-bold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                    {selectedImage.title}
                  </h2>
                  <button
                    onClick={() => toggleLike(selectedImage.id)}
                    className={`p-2 rounded-full transition-colors ${
                      likedImages.has(selectedImage.id)
                        ? 'bg-red-500 text-white'
                        : 'bg-gray-200 dark:bg-gray-700 text-gray-600 dark:text-gray-400'
                    }`}
                  >
                    {likedImages.has(selectedImage.id) ? (
                      <HeartSolidIcon className="w-5 h-5" />
                    ) : (
                      <HeartIcon className="w-5 h-5" />
                    )}
                  </button>
                </div>

                <p className={`text-gray-600 dark:text-gray-300 mb-4`}>
                  {selectedImage.description}
                </p>

                <div className="space-y-3 mb-6">
                  <div className="flex justify-between">
                    <span className="text-gray-500">Artist:</span>
                    <span className={`font-medium ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                      {selectedImage.artist}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500">Location:</span>
                    <span className={`font-medium ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                      {selectedImage.location}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500">Category:</span>
                    <span className={`font-medium ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                      {selectedImage.category}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500">Year:</span>
                    <span className={`font-medium ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                      {selectedImage.year}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-500">Price:</span>
                    <span className="font-bold text-green-600 text-lg">
                      {selectedImage.price}
                    </span>
                  </div>
                </div>

                {/* Tags */}
                <div className="mb-6">
                  <h4 className={`font-medium ${isDarkMode ? 'text-white' : 'text-gray-900'} mb-2`}>
                    Tags:
                  </h4>
                  <div className="flex flex-wrap gap-2">
                    {selectedImage.tags.map((tag, index) => (
                      <span 
                        key={index}
                        className="bg-purple-100 dark:bg-purple-900 text-purple-800 dark:text-purple-200 text-sm px-3 py-1 rounded-full"
                      >
                        #{tag}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Stats */}
                <div className="grid grid-cols-3 gap-4 mb-6 p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
                  <div className="text-center">
                    <div className="flex items-center justify-center mb-1">
                      <HeartIcon className="w-5 h-5 text-red-500 mr-1" />
                      <span className={`font-bold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                        {selectedImage.likes}
                      </span>
                    </div>
                    <span className="text-xs text-gray-500">Likes</span>
                  </div>
                  <div className="text-center">
                    <div className="flex items-center justify-center mb-1">
                      <EyeIcon className="w-5 h-5 text-blue-500 mr-1" />
                      <span className={`font-bold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                        {selectedImage.views}
                      </span>
                    </div>
                    <span className="text-xs text-gray-500">Views</span>
                  </div>
                  <div className="text-center">
                    <div className="flex items-center justify-center mb-1">
                      <StarSolidIcon className="w-5 h-5 text-yellow-500 mr-1" />
                      <span className={`font-bold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                        {selectedImage.rating}
                      </span>
                    </div>
                    <span className="text-xs text-gray-500">Rating</span>
                  </div>
                </div>

                {/* Action buttons */}
                <div className="flex space-x-3">
                  <button className="flex-1 bg-gradient-to-r from-purple-600 to-pink-600 text-white py-3 rounded-lg hover:from-purple-700 hover:to-pink-700 transition-all transform hover:scale-105">
                    Contact Artist
                  </button>
                  <button className="px-4 py-3 bg-gray-200 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-300 dark:hover:bg-gray-600 transition-colors">
                    <ShareIcon className="w-5 h-5" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default EnhancedGallery;
