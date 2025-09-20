// components/common/ProductDetailsForm.jsx
import React, { useState, useEffect } from 'react';
import { SparklesIcon, PencilIcon } from '@heroicons/react/24/outline';
import API_CONFIG from '../../../config/apiConfig';
import { TranslateText, useTranslation } from '../../../Buyer-panel/components/TranslationWrapper';

const ProductDetailsForm = ({ 
  initialData = {}, 
  visionAnalysis = null, 
  onProductChange, 
  onTagsChange,
  showNotification, 
  isDarkMode 
}) => {
  const { translate, currentLanguage } = useTranslation();
  
  const [productData, setProductData] = useState({
    name: '',
    description: '',
    price: '',
    category: '',
    craftTime: '',
    materials: '',
    dimensions: '',
    quantity: '1',
    weight: '',
    color: '',
    style: '',
    ...initialData
  });
  
  const [tags, setTags] = useState([]);
  const [isGenerating, setIsGenerating] = useState(false);

  // Update parent when data changes
  useEffect(() => {
    onProductChange?.(productData);
  }, [productData, onProductChange]);

  useEffect(() => {
    onTagsChange?.(tags);
  }, [tags, onTagsChange]);

  // Generate product details using Gemini AI
  const generateProductDetails = async () => {
    if (!visionAnalysis) {
      showNotification('❌ No image analysis available', 'error');
      return;
    }

    setIsGenerating(true);
    
    try {
      const labels = visionAnalysis?.labelAnnotations?.map(l => l.description).join(', ') || '';
      const detectedText = visionAnalysis?.textAnnotations?.[0]?.description || '';
      const objects = visionAnalysis?.localizedObjectAnnotations?.map(o => o.name).join(', ') || '';

      const prompt = currentLanguage === 'hi' ? 
        `आप एक expert product analyst हैं। Vision AI analysis के आधार पर product information generate करें:

**DETECTED DATA:**
- Labels: ${labels}
- Text: ${detectedText}
- Objects: ${objects}

**GENERATE (Hindi में):**
PRODUCT_NAME: [attractive name]
CATEGORY: [Pottery/Textiles/Jewelry/Decorative/Furniture/Paintings]
DESCRIPTION: [2-3 lines description]
MATERIALS: [materials used]
CRAFT_TIME: [estimated time]
ESTIMATED_PRICE: [price in INR]
COLORS: [colors visible]
STYLE: [Traditional/Modern/Contemporary]
TAGS: [3-5 SEO tags, comma separated]
WEIGHT: [estimated weight]
DIMENSIONS: [approximate size]` :

        `You are an expert product analyst. Generate product information based on Vision AI analysis:

**DETECTED DATA:**
- Labels: ${labels}
- Text: ${detectedText}
- Objects: ${objects}

**GENERATE:**
PRODUCT_NAME: [attractive name]
CATEGORY: [Pottery/Textiles/Jewelry/Decorative/Furniture/Paintings]
DESCRIPTION: [2-3 lines description]
MATERIALS: [materials used]
CRAFT_TIME: [estimated time]
ESTIMATED_PRICE: [price in INR]
COLORS: [colors visible]
STYLE: [Traditional/Modern/Contemporary]
TAGS: [3-5 SEO tags, comma separated]
WEIGHT: [estimated weight]
DIMENSIONS: [approximate size]`;

      const response = await fetch(
        `${API_CONFIG.GEMINI_API_URL}?key=${API_CONFIG.GEMINI_API_KEY}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }] }],
            generationConfig: {
              maxOutputTokens: 2000,
              temperature: 0.7,
              topP: 0.8,
              topK: 30,
            },
          }),
        }
      );

      if (!response.ok) {
        throw new Error(`Gemini API Error: ${response.status}`);
      }

      const data = await response.json();
      const textOutput = data?.candidates?.[0]?.content?.parts?.[0]?.text;

      if (textOutput) {
        const parsed = parseGeminiResponse(textOutput);
        setProductData(prev => ({ ...prev, ...parsed.productData }));
        setTags(parsed.tags);
        showNotification('✅ AI generated product details!', 'success');
      } else {
        throw new Error('No valid response from Gemini AI');
      }

    } catch (error) {
      console.error('❌ AI generation failed:', error);
      showNotification(`❌ AI generation failed: ${error.message}`, 'error');
    } finally {
      setIsGenerating(false);
    }
  };

  // Parse Gemini AI response
  const parseGeminiResponse = (responseText) => {
    const lines = responseText.split('\n');
    const parsedData = {};
    const extractedTags = [];

    lines.forEach(line => {
      const cleanLine = line.trim();
      
      if (cleanLine.startsWith('PRODUCT_NAME:')) {
        parsedData.name = cleanLine.replace('PRODUCT_NAME:', '').trim();
      } else if (cleanLine.startsWith('CATEGORY:')) {
        parsedData.category = cleanLine.replace('CATEGORY:', '').trim();
      } else if (cleanLine.startsWith('DESCRIPTION:')) {
        parsedData.description = cleanLine.replace('DESCRIPTION:', '').trim();
      } else if (cleanLine.startsWith('MATERIALS:')) {
        parsedData.materials = cleanLine.replace('MATERIALS:', '').trim();
      } else if (cleanLine.startsWith('CRAFT_TIME:')) {
        parsedData.craftTime = cleanLine.replace('CRAFT_TIME:', '').trim();
      } else if (cleanLine.startsWith('ESTIMATED_PRICE:')) {
        const priceText = cleanLine.replace('ESTIMATED_PRICE:', '').trim();
        parsedData.price = priceText.replace(/[^\d]/g, '');
      } else if (cleanLine.startsWith('COLORS:')) {
        parsedData.color = cleanLine.replace('COLORS:', '').trim();
      } else if (cleanLine.startsWith('STYLE:')) {
        parsedData.style = cleanLine.replace('STYLE:', '').trim();
      } else if (cleanLine.startsWith('WEIGHT:')) {
        parsedData.weight = cleanLine.replace('WEIGHT:', '').trim();
      } else if (cleanLine.startsWith('DIMENSIONS:')) {
        parsedData.dimensions = cleanLine.replace('DIMENSIONS:', '').trim();
      } else if (cleanLine.startsWith('TAGS:')) {
        const tagsText = cleanLine.replace('TAGS:', '').trim();
        const parsedTags = tagsText.split(',').map(tag => tag.trim()).filter(tag => tag.length > 0);
        extractedTags.push(...parsedTags);
      }
    });

    return { productData: parsedData, tags: extractedTags };
  };

  // Handle form input changes
  const handleInputChange = (field, value) => {
    setProductData(prev => ({ ...prev, [field]: value }));
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h3 className={`text-lg font-semibold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
          <TranslateText>🤖 AI Generated Product Details</TranslateText>
        </h3>
        
        {visionAnalysis && (
          <button
            onClick={generateProductDetails}
            disabled={isGenerating}
            className="flex items-center space-x-2 px-4 py-2 bg-gradient-to-r from-blue-500 to-purple-600 text-white rounded-lg hover:shadow-md transition-all disabled:opacity-50"
          >
            <SparklesIcon className={`w-4 h-4 ${isGenerating ? 'animate-spin' : ''}`} />
            <span>
              <TranslateText>
                {isGenerating ? 'Generating...' : 'AI Generate'}
              </TranslateText>
            </span>
          </button>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left Column */}
        <div className="space-y-4">
          <input
            type="text"
            placeholder="Product Name *"
            value={productData.name}
            onChange={(e) => handleInputChange('name', e.target.value)}
            className={`w-full p-3 rounded-lg border ${
              isDarkMode ? 'bg-gray-700 border-gray-600 text-white placeholder-gray-400' 
                         : 'bg-white border-gray-300 placeholder-gray-500'
            } ${productData.name ? 'border-green-300 bg-green-50' : ''} 
            transition-colors focus:border-blue-500 focus:ring-2 focus:ring-blue-200`}
          />

          <textarea
            placeholder="Description *"
            value={productData.description}
            onChange={(e) => handleInputChange('description', e.target.value)}
            rows={3}
            className={`w-full p-3 rounded-lg border resize-none ${
              isDarkMode ? 'bg-gray-700 border-gray-600 text-white placeholder-gray-400' 
                         : 'bg-white border-gray-300 placeholder-gray-500'
            } ${productData.description ? 'border-green-300 bg-green-50' : ''} 
            transition-colors focus:border-blue-500 focus:ring-2 focus:ring-blue-200`}
          />

          <div className="grid grid-cols-2 gap-4">
            <input
              type="number"
              placeholder="Price (₹) *"
              value={productData.price}
              onChange={(e) => handleInputChange('price', e.target.value)}
              className={`w-full p-3 rounded-lg border ${
                isDarkMode ? 'bg-gray-700 border-gray-600 text-white placeholder-gray-400' 
                           : 'bg-white border-gray-300 placeholder-gray-500'
              } ${productData.price ? 'border-green-300 bg-green-50' : ''} 
              transition-colors focus:border-blue-500 focus:ring-2 focus:ring-blue-200`}
            />

            <input
              type="number"
              placeholder="Quantity"
              value={productData.quantity}
              onChange={(e) => handleInputChange('quantity', e.target.value)}
              className={`w-full p-3 rounded-lg border ${
                isDarkMode ? 'bg-gray-700 border-gray-600 text-white placeholder-gray-400' 
                           : 'bg-white border-gray-300 placeholder-gray-500'
              } transition-colors focus:border-blue-500 focus:ring-2 focus:ring-blue-200`}
            />
          </div>

          <select
            value={productData.category}
            onChange={(e) => handleInputChange('category', e.target.value)}
            className={`w-full p-3 rounded-lg border ${
              isDarkMode ? 'bg-gray-700 border-gray-600 text-white' 
                         : 'bg-white border-gray-300'
            } ${productData.category ? 'border-green-300 bg-green-50' : ''} 
            transition-colors focus:border-blue-500 focus:ring-2 focus:ring-blue-200`}
          >
            <option value=""><TranslateText>Select Category *</TranslateText></option>
            <option value="Pottery"><TranslateText>🏺 Pottery</TranslateText></option>
            <option value="Textiles"><TranslateText>🧵 Textiles</TranslateText></option>
            <option value="Jewelry"><TranslateText>💍 Jewelry</TranslateText></option>
            <option value="Decorative"><TranslateText>🎨 Decorative</TranslateText></option>
            <option value="Furniture"><TranslateText>🪑 Furniture</TranslateText></option>
            <option value="Paintings"><TranslateText>🖼️ Paintings</TranslateText></option>
          </select>
        </div>

        {/* Right Column */}
        <div className="space-y-4">
          <input
            type="text"
            placeholder="Materials"
            value={productData.materials}
            onChange={(e) => handleInputChange('materials', e.target.value)}
            className={`w-full p-3 rounded-lg border ${
              isDarkMode ? 'bg-gray-700 border-gray-600 text-white placeholder-gray-400' 
                         : 'bg-white border-gray-300 placeholder-gray-500'
            } transition-colors focus:border-blue-500 focus:ring-2 focus:ring-blue-200`}
          />

          <input
            type="text"
            placeholder="Craft Time"
            value={productData.craftTime}
            onChange={(e) => handleInputChange('craftTime', e.target.value)}
            className={`w-full p-3 rounded-lg border ${
              isDarkMode ? 'bg-gray-700 border-gray-600 text-white placeholder-gray-400' 
                         : 'bg-white border-gray-300 placeholder-gray-500'
            } transition-colors focus:border-blue-500 focus:ring-2 focus:ring-blue-200`}
          />

          <div className="grid grid-cols-2 gap-4">
            <input
              type="text"
              placeholder="Weight"
              value={productData.weight}
              onChange={(e) => handleInputChange('weight', e.target.value)}
              className={`w-full p-3 rounded-lg border ${
                isDarkMode ? 'bg-gray-700 border-gray-600 text-white placeholder-gray-400' 
                           : 'bg-white border-gray-300 placeholder-gray-500'
              } transition-colors focus:border-blue-500 focus:ring-2 focus:ring-blue-200`}
            />

            <input
              type="text"
              placeholder="Colors"
              value={productData.color}
              onChange={(e) => handleInputChange('color', e.target.value)}
              className={`w-full p-3 rounded-lg border ${
                isDarkMode ? 'bg-gray-700 border-gray-600 text-white placeholder-gray-400' 
                           : 'bg-white border-gray-300 placeholder-gray-500'
              } transition-colors focus:border-blue-500 focus:ring-2 focus:ring-blue-200`}
            />
          </div>

          <input
            type="text"
            placeholder="Dimensions"
            value={productData.dimensions}
            onChange={(e) => handleInputChange('dimensions', e.target.value)}
            className={`w-full p-3 rounded-lg border ${
              isDarkMode ? 'bg-gray-700 border-gray-600 text-white placeholder-gray-400' 
                         : 'bg-white border-gray-300 placeholder-gray-500'
            } transition-colors focus:border-blue-500 focus:ring-2 focus:ring-blue-200`}
          />

          <input
            type="text"
            placeholder="Style"
            value={productData.style}
            onChange={(e) => handleInputChange('style', e.target.value)}
            className={`w-full p-3 rounded-lg border ${
              isDarkMode ? 'bg-gray-700 border-gray-600 text-white placeholder-gray-400' 
                         : 'bg-white border-gray-300 placeholder-gray-500'
            } transition-colors focus:border-blue-500 focus:ring-2 focus:ring-blue-200`}
          />
        </div>
      </div>

      {/* AI Generated Tags */}
      {tags.length > 0 && (
        <div>
          <h4 className="font-medium mb-3">
            <TranslateText>🏷️ AI Generated SEO Tags</TranslateText>
          </h4>
          <div className="flex flex-wrap gap-2">
            {tags.map((tag, index) => (
              <span 
                key={index} 
                className="px-3 py-1 bg-gradient-to-r from-blue-100 to-purple-100 text-blue-800 rounded-full text-sm"
              >
                <TranslateText>{tag}</TranslateText>
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default ProductDetailsForm;
