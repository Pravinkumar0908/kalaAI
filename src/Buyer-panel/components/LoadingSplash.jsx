// src/components/LoadingSplash.jsx
import React, { useState, useEffect } from 'react';

const LoadingSplash = ({ onComplete, duration = 4000 }) => {
  const [textIndex, setTextIndex] = useState(0);
  const [showContent, setShowContent] = useState(false);
  const [letterIndex, setLetterIndex] = useState(0);

  const texts = [
    "Namaste! Welcome to Kala AI",
    "Discover Local Artisans", 
    "Explore Traditional Crafts",
    "Support Indian Artists",
    "Ready to Begin Journey!"
  ];

  useEffect(() => {
    setTimeout(() => setShowContent(true), 200);

    // Text cycling
    const textInterval = setInterval(() => {
      setTextIndex(prev => (prev + 1) % texts.length);
    }, 800);

    // Complete animation
    setTimeout(() => {
      onComplete?.();
    }, duration);

    return () => clearInterval(textInterval);
  }, [duration, onComplete]);

  return (
    <div className="fixed inset-0 z-50 overflow-hidden bg-gradient-to-br from-orange-50 via-white to-pink-50">
      
      {/* Floating Artisan Icons */}
      <div className="absolute inset-0 overflow-hidden">
        {[
          { icon: '🏺', delay: '0s', pos: 'top-20 left-16', size: 'text-3xl' },
          { icon: '🧵', delay: '0.5s', pos: 'top-32 right-20', size: 'text-2xl' },
          { icon: '✂️', delay: '1s', pos: 'top-64 left-32', size: 'text-xl' },
          { icon: '🎨', delay: '1.5s', pos: 'bottom-32 right-16', size: 'text-3xl' },
          { icon: '👘', delay: '2s', pos: 'bottom-20 left-20', size: 'text-2xl' },
          { icon: '🪔', delay: '2.5s', pos: 'top-40 right-32', size: 'text-xl' },
          { icon: '🎭', delay: '3s', pos: 'bottom-64 right-32', size: 'text-2xl' },
          { icon: '🕯️', delay: '0.8s', pos: 'top-56 left-8', size: 'text-xl' }
        ].map((item, index) => (
          <div
            key={index}
            className={`absolute ${item.pos} ${item.size} opacity-20 animate-float-artisan`}
            style={{ 
              animationDelay: item.delay,
              animationDuration: `${4 + Math.random() * 3}s`
            }}
          >
            {item.icon}
          </div>
        ))}
      </div>

      {/* Main Content */}
      <div className="relative z-10 h-full flex flex-col items-center justify-center px-6">
        
        {/* Central Logo Animation */}
        <div className={`mb-16 transition-all duration-1200 ${showContent ? 'opacity-100 scale-100' : 'opacity-0 scale-50'}`}>
          
          {/* Multi-layer Logo */}
          <div className="relative w-40 h-40 mx-auto">
            
            {/* Outer Decorative Ring */}
            <div className="absolute inset-0 border-4 border-orange-200 rounded-full animate-spin-elegant opacity-40">
              <div className="absolute -top-3 left-1/2 w-6 h-6 bg-orange-400 rounded-full transform -translate-x-1/2 animate-bounce-soft"></div>
              <div className="absolute top-1/2 -right-3 w-4 h-4 bg-pink-400 rounded-full transform -translate-y-1/2 animate-bounce-soft" style={{ animationDelay: '0.5s' }}></div>
              <div className="absolute -bottom-3 right-1/2 w-5 h-5 bg-purple-400 rounded-full transform translate-x-1/2 animate-bounce-soft" style={{ animationDelay: '1s' }}></div>
              <div className="absolute bottom-1/2 -left-3 w-4 h-4 bg-blue-400 rounded-full transform translate-y-1/2 animate-bounce-soft" style={{ animationDelay: '1.5s' }}></div>
            </div>
            
            {/* Middle Ring */}
            <div className="absolute inset-4 border-3 border-gradient-orange rounded-full animate-spin-reverse opacity-60"></div>
            
            {/* Inner Logo Circle */}
            <div className="absolute inset-8 bg-gradient-to-br from-orange-400 via-pink-500 to-purple-600 rounded-full flex items-center justify-center shadow-2xl animate-glow-pulse">
              
              {/* Logo Text */}
              <div className="text-white font-black text-3xl">
                <span className="inline-block animate-letter-bounce" style={{ animationDelay: '0s' }}>K</span>
                <span className="inline-block animate-letter-bounce" style={{ animationDelay: '0.3s' }}>A</span>
              </div>
              
              {/* Inner Glow */}
              <div className="absolute inset-0 bg-gradient-to-br from-yellow-300 to-orange-300 rounded-full opacity-30 animate-pulse-gentle"></div>
            </div>
            
            {/* Artisan Symbols Around Logo */}
            <div className="absolute -top-6 left-1/2 transform -translate-x-1/2 text-2xl animate-icon-dance" style={{ animationDelay: '0s' }}>🏺</div>
            <div className="absolute top-1/2 -right-6 transform -translate-y-1/2 text-2xl animate-icon-dance" style={{ animationDelay: '0.7s' }}>🎨</div>
            <div className="absolute -bottom-6 right-1/2 transform translate-x-1/2 text-2xl animate-icon-dance" style={{ animationDelay: '1.4s' }}>✂️</div>
            <div className="absolute bottom-1/2 -left-6 transform translate-y-1/2 text-2xl animate-icon-dance" style={{ animationDelay: '2.1s' }}>🧵</div>
          </div>
        </div>

        {/* Brand Name with Spectacular Animation */}
        <div className={`text-center mb-12 transition-all duration-1000 delay-300 ${showContent ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-12'}`}>
          <h1 className="text-7xl md:text-8xl font-black text-gray-800 mb-6 tracking-wider">
            {'Kala AI'.split('').map((letter, index) => (
              <span
                key={index}
                className={`inline-block animate-letter-spectacular ${letter === ' ' ? 'w-8' : ''}`}
                style={{
                  animationDelay: `${0.5 + index * 0.15}s`,
                  animationFillMode: 'both'
                }}
              >
                {letter === ' ' ? '\u00A0' : letter}
              </span>
            ))}
          </h1>
          
          {/* Subtitle with Shimmer */}
          <div className="text-2xl font-bold">
            <span className="animate-text-rainbow bg-gradient-to-r from-orange-500 via-pink-500 via-purple-500 to-blue-500 bg-clip-text text-transparent">
              स्वदेशी कारीगर मंच
            </span>
          </div>
          
          <p className="text-lg text-gray-600 font-medium mt-2 animate-fade-in-up" style={{ animationDelay: '1.5s', animationFillMode: 'both' }}>
            AI-Powered Local Artisan Marketplace
          </p>
        </div>

        {/* Dynamic Text with Typewriter Effect */}
        <div className={`mb-16 h-16 transition-all duration-700 delay-500 ${showContent ? 'opacity-100' : 'opacity-0'}`}>
          <p className="text-2xl text-gray-700 font-semibold text-center">
            <span className="animate-typewriter-glow">
              {texts[textIndex]}
            </span>
            <span className="animate-cursor-blink text-orange-500 ml-2 text-3xl">|</span>
          </p>
        </div>

        {/* Feature Cards with Pop Animation */}
        <div className={`flex justify-center space-x-8 mb-16 transition-all duration-700 delay-700 ${showContent ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}>
          {[
            { icon: '🏠', label: 'Local', color: 'from-green-400 to-blue-500' },
            { icon: '✨', label: 'Authentic', color: 'from-yellow-400 to-orange-500' },
            { icon: '🤖', label: 'AI-Powered', color: 'from-purple-400 to-pink-500' }
          ].map((item, index) => (
            <div
              key={index}
              className="flex flex-col items-center animate-card-pop"
              style={{ animationDelay: `${1 + index * 0.2}s`, animationFillMode: 'both' }}
            >
              <div className={`w-16 h-16 bg-gradient-to-br ${item.color} rounded-2xl flex items-center justify-center shadow-lg mb-3 animate-icon-hover transform hover:scale-110 transition-transform duration-300`}>
                <span className="text-3xl animate-icon-wiggle">{item.icon}</span>
              </div>
              <span className="text-sm text-gray-700 font-semibold tracking-wide">{item.label}</span>
            </div>
          ))}
        </div>

        {/* Bottom Loading Animation */}
        <div className={`flex justify-center space-x-2 transition-all duration-700 delay-1000 ${showContent ? 'opacity-100' : 'opacity-0'}`}>
          {Array.from({ length: 5 }).map((_, i) => (
            <div
              key={i}
              className="w-3 h-3 bg-gradient-to-r from-orange-400 to-pink-500 rounded-full animate-dot-wave"
              style={{ animationDelay: `${i * 0.2}s` }}
            />
          ))}
        </div>

        {/* Motivational Text */}
        <div className={`mt-8 text-center transition-all duration-700 delay-1200 ${showContent ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-4'}`}>
          <p className="text-lg text-orange-600 font-medium animate-text-glow italic">
            "हर कलाकार की कहानी, आपके घर तक"
          </p>
        </div>
      </div>

      {/* Custom CSS Animations */}
      <style jsx>{`
        @keyframes float-artisan {
          0%, 100% { transform: translateY(0px) rotate(0deg) scale(1); }
          25% { transform: translateY(-15px) rotate(90deg) scale(1.1); }
          50% { transform: translateY(-8px) rotate(180deg) scale(0.9); }
          75% { transform: translateY(-20px) rotate(270deg) scale(1.05); }
        }

        @keyframes spin-elegant {
          from { transform: rotate(0deg); }
          to { transform: rotate(360deg); }
        }

        @keyframes spin-reverse {
          from { transform: rotate(360deg); }
          to { transform: rotate(0deg); }
        }

        @keyframes letter-spectacular {
          0% { 
            opacity: 0; 
            transform: translateY(-100px) rotateX(90deg) rotateZ(180deg) scale(0.5); 
          }
          50% { 
            opacity: 0.8; 
            transform: translateY(20px) rotateX(45deg) rotateZ(90deg) scale(1.2); 
          }
          100% { 
            opacity: 1; 
            transform: translateY(0) rotateX(0deg) rotateZ(0deg) scale(1); 
          }
        }

        @keyframes letter-bounce {
          0%, 20%, 50%, 80%, 100% { transform: translateY(0) scale(1); }
          40% { transform: translateY(-15px) scale(1.2); }
          60% { transform: translateY(-8px) scale(1.1); }
        }

        @keyframes icon-dance {
          0%, 100% { transform: translateY(0px) rotate(0deg); }
          25% { transform: translateY(-10px) rotate(90deg); }
          50% { transform: translateY(-5px) rotate(180deg); }
          75% { transform: translateY(-12px) rotate(270deg); }
        }

        @keyframes text-rainbow {
          0% { background-position: 0% 50%; }
          50% { background-position: 100% 50%; }
          100% { background-position: 0% 50%; }
        }

        @keyframes typewriter-glow {
          0%, 100% { 
            text-shadow: 0 0 5px rgba(249, 115, 22, 0.3);
            transform: scale(1);
          }
          50% { 
            text-shadow: 0 0 20px rgba(249, 115, 22, 0.6);
            transform: scale(1.02);
          }
        }

        @keyframes cursor-blink {
          0%, 50% { opacity: 1; }
          51%, 100% { opacity: 0; }
        }

        @keyframes card-pop {
          0% { 
            opacity: 0; 
            transform: scale(0.3) rotate(180deg) translateY(50px); 
          }
          60% { 
            opacity: 1; 
            transform: scale(1.1) rotate(-10deg) translateY(-10px); 
          }
          100% { 
            opacity: 1; 
            transform: scale(1) rotate(0deg) translateY(0px); 
          }
        }

        @keyframes icon-wiggle {
          0%, 100% { transform: rotate(0deg); }
          25% { transform: rotate(10deg) scale(1.1); }
          75% { transform: rotate(-10deg) scale(0.9); }
        }

        @keyframes dot-wave {
          0%, 60%, 100% { transform: translateY(0px) scale(1); }
          30% { transform: translateY(-15px) scale(1.3); }
        }

        @keyframes glow-pulse {
          0%, 100% { 
            box-shadow: 0 0 20px rgba(249, 115, 22, 0.4);
            transform: scale(1);
          }
          50% { 
            box-shadow: 0 0 40px rgba(249, 115, 22, 0.7);
            transform: scale(1.05);
          }
        }

        @keyframes bounce-soft {
          0%, 20%, 50%, 80%, 100% { transform: translateY(0px); }
          40% { transform: translateY(-8px); }
          60% { transform: translateY(-4px); }
        }

        @keyframes pulse-gentle {
          0%, 100% { transform: scale(1); opacity: 1; }
          50% { transform: scale(1.1); opacity: 0.8; }
        }

        @keyframes fade-in-up {
          0% { opacity: 0; transform: translateY(20px); }
          100% { opacity: 1; transform: translateY(0px); }
        }

        @keyframes text-glow {
          0%, 100% { text-shadow: 0 0 10px rgba(249, 115, 22, 0.3); }
          50% { text-shadow: 0 0 25px rgba(249, 115, 22, 0.6); }
        }

        /* Animation Classes */
        .animate-float-artisan { animation: float-artisan 6s ease-in-out infinite; }
        .animate-spin-elegant { animation: spin-elegant 12s linear infinite; }
        .animate-spin-reverse { animation: spin-reverse 8s linear infinite; }
        .animate-letter-spectacular { animation: letter-spectacular 1s cubic-bezier(0.68, -0.55, 0.265, 1.55); }
        .animate-letter-bounce { animation: letter-bounce 2s ease-in-out infinite; }
        .animate-icon-dance { animation: icon-dance 3s ease-in-out infinite; }
        .animate-text-rainbow { 
          animation: text-rainbow 3s ease infinite;
          background-size: 400% 400%;
        }
        .animate-typewriter-glow { animation: typewriter-glow 2s ease-in-out infinite; }
        .animate-cursor-blink { animation: cursor-blink 1s linear infinite; }
        .animate-card-pop { animation: card-pop 0.8s cubic-bezier(0.68, -0.55, 0.265, 1.55); }
        .animate-icon-wiggle { animation: icon-wiggle 2s ease-in-out infinite; }
        .animate-icon-hover:hover { animation: icon-wiggle 0.5s ease-in-out; }
        .animate-dot-wave { animation: dot-wave 1.5s ease-in-out infinite; }
        .animate-glow-pulse { animation: glow-pulse 3s ease-in-out infinite; }
        .animate-bounce-soft { animation: bounce-soft 2s ease-in-out infinite; }
        .animate-pulse-gentle { animation: pulse-gentle 4s ease-in-out infinite; }
        .animate-fade-in-up { animation: fade-in-up 0.8s ease-out; }
        .animate-text-glow { animation: text-glow 2s ease-in-out infinite; }
      `}</style>
    </div>
  );
};

export default LoadingSplash;
