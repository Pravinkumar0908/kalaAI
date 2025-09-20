import React, { useState, useEffect } from 'react';

const BestSellers = () => {
  const [timeLeft, setTimeLeft] = useState({
    hours: 23,
    minutes: 45,
    seconds: 30
  });

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft(prev => {
        if (prev.seconds > 0) {
          return { ...prev, seconds: prev.seconds - 1 };
        } else if (prev.minutes > 0) {
          return { ...prev, minutes: prev.minutes - 1, seconds: 59 };
        } else if (prev.hours > 0) {
          return { hours: prev.hours - 1, minutes: 59, seconds: 59 };
        }
        return prev;
      });
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  const deals = [
    {
      id: 1,
      name: 'Rajasthani Wall Art Set',
      price: '₹2,499',
      originalPrice: '₹4,999',
      discount: '50%',
      image: '/api/placeholder/300/300',
      sold: 45,
      total: 100
    },
    {
      id: 2,
      name: 'Handcrafted Jewelry Box',
      price: '₹1,299',
      originalPrice: '₹2,199',
      discount: '41%',
      image: '/api/placeholder/300/300',
      sold: 32,
      total: 50
    },
    {
      id: 3,
      name: 'Traditional Rajasthani Puppets',
      price: '₹899',
      originalPrice: '₹1,499',
      discount: '40%',
      image: '/api/placeholder/300/300',
      sold: 28,
      total: 75
    },
    {
      id: 4,
      name: 'Embroidered Cushion Covers',
      price: '₹1,599',
      originalPrice: '₹2,399',
      discount: '33%',
      image: '/api/placeholder/300/300',
      sold: 67,
      total: 80
    }
  ];

  return (
    <div className="bg-white py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-10">
          <h2 className="text-3xl font-bold text-gray-900 mb-4">⚡ Flash Sale - Best Sellers</h2>
          <div className="bg-red-100 inline-flex items-center px-6 py-3 rounded-full">
            <span className="text-red-600 font-semibold mr-4">Deal ends in:</span>
            <div className="flex space-x-2 text-red-700 font-bold">
              <div className="bg-red-200 px-3 py-1 rounded">
                {String(timeLeft.hours).padStart(2, '0')}h
              </div>
              <div className="bg-red-200 px-3 py-1 rounded">
                {String(timeLeft.minutes).padStart(2, '0')}m
              </div>
              <div className="bg-red-200 px-3 py-1 rounded">
                {String(timeLeft.seconds).padStart(2, '0')}s
              </div>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {deals.map((deal) => (
            <div
              key={deal.id}
              className="bg-white rounded-lg shadow-md hover:shadow-xl transition-shadow duration-300 overflow-hidden border-2 border-red-200 relative group"
            >
              <div className="absolute top-4 left-4 bg-red-500 text-white px-3 py-1 rounded-full text-sm font-bold z-10">
                -{deal.discount} OFF
              </div>
              
              <div className="relative">
                <img
                  src={deal.image}
                  alt={deal.name}
                  className="w-full h-48 object-cover group-hover:scale-105 transition-transform duration-300"
                />
              </div>
              
              <div className="p-4">
                <h3 className="text-lg font-semibold text-gray-900 mb-2 line-clamp-2">{deal.name}</h3>
                
                <div className="flex items-center justify-between mb-3">
                  <div>
                    <span className="text-xl font-bold text-red-600">{deal.price}</span>
                    <span className="text-sm text-gray-500 line-through ml-2">{deal.originalPrice}</span>
                  </div>
                </div>

                {/* Progress bar */}
                <div className="mb-4">
                  <div className="flex justify-between text-sm text-gray-600 mb-1">
                    <span>Sold: {deal.sold}</span>
                    <span>Available: {deal.total - deal.sold}</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-2">
                    <div
                      className="bg-red-500 h-2 rounded-full transition-all duration-300"
                      style={{ width: `${(deal.sold / deal.total) * 100}%` }}
                    ></div>
                  </div>
                </div>
                
                <button className="w-full bg-gradient-to-r from-red-500 to-red-600 hover:from-red-600 hover:to-red-700 text-white py-2 px-4 rounded-lg font-semibold transition-all duration-300 transform hover:scale-105">
                  Buy Now
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default BestSellers;
