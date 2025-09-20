// components/models/ProductPageModal.jsx
import React, { useState } from 'react';
import { XMarkIcon } from '@heroicons/react/24/outline';
import { getAuth } from 'firebase/auth';
import { app } from '../../config/firebase';

// Import optimized components
import ProductUploadComponent from '../common/ProductUploadComponent';
import ProductDetailsForm from '../common/ProductDetailsForm';
import AIStoryGenerator from '../common/AIStoryGenerator';
import ProductDashboard from '../common/ProductDashboard';
import { TranslateText } from '../../Buyer-panel/components/TranslationWrapper';

const ProductPageModal = ({ isDarkMode, onClose, onSave, showNotification, editingProduct }) => {
  const auth = getAuth(app);
  const isEditMode = Boolean(editingProduct);
  
  const [activeTab, setActiveTab] = useState(isEditMode ? 'details' : 'dashboard');
  const [imageData, setImageData] = useState(null);
  const [visionAnalysis, setVisionAnalysis] = useState(null);
  const [productData, setProductData] = useState(editingProduct || {});
  const [tags, setTags] = useState(editingProduct?.tags || []);
  const [story, setStory] = useState(editingProduct?.story || '');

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

  // Save product function (implement based on your needs)
  const handleSaveProduct = async () => {
    try {
      // Implementation depends on your Firebase structure
      showNotification('✅ Product saved successfully!', 'success');
      if (onSave) onSave(productData);
      setTimeout(() => onClose(), 2000);
    } catch (error) {
      showNotification(`❌ Save failed: ${error.message}`, 'error');
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className={`${isDarkMode ? 'bg-gray-800' : 'bg-white'} rounded-2xl p-6 max-w-7xl w-full max-h-[95vh] overflow-y-auto`}>
        
        {/* Header */}
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className={`text-xl font-bold ${isDarkMode ? 'text-white' : 'text-gray-900'} mb-2`}>
              <TranslateText>
                {isEditMode ? '📝 Edit Product with AI' : 'Product Generator'}
              </TranslateText>
            </h2>
          </div>
          <button onClick={onClose} className="text-gray-500 hover:text-gray-700 p-2 rounded-lg">
            <XMarkIcon className="w-6 h-6" />
          </button>
        </div>

        {/* Tab Navigation */}
        <div className="flex items-center justify-center mb-8 bg-gray-100 rounded-xl p-1">
          {[
            { id: 'dashboard', label: 'Products', disabled: isEditMode },
            { id: 'upload', label: 'Upload', disabled: false },
            { id: 'details', label: 'Details', disabled: !imageData && !isEditMode },
            { id: 'story', label: 'Story', disabled: !productData.name && !isEditMode },
            { id: 'preview', label: 'Preview', disabled: !story && !isEditMode }
          ].map((tab) => (
            <button
              key={tab.id}
              onClick={() => !tab.disabled && setActiveTab(tab.id)}
              disabled={tab.disabled}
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
        <div className="min-h-[400px]">
          {activeTab === 'dashboard' && !isEditMode && (
            <ProductDashboard
              onCreateNew={() => setActiveTab('upload')}
              onEditProduct={(product) => {
                setProductData(product);
                setTags(product.tags || []);
                setStory(product.story || '');
                setActiveTab('details');
              }}
              showNotification={showNotification}
              isDarkMode={isDarkMode}
            />
          )}

          {activeTab === 'upload' && (
            <ProductUploadComponent
              onImageUploaded={setImageData}
              onAnalysisComplete={setVisionAnalysis}
              showNotification={showNotification}
              isDarkMode={isDarkMode}
              isEditMode={isEditMode}
              existingImage={editingProduct?.imageUrl}
            />
          )}

          {activeTab === 'details' && (
            <ProductDetailsForm
              initialData={productData}
              visionAnalysis={visionAnalysis}
              onProductChange={setProductData}
              onTagsChange={setTags}
              showNotification={showNotification}
              isDarkMode={isDarkMode}
            />
          )}

          {activeTab === 'story' && (
            <AIStoryGenerator
              productData={productData}
              tags={tags}
              onStoryGenerated={setStory}
              showNotification={showNotification}
              isDarkMode={isDarkMode}
              initialStory={story}
            />
          )}

          {activeTab === 'preview' && (
            <div className="space-y-6">
              <h3 className={`text-lg font-semibold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                <TranslateText>👀 Preview AI-Generated Product</TranslateText>
              </h3>
              
              {/* Preview content */}
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <div>
                  {imageData?.cloudinaryUrl && (
                    <img 
                      src={imageData.cloudinaryUrl} 
                      alt="Product" 
                      className="w-full h-48 object-cover rounded-lg" 
                    />
                  )}
                </div>
                <div>
                  <h4 className="font-semibold mb-2">
                    <TranslateText>{productData.name}</TranslateText>
                  </h4>
                  <p className="text-gray-600 mb-2">
                    <TranslateText>{productData.description}</TranslateText>
                  </p>
                  <p className="font-bold">₹{productData.price}</p>
                </div>
              </div>

              {story && (
                <div>
                  <h4 className="font-semibold mb-2">
                    <TranslateText>📖 AI Generated Story</TranslateText>
                  </h4>
                  <div className="p-4 bg-gray-50 rounded-lg">
                    <TranslateText>{story}</TranslateText>
                  </div>
                </div>
              )}

              <div className="text-center">
                <button
                  onClick={handleSaveProduct}
                  className="bg-gradient-to-r from-pink-500 to-violet-600 text-white px-8 py-3 rounded-xl font-medium hover:shadow-lg transition-all"
                >
                  <TranslateText>💾 Save AI Product</TranslateText>
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default ProductPageModal;
