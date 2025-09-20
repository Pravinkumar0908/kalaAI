import React from 'react';
import { ArrowPathIcon } from '@heroicons/react/24/outline';

const PageLoader = ({ isDarkMode, title }) => (
  <div className={`${isDarkMode ? 'bg-gray-900' : 'bg-gray-50'} min-h-screen flex items-center justify-center p-4`}>
    <div className="text-center max-w-sm mx-auto">
      <div className="relative mb-8">
        <ArrowPathIcon className="w-16 h-16 md:w-20 md:h-20 text-purple-600 animate-spin mx-auto" />
        <div className="absolute -top-2 -right-2 w-6 h-6 bg-pink-500 rounded-full animate-bounce"></div>
      </div>
      <h3 className={`text-xl md:text-2xl font-bold ${isDarkMode ? 'text-white' : 'text-gray-900'} mb-2`}>
        {title}
      </h3>
      <p className="text-gray-500 text-sm md:text-base">कृपया प्रतीक्षा करें...</p>
      <p className="text-pink-500 text-xs mt-2">Loading your data...</p>
      
      <div className="mt-6 flex justify-center space-x-2">
        <div className="w-2 h-2 bg-purple-500 rounded-full animate-bounce"></div>
        <div className="w-2 h-2 bg-pink-500 rounded-full animate-bounce" style={{animationDelay: '0.1s'}}></div>
        <div className="w-2 h-2 bg-blue-500 rounded-full animate-bounce" style={{animationDelay: '0.2s'}}></div>
      </div>
    </div>
  </div>
);

export default PageLoader;
