/* =========================================================
   Chef Connect — App Logic
   ========================================================= */

(() => {
  'use strict';

  // -------------------------------------------------------
  // Data
  // -------------------------------------------------------

  const CONVERSATION = [
    { role: 'ai', text: 'Hey there, Chef! 👋 I\'m your AI culinary assistant. Tell me what ingredients you have, and I\'ll craft something delicious for you.' },
    { role: 'user', text: 'I have spinach, eggs, garlic, feta cheese, and some leftover rice.' },
    { role: 'ai', text: 'Ooh, great combo! 🥬🥚 With those ingredients, I can suggest a few different directions depending on the cuisine style. Your current selection is <strong>Oriental</strong>. Want to keep that, or switch it up?' },
    { role: 'user', text: 'Let\'s try a mix — give me Oriental and Mediterranean options!' },
    { role: 'ai', text: 'Perfect! Here\'s what I\'m thinking:\n\n🥢 <strong>Garlic Spinach Egg Fried Rice</strong> — Oriental-inspired, quick & savory\n🫒 <strong>Spanakopita Scramble Bowl</strong> — Mediterranean feta-forward comfort\n🍳 <strong>Spinach & Feta Frittata</strong> — Italian-Med fusion, oven-finished\n\nShall I generate the full recipe cards?' },
    { role: 'user', text: 'Yes, show me the recipes!' },
  ];

  const RECIPES = [
    {
      id: 'stir-fry',
      name: 'Garlic Spinach Egg Fried Rice',
      style: 'Oriental-Inspired Stir-Fry',
      prepTime: '15 min',
      servings: '2',
      image: 'stir_fry.png',
      ingredients: [
        { name: 'Leftover rice (2 cups)', checked: true },
        { name: 'Fresh spinach (1 bunch)', checked: true },
        { name: 'Eggs (3 large)', checked: true },
        { name: 'Garlic (4 cloves, minced)', checked: true },
        { name: 'Soy sauce (2 tbsp)', checked: false },
        { name: 'Sesame oil (1 tsp)', checked: false },
      ]
    },
    {
      id: 'pasta',
      name: 'Spanakopita Scramble Bowl',
      style: 'Mediterranean Comfort',
      prepTime: '20 min',
      servings: '2',
      image: 'pasta.png',
      ingredients: [
        { name: 'Eggs (4 large)', checked: true },
        { name: 'Fresh spinach (2 cups)', checked: true },
        { name: 'Feta cheese (100g)', checked: true },
        { name: 'Garlic (2 cloves)', checked: true },
        { name: 'Dried oregano (1 tsp)', checked: false },
        { name: 'Olive oil (2 tbsp)', checked: false },
      ]
    },
    {
      id: 'mezze',
      name: 'Spinach & Feta Frittata',
      style: 'Italian-Med Fusion',
      prepTime: '25 min',
      servings: '4',
      image: 'mezze.png',
      ingredients: [
        { name: 'Eggs (6 large)', checked: true },
        { name: 'Fresh spinach (3 cups)', checked: true },
        { name: 'Feta cheese (80g)', checked: true },
        { name: 'Garlic (3 cloves)', checked: true },
        { name: 'Heavy cream (3 tbsp)', checked: false },
        { name: 'Nutmeg (pinch)', checked: false },
      ]
    }
  ];

  const COOK_STEPS = [
    {
      instruction: 'Wash the <span class="sub-link" data-sub="spinach" data-tip="Try kale, Swiss chard, or pak choi as a hearty green alternative.">spinach</span> thoroughly under cold water. Remove any tough stems and pat dry with a clean towel.',
      subtasks: [
        'Rinse spinach leaves in cold water',
        'Remove tough stems',
        'Pat dry or use a salad spinner',
      ]
    },
    {
      instruction: 'Beat the <span class="sub-link" data-sub="eggs" data-tip="For a vegan option, try 3 tbsp aquafaba per egg, or use silken tofu blended smooth.">eggs</span> in a large bowl until well combined. Season with a pinch of salt and a dash of <span class="sub-link" data-sub="nutmeg" data-tip="Swap nutmeg for a pinch of white pepper or allspice for a different warmth profile.">nutmeg</span>.',
      subtasks: [
        'Crack eggs into a bowl',
        'Beat until uniform and slightly frothy',
        'Season with salt and nutmeg',
      ]
    },
    {
      instruction: 'Fold the beaten eggs into the <span class="sub-link" data-sub="spinach" data-tip="Try kale, Swiss chard, or pak choi as a hearty green alternative.">spinach</span> mixture until well combined. The mixture should be evenly green.',
      subtasks: [
        'Add eggs to spinach gradually',
        'Fold gently — don\'t overmix',
        'Ensure even distribution',
      ]
    },
    {
      instruction: 'Heat a cast-iron skillet over medium heat with 2 tablespoons of <span class="sub-link" data-sub="olive oil" data-tip="Avocado oil works great for high-heat. Coconut oil adds a subtle sweetness.">olive oil</span>. Wait until the oil shimmers.',
      subtasks: [
        'Place skillet on medium heat',
        'Add olive oil',
        'Wait for oil to shimmer (not smoke)',
      ]
    },
    {
      instruction: 'Pour the egg-spinach mixture into the hot skillet. Crumble <span class="sub-link" data-sub="feta cheese" data-tip="Goat cheese, ricotta salata, or halloumi pieces make great substitutions.">feta cheese</span> on top. Cook undisturbed for 4-5 minutes.',
      subtasks: [
        'Pour mixture evenly into skillet',
        'Crumble feta over the top',
        'Cook undisturbed for 4-5 minutes',
        'Edges should be set, center slightly jiggly',
      ]
    },
    {
      instruction: 'Transfer the skillet to a preheated oven at 190°C (375°F). Bake for 8-10 minutes until golden and set. Let it rest 2 minutes before slicing. Enjoy! 🎉',
      subtasks: [
        'Preheat oven to 190°C / 375°F',
        'Transfer skillet to oven',
        'Bake 8-10 minutes until golden',
        'Rest 2 minutes, then slice and serve',
      ]
    }
  ];


  // -------------------------------------------------------
  // DOM refs
  // -------------------------------------------------------
  const $ = (sel) => document.querySelector(sel);
  const $$ = (sel) => document.querySelectorAll(sel);

  const chatArea = $('#chatArea');
  const chatInput = $('#chatInput');
  const micBtn = $('#micBtn');
  const cuisineBtn = $('#cuisineBtn');
  const cuisineOverlay = $('#cuisineOverlay');
  const cuisineModal = $('#cuisineModal');
  const cuisineGrid = $('#cuisineGrid');
  const modelSelectorBtn = $('#modelSelectorBtn');
  const modelDropdown = $('#modelDropdown');
  const activeModelName = $('#activeModelName');
  const recipesScroll = $('#recipesScroll');
  const cookScroll = $('#cookScroll');
  const cookStepImage = $('#cookStepImage');
  const cookStepInstruction = $('#cookStepInstruction');
  const subtaskList = $('#subtaskList');
  const nextStepBtn = $('#nextStepBtn');
  const cookMicBtn = $('#cookMicBtn');
  const stepProgressFill = $('#stepProgressFill');
  const currentStepNum = $('#currentStepNum');
  const totalStepsLabel = $('#totalStepsLabel');
  const subTooltip = $('#subTooltip');
  const subTooltipText = $('#subTooltipText');


  // -------------------------------------------------------
  // State
  // -------------------------------------------------------
  let currentScreen = 'screenChat';
  let currentCookStep = 0;


  // -------------------------------------------------------
  // Screen Navigation
  // -------------------------------------------------------
  function navigateTo(screenId) {
    const prev = $(`#${currentScreen}`);
    const next = $(`#${screenId}`);
    if (!next || currentScreen === screenId) return;

    prev.classList.remove('active');
    prev.classList.add('exit-left');
    setTimeout(() => prev.classList.remove('exit-left'), 300);

    next.classList.add('active');
    currentScreen = screenId;

    // Update nav pills
    $$('.screen-nav-pill').forEach(p => {
      p.classList.toggle('active', p.dataset.screen === screenId);
    });
  }

  // Nav pills
  $$('.screen-nav-pill').forEach(pill => {
    pill.addEventListener('click', () => navigateTo(pill.dataset.screen));
  });


  // -------------------------------------------------------
  // Chat Rendering
  // -------------------------------------------------------
  function renderChat() {
    chatArea.innerHTML = '';

    CONVERSATION.forEach((msg, i) => {
      const div = document.createElement('div');
      div.classList.add('message', msg.role === 'user' ? 'user' : 'ai');
      div.style.animationDelay = `${i * 80}ms`;

      if (msg.role === 'ai') {
        div.innerHTML = `
          <div class="ai-label"><span>🍳</span> Chef Connect</div>
          ${msg.text.replace(/\n/g, '<br>')}
        `;
      } else {
        div.textContent = msg.text;
      }

      chatArea.appendChild(div);
    });

    // Add typing indicator
    const typing = document.createElement('div');
    typing.classList.add('typing-indicator');
    typing.id = 'typingIndicator';
    typing.innerHTML = '<div class="dot"></div><div class="dot"></div><div class="dot"></div>';
    typing.style.display = 'none';
    chatArea.appendChild(typing);

    // Scroll to bottom
    requestAnimationFrame(() => {
      chatArea.scrollTop = chatArea.scrollHeight;
    });
  }


  // -------------------------------------------------------
  // Chat Input
  // -------------------------------------------------------
  chatInput.addEventListener('keydown', (e) => {
    if (e.key === 'Enter' && chatInput.value.trim()) {
      const text = chatInput.value.trim();
      chatInput.value = '';

      // Add user message
      CONVERSATION.push({ role: 'user', text });
      renderChat();

      // Show typing indicator
      const typing = $('#typingIndicator');
      if (typing) typing.style.display = 'flex';
      chatArea.scrollTop = chatArea.scrollHeight;

      // Simulate AI response
      setTimeout(() => {
        if (typing) typing.style.display = 'none';

        const responses = [
          'Great choice! Let me work on some recipes for you. I\'ll factor in your available ingredients and the cuisine styles you picked. 🧑‍🍳',
          'I love where this is going! Let me brainstorm some creative dishes with those ingredients. Give me just a moment... ✨',
          'Perfect — I\'ll whip up some recipe options that match your taste. This is going to be delicious! 🔥',
        ];
        CONVERSATION.push({ role: 'ai', text: responses[Math.floor(Math.random() * responses.length)] });
        renderChat();

        // After a beat, transition to recipes
        setTimeout(() => navigateTo('screenRecipes'), 1800);
      }, 1600);
    }
  });


  // -------------------------------------------------------
  // Microphone Toggle (visual only)
  // -------------------------------------------------------
  function toggleMic(btn) {
    btn.classList.toggle('recording');
    btn.setAttribute('aria-label', btn.classList.contains('recording') ? 'Stop voice input' : 'Voice input');
  }

  micBtn.addEventListener('click', () => toggleMic(micBtn));
  cookMicBtn.addEventListener('click', () => toggleMic(cookMicBtn));


  // -------------------------------------------------------
  // Model Selector
  // -------------------------------------------------------
  modelSelectorBtn.addEventListener('click', (e) => {
    e.stopPropagation();
    const isOpen = modelDropdown.classList.toggle('open');
    modelSelectorBtn.classList.toggle('open', isOpen);
    modelSelectorBtn.setAttribute('aria-expanded', isOpen);
  });

  $$('.model-dropdown-item').forEach(item => {
    item.addEventListener('click', () => {
      const model = item.dataset.model;
      activeModelName.textContent = model;

      $$('.model-dropdown-item').forEach(i => {
        i.classList.remove('active');
        i.setAttribute('aria-selected', 'false');
      });
      item.classList.add('active');
      item.setAttribute('aria-selected', 'true');

      modelDropdown.classList.remove('open');
      modelSelectorBtn.classList.remove('open');
      modelSelectorBtn.setAttribute('aria-expanded', 'false');
    });
  });

  document.addEventListener('click', () => {
    modelDropdown.classList.remove('open');
    modelSelectorBtn.classList.remove('open');
    modelSelectorBtn.setAttribute('aria-expanded', 'false');
  });


  // -------------------------------------------------------
  // Cuisine Selector Modal
  // -------------------------------------------------------
  function openCuisineModal() {
    cuisineOverlay.classList.add('open');
    cuisineModal.classList.add('open');
    cuisineOverlay.setAttribute('aria-hidden', 'false');
  }

  function closeCuisineModal() {
    cuisineOverlay.classList.remove('open');
    cuisineModal.classList.remove('open');
    cuisineOverlay.setAttribute('aria-hidden', 'true');
  }

  cuisineBtn.addEventListener('click', openCuisineModal);
  cuisineOverlay.addEventListener('click', closeCuisineModal);

  cuisineGrid.addEventListener('click', (e) => {
    const chip = e.target.closest('.cuisine-chip');
    if (!chip) return;

    // Toggle selection
    chip.classList.toggle('selected');
  });


  // -------------------------------------------------------
  // Recipe Cards
  // -------------------------------------------------------
  function renderRecipes() {
    recipesScroll.innerHTML = '';

    RECIPES.forEach((recipe) => {
      const card = document.createElement('article');
      card.classList.add('recipe-card');
      card.id = `recipe-card-${recipe.id}`;

      const ingredientsHTML = recipe.ingredients.map((ing, i) => `
        <label class="ingredient-row">
          <input class="ingredient-checkbox" type="checkbox" ${ing.checked ? 'checked' : ''} id="ing-${recipe.id}-${i}" />
          <span class="ingredient-label">${ing.name}</span>
        </label>
      `).join('');

      card.innerHTML = `
        <img class="recipe-card-image" src="${recipe.image}" alt="${recipe.name}" loading="lazy" />
        <div class="recipe-card-body">
          <span class="recipe-card-style">${recipe.style}</span>
          <h3 class="recipe-card-title">${recipe.name}</h3>
          <div class="recipe-card-meta">
            <div class="recipe-meta-item">
              <span class="icon" aria-hidden="true">⏱</span>
              <span>${recipe.prepTime}</span>
            </div>
            <div class="recipe-meta-item">
              <span class="icon" aria-hidden="true">👥</span>
              <span>${recipe.servings} servings</span>
            </div>
          </div>
          <div class="ingredients-section">
            <p class="ingredients-title">Ingredients Required</p>
            ${ingredientsHTML}
          </div>
          <button class="cook-btn" data-recipe="${recipe.id}" id="cook-btn-${recipe.id}">
            <span>🔥</span>
            <span>Let's Cook!</span>
          </button>
        </div>
      `;

      recipesScroll.appendChild(card);
    });

    // Bind "Let's Cook!" buttons
    $$('.cook-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        currentCookStep = 0;
        renderCookStep();
        navigateTo('screenCook');
      });
    });
  }


  // -------------------------------------------------------
  // Cook Mode
  // -------------------------------------------------------
  function renderCookStep() {
    const step = COOK_STEPS[currentCookStep];
    if (!step) return;

    const total = COOK_STEPS.length;
    currentStepNum.textContent = `Step ${currentCookStep + 1}`;
    totalStepsLabel.textContent = `of ${total}`;
    stepProgressFill.style.width = `${((currentCookStep + 1) / total) * 100}%`;

    cookStepInstruction.innerHTML = step.instruction;

    // Subtasks
    subtaskList.innerHTML = '';
    step.subtasks.forEach((task, i) => {
      const item = document.createElement('label');
      item.classList.add('subtask-item');
      item.innerHTML = `
        <input class="subtask-check" type="checkbox" id="subtask-${currentCookStep}-${i}" />
        <span class="subtask-text">${task}</span>
      `;
      subtaskList.appendChild(item);
    });

    // Update button text
    if (currentCookStep === total - 1) {
      nextStepBtn.innerHTML = '<span>🎉</span><span>Finish!</span>';
    } else {
      nextStepBtn.innerHTML = '<span>Next Step</span><span aria-hidden="true">→</span>';
    }

    // Bind substitution links
    bindSubLinks();

    // Scroll to top
    cookScroll.scrollTop = 0;
  }

  nextStepBtn.addEventListener('click', () => {
    if (currentCookStep < COOK_STEPS.length - 1) {
      currentCookStep++;
      renderCookStep();
    } else {
      // Finished — go back to recipes with a celebration
      navigateTo('screenRecipes');
    }
  });


  // -------------------------------------------------------
  // Substitution Links
  // -------------------------------------------------------
  function bindSubLinks() {
    $$('.sub-link').forEach(link => {
      link.addEventListener('click', (e) => {
        e.stopPropagation();
        const tip = link.dataset.tip;
        const ingredient = link.dataset.sub;

        subTooltipText.textContent = tip;
        subTooltip.querySelector('.sub-tooltip-title').textContent = `Replace "${ingredient}"`;

        // Position near the link
        const rect = link.getBoundingClientRect();
        subTooltip.style.top = `${rect.bottom + 8}px`;
        subTooltip.style.left = `${Math.max(16, Math.min(rect.left, window.innerWidth - 280))}px`;
        subTooltip.classList.add('visible');
      });
    });

    document.addEventListener('click', () => {
      subTooltip.classList.remove('visible');
    });
  }


  // -------------------------------------------------------
  // Back Buttons
  // -------------------------------------------------------
  $('#recipesBackBtn').addEventListener('click', () => navigateTo('screenChat'));
  $('#cookBackBtn').addEventListener('click', () => navigateTo('screenRecipes'));


  // -------------------------------------------------------
  // Auto-navigate from chat to recipes on launch demo
  // -------------------------------------------------------
  function initDemo() {
    // Add a "View Recipes →" CTA to the last AI message after a delay
    setTimeout(() => {
      const ctaMsg = document.createElement('div');
      ctaMsg.classList.add('message', 'ai');
      ctaMsg.style.animationDelay = '0ms';
      ctaMsg.innerHTML = `
        <div class="ai-label"><span>🍳</span> Chef Connect</div>
        I\'ve prepared <strong>3 recipe cards</strong> for you! Tap below to explore them. 👇
        <br><br>
        <button class="cook-btn" id="viewRecipesCta" style="margin-top: 4px;">
          <span>✨</span>
          <span>View Recipe Cards</span>
        </button>
      `;
      chatArea.appendChild(ctaMsg);
      chatArea.scrollTop = chatArea.scrollHeight;

      $('#viewRecipesCta').addEventListener('click', () => {
        navigateTo('screenRecipes');
      });
    }, 800);
  }


  // -------------------------------------------------------
  // Init
  // -------------------------------------------------------
  renderChat();
  renderRecipes();
  renderCookStep();
  initDemo();

})();
