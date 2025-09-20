// components/models/ProductPageModal.jsx
import React, { useState } from 'react';
import { XMarkIcon } from '@heroicons/react/24/outline';
import { getAuth } from 'firebase/auth';
import { 
  getFirestore, 
  collection, 
  addDoc, 
  doc, 
  updateDoc, 
  serverTimestamp,
  query,
  where,
  getDocs,
  deleteDoc 
} from 'firebase/firestore';
import { app } from '../../../config/firebase';

// Import optimized components
import ProductUploadComponent from '../common/ProductUploadComponent';
import ProductDetailsForm from '../common/ProductDetailsForm';
import AIStoryGenerator from '../common/AIStoryGenerator';
import ProductDashboard from '../common/ProductDashboard';
import { TranslateText } from '../../../Buyer-panel/components/TranslationWrapper';

const ProductPageModal = ({ isDarkMode, onClose, onSave, showNotification, editingProduct }) => {
  const auth = getAuth(app);
  const db = getFirestore(app);
  const isEditMode = Boolean(editingProduct);
  
  const [activeTab, setActiveTab] = useState(isEditMode ? 'details' : 'dashboard');
  const [imageData, setImageData] = useState(null);
  const [visionAnalysis, setVisionAnalysis] = useState(null);
  const [productData, setProductData] = useState(editingProduct || {});
  const [tags, setTags] = useState(editingProduct?.tags || []);
  const [story, setStory] = useState(editingProduct?.story || '');
  const [loading, setLoading] = useState(false);

  // Check authentication
  if (!auth.currentUser) {
    return (
      <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
        <div className={`${isDarkMode ? 'bg-gray-800' : 'bg-white'} rounded-2xl p-8 max-w-md w-full text-center`}>
          <h2 className={`text-2xl font-bold ${isDarkMode ? 'text-white' : 'text-gray-900'} mb-4`}>
            <TranslateText>🔐 Please Login First</TranslateText>
          </h2>
          <p className={`${isDarkMode ? 'text-gray-300' : 'text-gray-600'} mb-6`}>
            <TranslateText>You need to login to manage your products</TranslateText>
          </p>
          <button
            onClick={onClose}
            className="bg-blue-500 text-white px-6 py-2 rounded-lg hover:bg-blue-600 transition-colors"
          >
            <TranslateText>Close</TranslateText>
          </button>
        </div>
      </div>
    );
  }

  // Validate required fields
  const validateProduct = () => {
    const requiredFields = ['name', 'description', 'price', 'category'];
    const missingFields = requiredFields.filter(field => !productData[field]);
    
    if (missingFields.length > 0) {
      showNotification(`❌ Missing required fields: ${missingFields.join(', ')}`, 'error');
      return false;
    }

    if (!productData.price || isNaN(productData.price) || productData.price <= 0) {
      showNotification('❌ Please enter a valid price', 'error');
      return false;
    }

    return true;
  };

  // Save product function with complete Firestore implementation
  const handleSaveProduct = async () => {
    if (!validateProduct()) return;
    
    setLoading(true);
    
    try {
      if (!auth.currentUser) {
        showNotification('❌ Authentication required. Please login again.', 'error');
        setLoading(false);
        return;
      }

      // Prepare product data for Firestore
      const productToSave = {
        name: productData.name || '',
        description: productData.description || '',
        price: parseFloat(productData.price) || 0,
        category: productData.category || '',
        subcategory: productData.subcategory || '',
        brand: productData.brand || '',
        material: productData.material || '',
        colors: productData.colors || [],
        sizes: productData.sizes || [],
        weight: productData.weight || '',
        dimensions: productData.dimensions || '',
        careInstructions: productData.careInstructions || '',
        tags: tags || [],
        story: story || '',
        
        // User information
        userId: auth.currentUser.uid,
        userEmail: auth.currentUser.email,
        userName: auth.currentUser.displayName || 'Anonymous',
        
        // Image data
        imageUrl: imageData?.cloudinaryUrl || editingProduct?.imageUrl || null,
        imagePublicId: imageData?.publicId || editingProduct?.imagePublicId || null,
        
        // AI Analysis data
        aiAnalysis: visionAnalysis || editingProduct?.aiAnalysis || null,
        
        // Status and metadata
        status: 'active',
        featured: false,
        inventory: productData.inventory || 0,
        sold: 0,
        views: 0,
        likes: 0,
        
        // Timestamps
        createdAt: isEditMode ? editingProduct.createdAt : serverTimestamp(),
        updatedAt: serverTimestamp(),
        
        // SEO and search
        searchKeywords: [
          ...(productData.name ? productData.name.toLowerCase().split(' ') : []),
          ...(productData.category ? [productData.category.toLowerCase()] : []),
          ...(productData.brand ? [productData.brand.toLowerCase()] : []),
          ...(tags || []).map(tag => tag.toLowerCase())
        ].filter(Boolean)
      };

      let result;
      
      if (isEditMode && editingProduct.id) {
        // Update existing product
        console.log('Updating product with ID:', editingProduct.id);
        
        const productRef = doc(db, 'products', editingProduct.id);
        await updateDoc(productRef, productToSave);
        
        result = { 
          id: editingProduct.id, 
          ...productToSave 
        };
        
        showNotification('✅ Product updated successfully!', 'success');
        console.log('Product updated:', result);
        
      } else {
        // Add new product
        console.log('Adding new product to Firestore...');
        
        const productsRef = collection(db, 'products');
        const docRef = await addDoc(productsRef, productToSave);
        
        result = { 
          id: docRef.id, 
          ...productToSave 
        };
        
        showNotification('✅ Product saved successfully!', 'success');
        console.log('New product added with ID:', docRef.id);
      }

      // Call parent callback if provided
      if (onSave && typeof onSave === 'function') {
        onSave(result);
      }

      // Close modal after successful save
      setTimeout(() => {
        onClose();
      }, 2000);

    } catch (error) {
      console.error('Save Product Error:', error);
      
      // Handle specific Firebase errors
      let errorMessage = 'Failed to save product';
      
      if (error.code === 'permission-denied') {
        errorMessage = 'Permission denied. Check Firestore security rules.';
      } else if (error.code === 'unauthenticated') {
        errorMessage = 'Authentication expired. Please login again.';
      } else if (error.code === 'unavailable') {
        errorMessage = 'Firestore service unavailable. Try again later.';
      } else if (error.message) {
        errorMessage = error.message;
      }
      
      showNotification(`❌ ${errorMessage}`, 'error');
    } finally {
      setLoading(false);
    }
  };

  // Delete product function
  const handleDeleteProduct = async (productId) => {
    if (!productId || !window.confirm('Are you sure you want to delete this product?')) {
      return;
    }

    try {
      setLoading(true);
      
      const productRef = doc(db, 'products', productId);
      await deleteDoc(productRef);
      
      showNotification('✅ Product deleted successfully!', 'success');
      
      if (onSave) onSave(null); // Notify parent about deletion
      setTimeout(() => onClose(), 1500);
      
    } catch (error) {
      console.error('Delete Product Error:', error);
      showNotification(`❌ Delete failed: ${error.message}`, 'error');
    } finally {
      setLoading(false);
    }
  };

  // Enhanced image upload handler
  const handleImageUploaded = (newImageData) => {
    console.log('Image uploaded:', newImageData);
    setImageData(newImageData);
    
    // Auto advance to details tab if not in edit mode
    if (!isEditMode && activeTab === 'upload') {
      setTimeout(() => setActiveTab('details'), 1000);
    }
  };

  // Enhanced analysis complete handler
  const handleAnalysisComplete = (analysis) => {
    console.log('AI Analysis completed:', analysis);
    setVisionAnalysis(analysis);
    
    // Auto-fill product data from AI analysis
    if (analysis && !isEditMode) {
      setProductData(prev => ({
        ...prev,
        name: analysis.suggestedName || prev.name,
        description: analysis.description || prev.description,
        category: analysis.category || prev.category,
        colors: analysis.colors || prev.colors,
        material: analysis.material || prev.material
      }));
      
      if (analysis.tags) {
        setTags(prev => [...new Set([...prev, ...analysis.tags])]);
      }
    }
  };

  // Enhanced product change handler
  const handleProductChange = (newProductData) => {
    setProductData(newProductData);
    
    // Auto advance to story tab if name is filled
    if (newProductData.name && !isEditMode && activeTab === 'details') {
      // Optional: Auto advance after delay
    }
  };

  // Enhanced story generation handler
  const handleStoryGenerated = (newStory) => {
    setStory(newStory);
    
    // Auto advance to preview tab
    if (newStory && !isEditMode && activeTab === 'story') {
      setTimeout(() => setActiveTab('preview'), 1000);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className={`${isDarkMode ? 'bg-gray-800' : 'bg-white'} rounded-2xl p-6 max-w-7xl w-full max-h-[95vh] overflow-y-auto`}>
        
        {/* Header with loading indicator */}
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <h2 className={`text-xl font-bold ${isDarkMode ? 'text-white' : 'text-gray-900'} mb-2`}>
              <TranslateText>
                {isEditMode ? '📝 Edit Product with AI' : '🤖 AI Product Generator'}
              </TranslateText>
            </h2>
            {loading && (
              <div className="flex items-center gap-2 text-blue-500">
                <div className="w-4 h-4 border-2 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
                <span className="text-sm">
                  <TranslateText>Saving...</TranslateText>
                </span>
              </div>
            )}
          </div>
          <button 
            onClick={onClose} 
            disabled={loading}
            className="text-gray-500 hover:text-gray-700 p-2 rounded-lg disabled:opacity-50"
          >
            <XMarkIcon className="w-6 h-6" />
          </button>
        </div>

        {/* Enhanced Tab Navigation */}
        <div className="flex items-center justify-center mb-8 bg-gray-100 rounded-xl p-1">
          {[
            { id: 'dashboard', label: '📊 Products', disabled: isEditMode },
            { id: 'upload', label: '📸 Upload', disabled: false },
            { id: 'details', label: '📝 Details', disabled: !imageData && !isEditMode },
            { id: 'story', label: '📖 Story', disabled: !productData.name && !isEditMode },
            { id: 'preview', label: '👀 Preview', disabled: !story && !isEditMode }
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => !tab.disabled && setActiveTab(tab.id)}
              disabled={tab.disabled || loading}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-all ${
                activeTab === tab.id
                  ? 'bg-white text-blue-600 shadow-md'
                  : tab.disabled
                    ? 'text-gray-400 cursor-not-allowed'
                    : 'text-gray-600 hover:text-gray-800'
              }`}
            >
              <TranslateText>{tab.label}</TranslateText>
            </button>
          ))}
        </div>

        {/* Tab Content */}
        <div className="min-h-[500px]">
          {activeTab === 'dashboard' && !isEditMode && (
            <ProductDashboard
              onCreateNew={() => setActiveTab('upload')}
              onEditProduct={(product) => {
                setProductData(product);
                setTags(product.tags || []);
                setStory(product.story || '');
                setActiveTab('details');
              }}
              onDeleteProduct={handleDeleteProduct}
              showNotification={showNotification}
              isDarkMode={isDarkMode}
              loading={loading}
            />
          )}

          {activeTab === 'upload' && (
            <ProductUploadComponent
              onImageUploaded={handleImageUploaded}
              onAnalysisComplete={handleAnalysisComplete}
              showNotification={showNotification}
              isDarkMode={isDarkMode}
              isEditMode={isEditMode}
              existingImage={editingProduct?.imageUrl}
              loading={loading}
            />
          )}

          {activeTab === 'details' && (
            <ProductDetailsForm
              initialData={productData}
              visionAnalysis={visionAnalysis}
              onProductChange={handleProductChange}
              onTagsChange={setTags}
              showNotification={showNotification}
              isDarkMode={isDarkMode}
              tags={tags}
              loading={loading}
            />
          )}

          {activeTab === 'story' && (
            <AIStoryGenerator
              productData={productData}
              tags={tags}
              onStoryGenerated={handleStoryGenerated}
              showNotification={showNotification}
              isDarkMode={isDarkMode}
              initialStory={story}
              loading={loading}
            />
          )}

          {activeTab === 'preview' && (
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <h3 className={`text-lg font-semibold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                  <TranslateText>👀 Product Preview</TranslateText>
                </h3>
                
                {isEditMode && (
                  <button
                    onClick={() => handleDeleteProduct(editingProduct.id)}
                    disabled={loading}
                    className="bg-red-500 text-white px-4 py-2 rounded-lg hover:bg-red-600 transition-colors disabled:opacity-50"
                  >
                    <TranslateText>🗑️ Delete Product</TranslateText>
                  </button>
                )}
              </div>
              
              {/* Enhanced Preview Content */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div className="space-y-4">
                  {(imageData?.cloudinaryUrl || editingProduct?.imageUrl) && (
                    <div className="relative">
                      <img 
                        src={imageData?.cloudinaryUrl || editingProduct?.imageUrl} 
                        alt="Product" 
                        className="w-full h-64 object-cover rounded-lg shadow-md" 
                      />
                      <div className="absolute top-2 right-2 bg-black bg-opacity-50 text-white px-2 py-1 rounded text-xs">
                        <TranslateText>AI Enhanced</TranslateText>
                      </div>
                    </div>
                  )}
                  
                  {visionAnalysis && (
                    <div className="bg-blue-50 p-4 rounded-lg">
                      <h4 className="font-semibold text-blue-800 mb-2">
                        <TranslateText>🤖 AI Analysis</TranslateText>
                      </h4>
                      <p className="text-blue-700 text-sm">
                        <TranslateText>{visionAnalysis.description}</TranslateText>
                      </p>
                    </div>
                  )}
                </div>
                
                <div className="space-y-4">
                  <div>
                    <h4 className="font-bold text-xl mb-2">
                      <TranslateText>{productData.name || 'Product Name'}</TranslateText>
                    </h4>
                    <p className="text-gray-600 mb-3">
                      <TranslateText>{productData.description || 'Product description'}</TranslateText>
                    </p>
                    <p className="font-bold text-2xl text-green-600">
                      ₹{productData.price || 0}
                    </p>
                  </div>
                  
                  {productData.category && (
                    <div className="flex gap-2 items-center">
                      <span className="bg-gray-200 px-3 py-1 rounded-full text-sm">
                        <TranslateText>{productData.category}</TranslateText>
                      </span>
                      {productData.subcategory && (
                        <span className="bg-gray-100 px-2 py-1 rounded text-xs">
                          <TranslateText>{productData.subcategory}</TranslateText>
                        </span>
                      )}
                    </div>
                  )}
                  
                  {tags && tags.length > 0 && (
                    <div className="flex flex-wrap gap-2">
                      {tags.slice(0, 5).map((tag, index) => (
                        <span 
                          key={index}
                          className="bg-purple-100 text-purple-800 px-2 py-1 rounded text-xs"
                        >
                          <TranslateText>{tag}</TranslateText>
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              </div>

              {story && (
                <div className="bg-gradient-to-r from-purple-50 to-pink-50 p-6 rounded-xl">
                  <h4 className="font-semibold mb-3 text-purple-800">
                    <TranslateText>📖 AI Generated Story</TranslateText>
                  </h4>
                  <div className="prose prose-sm max-w-none">
                    <TranslateText>{story}</TranslateText>
                  </div>
                </div>
              )}

              {/* Save Button */}
              <div className="text-center pt-6 border-t">
                <button
                  onClick={handleSaveProduct}
                  disabled={loading}
                  className="bg-gradient-to-r from-pink-500 to-violet-600 text-white px-12 py-4 rounded-xl font-bold text-lg hover:shadow-xl transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  {loading ? (
                    <span className="flex items-center gap-2">
                      <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                      <TranslateText>{isEditMode ? 'Updating...' : 'Saving...'}</TranslateText>
                    </span>
                  ) : (
                    <TranslateText>
                      {isEditMode ? '💾 Update Product' : '💾 Save AI Product'}
                    </TranslateText>
                  )}
                </button>
                
                <p className="text-gray-500 text-sm mt-2">
                  <TranslateText>
                    {isEditMode ? 'Update your product with AI enhancements' : 'Save your AI-generated product to database'}
                  </TranslateText>
                </p>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ProductPageModal;
