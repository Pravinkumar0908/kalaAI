import React, { useState, useEffect } from 'react';
import {
  UserIcon,
  PencilIcon,
  CameraIcon,
  StarIcon,
  MapPinIcon,
  CalendarIcon,
  GlobeAltIcon,
  PaintBrushIcon,
  CheckIcon,
  XMarkIcon,
  PlusIcon,
  TrashIcon,
  EyeIcon,
  ShareIcon,
  ArrowDownTrayIcon,
  ShieldCheckIcon,
  FireIcon,
  HeartIcon,
  SparklesIcon,
  TrophyIcon,
  BeakerIcon,
  RocketLaunchIcon,
  CrownIcon,
  SunIcon,
  MoonIcon,
  ChartBarIcon,
  BuildingIcon,
  BankIcon
} from '@heroicons/react/24/outline';
import { auth, db, storage } from '../../config/firebase';
import { doc, getDoc, setDoc, updateDoc } from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { onAuthStateChanged } from 'firebase/auth';

const ProfilePage = ({ isDarkMode, toggleDarkMode }) => {
  // Enhanced Profile State
  const [profile, setProfile] = useState({
    uid: '',
    name: '',
    email: '',
    phoneNumber: '',
    craft: '',
    location: '',
    experience: '',
    bio: '',
    avatar: '',
    coverImage: '',
    selectedBanner: 0, // Index of selected banner
    specialties: [],
    languages: [],
    rating: 4.8,
    totalReviews: 127,
    artisanId: '',
    website: '',
    socialMedia: {
      instagram: '',
      facebook: '',
      youtube: ''
    },
    businessInfo: {
      businessName: '',
      gstNumber: '',
      businessAddress: '',
      businessPhone: ''
    },
    achievements: [],
    certifications: [],
    isProfileComplete: false,
    verified: true,
    premiumMember: false,
    joinDate: new Date(),
    lastActive: new Date()
  });

  // UI State
  const [isEditing, setIsEditing] = useState(false);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [newSpecialty, setNewSpecialty] = useState('');
  const [newLanguage, setNewLanguage] = useState('');
  const [showBannerSelector, setShowBannerSelector] = useState(false);
  const [activeTab, setActiveTab] = useState('profile');

  // Enhanced Profile Stats
  const [profileStats, setProfileStats] = useState({
    profileViews: 2547,
    productsListed: 23,
    ordersCompleted: 156,
    customerSatisfaction: 98,
    totalEarnings: 125840,
    followers: 342,
    following: 89,
    likes: 1256
  });

  // 10 Beautiful Banner Images for Selection
  const bannerImages = [
    {
      id: 0,
      name: 'Traditional Craft',
      url: 'https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=800&h=300&fit=crop',
      theme: 'Traditional',
      color: '#8B5A2B'
    },
    {
      id: 1,
      name: 'Rajasthani Heritage',
      url: 'https://images.unsplash.com/photo-1524492412937-b28074a5d7da?w=800&h=300&fit=crop',
      theme: 'Heritage',
      color: '#D2691E'
    },
    {
      id: 2,
      name: 'Pottery & Clay',
      url: 'https://images.unsplash.com/photo-1578749556568-bc2c40e68b61?w=800&h=300&fit=crop',
      theme: 'Pottery',
      color: '#A0522D'
    },
    {
      id: 3,
      name: 'Textile Weaving',
      url: 'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=800&h=300&fit=crop',
      theme: 'Textile',
      color: '#4682B4'
    },
    {
      id: 4,
      name: 'Jewelry Making',
      url: 'https://images.unsplash.com/photo-1515562141207-7a88fb7ce338?w=800&h=300&fit=crop',
      theme: 'Jewelry',
      color: '#FFD700'
    },
    {
      id: 5,
      name: 'Wood Carving',
      url: 'https://images.unsplash.com/photo-1586023492125-27b2c045efd7?w=800&h=300&fit=crop',
      theme: 'Woodwork',
      color: '#8B4513'
    },
    {
      id: 6,
      name: 'Metal Crafts',
      url: 'https://images.unsplash.com/photo-1578662996442-48f60103fc96?w=800&h=300&fit=crop',
      theme: 'Metalwork',
      color: '#708090'
    },
    {
      id: 7,
      name: 'Artistic Painting',
      url: 'https://images.unsplash.com/photo-1513475382585-d06e58bcb0e0?w=800&h=300&fit=crop',
      theme: 'Painting',
      color: '#9932CC'
    },
    {
      id: 8,
      name: 'Handmade Crafts',
      url: 'https://images.unsplash.com/photo-1452860606245-08befc0ff44b?w=800&h=300&fit=crop',
      theme: 'Handmade',
      color: '#20B2AA'
    },
    {
      id: 9,
      name: 'Cultural Art',
      url: 'https://images.unsplash.com/photo-1578761499019-d6f8e37b3fac?w=800&h=300&fit=crop',
      theme: 'Cultural',
      color: '#DC143C'
    }
  ];

  // Sample achievements for demo
  const sampleAchievements = [
    { icon: '🏆', title: 'Master Artisan', date: '2024', color: 'bg-yellow-100 text-yellow-800' },
    { icon: '⭐', title: 'Top Rated', date: '2024', color: 'bg-blue-100 text-blue-800' },
    { icon: '🎯', title: '100+ Orders', date: '2024', color: 'bg-green-100 text-green-800' },
    { icon: '💎', title: 'Premium Seller', date: '2023', color: 'bg-purple-100 text-purple-800' }
  ];

  // Enhanced useEffect with sample data
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      if (user) {
        await fetchProfileData(user.uid);
      } else {
        // Set sample data for demo
        setProfile(prev => ({
          ...prev,
          name: 'राम सिंह कारीगर',
          email: 'ramsingh@example.com',
          phoneNumber: '+91 98765 43210',
          craft: 'Blue Pottery & Traditional Ceramics',
          location: 'Jaipur, Rajasthan',
          experience: '15+ years',
          bio: 'मैं राजस्थान के पारंपरिक नीले मिट्टी के बर्तन बनाने में विशेषज्ञ हूँ। पिछले 15 सालों से इस कला को आगे बढ़ाने का काम कर रहा हूँ। मेरे बनाए गए बर्तन पूरे भारत में प्रसिद्ध हैं।',
          artisanId: 'ART2024001',
          specialties: ['Blue Pottery', 'Ceramic Art', 'Traditional Design', 'Hand Painting'],
          languages: ['Hindi', 'English', 'Rajasthani'],
          achievements: sampleAchievements,
          selectedBanner: 0,
          isProfileComplete: true,
          verified: true
        }));
        setLoading(false);
      }
    });

    return () => unsubscribe();
  }, []);

  const fetchProfileData = async (uid) => {
    try {
      setLoading(true);
      
      const artisanDocRef = doc(db, 'artisans', uid);
      const artisanDoc = await getDoc(artisanDocRef);
      
      if (artisanDoc.exists()) {
        const data = artisanDoc.data();
        setProfile({
          uid: uid,
          name: data.displayName || data.name || '',
          email: data.email || '',
          phoneNumber: data.phoneNumber || '',
          craft: data.craft || data.specialty || '',
          location: data.location || data.city || '',
          experience: data.experience || '',
          bio: data.bio || '',
          avatar: data.photoURL || data.profileImage || '',
          coverImage: data.coverImage || bannerImages[0].url,
          selectedBanner: data.selectedBanner || 0,
          specialties: data.specialties || [],
          languages: data.languages || ['Hindi', 'English'],
          rating: data.rating || 4.8,
          totalReviews: data.totalReviews || 127,
          artisanId: data.artisanId || '',
          website: data.website || '',
          socialMedia: data.socialMedia || { instagram: '', facebook: '', youtube: '' },
          businessInfo: data.businessInfo || { businessName: '', gstNumber: '', businessAddress: '', businessPhone: '' },
          achievements: data.achievements || sampleAchievements,
          isProfileComplete: data.isProfileComplete || false,
          verified: data.verified || false,
          premiumMember: data.premiumMember || false
        });

        setProfileStats({
          profileViews: data.profileViews || 2547,
          productsListed: data.totalProducts || 23,
          ordersCompleted: data.totalSales || 156,
          customerSatisfaction: data.customerSatisfaction || 98,
          totalEarnings: data.totalEarnings || 125840,
          followers: data.followers || 342,
          following: data.following || 89,
          likes: data.likes || 1256
        });
      }
    } catch (error) {
      console.error('Error fetching profile:', error);
      setError('Failed to load profile data');
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (field, value) => {
    if (field.includes('.')) {
      const [parent, child] = field.split('.');
      setProfile(prev => ({
        ...prev,
        [parent]: {
          ...prev[parent],
          [child]: value
        }
      }));
    } else {
      setProfile(prev => ({
        ...prev,
        [field]: value
      }));
    }
    setError('');
  };

  const selectBanner = (bannerIndex) => {
    setProfile(prev => ({
      ...prev,
      selectedBanner: bannerIndex,
      coverImage: bannerImages[bannerIndex].url
    }));
    setShowBannerSelector(false);
  };

  const addSpecialty = () => {
    if (newSpecialty.trim() && !profile.specialties.includes(newSpecialty.trim())) {
      setProfile(prev => ({
        ...prev,
        specialties: [...prev.specialties, newSpecialty.trim()]
      }));
      setNewSpecialty('');
    }
  };

  const removeSpecialty = (index) => {
    setProfile(prev => ({
      ...prev,
      specialties: prev.specialties.filter((_, i) => i !== index)
    }));
  };

  const addLanguage = () => {
    if (newLanguage.trim() && !profile.languages.includes(newLanguage.trim())) {
      setProfile(prev => ({
        ...prev,
        languages: [...prev.languages, newLanguage.trim()]
      }));
      setNewLanguage('');
    }
  };

  const removeLanguage = (index) => {
    if (profile.languages.length > 1) {
      setProfile(prev => ({
        ...prev,
        languages: prev.languages.filter((_, i) => i !== index)
      }));
    }
  };

  const handleImageUpload = async (file, type) => {
    try {
      setUploadingImage(true);
      
      const user = auth.currentUser;
      if (!user) return;

      const storageRef = ref(storage, `artisans/${user.uid}/${type}/${Date.now()}_${file.name}`);
      const uploadResult = await uploadBytes(storageRef, file);
      const downloadURL = await getDownloadURL(uploadResult.ref);
      
      setProfile(prev => ({
        ...prev,
        [type === 'avatar' ? 'avatar' : 'coverImage']: downloadURL
      }));
      
      setSuccess('Image uploaded successfully!');
    } catch (error) {
      console.error('Error uploading image:', error);
      setError('Failed to upload image');
    } finally {
      setUploadingImage(false);
    }
  };

  const calculateProfileCompletion = () => {
    const requiredFields = ['name', 'craft', 'location', 'bio', 'avatar'];
    const optionalFields = ['phoneNumber', 'experience', 'website'];
    
    const completedRequired = requiredFields.filter(field => profile[field]?.trim()).length;
    const completedOptional = optionalFields.filter(field => profile[field]?.trim()).length;
    
    const requiredScore = (completedRequired / requiredFields.length) * 70;
    const optionalScore = (completedOptional / optionalFields.length) * 20;
    const socialScore = (profile.specialties.length > 0 ? 5 : 0) + (profile.languages.length > 1 ? 5 : 0);
    
    return Math.min(100, Math.round(requiredScore + optionalScore + socialScore));
  };

  const saveProfile = async () => {
    try {
      setSaving(true);
      setError('');
      
      const user = auth.currentUser;
      if (!user) {
        setError('User not authenticated');
        return;
      }

      if (!profile.name.trim()) {
        setError('Name is required');
        return;
      }

      const profileCompletion = calculateProfileCompletion();
      const isProfileComplete = profileCompletion >= 80;

      const updatedProfile = {
        ...profile,
        displayName: profile.name,
        photoURL: profile.avatar,
        isProfileComplete,
        profileCompletion,
        updatedAt: new Date(),
        lastActive: new Date()
      };

      const { uid, ...profileData } = updatedProfile;
      const artisanDocRef = doc(db, 'artisans', user.uid);
      
      const docSnap = await getDoc(artisanDocRef);
      
      if (docSnap.exists()) {
        await updateDoc(artisanDocRef, profileData);
      } else {
        await setDoc(artisanDocRef, {
          ...profileData,
          createdAt: new Date(),
          uid: user.uid
        });
      }

      setSuccess('Profile updated successfully! 🎉');
      setIsEditing(false);
      
      setTimeout(() => setSuccess(''), 3000);
      
    } catch (error) {
      console.error('Error saving profile:', error);
      setError('Failed to save profile: ' + error.message);
    } finally {
      setSaving(false);
    }
  };

  const cancelEdit = () => {
    setIsEditing(false);
    setError('');
    if (auth.currentUser) {
      fetchProfileData(auth.currentUser.uid);
    }
  };

  const downloadProfileCard = () => {
    // Create a simple profile card download
    const element = document.createElement('a');
    const profileData = `
Profile Card - ${profile.name}
========================
Craft: ${profile.craft}
Location: ${profile.location}
Experience: ${profile.experience}
Rating: ${profile.rating}/5 (${profile.totalReviews} reviews)
Artisan ID: ${profile.artisanId}
Contact: ${profile.phoneNumber}
Email: ${profile.email}

Bio: ${profile.bio}

Specialties: ${profile.specialties.join(', ')}
Languages: ${profile.languages.join(', ')}
    `;
    
    const file = new Blob([profileData], { type: 'text/plain' });
    element.href = URL.createObjectURL(file);
    element.download = `${profile.name}_profile_card.txt`;
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  if (loading) {
    return (
      <div className={`${isDarkMode ? 'bg-gray-900' : 'bg-gray-50'} min-h-screen flex items-center justify-center`}>
        <div className="text-center">
          <div className="animate-spin rounded-full h-16 w-16 border-b-4 border-pink-500 mx-auto mb-4"></div>
          <h3 className={`text-xl font-bold ${isDarkMode ? 'text-white' : 'text-gray-900'} mb-2`}>
            Loading Profile...
          </h3>
          <p className="text-gray-500">प्रोफाइल लोड हो रही है...</p>
        </div>
      </div>
    );
  }

  return (
    <div className={`${isDarkMode ? 'bg-gray-900' : 'bg-gradient-to-br from-purple-50 via-blue-50 to-pink-50'} min-h-screen transition-all duration-500`}>
      {/* Enhanced Header */}
      <div className="sticky top-0 z-50 backdrop-blur-md bg-white/75 dark:bg-gray-800/75 border-b border-gray-200 dark:border-gray-700">
        
      </div>

      <div className="max-w-7xl mx-auto px-6 py-8">
        {/* Success/Error Messages */}
        {success && (
          <div className="mb-6 bg-green-50 dark:bg-green-900/30 border border-green-200 dark:border-green-800 text-green-700 dark:text-green-400 px-4 py-3 rounded-xl animate-fade-in">
            <div className="flex items-center">
              <CheckIcon className="w-5 h-5 mr-2" />
              {success}
            </div>
          </div>
        )}

        {error && (
          <div className="mb-6 bg-red-50 dark:bg-red-900/30 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-400 px-4 py-3 rounded-xl animate-fade-in">
            <div className="flex items-center">
              <XMarkIcon className="w-5 h-5 mr-2" />
              {error}
            </div>
          </div>
        )}

        {/* Enhanced Cover Image with Banner Selection */}
        <div className="relative mb-8 group">
          <div className="relative overflow-hidden rounded-2xl shadow-2xl">
            <img 
              src={bannerImages[profile.selectedBanner]?.url || bannerImages[0].url} 
              alt="Cover"
              className="w-full h-80 object-cover transition-transform duration-700 group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/20 to-transparent"></div>
            
            {/* Banner Selection Button */}
            <button
              onClick={() => setShowBannerSelector(true)}
              className="absolute top-6 right-6 bg-white/20 backdrop-blur-md text-white px-4 py-2 rounded-xl hover:bg-white/30 transition-all duration-300 flex items-center space-x-2"
            >
              <SparklesIcon className="w-5 h-5" />
              <span>Change Banner</span>
            </button>
            
            {/* Profile Completion Ring */}
            <div className="absolute bottom-6 left-6 flex items-center space-x-4">
              <div className="relative">
                <div className="w-20 h-20 relative">
                  <svg className="w-20 h-20 transform -rotate-90">
                    <circle
                      cx="40"
                      cy="40"
                      r="36"
                      stroke="rgba(255,255,255,0.3)"
                      strokeWidth="4"
                      fill="transparent"
                    />
                    <circle
                      cx="40"
                      cy="40"
                      r="36"
                      stroke="#10B981"
                      strokeWidth="4"
                      fill="transparent"
                      strokeDasharray={`${calculateProfileCompletion() * 2.26} 226`}
                      className="transition-all duration-1000"
                    />
                  </svg>
                  <div className="absolute inset-0 flex items-center justify-center">
                    <span className="text-white font-bold text-lg">{calculateProfileCompletion()}%</span>
                  </div>
                </div>
              </div>
              
              <div className="text-white">
                <h2 className="text-2xl font-bold">{profile.name || 'Artisan Name'}</h2>
                <p className="text-lg opacity-90">{profile.craft || 'Traditional Artisan'}</p>
                <div className="flex items-center space-x-4 mt-2">
                  <div className="flex items-center space-x-1">
                    <StarIcon className="w-5 h-5 text-yellow-400 fill-current" />
                    <span className="font-medium">{profile.rating}</span>
                    <span className="opacity-75">({profile.totalReviews} reviews)</span>
                  </div>
                  {profile.verified && (
                    <div className="flex items-center space-x-1 bg-blue-500/30 px-2 py-1 rounded-full">
                      <ShieldCheckIcon className="w-4 h-4" />
                      <span className="text-sm">Verified</span>
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Current Banner Theme */}
            <div className="absolute top-6 left-6 bg-white/20 backdrop-blur-md text-white px-3 py-2 rounded-lg">
              <span className="text-sm font-medium">
                {bannerImages[profile.selectedBanner]?.theme} Theme
              </span>
            </div>
          </div>
        </div>

        {/* Banner Selection Modal */}
        {showBannerSelector && (
          <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
            <div className={`${isDarkMode ? 'bg-gray-800' : 'bg-white'} rounded-2xl p-6 max-w-4xl w-full max-h-[90vh] overflow-y-auto shadow-2xl`}>
              <div className="flex items-center justify-between mb-6">
                <h3 className={`text-2xl font-bold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                  🎨 Choose Your Banner
                </h3>
                <button
                  onClick={() => setShowBannerSelector(false)}
                  className="p-2 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
                >
                  <XMarkIcon className="w-6 h-6" />
                </button>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {bannerImages.map((banner, index) => (
                  <div key={banner.id} className="relative group cursor-pointer" onClick={() => selectBanner(index)}>
                    <img
                      src={banner.url}
                      alt={banner.name}
                      className="w-full h-32 object-cover rounded-xl transition-all duration-300 group-hover:scale-105"
                    />
                    <div className="absolute inset-0 bg-black/40 rounded-xl opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-center justify-center">
                      <div className="text-center text-white">
                        <h4 className="font-bold">{banner.name}</h4>
                        <p className="text-sm opacity-90">{banner.theme}</p>
                      </div>
                    </div>
                    {profile.selectedBanner === index && (
                      <div className="absolute top-2 right-2 bg-green-500 text-white p-1 rounded-full">
                        <CheckIcon className="w-4 h-4" />
                      </div>
                    )}
                    <div 
                      className="absolute bottom-2 left-2 w-4 h-4 rounded-full border-2 border-white"
                      style={{ backgroundColor: banner.color }}
                    ></div>
                  </div>
                ))}
              </div>
              
              <div className="mt-6 flex justify-end space-x-3">
                <button
                  onClick={() => setShowBannerSelector(false)}
                  className={`px-4 py-2 rounded-lg transition-colors ${
                    isDarkMode ? 'bg-gray-700 text-gray-300 hover:bg-gray-600' : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
                  }`}
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Enhanced Tab Navigation */}
        <div className="mb-8">
          <div className="flex space-x-1 bg-gray-200 dark:bg-gray-800 p-1 rounded-xl max-w-2xl">
            {[
              { id: 'profile', label: 'Profile', icon: UserIcon },
              { id: 'stats', label: 'Stats', icon: ChartBarIcon },
              { id: 'achievements', label: 'Achievements', icon: TrophyIcon }
            ].map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex-1 flex items-center justify-center space-x-2 py-3 px-4 rounded-lg transition-all duration-200 ${
                  activeTab === tab.id
                    ? isDarkMode
                      ? 'bg-gray-700 text-white shadow-lg'
                      : 'bg-white text-gray-900 shadow-lg'
                    : isDarkMode
                      ? 'text-gray-400 hover:text-gray-200'
                      : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                <tab.icon className="w-4 h-4" />
                <span className="text-sm font-medium">{tab.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Main Content Grid */}
        <div className="grid lg:grid-cols-4 gap-8">
          {/* Profile Avatar & Quick Info */}
          <div className="lg:col-span-1">
            <div className={`${isDarkMode ? 'bg-gray-800' : 'bg-white'} rounded-2xl p-6 shadow-xl border border-gray-100 dark:border-gray-700 sticky top-24`}>
              {/* Profile Picture */}
              <div className="text-center mb-6">
                <div className="relative inline-block mb-4">
                  <img 
                    src={profile.avatar || `https://ui-avatars.com/api/?name=${encodeURIComponent(profile.name)}&size=150&background=6366f1&color=ffffff`} 
                    alt={profile.name}
                    className="w-32 h-32 rounded-full object-cover mx-auto border-4 border-purple-400 shadow-xl"
                  />
                  <label className="absolute bottom-2 right-2 bg-purple-500 text-white p-2 rounded-full hover:bg-purple-600 transition-colors cursor-pointer shadow-lg">
                    <CameraIcon className="w-4 h-4" />
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => {
                        const file = e.target.files[0];
                        if (file) handleImageUpload(file, 'avatar');
                      }}
                    />
                  </label>
                  
                  {/* Online Status */}
                  <div className="absolute top-2 right-2 w-4 h-4 bg-green-500 border-2 border-white rounded-full"></div>
                </div>
                
                <h3 className={`text-xl font-bold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                  {profile.name || 'Artisan Name'}
                </h3>
                <p className="text-purple-500 font-medium mb-2">{profile.craft || 'Traditional Artisan'}</p>
                
                {/* Premium Badge */}
                {profile.premiumMember && (
                  <div className="inline-flex items-center px-3 py-1 bg-gradient-to-r from-yellow-400 to-orange-500 text-white rounded-full text-sm font-medium mb-2">
                    <SunIcon className="w-4 h-4 mr-1" />
                    Premium Member
                  </div>
                )}
                
                {profile.verified && (
                  <div className="inline-flex items-center px-3 py-1 bg-blue-100 dark:bg-blue-900/30 text-blue-800 dark:text-blue-400 rounded-full text-sm font-medium">
                    <ShieldCheckIcon className="w-4 h-4 mr-1" />
                    Verified Artisan
                  </div>
                )}
              </div>

              {/* Quick Stats */}
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-3">
                  <div className="text-center p-3 bg-purple-50 dark:bg-purple-900/20 rounded-xl">
                    <div className={`text-2xl font-bold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                      {profileStats.followers}
                    </div>
                    <div className="text-sm text-gray-500">Followers</div>
                  </div>
                  
                  <div className="text-center p-3 bg-blue-50 dark:bg-blue-900/20 rounded-xl">
                    <div className={`text-2xl font-bold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                      {profileStats.productsListed}
                    </div>
                    <div className="text-sm text-gray-500">Products</div>
                  </div>
                </div>

                {/* Location */}
                <div className="flex items-center space-x-2 text-sm">
                  <MapPinIcon className="w-4 h-4 text-gray-400" />
                  <span className={isDarkMode ? 'text-gray-300' : 'text-gray-600'}>
                    {profile.location || 'Location not set'}
                  </span>
                </div>

                {/* Join Date */}
                <div className="flex items-center space-x-2 text-sm">
                  <CalendarIcon className="w-4 h-4 text-gray-400" />
                  <span className={isDarkMode ? 'text-gray-300' : 'text-gray-600'}>
                    Joined {new Date().getFullYear()}
                  </span>
                </div>
              </div>

              {/* Quick Actions */}
              <div className="mt-6 space-y-3">
                <button className="w-full bg-gradient-to-r from-purple-500 to-blue-500 text-white font-semibold py-2 px-4 rounded-lg hover:shadow-lg transition-all duration-300">
                  🌍 View Public Profile
                </button>
                
                <div className="grid grid-cols-2 gap-2">
                  <button className="flex items-center justify-center space-x-1 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 py-2 px-3 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors text-sm">
                    <ShareIcon className="w-4 h-4" />
                    <span>Share</span>
                  </button>
                  
                  <button className="flex items-center justify-center space-x-1 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 py-2 px-3 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors text-sm">
                    <EyeIcon className="w-4 h-4" />
                    <span>Views</span>
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Main Content Area */}
          <div className="lg:col-span-3 space-y-8">
            {activeTab === 'profile' && (
              <>
                {/* Basic Information */}
                <div className={`${isDarkMode ? 'bg-gray-800' : 'bg-white'} rounded-2xl p-6 shadow-xl border border-gray-100 dark:border-gray-700`}>
                  <div className="flex items-center justify-between mb-6">
                    <h2 className={`text-2xl font-bold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                      📝 Profile Information
                    </h2>
                    <div className="flex space-x-2">
                      {isEditing ? (
                        <>
                          <button 
                            onClick={cancelEdit}
                            className="flex items-center space-x-2 bg-gray-500 text-white px-4 py-2 rounded-lg hover:bg-gray-600 transition-colors"
                          >
                            <XMarkIcon className="w-4 h-4" />
                            <span>Cancel</span>
                          </button>
                          <button 
                            onClick={saveProfile}
                            disabled={saving}
                            className="flex items-center space-x-2 bg-gradient-to-r from-purple-500 to-blue-500 text-white px-4 py-2 rounded-lg hover:shadow-lg transition-all duration-300 disabled:opacity-50"
                          >
                            <CheckIcon className="w-4 h-4" />
                            <span>{saving ? 'Saving...' : 'Save Changes'}</span>
                          </button>
                        </>
                      ) : (
                        <button 
                          onClick={() => setIsEditing(true)}
                          className="flex items-center space-x-2 bg-gradient-to-r from-purple-500 to-blue-500 text-white px-4 py-2 rounded-lg hover:shadow-lg transition-all duration-300"
                        >
                          <PencilIcon className="w-4 h-4" />
                          <span>Edit Profile</span>
                        </button>
                      )}
                    </div>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                    {/* Form fields with enhanced styling */}
                    <div className="space-y-1">
                      <label className="block text-sm font-medium text-gray-500 mb-2">Full Name *</label>
                      {isEditing ? (
                        <input 
                          type="text" 
                          value={profile.name}
                          onChange={(e) => handleInputChange('name', e.target.value)}
                          className={`w-full p-3 rounded-xl border-2 transition-all duration-200 ${
                            isDarkMode 
                              ? 'bg-gray-700 border-gray-600 text-white focus:border-purple-500' 
                              : 'bg-white border-gray-300 focus:border-purple-500'
                          }`}
                          placeholder="Enter your full name"
                        />
                      ) : (
                        <p className={`${isDarkMode ? 'text-white' : 'text-gray-900'} font-medium text-lg`}>
                          {profile.name || 'Not set'}
                        </p>
                      )}
                    </div>

                    <div className="space-y-1">
                      <label className="block text-sm font-medium text-gray-500 mb-2">Email</label>
                      <p className={`${isDarkMode ? 'text-white' : 'text-gray-900'} font-medium text-lg`}>
                        {profile.email || 'Not set'}
                      </p>
                    </div>

                    <div className="space-y-1">
                      <label className="block text-sm font-medium text-gray-500 mb-2">Phone Number</label>
                      {isEditing ? (
                        <input 
                          type="tel" 
                          value={profile.phoneNumber}
                          onChange={(e) => handleInputChange('phoneNumber', e.target.value)}
                          className={`w-full p-3 rounded-xl border-2 transition-all duration-200 ${
                            isDarkMode 
                              ? 'bg-gray-700 border-gray-600 text-white focus:border-purple-500' 
                              : 'bg-white border-gray-300 focus:border-purple-500'
                          }`}
                          placeholder="+91 98765 43210"
                        />
                      ) : (
                        <p className={`${isDarkMode ? 'text-white' : 'text-gray-900'} font-medium text-lg`}>
                          {profile.phoneNumber || 'Not set'}
                        </p>
                      )}
                    </div>

                    <div className="space-y-1">
                      <label className="block text-sm font-medium text-gray-500 mb-2">Artisan ID</label>
                      <div className="flex items-center space-x-2">
                        <p className={`${isDarkMode ? 'text-white' : 'text-gray-900'} font-mono text-lg`}>
                          {profile.artisanId || 'ART2024001'}
                        </p>
                        <div className="px-2 py-1 text-green-800 dark:text-green-400 rounded-full text-xs">
                          Verified
                        </div>
                      </div>
                    </div>

                    <div className="space-y-1">
                      <label className="block text-sm font-medium text-gray-500 mb-2">Craft Specialty *</label>
                      {isEditing ? (
                        <input 
                          type="text" 
                          value={profile.craft}
                          onChange={(e) => handleInputChange('craft', e.target.value)}
                          className={`w-full p-3 rounded-xl border-2 transition-all duration-200 ${
                            isDarkMode 
                              ? 'bg-gray-700 border-gray-600 text-white focus:border-purple-500' 
                              : 'bg-white border-gray-300 focus:border-purple-500'
                          }`}
                          placeholder="e.g., Blue Pottery, Handloom Weaving"
                        />
                      ) : (
                        <p className={`${isDarkMode ? 'text-white' : 'text-gray-900'} font-medium text-lg`}>
                          {profile.craft || 'Not set'}
                        </p>
                      )}
                    </div>

                    <div className="space-y-1">
                      <label className="block text-sm font-medium text-gray-500 mb-2">Location *</label>
                      {isEditing ? (
                        <input 
                          type="text" 
                          value={profile.location}
                          onChange={(e) => handleInputChange('location', e.target.value)}
                          className={`w-full p-3 rounded-xl border-2 transition-all duration-200 ${
                            isDarkMode 
                              ? 'bg-gray-700 border-gray-600 text-white focus:border-purple-500' 
                              : 'bg-white border-gray-300 focus:border-purple-500'
                          }`}
                          placeholder="City, State"
                        />
                      ) : (
                        <div className="flex items-center space-x-2">
                          <MapPinIcon className="w-5 h-5 text-gray-400" />
                          <span className={`${isDarkMode ? 'text-white' : 'text-gray-900'} font-medium text-lg`}>
                            {profile.location || 'Not set'}
                          </span>
                        </div>
                      )}
                    </div>

                    <div className="space-y-1">
                      <label className="block text-sm font-medium text-gray-500 mb-2">Experience</label>
                      {isEditing ? (
                        <input 
                          type="text" 
                          value={profile.experience}
                          onChange={(e) => handleInputChange('experience', e.target.value)}
                          className={`w-full p-3 rounded-xl border-2 transition-all duration-200 ${
                            isDarkMode 
                              ? 'bg-gray-700 border-gray-600 text-white focus:border-purple-500' 
                              : 'bg-white border-gray-300 focus:border-purple-500'
                          }`}
                          placeholder="e.g., 15+ years"
                        />
                      ) : (
                        <div className="flex items-center space-x-2">
                          <CalendarIcon className="w-5 h-5 text-gray-400" />
                          <span className={`${isDarkMode ? 'text-white' : 'text-gray-900'} font-medium text-lg`}>
                            {profile.experience || 'Not set'}
                          </span>
                        </div>
                      )}
                    </div>

                    <div className="space-y-1">
                      <label className="block text-sm font-medium text-gray-500 mb-2">Website</label>
                      {isEditing ? (
                        <input 
                          type="url" 
                          value={profile.website}
                          onChange={(e) => handleInputChange('website', e.target.value)}
                          className={`w-full p-3 rounded-xl border-2 transition-all duration-200 ${
                            isDarkMode 
                              ? 'bg-gray-700 border-gray-600 text-white focus:border-purple-500' 
                              : 'bg-white border-gray-300 focus:border-purple-500'
                          }`}
                          placeholder="https://your-website.com"
                        />
                      ) : (
                        <p className={`${isDarkMode ? 'text-white' : 'text-gray-900'} font-medium`}>
                          {profile.website ? (
                            <a href={profile.website} target="_blank" rel="noopener noreferrer" className="text-purple-500 hover:underline">
                              {profile.website}
                            </a>
                          ) : (
                            'Not set'
                          )}
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Bio Section */}
                  <div className="mt-6">
                    <label className="block text-sm font-medium text-gray-500 mb-2">Bio *</label>
                    {isEditing ? (
                      <textarea 
                        rows={4}
                        value={profile.bio}
                        onChange={(e) => handleInputChange('bio', e.target.value)}
                        className={`w-full p-3 rounded-xl border-2 transition-all duration-200 ${
                          isDarkMode 
                            ? 'bg-gray-700 border-gray-600 text-white focus:border-purple-500' 
                            : 'bg-white border-gray-300 focus:border-purple-500'
                        }`}
                        placeholder="Tell us about your craft journey, techniques, and what makes your work special..."
                      />
                    ) : (
                      <p className={`${isDarkMode ? 'text-white' : 'text-gray-900'} leading-relaxed`}>
                        {profile.bio || 'No bio added yet'}
                      </p>
                    )}
                  </div>

                  {/* Enhanced Specialties */}
                  <div className="mt-6">
                    <label className="block text-sm font-medium text-gray-500 mb-3">Specialties</label>
                    <div className="flex flex-wrap gap-2 mb-3">
                      {profile.specialties.map((specialty, index) => (
                        <span 
                          key={index}
                          className="px-4 py-2 bg-gradient-to-r from-purple-100 to-blue-100 dark:from-purple-900/30 dark:to-blue-900/30 text-purple-800 dark:text-purple-400 rounded-full text-sm font-medium flex items-center space-x-2 transition-all duration-200 hover:scale-105"
                        >
                          <PaintBrushIcon className="w-4 h-4" />
                          <span>{specialty}</span>
                          {isEditing && (
                            <button
                              onClick={() => removeSpecialty(index)}
                              className="text-purple-600 dark:text-purple-400 hover:text-purple-800 dark:hover:text-purple-200"
                            >
                              <XMarkIcon className="w-4 h-4" />
                            </button>
                          )}
                        </span>
                      ))}
                    </div>
                    {isEditing && (
                      <div className="flex space-x-2">
                        <input
                          type="text"
                          value={newSpecialty}
                          onChange={(e) => setNewSpecialty(e.target.value)}
                          className={`flex-1 p-3 rounded-xl border-2 ${
                            isDarkMode 
                              ? 'bg-gray-700 border-gray-600 text-white focus:border-purple-500' 
                              : 'bg-white border-gray-300 focus:border-purple-500'
                          }`}
                          placeholder="Add a specialty"
                          onKeyPress={(e) => e.key === 'Enter' && addSpecialty()}
                        />
                        <button
                          onClick={addSpecialty}
                          className="bg-gradient-to-r from-purple-500 to-blue-500 text-white px-4 py-2 rounded-xl hover:shadow-lg transition-all duration-300"
                        >
                          <PlusIcon className="w-5 h-5" />
                        </button>
                      </div>
                    )}
                  </div>

                  {/* Enhanced Languages */}
                  <div className="mt-6">
                    <label className="block text-sm font-medium text-gray-500 mb-3">Languages</label>
                    <div className="flex flex-wrap gap-2 mb-3">
                      {profile.languages.map((language, index) => (
                        <span 
                          key={index}
                          className="px-4 py-2 bg-gradient-to-r from-blue-100 to-green-100 dark:from-blue-900/30 dark:to-green-900/30 text-blue-800 dark:text-blue-400 rounded-full text-sm font-medium flex items-center space-x-2 transition-all duration-200 hover:scale-105"
                        >
                          <GlobeAltIcon className="w-4 h-4" />
                          <span>{language}</span>
                          {isEditing && profile.languages.length > 1 && (
                            <button
                              onClick={() => removeLanguage(index)}
                              className="text-blue-600 dark:text-blue-400 hover:text-blue-800 dark:hover:text-blue-200"
                            >
                              <XMarkIcon className="w-4 h-4" />
                            </button>
                          )}
                        </span>
                      ))}
                    </div>
                    {isEditing && (
                      <div className="flex space-x-2">
                        <input
                          type="text"
                          value={newLanguage}
                          onChange={(e) => setNewLanguage(e.target.value)}
                          className={`flex-1 p-3 rounded-xl border-2 ${
                            isDarkMode 
                              ? 'bg-gray-700 border-gray-600 text-white focus:border-purple-500' 
                              : 'bg-white border-gray-300 focus:border-purple-500'
                          }`}
                          placeholder="Add a language"
                          onKeyPress={(e) => e.key === 'Enter' && addLanguage()}
                        />
                        <button
                          onClick={addLanguage}
                          className="bg-gradient-to-r from-blue-500 to-green-500 text-white px-4 py-2 rounded-xl hover:shadow-lg transition-all duration-300"
                        >
                          <PlusIcon className="w-5 h-5" />
                        </button>
                      </div>
                    )}
                  </div>
                </div>

                {/* Business & Social Media in Grid */}
                <div className="grid md:grid-cols-2 gap-8">
                  {/* Business Information */}
                  <div className={`${isDarkMode ? 'bg-gray-800' : 'bg-white'} rounded-2xl p-6 shadow-xl border border-gray-100 dark:border-gray-700`}>
                    <h3 className={`text-xl font-bold ${isDarkMode ? 'text-white' : 'text-gray-900'} mb-6 flex items-center space-x-2`}>
                      <SunIcon className="w-6 h-6 text-blue-600" />
                      <span>🏢 Business Information</span>
                    </h3>
                    
                    <div className="space-y-4">
                      <div>
                        <label className="block text-sm font-medium text-gray-500 mb-2">Business Name</label>
                        {isEditing ? (
                          <input 
                            type="text" 
                            value={profile.businessInfo.businessName}
                            onChange={(e) => handleInputChange('businessInfo.businessName', e.target.value)}
                            className={`w-full p-3 rounded-xl border-2 transition-all duration-200 ${
                              isDarkMode 
                                ? 'bg-gray-700 border-gray-600 text-white focus:border-blue-500' 
                                : 'bg-white border-gray-300 focus:border-blue-500'
                            }`}
                            placeholder="Your business name"
                          />
                        ) : (
                          <p className={`${isDarkMode ? 'text-white' : 'text-gray-900'} font-medium`}>
                            {profile.businessInfo.businessName || 'Not set'}
                          </p>
                        )}
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-500 mb-2">GST Number</label>
                        {isEditing ? (
                          <input 
                            type="text" 
                            value={profile.businessInfo.gstNumber}
                            onChange={(e) => handleInputChange('businessInfo.gstNumber', e.target.value)}
                            className={`w-full p-3 rounded-xl border-2 transition-all duration-200 ${
                              isDarkMode 
                                ? 'bg-gray-700 border-gray-600 text-white focus:border-blue-500' 
                                : 'bg-white border-gray-300 focus:border-blue-500'
                            }`}
                            placeholder="GST registration number"
                          />
                        ) : (
                          <p className={`${isDarkMode ? 'text-white' : 'text-gray-900'} font-medium`}>
                            {profile.businessInfo.gstNumber || 'Not set'}
                          </p>
                        )}
                      </div>

                      <div>
                        <label className="block text-sm font-medium text-gray-500 mb-2">Business Address</label>
                        {isEditing ? (
                          <textarea 
                            rows={3}
                            value={profile.businessInfo.businessAddress}
                            onChange={(e) => handleInputChange('businessInfo.businessAddress', e.target.value)}
                            className={`w-full p-3 rounded-xl border-2 transition-all duration-200 ${
                              isDarkMode 
                                ? 'bg-gray-700 border-gray-600 text-white focus:border-blue-500' 
                                : 'bg-white border-gray-300 focus:border-blue-500'
                            }`}
                            placeholder="Complete business address"
                          />
                        ) : (
                          <p className={`${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                            {profile.businessInfo.businessAddress || 'Not set'}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* Social Media */}
                  <div className={`${isDarkMode ? 'bg-gray-800' : 'bg-white'} rounded-2xl p-6 shadow-xl border border-gray-100 dark:border-gray-700`}>
                    <h3 className={`text-xl font-bold ${isDarkMode ? 'text-white' : 'text-gray-900'} mb-6 flex items-center space-x-2`}>
                      <GlobeAltIcon className="w-6 h-6 text-pink-600" />
                      <span>🌐 Social Media</span>
                    </h3>
                    
                    <div className="space-y-4">
                      {[
                        { key: 'instagram', label: 'Instagram', placeholder: '@username', icon: '📷', color: 'pink' },
                        { key: 'facebook', label: 'Facebook', placeholder: 'Facebook page URL', icon: '👥', color: 'blue' },
                        { key: 'youtube', label: 'YouTube', placeholder: 'YouTube channel URL', icon: '🎥', color: 'red' }
                      ].map(({ key, label, placeholder, icon, color }) => (
                        <div key={key}>
                          <label className="block text-sm font-medium text-gray-500 mb-2 flex items-center space-x-1">
                            <span>{icon}</span>
                            <span>{label}</span>
                          </label>
                          {isEditing ? (
                            <input 
                              type="text" 
                              value={profile.socialMedia[key]}
                              onChange={(e) => handleInputChange(`socialMedia.${key}`, e.target.value)}
                              className={`w-full p-3 rounded-xl border-2 transition-all duration-200 ${
                                isDarkMode 
                                  ? 'bg-gray-700 border-gray-600 text-white focus:border-pink-500' 
                                  : 'bg-white border-gray-300 focus:border-pink-500'
                              }`}
                              placeholder={placeholder}
                            />
                          ) : (
                            <p className={`${isDarkMode ? 'text-white' : 'text-gray-900'} font-medium`}>
                              {profile.socialMedia[key] || 'Not set'}
                            </p>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                </div>
              </>
            )}

            {activeTab === 'stats' && (
              <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                {/* Enhanced Stats Cards */}
                {[
                  { label: 'Profile Views', value: profileStats.profileViews, icon: EyeIcon, color: 'blue', trend: '+12%' },
                  { label: 'Products Listed', value: profileStats.productsListed, icon: PaintBrushIcon, color: 'green', trend: '+5' },
                  { label: 'Orders Completed', value: profileStats.ordersCompleted, icon: CheckIcon, color: 'purple', trend: '+23%' },
                  { label: 'Customer Rating', value: `${profile.rating}/5`, icon: StarIcon, color: 'yellow', trend: '+0.2' },
                  { label: 'Total Earnings', value: `₹${profileStats.totalEarnings.toLocaleString()}`, icon: StarIcon, color: 'green', trend: '+18%' },
                  { label: 'Followers', value: profileStats.followers, icon: HeartIcon, color: 'pink', trend: '+45' }
                ].map((stat, index) => (
                  <div key={index} className={`${isDarkMode ? 'bg-gray-800' : 'bg-white'} rounded-2xl p-6 shadow-xl border border-gray-100 dark:border-gray-700 hover:scale-105 transition-transform duration-300`}>
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-gray-500 text-sm font-medium">{stat.label}</p>
                        <h3 className={`text-2xl font-bold ${isDarkMode ? 'text-white' : 'text-gray-900'} mt-1`}>
                          {stat.value}
                        </h3>
                        <div className={`flex items-center mt-2 text-${stat.color}-500 text-sm font-medium`}>
                          <ChartBarIcon className="w-4 h-4 mr-1" />
                          <span>{stat.trend} this month</span>
                        </div>
                      </div>
                      <div className={`p-3 bg-${stat.color}-100 dark:bg-${stat.color}-900/30 rounded-full`}>
                        <stat.icon className={`w-8 h-8 text-${stat.color}-600`} />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {activeTab === 'achievements' && (
              <div className="grid md:grid-cols-2 gap-6">
                {/* Achievements */}
                <div className={`${isDarkMode ? 'bg-gray-800' : 'bg-white'} rounded-2xl p-6 shadow-xl border border-gray-100 dark:border-gray-700`}>
                  <h3 className={`text-xl font-bold ${isDarkMode ? 'text-white' : 'text-gray-900'} mb-6 flex items-center space-x-2`}>
                    <TrophyIcon className="w-6 h-6 text-yellow-600" />
                    <span>🏆 Achievements</span>
                  </h3>
                  
                  <div className="grid grid-cols-2 gap-4">
                    {profile.achievements.map((achievement, index) => (
                      <div key={index} className={`p-4 rounded-xl ${achievement.color} text-center transition-all duration-300 hover:scale-105`}>
                        <div className="text-3xl mb-2">{achievement.icon}</div>
                        <h4 className="font-bold text-sm">{achievement.title}</h4>
                        <p className="text-xs opacity-80">{achievement.date}</p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Profile Strength */}
                <div className={`${isDarkMode ? 'bg-gray-800' : 'bg-white'} rounded-2xl p-6 shadow-xl border border-gray-100 dark:border-gray-700`}>
                  <h3 className={`text-xl font-bold ${isDarkMode ? 'text-white' : 'text-gray-900'} mb-6 flex items-center space-x-2`}>
                    <RocketLaunchIcon className="w-6 h-6 text-purple-600" />
                    <span>💪 Profile Strength</span>
                  </h3>
                  
                  <div className="space-y-4">
                    {[
                      { label: 'Basic Info', completion: 100, color: 'green' },
                      { label: 'Bio & Specialties', completion: 95, color: 'blue' },
                      { label: 'Business Details', completion: 60, color: 'yellow' },
                      { label: 'Social Media', completion: 40, color: 'red' }
                    ].map((item, index) => (
                      <div key={index}>
                        <div className="flex justify-between text-sm mb-1">
                          <span className={isDarkMode ? 'text-gray-300' : 'text-gray-600'}>{item.label}</span>
                          <span className={`text-${item.color}-600 font-medium`}>{item.completion}%</span>
                        </div>
                        <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                          <div 
                            className={`bg-${item.color}-500 h-2 rounded-full transition-all duration-1000`}
                            style={{ width: `${item.completion}%` }}
                          ></div>
                        </div>
                      </div>
                    ))}
                  </div>
                  
                  <div className="mt-6 p-4 bg-gradient-to-r from-purple-50 to-blue-50 dark:from-purple-900/20 dark:to-blue-900/20 rounded-xl">
                    <div className="flex items-center space-x-2">
                      <SparklesIcon className="w-5 h-5 text-purple-600" />
                      <span className={`font-medium ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                        Complete your social media links to reach 100%!
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default ProfilePage;
