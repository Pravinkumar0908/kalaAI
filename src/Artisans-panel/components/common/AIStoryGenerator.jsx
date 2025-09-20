// components/common/AIStoryGenerator.jsx
import React, { useState, useRef } from 'react';
import { 
  SparklesIcon, 
  MicrophoneIcon, 
  BookOpenIcon, 
  ArrowPathIcon 
} from '@heroicons/react/24/outline';
import API_CONFIG from '../../../config/apiConfig';
import { TranslateText, useTranslation } from '../../../Buyer-panel/components/TranslationWrapper';

const AIStoryGenerator = ({ 
  productData, 
  tags, 
  onStoryGenerated, 
  showNotification, 
  isDarkMode,
  initialStory = '' 
}) => {
  const { translate, currentLanguage } = useTranslation();
  
  const [storyInput, setStoryInput] = useState('');
  const [generatedStory, setGeneratedStory] = useState(initialStory);
  const [editedStory, setEditedStory] = useState(initialStory);
  const [language, setLanguage] = useState('hindi');
  const [storyTone, setStoryTone] = useState('friendly');
  const [isGenerating, setIsGenerating] = useState(false);
  const [isRecording, setIsRecording] = useState(false);
  
  const recognitionRef = useRef(null);

  // Voice recording functionality
  const toggleVoiceRecording = () => {
    if (isRecording) {
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
      setIsRecording(false);
      return;
    }

    if (!('webkitSpeechRecognition' in window)) {
      showNotification('❌ Voice recording not supported in this browser', 'error');
      return;
    }

    const recognition = new window.webkitSpeechRecognition();
    recognition.lang = language === 'hindi' ? 'hi-IN' : 'en-IN';
    recognition.continuous = false;
    recognition.interimResults = false;

    recognition.onstart = () => {
      setIsRecording(true);
      showNotification('🎤 Recording started...', 'info');
    };

    recognition.onresult = (event) => {
      const transcript = event.results[0].transcript;
      setStoryInput(transcript);
      showNotification('✅ Voice recorded successfully!', 'success');
    };

    recognition.onerror = (event) => {
      console.error('Speech recognition error:', event.error);
      showNotification('❌ Voice recording failed. Please try again.', 'error');
      setIsRecording(false);
    };

    recognition.onend = () => {
      setIsRecording(false);
    };

    recognition.start();
    recognitionRef.current = recognition;
  };

  // Generate story using Gemini AI
  const generateStory = async () => {
    if (!storyInput.trim()) {
      showNotification('❌ Please tell us about your craft first', 'error');
      return;
    }

    if (!productData.name || !productData.category) {
      showNotification('❌ Please fill product details first', 'error');
      return;
    }

    setIsGenerating(true);
    setGeneratedStory('');

    try {
      const highlightsText = tags.length > 0 ? tags.join(', ') : '';
      const storyLanguage = currentLanguage === 'hi' ? 'hindi' : currentLanguage === 'en' ? 'english' : language;

      const prompt = storyLanguage === 'hindi' ? 
        `आप एक expert marketing content writer हैं। एक compelling product story लिखें:

**🏪 PRODUCT INFORMATION:**
नाम: "${productData.name}"
श्रेणी: ${productData.category}
कीमत: ₹${productData.price}
सामग्री: ${productData.materials}
बनाने का समय: ${productData.craftTime}
विवरण: ${productData.description}

**👨‍🎨 ARTISAN की अपनी बात:**
"${storyInput}"

**🎯 STORY STYLE:** ${storyTone === 'friendly' ? 'दोस्ताना और व्यक्तिगत' : 'व्यावसायिक'}

${highlightsText ? `**✨ HIGHLIGHTS:** ${highlightsText}` : ''}

कृपया एक authentic marketing story बनाएं जो 300-400 words में हो और customers को connect करे।` :

        `You are an expert marketing content writer. Create a compelling product story:

**PRODUCT:** ${productData.name}
**CATEGORY:** ${productData.category}  
**PRICE:** ₹${productData.price}
**MATERIALS:** ${productData.materials}

**ARTISAN'S STORY:** "${storyInput}"
**TONE:** ${storyTone}
${highlightsText ? `**HIGHLIGHTS:** ${highlightsText}` : ''}
**LOCATION:** Rajasthan, India

Create a 300-400 word authentic marketing story that connects with customers.`;

      const response = await fetch(
        `${API_CONFIG.GEMINI_API_URL}?key=${API_CONFIG.GEMINI_API_KEY}`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            contents: [{ parts: [{ text: prompt }] }],
            generationConfig: {
              maxOutputTokens: 4000,
              temperature: 0.9,
              topP: 0.95,
              topK: 40,
            },
          }),
        }
      );

      if (!response.ok) {
        throw new Error(`Gemini API Error: ${response.status}`);
      }

      const data = await response.json();
      const textOutput = data?.candidates?.[0]?.content?.parts?.[0]?.text;

      if (textOutput?.trim()) {
        setGeneratedStory(textOutput);
        setEditedStory(textOutput);
        onStoryGenerated?.(textOutput);
        showNotification('📖 Story Generated Successfully!', 'success');
      } else {
        throw new Error('No valid text content received from Gemini AI');
      }

    } catch (error) {
      console.error('❌ Story generation failed:', error);
      showNotification(`❌ Story generation failed: ${error.message}`, 'error');
      setGeneratedStory('');
      setEditedStory('');
    } finally {
      setIsGenerating(false);
    }
  };

  // Handle story edit
  const handleStoryEdit = (value) => {
    setEditedStory(value);
    onStoryGenerated?.(value);
  };

  return (
    <div className="space-y-6">
      <h3 className={`text-lg font-semibold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
        <TranslateText>📖 AI Marketing Story Generator</TranslateText>
      </h3>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Input Section */}
        <div className="space-y-4">
          <h4 className="font-medium">
            <TranslateText>🎤 Tell Your Craft Story</TranslateText>
          </h4>

          <button
            onClick={toggleVoiceRecording}
            className={`w-full px-6 py-4 rounded-xl font-medium transition-all duration-300 flex items-center justify-center space-x-2 ${
              isRecording
                ? 'bg-red-500 text-white animate-pulse'
                : 'bg-blue-500 text-white hover:bg-blue-600'
            }`}
          >
            <MicrophoneIcon className="w-6 h-6" />
            <span>
              <TranslateText>
                {isRecording ? '🔴 Recording...' : '🎤 Record Your Story'}
              </TranslateText>
            </span>
          </button>

          <div className="text-center text-sm text-gray-500">
            <TranslateText>या</TranslateText>
          </div>

          <textarea
            placeholder="अपनी craft के बारे में बताएं..."
            value={storyInput}
            onChange={(e) => setStoryInput(e.target.value)}
            rows={6}
            className={`w-full p-4 rounded-lg border resize-none ${
              isDarkMode ? 'bg-gray-700 border-gray-600 text-white placeholder-gray-400' 
                         : 'bg-white border-gray-300 placeholder-gray-500'
            } transition-colors focus:border-blue-500 focus:ring-2 focus:ring-blue-200`}
          />
        </div>

        {/* Settings Section */}
        <div className="space-y-4">
          <h4 className="font-medium">
            <TranslateText>⚙️ Story Settings</TranslateText>
          </h4>

          <div>
            <label className={`block text-sm font-medium ${isDarkMode ? 'text-white' : 'text-gray-700'} mb-2`}>
              <TranslateText>भाषा / Language:</TranslateText>
            </label>
            <div className="flex space-x-2">
              <button
                onClick={() => setLanguage('hindi')}
                className={`flex-1 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                  language === 'hindi'
                    ? 'bg-blue-500 text-white'
                    : `${isDarkMode ? 'bg-gray-600 text-gray-300 hover:bg-gray-500' : 'bg-gray-200 text-gray-700 hover:bg-gray-300'}`
                }`}
              >
                <TranslateText>🇮🇳 Hindi</TranslateText>
              </button>
              <button
                onClick={() => setLanguage('english')}
                className={`flex-1 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                  language === 'english'
                    ? 'bg-blue-500 text-white'
                    : `${isDarkMode ? 'bg-gray-600 text-gray-300 hover:bg-gray-500' : 'bg-gray-200 text-gray-700 hover:bg-gray-300'}`
                }`}
              >
                <TranslateText>🇺🇸 English</TranslateText>
              </button>
            </div>
          </div>

          <div>
            <label className={`block text-sm font-medium ${isDarkMode ? 'text-white' : 'text-gray-700'} mb-2`}>
              <TranslateText>Story Tone:</TranslateText>
            </label>
            <div className="flex space-x-2">
              <button
                onClick={() => setStoryTone('friendly')}
                className={`flex-1 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                  storyTone === 'friendly'
                    ? 'bg-green-500 text-white'
                    : `${isDarkMode ? 'bg-gray-600 text-gray-300 hover:bg-gray-500' : 'bg-gray-200 text-gray-700 hover:bg-gray-300'}`
                }`}
              >
                <TranslateText>😊 Friendly</TranslateText>
              </button>
              <button
                onClick={() => setStoryTone('professional')}
                className={`flex-1 px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                  storyTone === 'professional'
                    ? 'bg-green-500 text-white'
                    : `${isDarkMode ? 'bg-gray-600 text-gray-300 hover:bg-gray-500' : 'bg-gray-200 text-gray-700 hover:bg-gray-300'}`
                }`}
              >
                <TranslateText>💼 Professional</TranslateText>
              </button>
            </div>
          </div>

          {tags.length > 0 && (
            <div>
              <label className={`block text-sm font-medium ${isDarkMode ? 'text-white' : 'text-gray-700'} mb-2`}>
                <TranslateText>AI Generated Highlights:</TranslateText>
              </label>
              <div className="flex flex-wrap gap-2">
                {tags.map((highlight, index) => (
                  <span
                    key={index}
                    className="px-3 py-1 bg-gradient-to-r from-green-100 to-blue-100 text-green-800 rounded-full text-sm"
                  >
                    <TranslateText>{highlight} ✨</TranslateText>
                  </span>
                ))}
              </div>
            </div>
          )}

          <button
            onClick={generateStory}
            disabled={!storyInput.trim() || isGenerating || !productData.name}
            className="w-full bg-gradient-to-r from-purple-500 to-pink-500 text-white px-6 py-4 rounded-xl font-medium hover:shadow-lg transition-all duration-300 flex items-center justify-center space-x-2 disabled:opacity-50"
          >
            <SparklesIcon className="w-6 h-6" />
            <span>
              {isGenerating ? (
                <>
                  <ArrowPathIcon className="w-5 h-5 inline animate-spin mr-2" />
                  <TranslateText>Gemini AI Creating Story...</TranslateText>
                </>
              ) : (
                <TranslateText>✨ Generate AI Marketing Story</TranslateText>
              )}
            </span>
          </button>
        </div>
      </div>

      {/* Generated Story */}
      {(generatedStory || isGenerating || editedStory) && (
        <div>
          <h4 className="font-semibold mb-3 flex items-center">
            <BookOpenIcon className="w-5 h-5 text-yellow-400 mr-2" />
            <TranslateText>AI Generated Marketing Story</TranslateText>
            {isGenerating && <ArrowPathIcon className="w-4 h-4 animate-spin text-blue-500 ml-2" />}
          </h4>

          {isGenerating ? (
            <div className="flex items-center justify-center h-32 bg-gradient-to-r from-blue-50 to-purple-50 rounded-lg">
              <div className="text-center">
                <ArrowPathIcon className="w-8 h-8 text-blue-500 animate-spin mx-auto mb-2" />
                <p className="text-blue-600 font-medium">
                  <TranslateText>Gemini AI creating marketing story...</TranslateText>
                </p>
                <p className="text-sm text-gray-500 mt-1">
                  <TranslateText>Using product details & your story</TranslateText>
                </p>
              </div>
            </div>
          ) : (generatedStory || editedStory) ? (
            <div className="space-y-3">
              <div className={`p-3 rounded-lg ${
                isDarkMode ? 'bg-purple-900/20 border border-purple-500/30' 
                           : 'bg-purple-50 border border-purple-200'
              }`}>
                <p className={`text-sm ${isDarkMode ? 'text-purple-300' : 'text-purple-700'}`}>
                  <TranslateText>🤖 Generated by Gemini AI using your product details and story</TranslateText>
                </p>
              </div>
              
              <textarea
                value={editedStory}
                onChange={(e) => handleStoryEdit(e.target.value)}
                rows={8}
                className={`w-full p-4 rounded-lg border resize-none text-sm ${
                  isDarkMode ? 'bg-gray-700 border-gray-600 text-white' 
                             : 'bg-white border-gray-300'
                } transition-colors focus:border-blue-500 focus:ring-2 focus:ring-blue-200`}
              />
            </div>
          ) : null}
        </div>
      )}
    </div>
  );
};

export default AIStoryGenerator;
