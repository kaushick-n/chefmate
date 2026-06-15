import React, { useState, useEffect, useRef } from 'react';
import { StatusBar } from 'expo-status-bar';
import { 
  StyleSheet, 
  Text, 
  View, 
  ScrollView, 
  TextInput, 
  TouchableOpacity, 
  Image, 
  SafeAreaView, 
  Modal, 
  Animated, 
  Dimensions, 
  Platform
} from 'react-native';
import { 
  ChefHat, 
  Mic, 
  Send, 
  ChevronDown, 
  ChevronLeft, 
  X, 
  ArrowLeft, 
  User, 
  Play, 
  Clock, 
  RotateCcw, 
  Sparkles, 
  Volume2,
  Check,
  Info
} from 'lucide-react-native';

const WINDOW_WIDTH = Dimensions.get('window').width;
const WINDOW_HEIGHT = Dimensions.get('window').height;

// Active AI models data
const AI_MODELS = [
  { id: 'gpt4o', name: 'Gourmet GPT-4o', desc: 'Precision plating, fusion concepts, and complex ingredient swaps.' },
  { id: 'chefpro', name: 'Chef Pro-v1.2', desc: 'Fast, practical home-cooking rules based on pantry leftovers.' },
  { id: 'claude', name: 'Culinary Claude 3.5', desc: 'Historical accuracy, strict baking ratios, and chemical food science.' }
];

// Available cuisine styles
const CUISINE_STYLES = [
  { id: 'italian', name: 'Italian-Style', icon: '🇮🇹', desc: 'Rich garlic, olive oil, fresh herbs, and parmesan profiles.' },
  { id: 'french', name: 'French-Country', icon: '🇫🇷', desc: 'Butter-basted, sage/thyme infused, rustic reductions.' },
  { id: 'mexican', name: 'Mexican-Street', icon: '🇲🇽', desc: 'Charred chili, citrus zests, coriander, and light broths.' },
  { id: 'japanese', name: 'Japanese-Fusion', icon: '🇯🇵', desc: 'Umami soy, ginger, mirin glaze, and sesame finishes.' }
];

// Seed recipe options based on chat output
const MOCK_RECIPES = [
  {
    id: 'tuscan',
    name: 'Tuscan Garlic Chicken',
    style: 'Italian-Style',
    prepTime: '25 mins',
    image: require('./assets/tuscan_chicken.png'),
    ingredients: [
      { name: 'Chicken Breast', required: true },
      { name: 'Spinach', required: true, swappable: true, swapKey: 'spinach' },
      { name: 'Garlic', required: true, swappable: true, swapKey: 'garlic' },
      { name: 'Heavy Cream', required: true, swappable: true, swapKey: 'cream' },
      { name: 'Parmesan Cheese', required: false }
    ],
    steps: [
      {
        instruction: 'Season the chicken breasts with Italian herbs, salt, and pepper. Heat olive oil in a large skillet over medium-high heat.',
        subtasks: ['Sprinkle spices on both sides of chicken breasts', 'Add 1 tbsp olive oil to skillet and heat']
      },
      {
        instruction: 'Sear the chicken in the skillet for 5-6 minutes on each side until golden brown and cooked through, then transfer to a clean plate.',
        subtasks: ['Cook chicken 5 mins first side', 'Flip and cook 5 mins second side', 'Transfer chicken to plate and cover']
      },
      {
        instruction: 'In the same skillet, reduce heat and sauté minced [garlic] for 1 minute until fragrant. Pour in the [cream] and bring to a gentle simmer.',
        subtasks: ['Sauté garlic/shallot until fragrant', 'Pour cream slowly while whisking to scrape up pan drippings']
      },
      {
        instruction: 'Slowly fold the fresh [spinach] and grated cheese into the simmering sauce. Stir until the [spinach] starts to wilt, about 2 minutes.',
        subtasks: ['Add greens in batches', 'Whisk in cheese until smooth and incorporated']
      },
      {
        instruction: 'Return the seared chicken and its resting juices to the skillet, spooning the rich [cream] sauce over the chicken breasts.',
        subtasks: ['Place chicken back in pan', 'Spoon sauce over chicken to coat completely']
      },
      {
        instruction: 'Simmer for 3 more minutes until hot, garnish with freshly chopped basil, and serve immediately with crusty bread.',
        subtasks: ['Chop fresh basil leaves', 'Garnish and plate']
      }
    ],
    swaps: {
      garlic: {
        current: 'garlic',
        options: [
          { name: 'Garlic', desc: 'Classic pungent flavor, standard for Italian cooking.' },
          { name: 'Shallots', desc: 'Sweeter, milder onion-garlic flavor with less bite.' },
          { name: 'Garlic Powder', desc: 'Convenient dry alternative (use 1/2 tsp instead).' }
        ]
      },
      cream: {
        current: 'heavy cream',
        options: [
          { name: 'Heavy Cream', desc: 'Rich, thick, and classic dairy base.' },
          { name: 'Coconut Cream', desc: 'Excellent dairy-free substitute. Adds a subtle tropical aroma.' },
          { name: 'Greek Yogurt + Milk', desc: 'Lighter, tangier sauce with higher protein content.' }
        ]
      },
      spinach: {
        current: 'spinach',
        options: [
          { name: 'Spinach', desc: 'Mild, tender greens that wilt quickly.' },
          { name: 'Kale', desc: 'Robust, earthy flavor. Requires 2 mins extra cooking time.' },
          { name: 'Swiss Chard', desc: 'Slightly sweet and salty stems; chop finely.' },
          { name: 'Baby Bok Choy', desc: 'Crisp texture; cut stalks into thin ribbons.' }
        ]
      }
    }
  },
  {
    id: 'sage',
    name: 'Sage & Garlic Butter Chicken',
    style: 'French-Country',
    prepTime: '30 mins',
    image: require('./assets/sage_spinach_chicken.png'),
    ingredients: [
      { name: 'Chicken Breast', required: true },
      { name: 'Fresh Sage', required: true, swappable: true, swapKey: 'sage' },
      { name: 'Garlic', required: true, swappable: true, swapKey: 'garlic' },
      { name: 'Spinach', required: true, swappable: true, swapKey: 'spinach' },
      { name: 'Unsalted Butter', required: true }
    ],
    steps: [
      {
        instruction: 'Season chicken breasts with sea salt and white pepper. Melt fresh butter in a large skillet over medium heat.',
        subtasks: ['Season chicken breasts', 'Melt 2 tbsp unsalted butter in pan']
      },
      {
        instruction: 'Fry the whole [sage] leaves in the melted butter for 1-2 minutes until crispy. Carefully remove them and set aside on a paper towel.',
        subtasks: ['Add sage leaves to hot butter', 'Fry 1-2 minutes', 'Transfer crispy sage to paper towel']
      },
      {
        instruction: 'In the same sage-infused butter, sear the seasoned chicken breasts for 6 minutes per side until deeply caramelized and cooked through.',
        subtasks: ['Sauté chicken in skillet', 'Flip and brown second side']
      },
      {
        instruction: 'Add minced [garlic] to the skillet pan, stirring for 30 seconds. Add the [spinach] leaves, splash with chicken broth, and cover to steam.',
        subtasks: ['Stir in minced garlic', 'Toss spinach leaves into skillet', 'Cover and steam for 2 minutes']
      },
      {
        instruction: 'Stir a splash of cream or butter into the wilted [spinach] bed, then arrange the chicken breasts directly on top.',
        subtasks: ['Incorporate butter/cream into greens', 'Rest chicken on top of spinach']
      },
      {
        instruction: 'Top the chicken with crispy [sage] leaves and pour remaining butter sauce over. Serve hot with roasted root vegetables.',
        subtasks: ['Garnish with crispy sage leaves', 'Plate and pour remaining pan juices']
      }
    ],
    swaps: {
      sage: {
        current: 'fresh sage',
        options: [
          { name: 'Fresh Sage', desc: 'Piney, earthy herb that crisps beautifully.' },
          { name: 'Rosemary Stems', desc: 'Woody, highly aromatic substitute. Discard stems before serving.' },
          { name: 'Thyme Sprigs', desc: 'Subtle earthy herbal base (do not fry; stir directly into butter).' }
        ]
      },
      garlic: {
        current: 'garlic',
        options: [
          { name: 'Garlic', desc: 'Pungent, essential flavor base.' },
          { name: 'Shallots', desc: 'Delicate French onion profile, highly compatible with butter.' }
        ]
      },
      spinach: {
        current: 'spinach',
        options: [
          { name: 'Spinach', desc: 'Classic soft greens bed.' },
          { name: 'Swiss Chard', desc: 'Broad, textured leaves with earthy tones.' },
          { name: 'Earthy Kale', desc: 'Firm, highly textured leaf; cook covered 2 mins longer.' }
        ]
      }
    }
  }
];

export default function App() {
  // Navigation State
  const [currentScreen, setCurrentScreen] = useState('chat'); // 'chat' | 'recipes' | 'cook'
  
  // Custom states
  const [selectedModel, setSelectedModel] = useState(AI_MODELS[0]);
  const [showModelDropdown, setShowModelDropdown] = useState(false);
  const [selectedCuisine, setSelectedCuisine] = useState(null);
  const [showCuisineModal, setShowCuisineModal] = useState(false);
  
  // Chat Screen state
  const [inputText, setInputText] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [chatHistory, setChatHistory] = useState([
    {
      id: '1',
      sender: 'user',
      text: 'I have chicken breasts, fresh spinach, garlic, and heavy cream. What can I whip up?',
      time: '12:41 PM'
    },
    {
      id: '2',
      sender: 'ai',
      text: "Chef Connect active. I've matched your ingredients with Mediterranean/Italian culinary profiles. Based on your inputs, I have generated a few premium recipes tailored to what you have. \n\nYou can also click the Cuisine filter below to pivot these options, or tap the mic for continuous suggestions. What style sounds best?",
      time: '12:42 PM'
    }
  ]);
  
  // Recipe selection state
  const [selectedRecipe, setSelectedRecipe] = useState(null);
  const [checkedIngredients, setCheckedIngredients] = useState({});

  // Interactive Cook mode state
  const [currentStep, setCurrentStep] = useState(0);
  const [completedTasks, setCompletedTasks] = useState({});
  const [activeSwapKey, setActiveSwapKey] = useState(null); // e.g. 'spinach', 'garlic', 'cream'
  const [recipeSwaps, setRecipeSwaps] = useState({}); // Stores the current chosen swap values

  // Voice Interaction state
  const [showVoiceOverlay, setShowVoiceOverlay] = useState(false);
  const [voiceTranscript, setVoiceTranscript] = useState('Listening to your kitchen...');
  const voicePulseAnim = useRef(new Animated.Value(1)).current;

  // Soundwave visualizer simulation
  useEffect(() => {
    if (showVoiceOverlay) {
      Animated.loop(
        Animated.sequence([
          Animated.timing(voicePulseAnim, {
            toValue: 1.3,
            duration: 800,
            useNativeDriver: true,
          }),
          Animated.timing(voicePulseAnim, {
            toValue: 1.0,
            duration: 800,
            useNativeDriver: true,
          })
        ])
      ).start();

      // Simulate capturing voice prompts
      const timers = [
        setTimeout(() => setVoiceTranscript('"I want to replace the heavy cream..."'), 2000),
        setTimeout(() => setVoiceTranscript('"Make it dairy free with coconut cream..."'), 4000),
        setTimeout(() => {
          // Trigger swap and close voice
          if (currentScreen === 'cook' && selectedRecipe) {
            handleSelectSwap('cream', 'Coconut Cream');
            triggerToast('Dairy-free Coconut Cream substituted!');
          } else if (currentScreen === 'chat') {
            handleSendVoiceMessage('Change the Tuscan Chicken to use Coconut Cream.');
          }
          setShowVoiceOverlay(false);
        }, 6500)
      ];

      return () => timers.forEach(t => clearTimeout(t));
    } else {
      voicePulseAnim.setValue(1);
    }
  }, [showVoiceOverlay]);

  // Toast simulation
  const [toastMessage, setToastMessage] = useState('');
  const [showToast, setShowToast] = useState(false);

  const triggerToast = (msg) => {
    setToastMessage(msg);
    setShowToast(true);
    setTimeout(() => setShowToast(false), 3000);
  };

  // Helper: Initialize recipes custom swaps state when recipe is selected
  const handleSelectRecipeToCook = (recipe) => {
    setSelectedRecipe(recipe);
    
    // Initialize default swap choices
    const initialSwaps = {};
    Object.keys(recipe.swaps).forEach(key => {
      initialSwaps[key] = recipe.swaps[key].current;
    });
    setRecipeSwaps(initialSwaps);
    
    // Reset cooking progress
    setCurrentStep(0);
    setCompletedTasks({});
    setCurrentScreen('cook');
    triggerToast(`Loaded: ${recipe.name}`);
  };

  // Helper: Handle swap selection
  const handleSelectSwap = (swapKey, optionName) => {
    setRecipeSwaps(prev => ({
      ...prev,
      [swapKey]: optionName
    }));
    setActiveSwapKey(null);
    triggerToast(`Substituted: ${optionName}`);
  };

  // Helper: Replace bracketed words in cooking instructions with dynamic state values
  const renderInstructionWithSwaps = (instruction, swapsConfig) => {
    if (!selectedRecipe) return null;

    // We search for brackets like [garlic], [cream], [spinach], [sage]
    const parts = [];
    let currentIndex = 0;
    
    // Regular expression to find items inside brackets
    const regex = /\[(.*?)\]/g;
    let match;

    while ((match = regex.exec(instruction)) !== null) {
      const matchIndex = match.index;
      const matchText = match[1]; // e.g. "garlic", "cream", "spinach"
      
      // Push text before match
      if (matchIndex > currentIndex) {
        parts.push(
          <Text key={`text-${currentIndex}`} style={styles.instructionTextNormal}>
            {instruction.substring(currentIndex, matchIndex)}
          </Text>
        );
      }

      // Map matchText to the keys in recipe swaps configuration
      let swapKey = matchText;
      if (matchText.includes('cream')) swapKey = 'cream';
      if (matchText.includes('garlic')) swapKey = 'garlic';
      if (matchText.includes('spinach')) swapKey = 'spinach';
      if (matchText.includes('sage')) swapKey = 'sage';

      const substitutedValue = recipeSwaps[swapKey] || matchText;

      parts.push(
        <TouchableOpacity 
          key={`swap-${matchIndex}`} 
          style={styles.swapBadge}
          onPress={() => setActiveSwapKey(swapKey)}
        >
          <Text style={styles.swapBadgeText}>{substitutedValue}</Text>
        </TouchableOpacity>
      );

      currentIndex = regex.lastIndex;
    }

    if (currentIndex < instruction.length) {
      parts.push(
        <Text key={`text-end`} style={styles.instructionTextNormal}>
          {instruction.substring(currentIndex)}
        </Text>
      );
    }

    return <Text style={styles.instructionLine}>{parts}</Text>;
  };

  // Helper: send standard chat input
  const handleSendTextMessage = () => {
    if (!inputText.trim()) return;
    
    const userMsg = {
      id: String(chatHistory.length + 1),
      sender: 'user',
      text: inputText,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };
    
    setChatHistory(prev => [...prev, userMsg]);
    setInputText('');
    setIsTyping(true);

    // Simulate AI response based on keyword
    setTimeout(() => {
      let aiText = "I hear you! I am updating the menu dynamically. Let's head over to the Recipe selection to review.";
      if (inputText.toLowerCase().includes('italian') || selectedCuisine === 'italian') {
        aiText = "Understood. Adjusting the recipe matrix to focus on Tuscan garlic cloves, sweet cream, and Italian cheeses. Let's check out your updated options!";
      } else if (inputText.toLowerCase().includes('dairy') || inputText.toLowerCase().includes('coconut')) {
        aiText = "Noted. I have updated the ingredient list to recommend Coconut Cream as a dairy-free substitute for heavy cream. Proceed to the recipes to cook!";
      }
      
      const aiMsg = {
        id: String(chatHistory.length + 2),
        sender: 'ai',
        text: aiText,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      setChatHistory(prev => [...prev, aiMsg]);
      setIsTyping(false);
      
      // Auto-navigate to recipe selection after short delay to show result
      setTimeout(() => {
        setCurrentScreen('recipes');
      }, 1500);

    }, 2000);
  };

  const handleSendVoiceMessage = (transcriptText) => {
    const userMsg = {
      id: String(chatHistory.length + 1),
      sender: 'user',
      text: transcriptText,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };
    setChatHistory(prev => [...prev, userMsg]);
    setIsTyping(true);

    setTimeout(() => {
      const aiMsg = {
        id: String(chatHistory.length + 2),
        sender: 'ai',
        text: "Understood. I have locked in that swap preference for you. Reviewing the updated ingredient configurations in the Recipe selection Dashboard.",
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      setChatHistory(prev => [...prev, aiMsg]);
      setIsTyping(false);
      setTimeout(() => {
        setCurrentScreen('recipes');
      }, 1500);
    }, 1500);
  };

  const toggleCuisineSelector = (cuisine) => {
    setSelectedCuisine(cuisine.name);
    setShowCuisineModal(false);
    triggerToast(`Style set to: ${cuisine.name}`);
    
    // Add prompt message simulating dynamic transformation
    const autoMsg = {
      id: String(chatHistory.length + 1),
      sender: 'user',
      text: `Refine recipes to ${cuisine.name}.`,
      time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    };
    setChatHistory(prev => [...prev, autoMsg]);
    setIsTyping(true);
    
    setTimeout(() => {
      const aiMsg = {
        id: String(chatHistory.length + 2),
        sender: 'ai',
        text: `Transforming culinary structure. Recalibrating spice ratios and flavor bases for an authentic ${cuisine.name} profile. Custom cards generated in your Dashboard.`,
        time: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
      };
      setChatHistory(prev => [...prev, aiMsg]);
      setIsTyping(false);
      setTimeout(() => {
        setCurrentScreen('recipes');
      }, 1200);
    }, 1200);
  };

  const toggleIngredientCheckbox = (recipeId, ingredientName) => {
    const key = `${recipeId}_${ingredientName}`;
    setCheckedIngredients(prev => ({
      ...prev,
      [key]: !prev[key]
    }));
  };

  const toggleSubTaskCheckbox = (stepIdx, taskIdx) => {
    const key = `${stepIdx}_${taskIdx}`;
    setCompletedTasks(prev => ({
      ...prev,
      [key]: !prev[key]
    }));
  };

  // Custom visual fallback if images fail to load
  const [imageError, setImageError] = useState({});

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar style="light" />

      {/* HEADER SECTION */}
      <View style={styles.header}>
        {currentScreen !== 'chat' ? (
          <TouchableOpacity 
            style={styles.backButton} 
            onPress={() => setCurrentScreen(currentScreen === 'cook' ? 'recipes' : 'chat')}
          >
            <ChevronLeft size={22} color="#FFF" />
          </TouchableOpacity>
        ) : (
          <TouchableOpacity style={styles.profileButton}>
            <View style={styles.profileAvatar}>
              <User size={16} color="#FFF" />
            </View>
          </TouchableOpacity>
        )}

        {/* Model Dropdown Selector */}
        <View style={styles.dropdownContainer}>
          <TouchableOpacity 
            style={styles.modelDropdown} 
            onPress={() => setShowModelDropdown(!showModelDropdown)}
          >
            <Text style={styles.modelName}>{selectedModel.name}</Text>
            <ChevronDown size={14} color="#FF7622" style={styles.chevron} />
          </TouchableOpacity>
        </View>

        <TouchableOpacity 
          style={styles.settingsButton}
          onPress={() => triggerToast(`Using active model: ${selectedModel.name}`)}
        >
          <Sparkles size={18} color="#FF7622" />
        </TouchableOpacity>
      </View>

      {/* MODEL DROPDOWN MODAL/PANEL */}
      {showModelDropdown && (
        <View style={styles.modelDropdownPanel}>
          <View style={styles.dropdownHeader}>
            <Text style={styles.dropdownTitle}>Select AI Kitchen Engine</Text>
            <TouchableOpacity onPress={() => setShowModelDropdown(false)}>
              <X size={16} color="#9CA3AF" />
            </TouchableOpacity>
          </View>
          {AI_MODELS.map(model => (
            <TouchableOpacity 
              key={model.id} 
              style={[
                styles.modelItem, 
                selectedModel.id === model.id && styles.modelItemActive
              ]}
              onPress={() => {
                setSelectedModel(model);
                setShowModelDropdown(false);
                triggerToast(`Switched model to ${model.name}`);
              }}
            >
              <View style={styles.modelRow}>
                <Text style={[
                  styles.modelItemText,
                  selectedModel.id === model.id && styles.modelItemTextActive
                ]}>{model.name}</Text>
                {selectedModel.id === model.id && (
                  <View style={styles.activeIndicator} />
                )}
              </View>
              <Text style={styles.modelDescText}>{model.desc}</Text>
            </TouchableOpacity>
          ))}
        </View>
      )}

      {/* MAIN SCREEN CANVAS */}
      <View style={styles.canvas}>
        
        {/* ================= SCREEN 1: CONVERSATIONAL HUB ================= */}
        {currentScreen === 'chat' && (
          <View style={styles.screenContainer}>
            <ScrollView 
              style={styles.chatScroll}
              contentContainerStyle={styles.chatContent}
              showsVerticalScrollIndicator={false}
            >
              {chatHistory.map(msg => (
                <View 
                  key={msg.id} 
                  style={[
                    styles.chatBubbleContainer, 
                    msg.sender === 'user' ? styles.userBubbleAlign : styles.aiBubbleAlign
                  ]}
                >
                  {msg.sender === 'ai' && (
                    <View style={styles.aiAvatar}>
                      <ChefHat size={14} color="#FF7622" />
                    </View>
                  )}
                  <View style={[
                    styles.chatBubble,
                    msg.sender === 'user' ? styles.userBubble : styles.aiBubble
                  ]}>
                    <Text style={styles.chatText}>{msg.text}</Text>
                    <Text style={styles.chatTime}>{msg.time}</Text>
                  </View>
                </View>
              ))}

              {isTyping && (
                <View style={[styles.chatBubbleContainer, styles.aiBubbleAlign]}>
                  <View style={styles.aiAvatar}>
                    <ChefHat size={14} color="#FF7622" />
                  </View>
                  <View style={[styles.chatBubble, styles.aiBubble, styles.typingBubble]}>
                    <View style={styles.typingDots}>
                      <Text style={styles.typingText}>Chef Connect is transforming ingredients...</Text>
                    </View>
                  </View>
                </View>
              )}
            </ScrollView>

            {/* STICKY BOTTOM INPUT BAR */}
            <View style={styles.bottomStickyBar}>
              {/* Cuisine Icon Button */}
              <TouchableOpacity 
                style={[
                  styles.cuisineSelectorBtn,
                  selectedCuisine && styles.cuisineSelectorBtnActive
                ]} 
                onPress={() => setShowCuisineModal(true)}
              >
                <ChefHat size={20} color={selectedCuisine ? "#FFF" : "#FF7622"} />
                {selectedCuisine && (
                  <View style={styles.cuisineBadgeCount}>
                    <Text style={styles.cuisineBadgeText}>✓</Text>
                  </View>
                )}
              </TouchableOpacity>

              {/* Text Input Container */}
              <View style={styles.inputFieldContainer}>
                <TextInput
                  style={styles.textInput}
                  placeholder="Seared chicken, cream, spinach..."
                  placeholderTextColor="#6B7280"
                  value={inputText}
                  onChangeText={setInputText}
                  onSubmitEditing={handleSendTextMessage}
                />
                {inputText.length > 0 && (
                  <TouchableOpacity onPress={handleSendTextMessage} style={styles.sendBtn}>
                    <Send size={16} color="#FF7622" />
                  </TouchableOpacity>
                )}
              </View>

              {/* Live Voice Mic Button */}
              <TouchableOpacity 
                style={styles.voiceMicBtn} 
                onPress={() => setShowVoiceOverlay(true)}
              >
                <Mic size={20} color="#FFF" />
              </TouchableOpacity>
            </View>
          </View>
        )}

        {/* ================= SCREEN 2: RECIPE SELECTION DASHBOARD ================= */}
        {currentScreen === 'recipes' && (
          <View style={styles.screenContainer}>
            <View style={styles.screenSubHeader}>
              <Text style={styles.screenTitle}>Here are your options:</Text>
              <Text style={styles.screenSubtext}>AI generated formulas matched with your profile</Text>
            </View>

            <ScrollView 
              style={styles.recipeListScroll}
              contentContainerStyle={styles.recipeListContent}
              showsVerticalScrollIndicator={false}
            >
              {MOCK_RECIPES.map(recipe => (
                <View key={recipe.id} style={styles.recipeCard}>
                  {/* Card Image */}
                  <View style={styles.cardImageContainer}>
                    {!imageError[recipe.id] ? (
                      <Image 
                        source={recipe.image}
                        style={styles.cardImage}
                        resizeMode="cover"
                        onError={() => setImageError(prev => ({ ...prev, [recipe.id]: true }))}
                      />
                    ) : (
                      <View style={[styles.cardImage, styles.placeholderCardImage]}>
                        <ChefHat size={36} color="rgba(255,118,34,0.3)" />
                      </View>
                    )}
                    {/* Shadow Gradient Overlay */}
                    <View style={styles.cardOverlayGradient}>
                      <View style={styles.cardTagRow}>
                        <View style={styles.cuisineTag}>
                          <Text style={styles.cuisineTagText}>{recipe.style}</Text>
                        </View>
                        <View style={styles.timeTag}>
                          <Clock size={12} color="#FFF" style={styles.timeIcon} />
                          <Text style={styles.timeTagText}>{recipe.prepTime}</Text>
                        </View>
                      </View>
                    </View>
                  </View>

                  {/* Card Content Area */}
                  <View style={styles.cardContent}>
                    <Text style={styles.cardRecipeName}>{recipe.name}</Text>
                    
                    <Text style={styles.ingredientsTitle}>Verify Ingredients Available:</Text>
                    <View style={styles.ingredientChecksGrid}>
                      {recipe.ingredients.map(ing => {
                        const isChecked = checkedIngredients[`${recipe.id}_${ing.name}`] !== false; // Default checked
                        return (
                          <TouchableOpacity 
                            key={ing.name}
                            style={styles.ingredientCheckboxRow}
                            onPress={() => toggleIngredientCheckbox(recipe.id, ing.name)}
                          >
                            <View style={[
                              styles.checkboxNode,
                              isChecked && styles.checkboxNodeChecked
                            ]}>
                              {isChecked && <Check size={10} color="#000" strokeWidth={3} />}
                            </View>
                            <Text style={[
                              styles.ingredientLabelText,
                              !isChecked && styles.ingredientLabelTextStrikethrough
                            ]}>
                              {ing.name}
                            </Text>
                          </TouchableOpacity>
                        );
                      })}
                    </View>

                    {/* Let's Cook CTA */}
                    <TouchableOpacity 
                      style={styles.cookCtaBtn}
                      onPress={() => handleSelectRecipeToCook(recipe)}
                    >
                      <Play size={14} color="#FFF" style={{ marginRight: 6 }} fill="#FFF" />
                      <Text style={styles.cookCtaText}>Let's Cook!</Text>
                    </TouchableOpacity>
                  </View>
                </View>
              ))}
            </ScrollView>
          </View>
        )}

        {/* ================= SCREEN 3: INTERACTIVE COOK MODE ================= */}
        {currentScreen === 'cook' && selectedRecipe && (
          <View style={styles.screenContainer}>
            {/* Dynamic Step Indicator */}
            <View style={styles.cookHeader}>
              <Text style={styles.stepIndicatorText}>Step {currentStep + 1} of {selectedRecipe.steps.length}</Text>
              
              {/* Exit/Reset */}
              <TouchableOpacity 
                style={styles.cookExitBtn} 
                onPress={() => {
                  setCurrentScreen('recipes');
                  triggerToast('Cooking paused');
                }}
              >
                <X size={16} color="#9CA3AF" />
              </TouchableOpacity>
            </View>

            <ScrollView 
              style={styles.cookScroll}
              contentContainerStyle={styles.cookScrollContent}
              showsVerticalScrollIndicator={false}
            >
              {/* Step Outcome Image Placeholder or Loaded */}
              <View style={styles.stepImageContainer}>
                {selectedRecipe.id === 'tuscan' ? (
                  <Image 
                    source={require('./assets/tuscan_chicken.png')}
                    style={styles.stepImage}
                    resizeMode="cover"
                  />
                ) : (
                  <Image 
                    source={require('./assets/sage_spinach_chicken.png')}
                    style={styles.stepImage}
                    resizeMode="cover"
                  />
                )}
                <View style={styles.stepImageDarkener} />
                <View style={styles.stepTitleOverlay}>
                  <Sparkles size={14} color="#FF7622" style={{ marginRight: 6 }} />
                  <Text style={styles.stepTitleOverlayText}>AI Active Cook Assistance</Text>
                </View>
              </View>

              {/* Primary Instruction Text Box */}
              <View style={styles.instructionCard}>
                <View style={styles.instructionBadge}>
                  <Text style={styles.instructionBadgeText}>INSTRUCTION</Text>
                </View>
                
                {/* Parse bracketed substitutions */}
                {renderInstructionWithSwaps(
                  selectedRecipe.steps[currentStep].instruction,
                  selectedRecipe.swaps
                )}

                <View style={styles.swapInstructionsTip}>
                  <Info size={12} color="#FF7622" style={{ marginRight: 6 }} />
                  <Text style={styles.swapInstructionsTipText}>
                    Highlighted ingredients are swappable. Tap to replace.
                  </Text>
                </View>
              </View>

              {/* Sub-tasks Checklist */}
              <View style={styles.subtasksCard}>
                <Text style={styles.subtasksTitle}>Action Items Checklists:</Text>
                
                {selectedRecipe.steps[currentStep].subtasks.map((task, idx) => {
                  const isDone = completedTasks[`${currentStep}_${idx}`] === true;
                  return (
                    <TouchableOpacity 
                      key={idx}
                      style={[
                        styles.subtaskCheckRow,
                        isDone && styles.subtaskCheckRowActive
                      ]}
                      onPress={() => toggleSubTaskCheckbox(currentStep, idx)}
                    >
                      <View style={[
                        styles.subtaskBox,
                        isDone && styles.subtaskBoxChecked
                      ]}>
                        {isDone && <Check size={12} color="#FFF" strokeWidth={3} />}
                      </View>
                      <Text style={[
                        styles.subtaskLabel,
                        isDone && styles.subtaskLabelCompleted
                      ]}>
                        {task}
                      </Text>
                    </TouchableOpacity>
                  );
                })}
              </View>
            </ScrollView>

            {/* Bottom Navigation Controls */}
            <View style={styles.cookControlBar}>
              {/* Back step */}
              <TouchableOpacity 
                style={[
                  styles.stepNavBtn, 
                  currentStep === 0 && styles.stepNavBtnDisabled
                ]}
                disabled={currentStep === 0}
                onPress={() => setCurrentStep(prev => Math.max(0, prev - 1))}
              >
                <ChevronLeft size={20} color={currentStep === 0 ? "#4B5563" : "#FFF"} />
              </TouchableOpacity>

              {/* Next Step Dominant Button */}
              <TouchableOpacity 
                style={styles.nextStepBtn}
                onPress={() => {
                  if (currentStep < selectedRecipe.steps.length - 1) {
                    setCurrentStep(prev => prev + 1);
                    triggerToast(`Moving to Step ${currentStep + 2}`);
                  } else {
                    // Completed!
                    setCurrentScreen('recipes');
                    setSelectedRecipe(null);
                    triggerToast('Cooking completed! Bon Appétit 🍽️');
                  }
                }}
              >
                <Text style={styles.nextStepBtnText}>
                  {currentStep === selectedRecipe.steps.length - 1 ? 'Finish Cooking' : 'Next Step'}
                </Text>
              </TouchableOpacity>

              {/* Hands-free Voice Mic command */}
              <TouchableOpacity 
                style={styles.cookVoiceMicBtn}
                onPress={() => {
                  setVoiceTranscript('Listening for kitchen commands ("Next Step", "Alternative spinach")...');
                  setShowVoiceOverlay(true);
                }}
              >
                <Mic size={20} color="#FFF" />
              </TouchableOpacity>
            </View>
          </View>
        )}

      </View>

      {/* CUISINE FILTER BOTTOM SHEET MODAL */}
      <Modal
        visible={showCuisineModal}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setShowCuisineModal(false)}
      >
        <TouchableOpacity 
          style={styles.modalBackdrop} 
          activeOpacity={1} 
          onPress={() => setShowCuisineModal(false)}
        >
          <View style={styles.bottomSheetPanel} onStartShouldSetResponder={() => true}>
            <View style={styles.bottomSheetHeader}>
              <Text style={styles.bottomSheetTitle}>Cuisine / Style Matrix</Text>
              <TouchableOpacity onPress={() => setShowCuisineModal(false)}>
                <X size={18} color="#9CA3AF" />
              </TouchableOpacity>
            </View>
            <Text style={styles.bottomSheetDesc}>
              Pivot AI cooking logic dynamically to substitute ingredients and adapt techniques.
            </Text>

            {CUISINE_STYLES.map(cuisine => (
              <TouchableOpacity 
                key={cuisine.id} 
                style={[
                  styles.cuisineItem,
                  selectedCuisine === cuisine.name && styles.cuisineItemActive
                ]}
                onPress={() => toggleCuisineSelector(cuisine)}
              >
                <Text style={styles.cuisineItemIcon}>{cuisine.icon}</Text>
                <View style={styles.cuisineItemContent}>
                  <Text style={styles.cuisineItemName}>{cuisine.name}</Text>
                  <Text style={styles.cuisineItemDesc}>{cuisine.desc}</Text>
                </View>
              </TouchableOpacity>
            ))}
          </View>
        </TouchableOpacity>
      </Modal>

      {/* INGREDIENT SWAP DRAWER MODAL */}
      <Modal
        visible={activeSwapKey !== null}
        transparent={true}
        animationType="slide"
        onRequestClose={() => setActiveSwapKey(null)}
      >
        <TouchableOpacity 
          style={styles.modalBackdrop} 
          activeOpacity={1} 
          onPress={() => setActiveSwapKey(null)}
        >
          <View style={styles.bottomSheetPanel} onStartShouldSetResponder={() => true}>
            {selectedRecipe && activeSwapKey && (
              <>
                <View style={styles.bottomSheetHeader}>
                  <Text style={styles.bottomSheetTitle}>
                    AI Substitutions for: {selectedRecipe.swaps[activeSwapKey].current}
                  </Text>
                  <TouchableOpacity onPress={() => setActiveSwapKey(null)}>
                    <X size={18} color="#9CA3AF" />
                  </TouchableOpacity>
                </View>
                
                <Text style={styles.bottomSheetDesc}>
                  Select an alternative. Chef Connect dynamically rewrites instruction paths.
                </Text>

                {selectedRecipe.swaps[activeSwapKey].options.map(option => {
                  const isSelected = recipeSwaps[activeSwapKey] === option.name;
                  return (
                    <TouchableOpacity 
                      key={option.name} 
                      style={[
                        styles.cuisineItem,
                        isSelected && styles.cuisineItemActive
                      ]}
                      onPress={() => handleSelectSwap(activeSwapKey, option.name)}
                    >
                      <View style={[styles.bulletPointNode, isSelected && styles.bulletPointNodeActive]} />
                      <View style={styles.cuisineItemContent}>
                        <Text style={[styles.cuisineItemName, isSelected && styles.swapOptionTextActive]}>
                          {option.name}
                        </Text>
                        <Text style={styles.cuisineItemDesc}>{option.desc}</Text>
                      </View>
                    </TouchableOpacity>
                  );
                })}
              </>
            )}
          </View>
        </TouchableOpacity>
      </Modal>

      {/* VOICE ASSISTANCE MODAL OVERLAY */}
      <Modal
        visible={showVoiceOverlay}
        transparent={true}
        animationType="fade"
        onRequestClose={() => setShowVoiceOverlay(false)}
      >
        <View style={styles.voiceOverlayBg}>
          <View style={styles.voiceHeader}>
            <Text style={styles.voiceHeadline}>Chef Connect Voice Mode</Text>
            <TouchableOpacity 
              style={styles.voiceCloseBtn} 
              onPress={() => setShowVoiceOverlay(false)}
            >
              <X size={20} color="#FFF" />
            </TouchableOpacity>
          </View>

          {/* Voice transcription area */}
          <View style={styles.voiceCenterArea}>
            <Animated.View style={[
              styles.pulseCircleOuter,
              { transform: [{ scale: voicePulseAnim }] }
            ]}>
              <View style={styles.pulseCircleInner}>
                <Mic size={40} color="#FFF" />
              </View>
            </Animated.View>
            
            <Text style={styles.voiceTranscriptText}>{voiceTranscript}</Text>
            <Text style={styles.voiceStateCaption}>Continuous Cooking command listener active.</Text>
          </View>

          {/* Sound waves graphic bars simulation */}
          <View style={styles.waveBarsRow}>
            <View style={[styles.waveBar, { height: 15 }]} />
            <View style={[styles.waveBar, { height: 35 }]} />
            <View style={[styles.waveBar, { height: 55 }]} />
            <View style={[styles.waveBar, { height: 25 }]} />
            <View style={[styles.waveBar, { height: 45 }]} />
            <View style={[styles.waveBar, { height: 15 }]} />
          </View>
          
          <TouchableOpacity 
            style={styles.voiceStopBtn}
            onPress={() => setShowVoiceOverlay(false)}
          >
            <Text style={styles.voiceStopBtnText}>Tap to Pause Listening</Text>
          </TouchableOpacity>
        </View>
      </Modal>

      {/* TOAST SYSTEM */}
      {showToast && (
        <View style={styles.toastContainer}>
          <Sparkles size={14} color="#FFF" style={{ marginRight: 8 }} />
          <Text style={styles.toastText}>{toastMessage}</Text>
        </View>
      )}

      {/* BOTTOM TAB SIMULATION NAVIGATION BAR */}
      <View style={styles.mainNavBar}>
        <TouchableOpacity 
          style={[styles.navBarItem, currentScreen === 'chat' && styles.navBarItemActive]}
          onPress={() => setCurrentScreen('chat')}
        >
          <Sparkles size={18} color={currentScreen === 'chat' ? '#FF7622' : '#9CA3AF'} />
          <Text style={[styles.navBarText, currentScreen === 'chat' && styles.navBarTextActive]}>AI Assistant</Text>
        </TouchableOpacity>

        <TouchableOpacity 
          style={[styles.navBarItem, currentScreen === 'recipes' && styles.navBarItemActive]}
          onPress={() => setCurrentScreen('recipes')}
        >
          <ChefHat size={18} color={currentScreen === 'recipes' ? '#FF7622' : '#9CA3AF'} />
          <Text style={[styles.navBarText, currentScreen === 'recipes' && styles.navBarTextActive]}>Menu Dashboard</Text>
        </TouchableOpacity>

        <TouchableOpacity 
          style={[
            styles.navBarItem, 
            currentScreen === 'cook' && styles.navBarItemActive,
            !selectedRecipe && styles.navBarItemDisabled
          ]}
          disabled={!selectedRecipe}
          onPress={() => selectedRecipe && setCurrentScreen('cook')}
        >
          <Play size={18} color={currentScreen === 'cook' ? '#FF7622' : selectedRecipe ? '#FFFFFF' : '#4B5563'} />
          <Text style={[
            styles.navBarText, 
            currentScreen === 'cook' && styles.navBarTextActive,
            !selectedRecipe && { color: '#4B5563' }
          ]}>Active Cook</Text>
        </TouchableOpacity>
      </View>

    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0B0C0E', // Charcoal Slate dark mode
    ...Platform.select({
      web: {
        height: '100vh',
        maxWidth: 480, // Mobiles width constraints
        alignSelf: 'center',
        borderWidth: 1,
        borderColor: '#1F2226',
        shadowColor: '#000',
        shadowOffset: { width: 0, height: 10 },
        shadowOpacity: 0.5,
        shadowRadius: 20,
      }
    })
  },
  header: {
    height: 60,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: '#171A1D',
    backgroundColor: '#0F1113',
  },
  backButton: {
    padding: 6,
  },
  profileButton: {
    padding: 4,
  },
  profileAvatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#1F2226',
    borderWidth: 1,
    borderColor: '#FF7622',
    alignItems: 'center',
    justifyContent: 'center',
  },
  dropdownContainer: {
    flex: 1,
    alignItems: 'center',
  },
  modelDropdown: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#14171A',
    paddingVertical: 6,
    paddingHorizontal: 12,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#282D33',
  },
  modelName: {
    color: '#FFF',
    fontSize: 13,
    fontWeight: '600',
    letterSpacing: 0.3,
  },
  chevron: {
    marginLeft: 6,
  },
  settingsButton: {
    padding: 6,
  },
  canvas: {
    flex: 1,
    backgroundColor: '#0B0C0E',
  },
  screenContainer: {
    flex: 1,
  },
  // Screen subheaders
  screenSubHeader: {
    padding: 16,
    backgroundColor: '#0F1113',
    borderBottomWidth: 1,
    borderBottomColor: '#171A1D',
  },
  screenTitle: {
    color: '#FFF',
    fontSize: 18,
    fontWeight: '700',
    letterSpacing: 0.2,
  },
  screenSubtext: {
    color: '#9CA3AF',
    fontSize: 12,
    marginTop: 2,
  },

  // Dropdown panel
  modelDropdownPanel: {
    position: 'absolute',
    top: 60,
    left: 16,
    right: 16,
    backgroundColor: '#171A1D',
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#282D33',
    zIndex: 100,
    padding: 12,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 8,
  },
  dropdownHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    borderBottomWidth: 1,
    borderBottomColor: '#282D33',
    paddingBottom: 8,
    marginBottom: 8,
  },
  dropdownTitle: {
    color: '#FFF',
    fontWeight: '600',
    fontSize: 13,
  },
  modelItem: {
    paddingVertical: 10,
    paddingHorizontal: 8,
    borderRadius: 6,
    marginVertical: 2,
  },
  modelItemActive: {
    backgroundColor: 'rgba(255,118,34,0.08)',
  },
  modelRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  modelItemText: {
    color: '#9CA3AF',
    fontSize: 13,
    fontWeight: '600',
  },
  modelItemTextActive: {
    color: '#FF7622',
  },
  activeIndicator: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#FF7622',
  },
  modelDescText: {
    color: '#6B7280',
    fontSize: 11,
    marginTop: 4,
    lineHeight: 14,
  },

  // CHAT STYLE
  chatScroll: {
    flex: 1,
  },
  chatContent: {
    padding: 16,
    paddingBottom: 80,
  },
  chatBubbleContainer: {
    flexDirection: 'row',
    marginVertical: 8,
    maxWidth: '85%',
  },
  userBubbleAlign: {
    alignSelf: 'flex-end',
  },
  aiBubbleAlign: {
    alignSelf: 'flex-start',
  },
  aiAvatar: {
    width: 26,
    height: 26,
    borderRadius: 13,
    backgroundColor: 'rgba(255,118,34,0.1)',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 8,
    marginTop: 4,
    borderWidth: 1,
    borderColor: 'rgba(255,118,34,0.2)',
  },
  chatBubble: {
    borderRadius: 16,
    paddingVertical: 10,
    paddingHorizontal: 14,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 1,
  },
  userBubble: {
    backgroundColor: '#FF7622',
    borderBottomRightRadius: 2,
  },
  aiBubble: {
    backgroundColor: '#14171A',
    borderBottomLeftRadius: 2,
    borderWidth: 1,
    borderColor: '#282D33',
  },
  chatText: {
    color: '#FFF',
    fontSize: 14,
    lineHeight: 20,
    letterSpacing: 0.1,
  },
  chatTime: {
    fontSize: 9,
    color: 'rgba(255,255,255,0.6)',
    alignSelf: 'flex-end',
    marginTop: 4,
  },
  typingBubble: {
    paddingVertical: 12,
  },
  typingDots: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  typingText: {
    color: '#9CA3AF',
    fontSize: 12,
    fontStyle: 'italic',
  },

  // STICKY BAR FOR CHAT SCREEN
  bottomStickyBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 70,
    backgroundColor: '#0F1113',
    borderTopWidth: 1,
    borderTopColor: '#171A1D',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
  },
  cuisineSelectorBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#14171A',
    borderWidth: 1,
    borderColor: '#282D33',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },
  cuisineSelectorBtnActive: {
    backgroundColor: '#FF7622',
    borderColor: '#FF7622',
  },
  cuisineBadgeCount: {
    position: 'absolute',
    top: -2,
    right: -2,
    backgroundColor: '#34D399',
    width: 14,
    height: 14,
    borderRadius: 7,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cuisineBadgeText: {
    color: '#000',
    fontSize: 8,
    fontWeight: 'bold',
  },
  inputFieldContainer: {
    flex: 1,
    height: 44,
    backgroundColor: '#14171A',
    borderRadius: 22,
    borderWidth: 1,
    borderColor: '#282D33',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    marginRight: 10,
  },
  textInput: {
    flex: 1,
    color: '#FFF',
    fontSize: 13,
    padding: 0,
  },
  sendBtn: {
    padding: 4,
  },
  voiceMicBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#FF7622',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#FF7622',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
  },

  // RECIPE DASHBOARD
  recipeListScroll: {
    flex: 1,
  },
  recipeListContent: {
    padding: 16,
    paddingBottom: 80,
  },
  recipeCard: {
    backgroundColor: '#14171A',
    borderRadius: 16,
    borderWidth: 1,
    borderColor: '#282D33',
    overflow: 'hidden',
    marginBottom: 20,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 6,
  },
  cardImageContainer: {
    height: 160,
    backgroundColor: '#1F2226',
    position: 'relative',
  },
  cardImage: {
    width: '100%',
    height: '100%',
  },
  placeholderCardImage: {
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#121416',
  },
  cardOverlayGradient: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    padding: 12,
    backgroundColor: 'rgba(11, 12, 14, 0.65)',
  },
  cardTagRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  cuisineTag: {
    backgroundColor: 'rgba(255,118,34,0.85)',
    paddingVertical: 3,
    paddingHorizontal: 8,
    borderRadius: 4,
    marginRight: 8,
  },
  cuisineTagText: {
    color: '#FFF',
    fontSize: 10,
    fontWeight: 'bold',
  },
  timeTag: {
    backgroundColor: 'rgba(23, 26, 29, 0.8)',
    paddingVertical: 3,
    paddingHorizontal: 8,
    borderRadius: 4,
    flexDirection: 'row',
    alignItems: 'center',
  },
  timeIcon: {
    marginRight: 4,
  },
  timeTagText: {
    color: '#FFF',
    fontSize: 10,
  },
  cardContent: {
    padding: 16,
  },
  cardRecipeName: {
    color: '#FFF',
    fontSize: 18,
    fontWeight: '700',
    marginBottom: 12,
  },
  ingredientsTitle: {
    color: '#9CA3AF',
    fontSize: 12,
    fontWeight: '600',
    marginBottom: 8,
  },
  ingredientChecksGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginBottom: 16,
  },
  ingredientCheckboxRow: {
    width: '50%',
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 4,
  },
  checkboxNode: {
    width: 16,
    height: 16,
    borderRadius: 4,
    borderWidth: 1,
    borderColor: '#4B5563',
    marginRight: 8,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkboxNodeChecked: {
    backgroundColor: '#FF7622',
    borderColor: '#FF7622',
  },
  ingredientLabelText: {
    color: '#FFF',
    fontSize: 12,
  },
  ingredientLabelTextStrikethrough: {
    color: '#4B5563',
    textDecorationLine: 'line-through',
  },
  cookCtaBtn: {
    backgroundColor: '#FF7622',
    borderRadius: 12,
    paddingVertical: 12,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#FF7622',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
  },
  cookCtaText: {
    color: '#FFF',
    fontWeight: '700',
    fontSize: 13,
  },

  // COOK SCREEN
  cookHeader: {
    height: 50,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    backgroundColor: '#0F1113',
    borderBottomWidth: 1,
    borderBottomColor: '#171A1D',
  },
  stepIndicatorText: {
    color: '#FF7622',
    fontSize: 14,
    fontWeight: '700',
  },
  cookExitBtn: {
    padding: 6,
  },
  cookScroll: {
    flex: 1,
  },
  cookScrollContent: {
    paddingBottom: 90,
  },
  stepImageContainer: {
    height: 180,
    backgroundColor: '#121416',
    position: 'relative',
  },
  stepImage: {
    width: '100%',
    height: '100%',
  },
  stepImageDarkener: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(0,0,0,0.35)',
  },
  stepTitleOverlay: {
    position: 'absolute',
    top: 12,
    left: 12,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(11, 12, 14, 0.75)',
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderRadius: 12,
  },
  stepTitleOverlayText: {
    color: '#FFF',
    fontSize: 10,
    fontWeight: '600',
  },

  // INSTRUCTION CARD
  instructionCard: {
    backgroundColor: '#14171A',
    margin: 16,
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: '#282D33',
  },
  instructionBadge: {
    backgroundColor: 'rgba(255,118,34,0.1)',
    alignSelf: 'flex-start',
    paddingVertical: 2,
    paddingHorizontal: 8,
    borderRadius: 4,
    marginBottom: 10,
    borderWidth: 1,
    borderColor: 'rgba(255,118,34,0.2)',
  },
  instructionBadgeText: {
    color: '#FF7622',
    fontSize: 9,
    fontWeight: 'bold',
  },
  instructionLine: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    lineHeight: 26,
  },
  instructionTextNormal: {
    color: '#FFF',
    fontSize: 14,
    lineHeight: 26,
  },
  swapBadge: {
    backgroundColor: 'rgba(255,118,34,0.15)',
    borderBottomWidth: 2,
    borderBottomColor: '#FF7622',
    paddingHorizontal: 4,
    marginHorizontal: 2,
    borderRadius: 2,
  },
  swapBadgeText: {
    color: '#FF7622',
    fontWeight: 'bold',
    fontSize: 14,
  },
  swapInstructionsTip: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#282D33',
  },
  swapInstructionsTipText: {
    color: '#6B7280',
    fontSize: 11,
  },

  // SUBTASKS
  subtasksCard: {
    backgroundColor: '#14171A',
    marginHorizontal: 16,
    marginBottom: 16,
    borderRadius: 16,
    padding: 16,
    borderWidth: 1,
    borderColor: '#282D33',
  },
  subtasksTitle: {
    color: '#9CA3AF',
    fontSize: 13,
    fontWeight: '700',
    marginBottom: 12,
  },
  subtaskCheckRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#0F1113',
    paddingVertical: 10,
    paddingHorizontal: 12,
    borderRadius: 8,
    marginVertical: 4,
    borderWidth: 1,
    borderColor: '#1F2226',
  },
  subtaskCheckRowActive: {
    borderColor: 'rgba(255,118,34,0.15)',
  },
  subtaskBox: {
    width: 18,
    height: 18,
    borderRadius: 5,
    borderWidth: 1.5,
    borderColor: '#4B5563',
    marginRight: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  subtaskBoxChecked: {
    backgroundColor: '#FF7622',
    borderColor: '#FF7622',
  },
  subtaskLabel: {
    color: '#FFF',
    fontSize: 12,
    flex: 1,
  },
  subtaskLabelCompleted: {
    color: '#4B5563',
    textDecorationLine: 'line-through',
  },

  // CONTROL BAR IN COOK MODE
  cookControlBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: 70,
    backgroundColor: '#0F1113',
    borderTopWidth: 1,
    borderTopColor: '#171A1D',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
  },
  stepNavBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#14171A',
    borderWidth: 1,
    borderColor: '#282D33',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },
  stepNavBtnDisabled: {
    backgroundColor: '#121416',
    borderColor: '#171A1D',
  },
  nextStepBtn: {
    flex: 1,
    height: 44,
    backgroundColor: '#FF7622',
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
    shadowColor: '#FF7622',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
  },
  nextStepBtnText: {
    color: '#FFF',
    fontWeight: '700',
    fontSize: 14,
  },
  cookVoiceMicBtn: {
    width: 44,
    height: 44,
    borderRadius: 22,
    backgroundColor: '#14171A',
    borderWidth: 1,
    borderColor: '#282D33',
    alignItems: 'center',
    justifyContent: 'center',
  },

  // MODAL / SHEET BACKGROUNDS
  modalBackdrop: {
    flex: 1,
    backgroundColor: 'rgba(0,0,0,0.65)',
    justifyContent: 'flex-end',
  },
  bottomSheetPanel: {
    backgroundColor: '#14171A',
    borderTopLeftRadius: 20,
    borderTopRightRadius: 20,
    borderWidth: 1,
    borderColor: '#282D33',
    padding: 20,
    paddingBottom: 40,
    maxHeight: '80%',
  },
  bottomSheetHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  bottomSheetTitle: {
    color: '#FFF',
    fontSize: 16,
    fontWeight: '700',
  },
  bottomSheetDesc: {
    color: '#6B7280',
    fontSize: 12,
    marginBottom: 16,
    lineHeight: 16,
  },

  // Cuisine sheet items
  cuisineItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#0F1113',
    padding: 12,
    borderRadius: 12,
    marginVertical: 4,
    borderWidth: 1,
    borderColor: '#1F2226',
  },
  cuisineItemActive: {
    borderColor: '#FF7622',
    backgroundColor: 'rgba(255,118,34,0.05)',
  },
  cuisineItemIcon: {
    fontSize: 22,
    marginRight: 12,
  },
  cuisineItemContent: {
    flex: 1,
  },
  cuisineItemName: {
    color: '#FFF',
    fontSize: 13,
    fontWeight: '600',
  },
  cuisineItemDesc: {
    color: '#6B7280',
    fontSize: 11,
    marginTop: 2,
  },

  // Swap sheet items
  bulletPointNode: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: '#4B5563',
    marginRight: 12,
  },
  bulletPointNodeActive: {
    backgroundColor: '#FF7622',
  },
  swapOptionTextActive: {
    color: '#FF7622',
  },

  // VOICE MODAL
  voiceOverlayBg: {
    flex: 1,
    backgroundColor: '#0B0C0E',
    padding: 20,
    paddingTop: 40,
    justifyContent: 'space-between',
  },
  voiceHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  voiceHeadline: {
    color: '#FFF',
    fontSize: 14,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  voiceCloseBtn: {
    padding: 6,
  },
  voiceCenterArea: {
    alignItems: 'center',
    justifyContent: 'center',
    flex: 1,
    marginVertical: 40,
  },
  pulseCircleOuter: {
    width: 140,
    height: 140,
    borderRadius: 70,
    backgroundColor: 'rgba(255,118,34,0.15)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 40,
  },
  pulseCircleInner: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: '#FF7622',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: '#FF7622',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 10,
  },
  voiceTranscriptText: {
    color: '#FFF',
    fontSize: 18,
    fontWeight: '600',
    textAlign: 'center',
    paddingHorizontal: 20,
    lineHeight: 26,
    height: 60,
  },
  voiceStateCaption: {
    color: '#FF7622',
    fontSize: 11,
    marginTop: 10,
    fontWeight: '500',
  },
  waveBarsRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    height: 60,
    marginBottom: 40,
  },
  waveBar: {
    width: 4,
    backgroundColor: '#FF7622',
    marginHorizontal: 3,
    borderRadius: 2,
    opacity: 0.7,
  },
  voiceStopBtn: {
    backgroundColor: '#14171A',
    borderWidth: 1,
    borderColor: '#282D33',
    borderRadius: 22,
    paddingVertical: 12,
    alignItems: 'center',
    marginBottom: 20,
  },
  voiceStopBtnText: {
    color: '#FF7622',
    fontWeight: '700',
    fontSize: 13,
  },

  // TOAST DISPLAY
  toastContainer: {
    position: 'absolute',
    top: 50,
    left: 20,
    right: 20,
    backgroundColor: 'rgba(255, 118, 34, 0.95)',
    borderRadius: 10,
    paddingVertical: 10,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 1000,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
  },
  toastText: {
    color: '#FFF',
    fontWeight: '600',
    fontSize: 12,
  },

  // TAB MAIN NAV BAR
  mainNavBar: {
    height: 60,
    backgroundColor: '#0F1113',
    borderTopWidth: 1,
    borderTopColor: '#171A1D',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
  },
  navBarItem: {
    alignItems: 'center',
    justifyContent: 'center',
    flex: 1,
    height: '100%',
  },
  navBarItemActive: {
    borderTopWidth: 2,
    borderTopColor: '#FF7622',
  },
  navBarItemDisabled: {
    opacity: 0.3,
  },
  navBarText: {
    fontSize: 10,
    color: '#9CA3AF',
    marginTop: 4,
    fontWeight: '500',
  },
  navBarTextActive: {
    color: '#FF7622',
    fontWeight: '700',
  }
});
