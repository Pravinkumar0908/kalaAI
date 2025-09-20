import React, { useState, useRef, useEffect } from 'react';
import {
  CameraIcon,
  SparklesIcon,
  ArrowPathIcon,
  ArrowDownTrayIcon,
  ShareIcon,
  EyeIcon,
  PaintBrushIcon,
  AdjustmentsHorizontalIcon,
  PhotoIcon,
  MagicWandIcon,
  SwatchIcon,
  SunIcon,
  MoonIcon,
  HeartIcon,
  FireIcon,
  StarIcon,
  GlobeAltIcon,
  CalendarIcon,
  ClockIcon,
  UserCircleIcon,
  HashtagIcon,
  LanguageIcon,
  DevicePhoneMobileIcon,
  ComputerDesktopIcon,
  RectangleStackIcon,
  BoltIcon,
  BeakerIcon,
  WrenchScrewdriverIcon,
  CursorArrowRaysIcon,
  CheckBadgeIcon
} from '@heroicons/react/24/outline';

const PostGenerator = ({ isDarkMode, setIsDarkMode }) => {
  // Core States
  const [image, setImage] = useState(null);
  const [caption, setCaption] = useState('');
  const [craftType, setCraftType] = useState('');
  const [artisanName, setArtisanName] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [currentStep, setCurrentStep] = useState(1);
  
  // Advanced Features States
  const [selectedTemplate, setSelectedTemplate] = useState('minimal');
  const [selectedLanguage, setSelectedLanguage] = useState('bilingual');
  const [selectedMood, setSelectedMood] = useState('professional');
  const [customHashtags, setCustomHashtags] = useState('');
  const [selectedColors, setSelectedColors] = useState('vibrant');
  const [logoPosition, setLogoPosition] = useState('bottom-right');
  const [postSize, setPostSize] = useState('square');
  const [addBranding, setAddBranding] = useState(true);
  const [schedulePost, setSchedulePost] = useState(false);
  const [scheduledTime, setScheduledTime] = useState('');
  const [aiEnhance, setAiEnhance] = useState(true);
  const [generateMultiple, setGenerateMultiple] = useState(false);
  const [generatedPosts, setGeneratedPosts] = useState([]);
  const [activeFilter, setActiveFilter] = useState('none');
  const [backgroundPattern, setBackgroundPattern] = useState('none');
  const [textAnimation, setTextAnimation] = useState('fade');
  
  // Analytics States
  const [postViews, setPostViews] = useState(0);
  const [engagementRate, setEngagementRate] = useState(0);
  const [generationHistory, setGenerationHistory] = useState([]);

  // Refs
  const fileInputRef = useRef(null);
  const canvasRef = useRef(null);
  const previewRef = useRef(null);

  // Templates Data
  const templates = {
    minimal: { name: 'Minimal', icon: '🎯', color: 'bg-gray-100' },
    vintage: { name: 'Vintage', icon: '📜', color: 'bg-amber-100' },
    modern: { name: 'Modern', icon: '✨', color: 'bg-blue-100' },
    artistic: { name: 'Artistic', icon: '🎨', color: 'bg-purple-100' },
    festive: { name: 'Festive', icon: '🎉', color: 'bg-pink-100' },
    royal: { name: 'Royal', icon: '👑', color: 'bg-yellow-100' },
    nature: { name: 'Nature', icon: '🌿', color: 'bg-green-100' },
    cultural: { name: 'Cultural', icon: '🏛️', color: 'bg-red-100' }
  };

  const moods = {
    professional: { name: 'Professional', emoji: '💼', tone: 'formal' },
    friendly: { name: 'Friendly', emoji: '😊', tone: 'casual' },
    inspiring: { name: 'Inspiring', emoji: '🌟', tone: 'motivational' },
    traditional: { name: 'Traditional', emoji: '🏺', tone: 'cultural' },
    modern: { name: 'Modern', emoji: '🚀', tone: 'trendy' },
    storytelling: { name: 'Storytelling', emoji: '📚', tone: 'narrative' }
  };

  const filters = {
    none: { name: 'Original', preview: 'filter-none' },
    warm: { name: 'Warm', preview: 'sepia-25 saturate-125' },
    cool: { name: 'Cool', preview: 'hue-rotate-180 saturate-110' },
    vintage: { name: 'Vintage', preview: 'sepia-50 contrast-125' },
    dramatic: { name: 'Dramatic', preview: 'contrast-150 saturate-125' },
    soft: { name: 'Soft', preview: 'blur-sm brightness-110' }
  };

  // Enhanced Caption Generation
  const generateEnhancedCaption = async (craftType, artisanName, mood, language) => {
    setIsGenerating(true);
    
    // Simulate AI processing
    await new Promise(resolve => setTimeout(resolve, 2500));

    const craftCaptions = {
      pottery: {
        hindi: `🏺 मिट्टी से जन्मी कलाकृति | जब हाथों की जादूगरी मिट्टी को जीवन देती है`,
        english: `🏺 Born from Earth, Shaped by Hands | Where clay meets creativity`,
        bilingual: `🏺 मिट्टी से जन्मी कलाकृति | Born from Earth, Shaped by Hands\n✨ जब हाथों की जादूगरी मिट्टी को जीवन देती है`
      },
      textile: {
        hindi: `🧵 धागों में बुनी कहानियाँ | पारंपरिक बुनाई की अद्भुत कलाकृति`,
        english: `🧵 Stories Woven in Threads | Traditional weaving at its finest`,
        bilingual: `🧵 धागों में बुनी कहानियाँ | Stories Woven in Threads\n✨ पारंपरिक बुनाई की अद्भुत कलाकृति`
      },
      jewelry: {
        hindi: `💍 हस्तनिर्मित आभूषण | जहाँ कलाकारी मिलती है सुंदरता से`,
        english: `💍 Handcrafted Elegance | Where artistry meets beauty`,
        bilingual: `💍 हस्तनिर्मित आभूषण | Handcrafted Elegance\n✨ जहाँ कलाकारी मिलती है सुंदरता से`
      },
      woodwork: {
        hindi: `🪵 लकड़ी की आत्मा | प्राकृतिक सुंदरता का कलात्मक रूप`,
        english: `🪵 Soul of Wood | Nature's beauty carved by skilled hands`,
        bilingual: `🪵 लकड़ी की आत्मा | Soul of Wood\n✨ प्राकृतिक सुंदरता का कलात्मक रूप`
      },
      metalwork: {
        hindi: `⚒️ धातु की कलाकृति | जहाँ आग और हथौड़े से जन्मती है कला`,
        english: `⚒️ Forged with Passion | Where fire and hammer create art`,
        bilingual: `⚒️ धातु की कलाकृति | Forged with Passion\n✨ जहाँ आग और हथौड़े से जन्मती है कला`
      }
    };

    const moodSuffixes = {
      professional: `\n\n🏆 Quality Assured | गुणवत्ता की गारंटी\n📍 Rajasthan, India\n🛒 Order Now | अभी ऑर्डर करें`,
      friendly: `\n\n😊 Made with Love | प्रेम से निर्मित\n💝 Perfect Gift | आदर्श उपहार\n📲 DM for Orders`,
      inspiring: `\n\n🌟 Every piece tells a story | हर टुकड़ा एक कहानी कहता है\n💫 Supporting Local Artisans | स्थानीय कारीगरों का समर्थन\n🎯 Authentic Craftsmanship`,
      traditional: `\n\n🏛️ Centuries of Tradition | सदियों की परंपरा\n🎨 Heritage Craft | विरासती शिल्प\n📿 Cultural Pride | सांस्कृतिक गौरव`,
      modern: `\n\n🚀 Traditional meets Modern | पारंपरिक मिलता है आधुनिक से\n✨ Contemporary Design | समकालीन डिज़ाइन\n🌐 Global Appeal`,
      storytelling: `\n\n📚 Behind every creation lies passion...\nहर रचना के पीछे है जुनून...\n🎭 Art that speaks | कला जो बोलती है`
    };

    const baseCaptions = craftCaptions[craftType] || craftCaptions.pottery;
    const baseCaption = baseCaptions[language] || baseCaptions.bilingual;
    const moodSuffix = moodSuffixes[mood] || moodSuffixes.professional;
    
    const artisanCredit = artisanName ? 
      `\n\n👨‍🎨 Artisan: ${artisanName} | कारीगर: ${artisanName}` : 
      `\n\n👨‍🎨 By Local Artisan | स्थानीय कारीगर द्वारा निर्मित`;

    const hashtags = generateHashtags(craftType, mood);
    
    const finalCaption = `${baseCaption}${artisanCredit}${moodSuffix}\n\n${hashtags}`;
    
    setCaption(finalCaption);
    setIsGenerating(false);
    
    // Add to history
    const newEntry = {
      id: Date.now(),
      caption: finalCaption,
      craftType,
      artisanName,
      mood,
      language,
      timestamp: new Date(),
      template: selectedTemplate
    };
    
    setGenerationHistory(prev => [newEntry, ...prev.slice(0, 9)]);
  };

  const generateHashtags = (craftType, mood) => {
    const baseHashtags = [
      '#HandmadeInIndia', '#RajasthaniCraft', '#LocalArtisan', '#हस्तशिल्प', 
      '#MadeInRajasthan', '#TraditionalCraft', '#ArtisanMade', '#CraftLove'
    ];
    
    const craftHashtags = {
      pottery: ['#Pottery', '#मिट्टीकेबर्तन', '#CeramicArt', '#ClayWork'],
      textile: ['#Textile', '#बुनाई', '#Weaving', '#FabricArt'],
      jewelry: ['#Jewelry', '#आभूषण', '#HandmadeJewelry', '#CraftedJewels'],
      woodwork: ['#Woodwork', '#लकड़ीकाकाम', '#WoodCarving', '#WoodArt'],
      metalwork: ['#Metalwork', '#धातुकला', '#MetalCraft', '#ForgedArt']
    };
    
    const moodHashtags = {
      professional: ['#QualityCraft', '#PremiumHandmade', '#ArtisanQuality'],
      friendly: ['#MadeWithLove', '#CraftWithHeart', '#FriendlyCrafts'],
      inspiring: ['#InspiringArt', '#ArtisanStory', '#CraftInspiration'],
      traditional: ['#Heritage', '#Traditional', '#CulturalCraft'],
      modern: ['#ModernCraft', '#ContemporaryArt', '#TrendyCrafts'],
      storytelling: ['#ArtStory', '#CraftTale', '#ArtisanJourney']
    };
    
    const selectedCraftTags = craftHashtags[craftType] || [];
    const selectedMoodTags = moodHashtags[mood] || [];
    
    return [...baseHashtags, ...selectedCraftTags, ...selectedMoodTags]
      .slice(0, 15)
      .join(' ');
  };

  const handleImageUpload = (e) => {
    const file = e.target.files[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        setImage(e.target.result);
        setCurrentStep(2);
        // Simulate analytics
        setPostViews(prev => prev + Math.floor(Math.random() * 50) + 10);
      };
      reader.readAsDataURL(file);
    }
  };

  const generateMultiplePosts = async () => {
    setIsGenerating(true);
    const posts = [];
    
    for (let i = 0; i < 4; i++) {
      const randomTemplate = Object.keys(templates)[Math.floor(Math.random() * Object.keys(templates).length)];
      const randomMood = Object.keys(moods)[Math.floor(Math.random() * Object.keys(moods).length)];
      
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      const post = {
        id: Date.now() + i,
        template: randomTemplate,
        mood: randomMood,
        caption: await generateEnhancedCaption(craftType, artisanName, randomMood, selectedLanguage),
        engagement: Math.floor(Math.random() * 95) + 5
      };
      
      posts.push(post);
    }
    
    setGeneratedPosts(posts);
    setIsGenerating(false);
    setCurrentStep(4);
  };

  const downloadPost = async () => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    const img = new Image();
    
    img.onload = () => {
      const size = postSize === 'square' ? 1080 : postSize === 'portrait' ? 1350 : 1080;
      canvas.width = 1080;
      canvas.height = size;
      
      // Apply background pattern
      if (backgroundPattern !== 'none') {
        ctx.fillStyle = getPatternStyle(backgroundPattern);
        ctx.fillRect(0, 0, 1080, size);
      }
      
      // Draw main image with filter effects
      ctx.filter = getFilterStyle(activeFilter);
      ctx.drawImage(img, 0, 0, 1080, 800);
      ctx.filter = 'none';
      
      // Add gradient overlay
      const gradient = ctx.createLinearGradient(0, 600, 0, size);
      gradient.addColorStop(0, 'rgba(0,0,0,0)');
      gradient.addColorStop(1, 'rgba(0,0,0,0.7)');
      ctx.fillStyle = gradient;
      ctx.fillRect(0, 600, 1080, size - 600);
      
      // Add branding and text
      if (addBranding) {
        addBrandingToCanvas(ctx, size);
      }
      
      // Download
      const link = document.createElement('a');
      link.download = `artisan-post-${Date.now()}.png`;
      link.href = canvas.toDataURL('image/png', 1.0);
      link.click();
      
      // Update analytics
      setEngagementRate(prev => prev + 0.5);
    };
    
    img.src = image;
  };

  const getPatternStyle = (pattern) => {
    const patterns = {
      dots: '#f0f0f0',
      stripes: '#f5f5f5',
      gradient: 'linear-gradient(45deg, #667eea, #764ba2)'
    };
    return patterns[pattern] || '#ffffff';
  };

  const getFilterStyle = (filter) => {
    const filters = {
      warm: 'sepia(0.25) saturate(1.25)',
      cool: 'hue-rotate(180deg) saturate(1.1)',
      vintage: 'sepia(0.5) contrast(1.25)',
      dramatic: 'contrast(1.5) saturate(1.25)',
      soft: 'blur(0.5px) brightness(1.1)'
    };
    return filters[filter] || 'none';
  };

  const addBrandingToCanvas = (ctx, canvasHeight) => {
    // Brand colors based on selected color scheme
    const colors = {
      vibrant: ['#FF6B6B', '#4ECDC4'],
      royal: ['#6C63FF', '#FF6B9D'],
      nature: ['#2ECC71', '#27AE60'],
      sunset: ['#FF8A65', '#FF7043']
    };
    
    const [primary, secondary] = colors[selectedColors] || colors.vibrant;
    
    // Logo area
    ctx.fillStyle = primary;
    ctx.fillRect(0, canvasHeight - 120, 1080, 120);
    
    // Text styling
    ctx.fillStyle = 'white';
    ctx.font = 'bold 36px Arial, sans-serif';
    ctx.fillText('राजस्थानी हस्तशिल्प', 40, canvasHeight - 70);
    
    ctx.font = '24px Arial, sans-serif';
    ctx.fillText('Rajasthani Handicrafts', 40, canvasHeight - 35);
    
    // Artisan name
    if (artisanName) {
      ctx.font = '20px Arial, sans-serif';
      ctx.fillStyle = secondary;
      ctx.fillText(`By: ${artisanName}`, 600, canvasHeight - 70);
    }
    
    // QR code placeholder (would integrate with QR generation)
    ctx.fillStyle = 'white';
    ctx.fillRect(920, canvasHeight - 100, 80, 80);
    ctx.fillStyle = primary;
    ctx.font = 'bold 12px Arial';
    ctx.fillText('QR', 950, canvasHeight - 55);
  };

  return (
    <div className={`${isDarkMode ? 'bg-gray-900' : 'bg-gradient-to-br from-blue-50 via-purple-50 to-pink-50'} min-h-screen transition-all duration-500`}>
      {/* Enhanced Header with Mode Toggle */}
      <div className="sticky top-0 z-50 backdrop-blur-md bg-white/75 dark:bg-gray-800/75 border-b border-gray-200 dark:border-gray-700">
      </div>

      <div className="max-w-7xl mx-auto px-6 py-8">
        {/* Progress Steps */}
        <div className="mb-8">
          <div className="flex items-center justify-center space-x-4">
            {[1, 2, 3, 4].map((step) => (
              <div key={step} className="flex items-center">
                <div className={`w-10 h-10 rounded-full flex items-center justify-center font-bold transition-all duration-300 ${
                  currentStep >= step 
                    ? 'bg-purple-600 text-white shadow-lg' 
                    : isDarkMode 
                      ? 'bg-gray-700 text-gray-400' 
                      : 'bg-gray-200 text-gray-500'
                }`}>
                  {currentStep > step ? <CheckBadgeIcon className="w-6 h-6" /> : step}
                </div>
                {step < 4 && (
                  <div className={`w-16 h-1 mx-2 rounded ${
                    currentStep > step ? 'bg-purple-600' : isDarkMode ? 'bg-gray-700' : 'bg-gray-200'
                  }`} />
                )}
              </div>
            ))}
          </div>
          
          <div className="text-center mt-4">
            <p className={`text-sm ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>
              {currentStep === 1 && 'Upload your craft image'}
              {currentStep === 2 && 'Customize your post'}
              {currentStep === 3 && 'Generate AI content'}
              {currentStep === 4 && 'Download & share'}
            </p>
          </div>
        </div>

        <div className="grid lg:grid-cols-3 gap-8">
          {/* Left Panel - Controls */}
          <div className="lg:col-span-1 space-y-6">
            {/* Upload Section */}
            <div className={`${isDarkMode ? 'bg-gray-800' : 'bg-white'} rounded-2xl p-6 shadow-xl border border-gray-100 dark:border-gray-700`}>
              <div className="flex items-center space-x-2 mb-4">
                <PhotoIcon className="w-5 h-5 text-purple-600" />
                <h3 className={`font-semibold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                  Upload Craft Image
                </h3>
              </div>
              
              <div 
                onClick={() => fileInputRef.current?.click()}
                className={`border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-all duration-300 ${
                  image 
                    ? 'border-purple-300 bg-purple-50 dark:bg-purple-900/20' 
                    : isDarkMode 
                      ? 'border-gray-600 hover:border-purple-500 bg-gray-700/30' 
                      : 'border-gray-300 hover:border-purple-400 bg-gray-50'
                }`}
              >
                {image ? (
                  <div className="relative">
                    <img src={image} alt="Upload" className="max-h-40 mx-auto rounded-lg shadow-lg" />
                    <div className="absolute inset-0 bg-black/20 rounded-lg opacity-0 hover:opacity-100 transition-opacity duration-200 flex items-center justify-center">
                      <CursorArrowRaysIcon className="w-6 h-6 text-white" />
                    </div>
                  </div>
                ) : (
                  <div>
                    <CameraIcon className="w-12 h-12 mx-auto text-gray-400 mb-4" />
                    <p className={`font-medium ${isDarkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                      Click to upload craft image
                    </p>
                    <p className="text-sm text-gray-500 mt-1">
                      Supports JPG, PNG up to 10MB
                    </p>
                  </div>
                )}
              </div>
              
              <input
                ref={fileInputRef}
                type="file"
                accept="image/*"
                onChange={handleImageUpload}
                className="hidden"
              />
            </div>

            {/* Artisan Details */}
            {currentStep >= 2 && (
              <div className={`${isDarkMode ? 'bg-gray-800' : 'bg-white'} rounded-2xl p-6 shadow-xl border border-gray-100 dark:border-gray-700 transform transition-all duration-500 ${currentStep >= 2 ? 'translate-y-0 opacity-100' : 'translate-y-4 opacity-0'}`}>
                <div className="flex items-center space-x-2 mb-4">
                  <UserCircleIcon className="w-5 h-5 text-blue-600" />
                  <h3 className={`font-semibold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                    Artisan Information
                  </h3>
                </div>
                
                <div className="space-y-4">
                  <div>
                    <label className={`block text-sm font-medium mb-2 ${isDarkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                      कारीगर का नाम (Artisan Name)
                    </label>
                    <input
                      type="text"
                      value={artisanName}
                      onChange={(e) => setArtisanName(e.target.value)}
                      placeholder="राम सिंह / Ram Singh"
                      className={`w-full p-3 rounded-xl border focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-200 ${
                        isDarkMode 
                          ? 'bg-gray-700 border-gray-600 text-white placeholder-gray-400' 
                          : 'bg-white border-gray-300 text-gray-900'
                      }`}
                    />
                  </div>

                  <div>
                    <label className={`block text-sm font-medium mb-2 ${isDarkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                      शिल्प का प्रकार (Craft Type)
                    </label>
                    <select
                      value={craftType}
                      onChange={(e) => setCraftType(e.target.value)}
                      className={`w-full p-3 rounded-xl border focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-200 ${
                        isDarkMode 
                          ? 'bg-gray-700 border-gray-600 text-white' 
                          : 'bg-white border-gray-300 text-gray-900'
                      }`}
                    >
                      <option value="">शिल्प चुनें / Select Craft</option>
                      <option value="pottery">🏺 मिट्टी के बर्तन / Pottery</option>
                      <option value="textile">🧵 वस्त्र / Textile</option>
                      <option value="jewelry">💍 आभूषण / Jewelry</option>
                      <option value="woodwork">🪵 लकड़ी का काम / Woodwork</option>
                      <option value="metalwork">⚒️ धातु का काम / Metalwork</option>
                    </select>
                  </div>
                </div>
              </div>
            )}

            {/* Advanced Customization */}
            {currentStep >= 2 && (
              <div className={`${isDarkMode ? 'bg-gray-800' : 'bg-white'} rounded-2xl p-6 shadow-xl border border-gray-100 dark:border-gray-700 transform transition-all duration-700 ${currentStep >= 2 ? 'translate-y-0 opacity-100' : 'translate-y-4 opacity-0'}`}>
                <div className="flex items-center space-x-2 mb-4">
                  <AdjustmentsHorizontalIcon className="w-5 h-5 text-green-600" />
                  <h3 className={`font-semibold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                    Advanced Customization
                  </h3>
                </div>
                
                <div className="space-y-6">
                  {/* Template Selection */}
                  <div>
                    <label className={`block text-sm font-medium mb-3 ${isDarkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                      Post Template
                    </label>
                    <div className="grid grid-cols-2 gap-2">
                      {Object.entries(templates).slice(0, 4).map(([key, template]) => (
                        <button
                          key={key}
                          onClick={() => setSelectedTemplate(key)}
                          className={`p-3 rounded-lg text-center transition-all duration-200 ${
                            selectedTemplate === key
                              ? 'bg-purple-600 text-white shadow-lg scale-105'
                              : isDarkMode
                                ? 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                          }`}
                        >
                          <div className="text-lg mb-1">{template.icon}</div>
                          <div className="text-xs font-medium">{template.name}</div>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Mood Selection */}
                  <div>
                    <label className={`block text-sm font-medium mb-3 ${isDarkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                      Content Mood
                    </label>
                    <div className="space-y-2">
                      {Object.entries(moods).slice(0, 3).map(([key, mood]) => (
                        <button
                          key={key}
                          onClick={() => setSelectedMood(key)}
                          className={`w-full p-3 rounded-lg text-left transition-all duration-200 flex items-center space-x-3 ${
                            selectedMood === key
                              ? 'bg-blue-600 text-white shadow-lg'
                              : isDarkMode
                                ? 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                          }`}
                        >
                          <span className="text-lg">{mood.emoji}</span>
                          <div>
                            <div className="font-medium">{mood.name}</div>
                            <div className="text-xs opacity-75">{mood.tone}</div>
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Language Selection */}
                  <div>
                    <label className={`block text-sm font-medium mb-2 ${isDarkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                      Language / भाषा
                    </label>
                    <select
                      value={selectedLanguage}
                      onChange={(e) => setSelectedLanguage(e.target.value)}
                      className={`w-full p-3 rounded-xl border transition-all duration-200 ${
                        isDarkMode 
                          ? 'bg-gray-700 border-gray-600 text-white' 
                          : 'bg-white border-gray-300 text-gray-900'
                      }`}
                    >
                      <option value="bilingual">🌐 Hindi + English</option>
                      <option value="hindi">🇮🇳 Hindi Only</option>
                      <option value="english">🇬🇧 English Only</option>
                    </select>
                  </div>
                </div>
              </div>
            )}

            {/* Generate Button */}
            {currentStep >= 2 && image && craftType && (
              <div className="space-y-3">
                <button
                  onClick={() => {
                    generateEnhancedCaption(craftType, artisanName, selectedMood, selectedLanguage);
                    setCurrentStep(3);
                  }}
                  disabled={isGenerating}
                  className="w-full bg-gradient-to-r from-purple-600 via-blue-600 to-purple-600 bg-size-200 bg-pos-0 hover:bg-pos-100 text-white font-bold py-4 px-6 rounded-xl transition-all duration-500 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center space-x-3 shadow-xl hover:shadow-2xl hover:scale-105"
                >
                  {isGenerating ? (
                    <>
                      <ArrowPathIcon className="w-5 h-5 animate-spin" />
                      <span>AI Magic Working... ✨</span>
                    </>
                  ) : (
                    <>
                      <SparklesIcon className="w-5 h-5" />
                      <span>Generate AI Post</span>
                    </>
                  )}
                </button>

                <button
                  onClick={() => {
                    setGenerateMultiple(true);
                    generateMultiplePosts();
                  }}
                  disabled={isGenerating}
                  className={`w-full font-semibold py-3 px-6 rounded-xl transition-all duration-300 disabled:opacity-50 flex items-center justify-center space-x-2 ${
                    isDarkMode
                      ? 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                      : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                  }`}
                >
                  <RectangleStackIcon className="w-4 h-4" />
                  <span>Generate 4 Variations</span>
                </button>
              </div>
            )}
          </div>

          {/* Middle Panel - Preview */}
          <div className="lg:col-span-1">
            <div className={`${isDarkMode ? 'bg-gray-800' : 'bg-white'} rounded-2xl p-6 shadow-xl border border-gray-100 dark:border-gray-700 sticky top-24`}>
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center space-x-2">
                  <EyeIcon className="w-5 h-5 text-pink-600" />
                  <h3 className={`font-semibold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                    Live Preview
                  </h3>
                </div>
                
                <div className="flex items-center space-x-2">
                  <button
                    onClick={() => setPostSize(postSize === 'square' ? 'portrait' : 'square')}
                    className={`p-2 rounded-lg transition-colors ${
                      isDarkMode ? 'hover:bg-gray-700' : 'hover:bg-gray-100'
                    }`}
                  >
                    {postSize === 'square' ? 
                      <DevicePhoneMobileIcon className="w-4 h-4" /> : 
                      <ComputerDesktopIcon className="w-4 h-4" />
                    }
                  </button>
                </div>
              </div>
              
              {/* Instagram Style Preview */}
              <div className={`rounded-2xl shadow-xl overflow-hidden max-w-sm mx-auto ${
                isDarkMode ? 'bg-gray-900' : 'bg-white'
              }`}>
                {/* Header */}
                <div className={`p-4 border-b flex items-center space-x-3 ${
                  isDarkMode ? 'border-gray-700' : 'border-gray-200'
                }`}>
                  <div className="w-10 h-10 bg-gradient-to-br from-pink-400 via-purple-500 to-blue-500 rounded-full p-0.5">
                    <div className={`w-full h-full rounded-full ${isDarkMode ? 'bg-gray-900' : 'bg-white'} flex items-center justify-center`}>
                      <UserCircleIcon className="w-6 h-6 text-purple-500" />
                    </div>
                  </div>
                  <div>
                    <p className={`font-semibold text-sm ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                      {artisanName || 'Local Artisan'}
                    </p>
                    <p className="text-xs text-gray-500">राजस्थान, भारत • 2m</p>
                  </div>
                  <div className="ml-auto">
                    <div className="w-1 h-6 bg-gray-400 rounded-full"></div>
                  </div>
                </div>

                {/* Image with Effects */}
                <div className={`aspect-square relative overflow-hidden ${
                  isDarkMode ? 'bg-gray-800' : 'bg-gray-100'
                }`}>
                  {image ? (
                    <div className="relative w-full h-full">
                      <img 
                        src={image} 
                        alt="Post" 
                        className={`w-full h-full object-cover transition-all duration-300 ${
                          activeFilter !== 'none' ? `filter ${filters[activeFilter]?.preview}` : ''
                        }`} 
                      />
                      
                      {/* Overlay Effects */}
                      {backgroundPattern !== 'none' && (
                        <div className="absolute inset-0 opacity-20 mix-blend-overlay">
                          <div className={`w-full h-full ${
                            backgroundPattern === 'dots' ? 'bg-dots' :
                            backgroundPattern === 'stripes' ? 'bg-stripes' : ''
                          }`}></div>
                        </div>
                      )}
                      
                      {/* Template specific overlays */}
                      {selectedTemplate !== 'minimal' && (
                        <div className={`absolute inset-0 ${templates[selectedTemplate]?.color} opacity-10`}></div>
                      )}
                      
                      {/* Branding */}
                      {addBranding && (
                        <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/70 to-transparent p-4">
                          <div className="text-white">
                            <p className="font-bold text-sm">राजस्थानी हस्तशिल्प</p>
                            <p className="text-xs opacity-90">Rajasthani Handicrafts</p>
                          </div>
                        </div>
                      )}
                    </div>
                  ) : (
                    <div className="w-full h-full flex items-center justify-center">
                      <div className="text-center">
                        <PhotoIcon className="w-16 h-16 text-gray-400 mx-auto mb-2" />
                        <p className="text-gray-500 text-sm">Upload image to preview</p>
                      </div>
                    </div>
                  )}
                </div>

                {/* Action Icons */}
                <div className={`p-4 border-b ${isDarkMode ? 'border-gray-700' : 'border-gray-200'}`}>
                  <div className="flex items-center space-x-4">
                    <HeartIcon className="w-6 h-6 text-red-500 hover:scale-110 transition-transform cursor-pointer" />
                    <ShareIcon className="w-6 h-6 text-gray-600 hover:scale-110 transition-transform cursor-pointer" />
                    <ArrowDownTrayIcon className="w-6 h-6 text-gray-600 hover:scale-110 transition-transform cursor-pointer" />
                    <div className="ml-auto">
                      <div className="w-5 h-5 border-2 border-gray-600 rounded"></div>
                    </div>
                  </div>
                  
                  <div className="mt-2">
                    <p className="text-sm font-semibold">
                      {Math.floor(Math.random() * 500) + 100} likes
                    </p>
                  </div>
                </div>

                {/* Caption Preview */}
                <div className="p-4 max-h-32 overflow-y-auto">
                  {caption ? (
                    <div>
                      <span className={`font-semibold text-sm ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                        {artisanName || 'local_artisan'}{' '}
                      </span>
                      <span className={`text-sm ${isDarkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                        {caption.substring(0, 100)}...
                      </span>
                    </div>
                  ) : (
                    <p className="text-gray-500 text-sm">Generate caption to see preview...</p>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Right Panel - Advanced Options & Output */}
          <div className="lg:col-span-1 space-y-6">
            {/* Visual Effects */}
            {currentStep >= 2 && (
              <div className={`${isDarkMode ? 'bg-gray-800' : 'bg-white'} rounded-2xl p-6 shadow-xl border border-gray-100 dark:border-gray-700`}>
                <div className="flex items-center space-x-2 mb-4">
                  <SwatchIcon className="w-5 h-5 text-indigo-600" />
                  <h3 className={`font-semibold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                    Visual Effects
                  </h3>
                </div>
                
                <div className="space-y-4">
                  {/* Filters */}
                  <div>
                    <label className={`block text-sm font-medium mb-2 ${isDarkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                      Image Filter
                    </label>
                    <div className="grid grid-cols-3 gap-2">
                      {Object.entries(filters).slice(0, 6).map(([key, filter]) => (
                        <button
                          key={key}
                          onClick={() => setActiveFilter(key)}
                          className={`p-2 rounded-lg text-xs transition-all duration-200 ${
                            activeFilter === key
                              ? 'bg-indigo-600 text-white shadow-lg'
                              : isDarkMode
                                ? 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                          }`}
                        >
                          {filter.name}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Color Schemes */}
                  <div>
                    <label className={`block text-sm font-medium mb-2 ${isDarkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                      Brand Colors
                    </label>
                    <div className="flex space-x-2">
                      {[
                        { key: 'vibrant', colors: ['bg-red-500', 'bg-blue-500'] },
                        { key: 'royal', colors: ['bg-purple-500', 'bg-pink-500'] },
                        { key: 'nature', colors: ['bg-green-500', 'bg-emerald-500'] },
                        { key: 'sunset', colors: ['bg-orange-500', 'bg-red-500'] }
                      ].map(({ key, colors }) => (
                        <button
                          key={key}
                          onClick={() => setSelectedColors(key)}
                          className={`p-2 rounded-lg border-2 transition-all ${
                            selectedColors === key ? 'border-gray-800 dark:border-white' : 'border-transparent'
                          }`}
                        >
                          <div className="flex space-x-1">
                            {colors.map((color, i) => (
                              <div key={i} className={`w-4 h-4 rounded-full ${color}`}></div>
                            ))}
                          </div>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Toggle Options */}
                  <div className="space-y-3">
                    <label className="flex items-center space-x-3 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={addBranding}
                        onChange={(e) => setAddBranding(e.target.checked)}
                        className="w-4 h-4 text-purple-600 rounded"
                      />
                      <span className={`text-sm ${isDarkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                        Add Branding
                      </span>
                    </label>
                    
                    <label className="flex items-center space-x-3 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={aiEnhance}
                        onChange={(e) => setAiEnhance(e.target.checked)}
                        className="w-4 h-4 text-purple-600 rounded"
                      />
                      <span className={`text-sm ${isDarkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                        AI Enhancement
                      </span>
                    </label>
                  </div>
                </div>
              </div>
            )}

            {/* Generated Content */}
            {currentStep >= 3 && caption && (
              <div className={`${isDarkMode ? 'bg-gray-800' : 'bg-white'} rounded-2xl p-6 shadow-xl border border-gray-100 dark:border-gray-700 transform transition-all duration-500`}>
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center space-x-2">
                    <BeakerIcon className="w-5 h-5 text-emerald-600" />
                    <h3 className={`font-semibold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                      Generated Content
                    </h3>
                  </div>
                  
                  <div className="flex items-center space-x-1">
                    <StarIcon className="w-4 h-4 text-yellow-500" />
                    <span className="text-sm text-yellow-500 font-medium">AI Enhanced</span>
                  </div>
                </div>
                
                <div className="space-y-4">
                  <textarea
                    value={caption}
                    onChange={(e) => setCaption(e.target.value)}
                    placeholder="AI-generated caption will appear here..."
                    rows={6}
                    className={`w-full p-3 rounded-xl border resize-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all duration-200 ${
                      isDarkMode 
                        ? 'bg-gray-700 border-gray-600 text-white placeholder-gray-400' 
                        : 'bg-white border-gray-300 text-gray-900'
                    }`}
                  />
                  
                  <div className="flex items-center justify-between text-sm">
                    <span className={isDarkMode ? 'text-gray-400' : 'text-gray-500'}>
                      {caption.length} characters
                    </span>
                    <div className="flex items-center space-x-2">
                      <HashtagIcon className="w-4 h-4 text-blue-500" />
                      <span className={isDarkMode ? 'text-gray-400' : 'text-gray-500'}>
                        {(caption.match(/#\w+/g) || []).length} hashtags
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Download & Actions */}
            {currentStep >= 3 && image && caption && (
              <div className={`${isDarkMode ? 'bg-gray-800' : 'bg-white'} rounded-2xl p-6 shadow-xl border border-gray-100 dark:border-gray-700`}>
                <div className="flex items-center space-x-2 mb-4">
                  <ArrowDownTrayIcon className="w-5 h-5 text-green-600" />
                  <h3 className={`font-semibold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                    Download & Share
                  </h3>
                </div>
                
                <div className="space-y-3">
                  <button
                    onClick={downloadPost}
                    className="w-full bg-gradient-to-r from-green-500 to-emerald-600 text-white font-bold py-3 px-6 rounded-xl hover:shadow-lg transition-all duration-300 flex items-center justify-center space-x-2"
                  >
                    <ArrowDownTrayIcon className="w-5 h-5" />
                    <span>Download High-Quality Post</span>
                  </button>
                  
                  <div className="grid grid-cols-2 gap-3">
                    <button className={`flex items-center justify-center space-x-2 py-2 px-4 rounded-lg font-medium transition-colors ${
                      isDarkMode ? 'bg-gray-700 text-gray-300 hover:bg-gray-600' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                    }`}>
                      <ShareIcon className="w-4 h-4" />
                      <span>Share</span>
                    </button>
                    
                    <button 
                      onClick={() => setCurrentStep(4)}
                      className={`flex items-center justify-center space-x-2 py-2 px-4 rounded-lg font-medium transition-colors ${
                        isDarkMode ? 'bg-gray-700 text-gray-300 hover:bg-gray-600' : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                      }`}
                    >
                      <ClockIcon className="w-4 h-4" />
                      <span>Schedule</span>
                    </button>
                  </div>
                </div>
                
                {/* Quick Stats */}
                <div className="mt-6 pt-4 border-t border-gray-200 dark:border-gray-700">
                  <div className="grid grid-cols-3 gap-4 text-center">
                    <div>
                      <div className={`text-lg font-bold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                        {generationHistory.length}
                      </div>
                      <div className="text-xs text-gray-500">Posts Created</div>
                    </div>
                    <div>
                      <div className={`text-lg font-bold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                        {Math.round(engagementRate * 10) / 10}%
                      </div>
                      <div className="text-xs text-gray-500">Avg Engagement</div>
                    </div>
                    <div>
                      <div className={`text-lg font-bold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                        {postViews}
                      </div>
                      <div className="text-xs text-gray-500">Total Views</div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Generation History */}
            {generationHistory.length > 0 && (
              <div className={`${isDarkMode ? 'bg-gray-800' : 'bg-white'} rounded-2xl p-6 shadow-xl border border-gray-100 dark:border-gray-700`}>
                <div className="flex items-center space-x-2 mb-4">
                  <ClockIcon className="w-5 h-5 text-gray-600" />
                  <h3 className={`font-semibold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                    Recent Generations
                  </h3>
                </div>
                
                <div className="space-y-3 max-h-64 overflow-y-auto">
                  {generationHistory.slice(0, 5).map((entry) => (
                    <div 
                      key={entry.id}
                      className={`p-3 rounded-lg cursor-pointer transition-all duration-200 hover:scale-105 ${
                        isDarkMode ? 'bg-gray-700 hover:bg-gray-600' : 'bg-gray-50 hover:bg-gray-100'
                      }`}
                      onClick={() => setCaption(entry.caption)}
                    >
                      <div className="flex items-center justify-between">
                        <div>
                          <div className={`font-medium text-sm ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                            {templates[entry.template]?.icon} {entry.craftType} - {moods[entry.mood]?.name}
                          </div>
                          <div className="text-xs text-gray-500">
                            {entry.timestamp.toLocaleTimeString()}
                          </div>
                        </div>
                        <CursorArrowRaysIcon className="w-4 h-4 text-purple-500" />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Multiple Variations Display */}
        {currentStep === 4 && generatedPosts.length > 0 && (
          <div className="mt-12">
            <div className="text-center mb-8">
              <h2 className={`text-2xl font-bold ${isDarkMode ? 'text-white' : 'text-gray-900'} mb-2`}>
                🎨 Generated Variations
              </h2>
              <p className={`${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                Choose your favorite or download all
              </p>
            </div>
            
            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
              {generatedPosts.map((post, index) => (
                <div 
                  key={post.id} 
                  className={`${isDarkMode ? 'bg-gray-800' : 'bg-white'} rounded-xl p-4 shadow-lg border border-gray-100 dark:border-gray-700 hover:scale-105 transition-all duration-300`}
                >
                  <div className="flex items-center justify-between mb-3">
                    <div className="flex items-center space-x-2">
                      <div className={`w-6 h-6 rounded-full ${templates[post.template]?.color} flex items-center justify-center text-xs font-bold`}>
                        {index + 1}
                      </div>
                      <span className="text-sm font-medium">
                        {templates[post.template]?.name}
                      </span>
                    </div>
                    <div className="flex items-center space-x-1">
                      <FireIcon className="w-4 h-4 text-orange-500" />
                      <span className="text-xs">{post.engagement}%</span>
                    </div>
                  </div>
                  
                  <div className="aspect-square bg-gray-100 dark:bg-gray-700 rounded-lg mb-3 overflow-hidden">
                    {image && (
                      <img src={image} alt={`Variation ${index + 1}`} className="w-full h-full object-cover" />
                    )}
                  </div>
                  
                  <div className="space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-xs text-gray-500">{moods[post.mood]?.emoji} {moods[post.mood]?.name}</span>
                      <button className="text-purple-600 hover:text-purple-800 text-xs font-medium">
                        Use This →
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
            
            <div className="text-center mt-8">
              <button className="bg-gradient-to-r from-purple-600 to-blue-600 text-white font-bold py-3 px-8 rounded-xl hover:shadow-lg transition-all duration-300">
                Download All Variations
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Hidden Canvas */}
      <canvas ref={canvasRef} className="hidden" />
    </div>
  );
};

export default PostGenerator;
