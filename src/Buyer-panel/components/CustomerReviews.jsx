import React from 'react';

const CustomerReviews = () => {
  const reviews = [
    {
      id: 1,
      name: 'Priya Sharma',
      location: 'Delhi',
      rating: 5,
      comment: 'Absolutely beautiful handcrafted items! The quality exceeded my expectations. Will definitely order again.',
      product: 'Blue Pottery Vase',
      image: '/api/placeholder/60/60',
      date: '2 days ago'
    },
    {
      id: 2,
      name: 'Rajesh Kumar',
      location: 'Mumbai',
      rating: 5,
      comment: 'Amazing work by the artisans. The miniature painting I ordered is simply stunning. Highly recommended!',
      product: 'Miniature Painting',
      image: '/api/placeholder/60/60',
      date: '1 week ago'
    },
    {
      id: 3,
      name: 'Anjali Gupta',
      location: 'Bangalore',
      rating: 4,
      comment: 'Great quality textiles and fast delivery. The colors are vibrant and the fabric feels premium.',
      product: 'Silk Saree',
      image: '/api/placeholder/60/60',
      date: '3 days ago'
    },
    {
      id: 4,
      name: 'Vikram Singh',
      location: 'Jaipur',
      rating: 5,
      comment: 'Supporting local artisans while getting beautiful products. This platform is doing great work!',
      product: 'Leather Mojaris',
      image: '/api/placeholder/60/60',
      date: '5 days ago'
    },
    {
      id: 5,
      name: 'Meera Patel',
      location: 'Ahmedabad',
      rating: 5,
      comment: 'The jewelry set is absolutely gorgeous! Perfect for special occasions. Thank you for the amazing service.',
      product: 'Jewelry Set',
      image: '/api/placeholder/60/60',
      date: '1 week ago'
    },
    {
      id: 6,
      name: 'Arun Reddy',
      location: 'Hyderabad',
      rating: 4,
      comment: 'Good quality products and reasonable prices. The packaging was also very nice and secure.',
      product: 'Wall Art',
      image: '/api/placeholder/60/60',
      date: '4 days ago'
    }
  ];

  const renderStars = (rating) => {
    return Array.from({ length: 5 }, (_, index) => (
      <span
        key={index}
        className={`text-lg ${index < rating ? 'text-yellow-400' : 'text-gray-300'}`}
      >
        ⭐
      </span>
    ));
  };

  return (
    <div className="bg-gray-50 py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-10">
          <h2 className="text-3xl font-bold text-gray-900 mb-4">What Our Customers Say</h2>
          <p className="text-gray-600">Real reviews from real customers</p>
          <div className="flex justify-center items-center mt-4">
            <div className="flex">
              {renderStars(5)}
            </div>
            <span className="ml-2 text-lg font-semibold text-gray-700">4.8 out of 5</span>
            <span className="ml-2 text-gray-500">(2,847 reviews)</span>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {reviews.map((review) => (
            <div
              key={review.id}
              className="bg-white rounded-lg shadow-md hover:shadow-lg transition-shadow duration-300 p-6"
            >
              <div className="flex items-center mb-4">
                <img
                  src={review.image}
                  alt={review.name}
                  className="w-12 h-12 rounded-full object-cover mr-4"
                />
                <div className="flex-1">
                  <h4 className="font-semibold text-gray-900">{review.name}</h4>
                  <p className="text-sm text-gray-500">{review.location}</p>
                </div>
                <div className="text-right">
                  <div className="flex">
                    {renderStars(review.rating)}
                  </div>
                  <p className="text-xs text-gray-500 mt-1">{review.date}</p>
                </div>
              </div>
              
              <p className="text-gray-700 mb-3 line-clamp-3">{review.comment}</p>
              
              <div className="border-t pt-3">
                <p className="text-sm text-orange-600 font-medium">
                  Purchased: {review.product}
                </p>
              </div>
            </div>
          ))}
        </div>

        <div className="text-center mt-10">
          <button className="bg-orange-600 hover:bg-orange-700 text-white px-8 py-3 rounded-lg font-semibold transition-colors">
            View All Reviews
          </button>
        </div>
      </div>
    </div>
  );
};

export default CustomerReviews;
