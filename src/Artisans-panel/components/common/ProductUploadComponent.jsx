// components/common/ProductUploadComponent.jsx
import React, { useState, useRef } from 'react';
import { CameraIcon, ArrowPathIcon, CloudArrowUpIcon } from '@heroicons/react/24/outline';
import API_CONFIG, { validateApiConfig } from '../../../config/apiConfig';
import { TranslateText } from '../../../Buyer-panel/components/TranslationWrapper';

const ProductUploadComponent = ({ 
  onImageUploaded, 
  onAnalysisComplete, 
  showNotification, 
  isDarkMode,
  isEditMode = false,
  existingImage = null 
}) => {
  const [selectedImage, setSelectedImage] = useState(existingImage);
  const [isUploading, setIsUploading] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const fileInputRef = useRef(null);

  // Validate API configuration on component mount
  React.useEffect(() => {
    try {
      validateApiConfig();
    } catch (error) {
      showNotification(`❌ Configuration Error: ${error.message}`, 'error');
    }
  }, []);

  // Enhanced image upload to Cloudinary
  const uploadToCloudinary = async (file) => {
    try {
      const formData = new FormData();
      formData.append('file', file);
      formData.append('upload_preset', API_CONFIG.CLOUDINARY_UPLOAD_PRESET);
      formData.append('cloud_name', API_CONFIG.CLOUDINARY_CLOUD_NAME);

      const xhr = new XMLHttpRequest();
      
      return new Promise((resolve, reject) => {
        xhr.upload.addEventListener('progress', (e) => {
          if (e.lengthComputable) {
            const progress = Math.round((e.loaded * 100) / e.total);
            setUploadProgress(progress);
          }
        });

        xhr.addEventListener('load', () => {
          if (xhr.status === 200) {
            const response = JSON.parse(xhr.responseText);
            resolve(response.secure_url);
          } else {
            reject(new Error(`Upload failed: ${xhr.statusText}`));
          }
        });

        xhr.addEventListener('error', () => {
          reject(new Error('Network error during upload'));
        });

        xhr.open('POST', `${API_CONFIG.CLOUDINARY_UPLOAD_URL}/${API_CONFIG.CLOUDINARY_CLOUD_NAME}/image/upload`);
        xhr.send(formData);
      });
    } catch (error) {
      throw new Error(`Cloudinary upload failed: ${error.message}`);
    }
  };

  // Vision API analysis
  const analyzeWithVisionAPI = async (imageBase64) => {
    try {
      const base64Image = imageBase64.includes(',') ? imageBase64.split(',')[1] : imageBase64;

      const response = await fetch(`${API_CONFIG.VISION_API_URL}?key=${API_CONFIG.GOOGLE_VISION_API_KEY}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          requests: [{
            image: { content: base64Image },
            features: [
              { type: 'LABEL_DETECTION', maxResults: 15 },
              { type: 'TEXT_DETECTION', maxResults: 10 },
              { type: 'OBJECT_LOCALIZATION', maxResults: 10 }
            ]
          }]
        })
      });

      if (!response.ok) {
        throw new Error(`Vision API Error: ${response.status}`);
      }

      const data = await response.json();
      return data.responses[0];
    } catch (error) {
      throw new Error(`Vision analysis failed: ${error.message}`);
    }
  };

  // Enhanced image processing
  const enhanceImage = (imageData) => {
    return new Promise((resolve) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const ctx = canvas.getContext('2d');

        const maxWidth = 1000;
        const maxHeight = 800;
        let { width, height } = img;

        if (width > maxWidth || height > maxHeight) {
          const ratio = Math.min(maxWidth / width, maxHeight / height);
          width *= ratio;
          height *= ratio;
        }

        canvas.width = width;
        canvas.height = height;
        ctx.filter = 'brightness(1.1) contrast(1.2) saturate(1.2)';
        ctx.drawImage(img, 0, 0, width, height);
        
        resolve(canvas.toDataURL('image/jpeg', 0.9));
      };
      img.onerror = () => resolve(imageData);
      img.src = imageData;
    });
  };

  // Main upload handler
  const handleImageUpload = async (event) => {
    const file = event.target.files[0];
    if (!file) return;

    // Validate file
    if (file.size > 5 * 1024 * 1024) {
      showNotification('❌ Image too large. Please select under 5MB.', 'error');
      return;
    }

    if (!file.type.startsWith('image/')) {
      showNotification('❌ Please select a valid image file.', 'error');
      return;
    }

    const reader = new FileReader();
    reader.onload = async (e) => {
      const imageData = e.target.result;
      setSelectedImage(imageData);
      setIsUploading(true);
      setIsAnalyzing(true);
      setUploadProgress(0);

      try {
        showNotification('🌤️ Uploading to cloud storage...', 'info');
        
        // Step 1: Upload to Cloudinary
        const cloudinaryUrl = await uploadToCloudinary(file);
        showNotification('✅ Image uploaded successfully!', 'success');
        
        // Step 2: Enhance image
        const enhancedImage = await enhanceImage(imageData);
        
        // Step 3: Analyze with Vision API
        showNotification('🔍 AI analyzing image...', 'info');
        const analysis = await analyzeWithVisionAPI(imageData);
        
        // Notify parent components
        onImageUploaded({
          originalImage: imageData,
          enhancedImage,
          cloudinaryUrl
        });
        
        onAnalysisComplete(analysis);
        
        showNotification('✅ AI analysis complete!', 'success');
        
      } catch (error) {
        console.error('❌ Upload/Analysis failed:', error);
        showNotification(`❌ Failed: ${error.message}`, 'error');
      } finally {
        setIsUploading(false);
        setIsAnalyzing(false);
        setUploadProgress(0);
      }
    };

    reader.readAsDataURL(file);
  };

  return (
    <div className="space-y-6">
      <div className="text-center">
        <h3 className={`text-lg font-semibold ${isDarkMode ? 'text-white' : 'text-gray-900'} mb-4`}>
          <TranslateText>🤖 AI-Powered Image Analysis</TranslateText>
        </h3>
        
        <button
          onClick={() => fileInputRef.current?.click()}
          disabled={isUploading || isAnalyzing}
          className="w-full max-w-md mx-auto bg-gradient-to-r from-pink-500 to-violet-600 text-white px-6 py-4 rounded-xl font-medium hover:shadow-lg transition-all duration-300 flex items-center justify-center space-x-2 disabled:opacity-50"
        >
          <CameraIcon className="w-6 h-6" />
          <span>
            <TranslateText>
              {isUploading ? '📤 Uploading...' : 
               isAnalyzing ? '🤖 AI Analyzing...' : 
               '📷 Upload for AI Analysis'}
            </TranslateText>
          </span>
        </button>

        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          onChange={handleImageUpload}
          className="hidden"
          disabled={isUploading || isAnalyzing}
        />

        {/* Progress Bar */}
        {isUploading && uploadProgress > 0 && (
          <div className="mt-4 w-full max-w-md mx-auto">
            <div className="bg-gray-200 rounded-full h-2">
              <div 
                className="bg-gradient-to-r from-pink-500 to-violet-600 h-2 rounded-full transition-all duration-300"
                style={{ width: `${uploadProgress}%` }}
              />
            </div>
            <p className="text-sm text-gray-600 mt-1">{uploadProgress}%</p>
          </div>
        )}
      </div>

      {/* Image Preview */}
      {selectedImage && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div>
            <p className="text-sm font-medium text-gray-500 mb-2">
              <TranslateText>📷 Original Image</TranslateText>
            </p>
            <img 
              src={selectedImage} 
              alt="Original" 
              className="w-full h-64 object-cover rounded-lg border-2 border-gray-200" 
            />
          </div>
          <div>
            <p className="text-sm font-medium text-gray-500 mb-2 flex items-center">
              <TranslateText>✨ AI Enhanced Preview</TranslateText>
              {(isUploading || isAnalyzing) && (
                <ArrowPathIcon className="w-4 h-4 inline animate-spin ml-2" />
              )}
            </p>
            {(isUploading || isAnalyzing) ? (
              <div className="w-full h-64 bg-gradient-to-r from-pink-100 to-violet-100 rounded-lg flex items-center justify-center">
                <div className="text-center">
                  <ArrowPathIcon className="w-12 h-12 text-violet-500 animate-spin mx-auto mb-4" />
                  <p className="text-violet-600 font-medium">
                    <TranslateText>AI Processing...</TranslateText>
                  </p>
                </div>
              </div>
            ) : (
              <img 
                src={selectedImage} 
                alt="Enhanced" 
                className="w-full h-64 object-cover rounded-lg border-2 border-green-200" 
              />
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default ProductUploadComponent;
