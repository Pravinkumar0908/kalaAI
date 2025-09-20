import React, { createContext, useContext, useState, useEffect } from 'react';
import { 
  collection, 
  getDocs, 
  doc, 
  getDoc, 
  onSnapshot,
  query,
  where,
  orderBy 
} from 'firebase/firestore';
import { db } from '../config/firebase';


const ArtisanContext = createContext();

export const useArtisan = () => {
  const context = useContext(ArtisanContext);
  if (!context) {
    throw new Error('useArtisan must be used within ArtisanProvider');
  }
  return context;
};

export const ArtisanProvider = ({ children }) => {
  const [artisans, setArtisans] = useState([]);
  const [filteredArtisans, setFilteredArtisans] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [selectedArtisan, setSelectedArtisan] = useState(null);
  const [viewMode, setViewMode] = useState('grid');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const categories = ['All', 'Pottery', 'Textiles', 'Metalwork', 'Handicrafts', 'Stone Carving', 'Jewelry'];

  // Fetch all artisans from Firestore
  const fetchAllArtisans = async () => {
    setLoading(true);
    setError(null);
    
    try {
      console.log('🔍 Fetching artisans from Firestore...');
      
      // Method 1: Using getDocs() - Gets data once
      const artisansCollection = collection(db, 'artisans');
      const artisansSnapshot = await getDocs(artisansCollection);
      
      if (artisansSnapshot.empty) {
        console.log('⚠️ No artisans found in Firestore');
        setArtisans([]);
        setFilteredArtisans([]);
        return;
      }

      const artisansList = [];
      artisansSnapshot.forEach((doc) => {
        const data = doc.data();
        artisansList.push({
          id: doc.id,
          ...data,
          // Ensure required fields exist with defaults
          name: data.displayName || data.name || 'Unknown Artisan',
          email: data.email || '',
          artisanId: data.artisanId || doc.id,
          shopName: data.shopName || data.businessName || 'Not specified',
          location: data.location || data.city || 'Location not provided',
          category: data.category || data.craft || 'General',
          image: data.photoURL || data.image || 'https://via.placeholder.com/400x300?text=No+Image',
          rating: data.rating || 0,
          reviews: data.reviews || 0,
          products: data.products || 0,
          experience: data.experience || 'Not specified',
          phone: data.phone || data.phoneNumber || 'Not provided',
          verified: data.isProfileComplete || false,
          specialties: data.specialties || data.skills || [],
          priceRange: data.priceRange || 'Contact for pricing',
          deliveryTime: data.deliveryTime || '5-7 days',
          languages: data.languages || ['Hindi'],
          awards: data.awards || [],
          createdAt: data.createdAt,
          updatedAt: data.updatedAt
        });
      });

      console.log(`✅ Fetched ${artisansList.length} artisans:`, artisansList);
      setArtisans(artisansList);
      setFilteredArtisans(artisansList);
      
    } catch (err) {
      console.error('❌ Error fetching artisans:', err);
      setError(`Failed to fetch artisans: ${err.message}`);
    } finally {
      setLoading(false);
    }
  };

  // Fetch specific artisan by ID
  const fetchArtisanById = async (artisanId) => {
    try {
      console.log(`🔍 Fetching artisan with ID: ${artisanId}`);
      
      const artisanDoc = doc(db, 'artisans', artisanId);
      const artisanSnapshot = await getDoc(artisanDoc);
      
      if (artisanSnapshot.exists()) {
        const data = artisanSnapshot.data();
        const artisan = {
          id: artisanSnapshot.id,
          ...data,
          name: data.displayName || data.name || 'Unknown Artisan',
          shopName: data.shopName || data.businessName || 'Not specified',
          location: data.location || data.city || 'Location not provided',
          image: data.photoURL || data.image || 'https://via.placeholder.com/400x300?text=No+Image'
        };
        
        console.log('✅ Artisan found:', artisan);
        setSelectedArtisan(artisan);
        return artisan;
      } else {
        console.log('⚠️ No artisan found with this ID');
        setError('Artisan not found');
        return null;
      }
    } catch (err) {
      console.error('❌ Error fetching artisan:', err);
      setError(`Failed to fetch artisan: ${err.message}`);
      return null;
    }
  };

  // Real-time listener for artisans (optional)
  const setupArtisansListener = () => {
    try {
      const artisansCollection = collection(db, 'artisans');
      const q = query(artisansCollection, orderBy('createdAt', 'desc'));
      
      const unsubscribe = onSnapshot(q, (snapshot) => {
        const artisansList = [];
        snapshot.forEach((doc) => {
          const data = doc.data();
          artisansList.push({
            id: doc.id,
            ...data,
            name: data.displayName || data.name || 'Unknown Artisan',
            shopName: data.shopName || data.businessName || 'Not specified',
            location: data.location || data.city || 'Location not provided',
            image: data.photoURL || data.image || 'https://via.placeholder.com/400x300?text=No+Image'
          });
        });
        
        console.log(`📡 Real-time update: ${artisansList.length} artisans`);
        setArtisans(artisansList);
        setFilteredArtisans(artisansList);
      }, (error) => {
        console.error('❌ Real-time listener error:', error);
        setError(`Real-time update failed: ${error.message}`);
      });

      return unsubscribe;
    } catch (err) {
      console.error('❌ Error setting up listener:', err);
      return null;
    }
  };

  // Filter artisans based on search and category
  const filterArtisans = (search, category) => {
    let filtered = artisans;
    
    if (search && search.trim()) {
      const searchLower = search.toLowerCase().trim();
      filtered = filtered.filter(artisan =>
        artisan.name.toLowerCase().includes(searchLower) ||
        artisan.location.toLowerCase().includes(searchLower) ||
        artisan.shopName.toLowerCase().includes(searchLower) ||
        artisan.email.toLowerCase().includes(searchLower) ||
        artisan.artisanId.toLowerCase().includes(searchLower) ||
        (artisan.specialties && artisan.specialties.some(s => 
          s.toLowerCase().includes(searchLower)
        ))
      );
    }
    
    if (category && category !== 'All') {
      filtered = filtered.filter(artisan => 
        artisan.category.toLowerCase() === category.toLowerCase()
      );
    }
    
    console.log(`🔍 Filtered ${filtered.length} artisans from ${artisans.length} total`);
    setFilteredArtisans(filtered);
  };

  const handleSearch = (term) => {
    setSearchTerm(term);
    filterArtisans(term, selectedCategory);
  };

  const handleCategoryFilter = (category) => {
    setSelectedCategory(category);
    filterArtisans(searchTerm, category);
  };

  const selectArtisan = (artisan) => {
    setSelectedArtisan(artisan);
  };

  const backToList = () => {
    setSelectedArtisan(null);
  };

  // Refresh artisans data
  const refreshArtisans = () => {
    fetchAllArtisans();
  };

  // Effect to fetch artisans on component mount
  useEffect(() => {
    fetchAllArtisans();
    
    // Optional: Setup real-time listener
    // const unsubscribe = setupArtisansListener();
    // return () => unsubscribe && unsubscribe();
  }, []);

  // Effect to filter artisans when artisans list changes
  useEffect(() => {
    if (artisans.length > 0) {
      filterArtisans(searchTerm, selectedCategory);
    }
  }, [artisans]);

  const value = {
    artisans,
    filteredArtisans,
    searchTerm,
    selectedCategory,
    selectedArtisan,
    viewMode,
    categories,
    loading,
    error,
    handleSearch,
    handleCategoryFilter,
    selectArtisan,
    backToList,
    setViewMode,
    fetchArtisanById,
    refreshArtisans,
    fetchAllArtisans
  };

  return (
    <ArtisanContext.Provider value={value}>
      {children}
    </ArtisanContext.Provider>
  );
};
