import React, { useState, useEffect, useRef } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';

const BannerSlider = () => {
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isHovered, setIsHovered] = useState(false);
  const intervalRef = useRef(null);

  const slides = [
    {
      id: 1,
      image: "https://media.istockphoto.com/id/1297409754/photo/a-woman-artisan-making-bamboo-made-baskets-and-other-handicrafts-at-saras-mela-in-kolkata.jpg?s=612x612&w=0&k=20&c=wL733-W2PRMqd5uW6dAC8feWtlUHnGc84QVKa2fgeNI=",
      title: "Blue Pottery Masterpieces",
      subtitle: "Rajasthani Heritage",
      description: "Exquisite handcrafted ceramic art from Jaipur"
    },
    {
      id: 2,
      image: "https://media.istockphoto.com/id/1297412243/photo/a-female-artisan-busy-at-work-inside-saras-mela-fairground-held-at-newtown-kolkata.jpg?s=1024x1024&w=is&k=20&c=NEBrOEKBswYM556QJlC6O9yB2yxyirmyFnbVkDBw64s=",
      title: "Traditional Mojari Collection",
      subtitle: "Handcrafted Footwear",
      description: "Authentic leather shoes with intricate embroidery"
    },
    {
      id: 3,
      image: "https://media.istockphoto.com/id/1281784081/photo/natural-background-beautiful-shot.jpg?s=1024x1024&w=is&k=20&c=On6ptWlFfeZqMO8oQmO3pRdALEBGpg_nj_z01wOAfrQ=",
      title: "Meenakari Jewelry Art",
      subtitle: "Golden Elegance",
      description: "Traditional enamel work on precious metals"
    },
    {
      id: 4,
      image: "https://media.istockphoto.com/id/1303003662/photo/statues-at-the-sri-mahamariamman-temple.jpg?s=1024x1024&w=is&k=20&c=BSWeCt9JEAtu2ShquKhVTkeMP_6yb5zwAhOQLIN6G-Y=",
      title: "Phad Painting Stories",
      subtitle: "Folk Art Tradition",
      description: "Narrative paintings depicting heroic tales"
    },
    {
      id: 5,
      image: "https://media.istockphoto.com/id/2201969917/photo/colorful-camel-accessories-in-pushkar.jpg?s=1024x1024&w=is&k=20&c=yZRmUWVDs_04AbdX5o0GpXn6cRLJIgyNNgs0c3-FLgM=",
      title: "Marble Craft Excellence",
      subtitle: "Stone Artistry",
      description: "Skilled craftsmen creating timeless sculptures"
    },
    {
      id: 6,
      image: "https://media.istockphoto.com/id/1192779750/photo/beads-for-sale-kolkata-india.jpg?s=1024x1024&w=is&k=20&c=Yyaw_iXkYAcGpnqdH4MFeFQM9vqODhqO6-BkJV4uCSc=",
      title: "Wooden Handicrafts",
      subtitle: "Carved Perfection",
      description: "Intricate woodwork by local artisans"
    }
  ];

  useEffect(() => {
    if (!isHovered) {
      intervalRef.current = setInterval(() => {
        setCurrentSlide((prev) => (prev + 1) % slides.length);
      }, 3500);
    }

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [isHovered, slides.length]);

  const nextSlide = () => {
    setCurrentSlide((prev) => (prev + 1) % slides.length);
  };

  const prevSlide = () => {
    setCurrentSlide((prev) => (prev - 1 + slides.length) % slides.length);
  };

  const goToSlide = (index) => {
    setCurrentSlide(index);
  };

  return (
    <div className="px-5 py-2 bg-white h-[500px]">
      <div 
        className="relative w-full h-[400px] mx-auto overflow-hidden rounded-3xl shadow-2xl bg-white group"
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => setIsHovered(false)}
      >
        
        <div className="absolute inset-0 bg-gradient-to-r from-black/20 via-transparent to-black/20 z-10"></div>
        
        <div
          className="flex transition-transform duration-700 ease-out h-full"
          style={{ transform: `translateX(-${currentSlide * 100}%)` }}
        >
          {slides.map((slide, index) => (
            <div key={slide.id} className="min-w-full h-full relative">
              <img
                src={slide.image}
                alt={slide.title}
                className="w-full h-full object-cover"
              />
              
              <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent"></div>
              
              <div className="absolute bottom-0 left-0 right-0 p-8 md:p-12 text-white z-20">
                <div className="max-w-2xl">
                  <h3 className="text-sm md:text-base font-medium text-orange-300 mb-2 tracking-wider uppercase">
                    {slide.subtitle}
                  </h3>
                  <h2 className="text-3xl md:text-5xl font-bold mb-4 leading-tight">
                    {slide.title}
                  </h2>
                  <p className="text-lg md:text-xl text-gray-200 leading-relaxed">
                    {slide.description}
                  </p>
                  <div className="mt-6">
                    <button className="bg-gradient-to-r from-orange-500 to-amber-600 hover:from-orange-600 hover:to-amber-700 text-white px-8 py-3 rounded-full font-semibold transition-all duration-300 transform hover:scale-105 shadow-lg">
                      Explore Collection
                    </button>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>



        <div className="absolute bottom-6 left-1/2 transform -translate-x-1/2 flex space-x-3 z-30">
          {slides.map((_, index) => (
            <button
              key={index}
              onClick={() => goToSlide(index)}
              className={`w-3 h-3 rounded-full transition-all duration-300 ${
                index === currentSlide
                  ? 'bg-white scale-125 shadow-lg'
                  : 'bg-white/50 hover:bg-white/75'
              }`}
            />
          ))}
        </div>

        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-orange-500 via-amber-500 to-yellow-500 z-30">
          <div
            className="h-full bg-white/30 transition-all duration-300"
            style={{
              width: `${((currentSlide + 1) / slides.length) * 100}%`,
            }}
          />
        </div>

        <div className="absolute top-6 right-6 bg-black/20 backdrop-blur-sm text-white px-4 py-2 rounded-full text-sm font-medium z-30">
          {currentSlide + 1} / {slides.length}
        </div>
      </div>
    </div>
  );
};

export default BannerSlider;
