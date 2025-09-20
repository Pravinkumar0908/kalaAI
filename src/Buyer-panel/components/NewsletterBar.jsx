import React, { useState } from 'react';

const NewsletterBar = () => {
  const [email, setEmail] = useState('');
  const [isSubscribed, setIsSubscribed] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (email) {
      setIsSubscribed(true);
      setEmail('');
      setTimeout(() => setIsSubscribed(false), 3000);
    }
  };

  return (
    <div className="bg-gradient-to-r from-orange-500 to-red-500 py-12">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center">
          <h2 className="text-3xl font-bold text-white mb-4">
            Stay Updated with Exclusive Offers
          </h2>
          <p className="text-orange-100 mb-8 text-lg">
            Get the latest updates on new arrivals, special discounts, and artisan stories
          </p>
          
          {isSubscribed ? (
            <div className="bg-white bg-opacity-20 backdrop-blur-sm rounded-lg p-6 max-w-md mx-auto">
              <div className="text-white text-lg font-semibold mb-2">
                🎉 Thank you for subscribing!
              </div>
              <p className="text-orange-100">
                You'll receive our newsletter with exclusive deals and updates.
              </p>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="max-w-md mx-auto">
              <div className="flex flex-col sm:flex-row gap-4">
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="Enter your email address"
                  className="flex-1 px-4 py-3 rounded-lg text-gray-900 placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-white"
                  required
                />
                <button
                  type="submit"
                  className="bg-white text-orange-600 px-6 py-3 rounded-lg font-semibold hover:bg-gray-100 transition-colors whitespace-nowrap"
                >
                  Subscribe
                </button>
              </div>
              <p className="text-orange-100 text-sm mt-4">
                📧 No spam, unsubscribe at any time
              </p>
            </form>
          )}
          
          <div className="flex justify-center items-center mt-8 space-x-8 text-white">
            <div className="text-center">
              <div className="text-2xl font-bold">10,000+</div>
              <div className="text-orange-100">Happy Customers</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold">500+</div>
              <div className="text-orange-100">Artisans</div>
            </div>
            <div className="text-center">
              <div className="text-2xl font-bold">5,000+</div>
              <div className="text-orange-100">Products</div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default NewsletterBar;
