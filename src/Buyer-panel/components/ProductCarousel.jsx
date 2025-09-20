import React, { useState, useRef } from 'react';
import {
    ChevronLeftIcon,
    ChevronRightIcon,
    HeartIcon,
    EyeIcon,
    ShoppingCartIcon,
    StarIcon,
    SparklesIcon
} from '@heroicons/react/24/outline';
import { HeartIcon as SolidHeartIcon } from '@heroicons/react/24/solid';

const ProductCarousel = () => {
    const scrollRef = useRef(null);
    const [likedProducts, setLikedProducts] = useState(new Set());
    const [hoveredProduct, setHoveredProduct] = useState(null);

    const products = [
      {
        id: 1,
        name: 'Handwoven Silk Saree',
        price: '₹3,500',
        originalPrice: '₹4,200',
        image: 'https://images.unsplash.com/photo-1610030469983-98a619deed',
        rating: 4.8,
        reviews: 124,
        discount: '17% OFF',
        category: 'Textiles',
        artisan: 'Meera Devi',
        colors: ['red', 'blue', 'green'],
        inStock: true,
      },
      {
        id: 2,
        name: 'Terracotta Vase',
        price: '₹1,200',
        originalPrice: '₹1,500',
        image: 'https://images.unsplash.com/photo-1602526216439-d2f6f6fdd1f2',
        rating: 4.6,
        reviews: 89,
        discount: '20% OFF',
        category: 'Home Decor',
        artisan: 'Rajesh Kumar',
        colors: ['brown', 'beige'],
        inStock: true,
      },
      {
        id: 3,
        name: 'Bamboo Handcrafted Basket',
        price: '₹850',
        originalPrice: '₹1,100',
        image: 'https://images.unsplash.com/photo-1617196035341-ff5bdf4b3cdd',
        rating: 4.4,
        reviews: 67,
        discount: '23% OFF',
        category: 'Handicrafts',
        artisan: 'Sunita Bai',
        colors: ['natural', 'dark-brown'],
        inStock: true,
      },
      {
        id: 4,
        name: 'Block Printed Cotton Kurta',
        price: '₹1,750',
        originalPrice: '₹2,200',
        image: 'https://images.unsplash.com/photo-1618354697138-bd4457e5c316',
        rating: 4.7,
        reviews: 142,
        discount: '21% OFF',
        category: 'Clothing',
        artisan: 'Anita Sharma',
        colors: ['white', 'yellow', 'pink'],
        inStock: true,
      },
      {
        id: 5,
        name: 'Handmade Jute Rug',
        price: '₹2,800',
        originalPrice: '₹3,400',
        image: 'https://images.unsplash.com/photo-1583947581741-1aa8f1e4f32f',
        rating: 4.5,
        reviews: 98,
        discount: '18% OFF',
        category: 'Home Decor',
        artisan: 'Mohammad Irfan',
        colors: ['beige', 'brown'],
        inStock: true,
      },
      {
        id: 6,
        name: 'Brass Puja Thali',
        price: '₹1,650',
        originalPrice: '₹2,000',
        image: 'https://images.unsplash.com/photo-1620216760518-3f2e4d9c3aa1',
        rating: 4.9,
        reviews: 203,
        discount: '18% OFF',
        category: 'Spiritual',
        artisan: 'Kavita Joshi',
        colors: ['gold'],
        inStock: true,
      },
      {
        id: 7,
        name: 'Hand-painted Ceramic Mug',
        price: '₹550',
        originalPrice: '₹700',
        image: 'https://images.unsplash.com/photo-1600185365523-26bb248f1e2e',
        rating: 4.3,
        reviews: 56,
        discount: '21% OFF',
        category: 'Kitchenware',
        artisan: 'Deepak Verma',
        colors: ['blue', 'white'],
        inStock: true,
      },
      {
        id: 8,
        name: 'Woolen Hand-knitted Shawl',
        price: '₹2,400',
        originalPrice: '₹3,000',
        image: 'https://images.unsplash.com/photo-1618354697540-7d35634a27b3',
        rating: 4.6,
        reviews: 112,
        discount: '20% OFF',
        category: 'Clothing',
        artisan: 'Kamla Devi',
        colors: ['maroon', 'black', 'gray'],
        inStock: true,
      },
    ];

    const scroll = (direction) => {
        if (!scrollRef.current) return;
        const scrollAmount = window.innerWidth >= 1024 ? 600 : 300;
        if (direction === 'left') {
            scrollRef.current.scrollBy({ left: -scrollAmount, behavior: 'smooth' });
        } else {
            scrollRef.current.scrollBy({ left: scrollAmount, behavior: 'smooth' });
        }
    };

    const toggleLike = (id) => {
        setLikedProducts(prev => {
            const newSet = new Set(prev);
            if (newSet.has(id)) newSet.delete(id);
            else newSet.add(id);
            return newSet;
        });
    };

    const renderStars = (rating) =>
        [0, 1, 2, 3, 4].map(i => (
            <StarIcon
                key={i}
                className={`w-4 h-4 ${i < rating ? "text-yellow-400" : "text-gray-300"}`}
            />
        ));

    return (
        <div className="relative py-16 bg-white overflow-hidden">
            {/* Decorations */}
            <div className="absolute inset-0 opacity-10 pointer-events-none">
                <div className="absolute top-10 left-10 w-36 h-36 rounded-full bg-orange-300 blur-3xl animate-pulse"></div>
                <div className="absolute top-32 right-20 w-24 h-24 rounded-full bg-pink-300 blur-2xl animate-pulse delay-1000"></div>
                <div className="absolute bottom-20 left-1/3 w-40 h-40 rounded-full bg-purple-300 blur-3xl animate-pulse delay-2000"></div>
            </div>

            <div className="max-w-8xl mx-auto px-8">
                {/* Header */}
                <div className="flex justify-between items-center mb-12">
                    <div>
                        <div className="flex items-center mb-4 space-x-2">
                            <SparklesIcon className="w-8 h-8 text-orange-500" />
                            <h2 className="text-4xl font-extrabold bg-gradient-to-r from-orange-600 via-pink-500 to-purple-600 text-transparent bg-clip-text">
                                Trending Products
                            </h2>
                        </div>
                        <div className="w-24 h-1 rounded-full bg-gradient-to-r from-orange-400 to-pink-500 mb-2" />
                        <p className="text-lg font-semibold text-gray-700">Most popular items this week</p>
                    </div>

                    <div className="hidden md:flex space-x-3">
                        <button onClick={() => scroll('left')} className="w-12 h-12 bg-white rounded-full shadow-md hover:shadow-lg flex justify-center items-center transition-transform hover:scale-110">
                            <ChevronLeftIcon className="w-6 h-6 text-gray-600 hover:text-orange-600" />
                        </button>
                        <button onClick={() => scroll('right')} className="w-12 h-12 bg-white rounded-full shadow-md hover:shadow-lg flex justify-center items-center transition-transform hover:scale-110">
                            <ChevronRightIcon className="w-6 h-6 text-gray-600 hover:text-orange-600" />
                        </button>
                    </div>
                </div>

                {/* Carousel */}
                <div ref={scrollRef} className="flex space-x-6 overflow-x-auto scrollbar-hide scroll-smooth pb-6">
                    {products.map(product => (
                        <div key={product.id} className="flex-none w-72 rounded-2xl bg-white p-4 shadow-lg hover:shadow-xl transition transform hover:-translate-y-2 cursor-pointer group">
                            <div className="relative h-48 rounded-xl overflow-hidden">
                                <img className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110" src={product.image} alt={product.name} loading="lazy" />
                                {product.discount && <span className="absolute top-2 left-2 bg-red-500 text-white rounded-full px-3 py-1 text-sm font-semibold shadow-lg">{product.discount}</span>}
                                {!product.inStock && <span className="absolute top-2 right-2 bg-black bg-opacity-70 text-white rounded-full px-2 py-1 text-xs shadow-lg">Sold Out</span>}
                                <div className={`absolute bottom-3 right-3 flex space-x-2 transition-opacity duration-300 ${hoveredProduct === product.id ? 'opacity-100' : 'opacity-0'} group-hover:opacity-100`}>
                                    <button onClick={e => {e.stopPropagation(); toggleLike(product.id)}} className="bg-white bg-opacity-90 rounded-full p-2 shadow-md hover:bg-white transition-transform hover:scale-110" aria-label="Toggle Like">
                                        {likedProducts.has(product.id) ? <SolidHeartIcon className="w-5 h-5 text-red-500" /> : <HeartIcon className="w-5 h-5 text-gray-600" />}
                                    </button>
                                    <button className="bg-white bg-opacity-90 rounded-full p-2 shadow-md hover:bg-white transition-transform hover:scale-110" aria-label="View Details">
                                        <EyeIcon className="w-5 h-5 text-gray-600" />
                                    </button>
                                </div>
                            </div>
                            <div className="mt-4">
                                <div className="flex justify-between items-center text-xs uppercase font-semibold text-orange-500 mb-1">
                                    <span>{product.category}</span>
                                    <span className="text-gray-500">by {product.artisan}</span>
                                </div>
                                <h3 className="text-lg font-bold truncate mb-2">{product.name}</h3>
                                <div className="flex items-center mb-3">
                                    <div className="flex space-x-1">{renderStars(product.rating)}</div>
                                    <span className="ml-2 text-gray-600 text-sm">{product.rating} ({product.reviews})</span>
                                </div>
                                <div className="flex items-center space-x-2 mb-4">
                                    <span className="font-bold text-xl text-gray-900">{product.price}</span>
                                    {product.originalPrice && <span className="text-sm text-gray-500 line-through">{product.originalPrice}</span>}
                                </div>
                                <div className="flex space-x-2 items-center mb-2">
                                    {product.colors.slice(0, 3).map((color, idx) => (
                                        <span key={idx} title={color} className="w-5 h-5 rounded-full border border-gray-300" style={{ backgroundColor: color === 'multicolor' ? '#ff6b6b' : color }}></span>
                                    ))}
                                    {product.colors.length > 3 && <span className="text-sm text-gray-500">+{product.colors.length - 3}</span>}
                                </div>
                                {/* Add to cart button */}
                                <button disabled={!product.inStock} className={`w-full py-3 rounded-xl font-semibold ${product.inStock ? 'bg-gradient-to-r from-orange-500 to-pink-500 text-white shadow-lg hover:scale-105 transition transform' : 'bg-gray-300 text-gray-500 cursor-not-allowed'}`}>
                                    <ShoppingCartIcon className="inline-block w-5 h-5 mr-2" /> {product.inStock ? 'Add to Cart' : 'Out of Stock'}
                                </button>
                            </div>
                        </div>
                    ))}
                    {/* Dummy See More card */}
                    <div className="flex-none w-72 rounded-2xl bg-gray-100 p-8 shadow-lg flex flex-col items-center justify-center cursor-pointer hover:bg-gray-200 transition">
                        <svg xmlns="http://www.w3.org/2000/svg" className="w-12 h-12 text-orange-500 mb-3" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                            <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
                        </svg>
                        <span className="text-lg font-semibold text-gray-700">See More</span>
                    </div>
                </div>

                {/* Mobile Navigation */}
                <div className="flex justify-center space-x-4 mt-8 md:hidden">
                    <button onClick={() => scroll('left')} aria-label="Scroll Left" className="w-10 h-10 bg-white rounded-full shadow-md flex justify-center items-center hover:shadow-lg transition">
                        <ChevronLeftIcon className="w-5 h-5 text-gray-600" />
                    </button>
                    <button onClick={() => scroll('right')} aria-label="Scroll Right" className="w-10 h-10 bg-white rounded-full shadow-md flex justify-center items-center hover:shadow-lg transition">
                        <ChevronRightIcon className="w-5 h-5 text-gray-600" />
                    </button>
                </div>
            </div>
            {/* Hide Scrollbar CSS */}
            <style jsx>{`
                .scrollbar-hide::-webkit-scrollbar {
                    display: none;
                }
                .scrollbar-hide {
                    -ms-overflow-style: none;  /* IE and Edge */
                    scrollbar-width: none;  /* Firefox */
                }
            `}</style>
        </div>
    );
}

export default ProductCarousel;
