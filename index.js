// ==========================================
// GAME STATE MANAGEMENT
// ==========================================

const STORAGE_KEY = 'devtools_mcp_game_state';

let gameState = {
    playerName: '',
    avatarPath: '',
    currentLevel: 1,
    levelsCompleted: [false, false, false, false],
    violationCount: 0,
    completionCount: 0,
    lastPlayedDate: null,
};

// Load state from localStorage
function loadGameState() {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
        try {
            const parsed = JSON.parse(saved);
            gameState = { ...gameState, ...parsed };
            console.log('Game state loaded:', gameState);
        } catch (e) {
            console.error('Failed to load game state:', e);
        }
    }
}

// Save state to localStorage
function saveGameState() {
    gameState.lastPlayedDate = Date.now();
    localStorage.setItem(STORAGE_KEY, JSON.stringify(gameState));
    console.log('Game state saved:', gameState);
}

// ==========================================
// VIOLATION DETECTION SYSTEM
// ==========================================

let violationActive = false;

function handleViolation(event) {
    if (violationActive) return; // Prevent multiple simultaneous violations
    
    violationActive = true;
    gameState.violationCount++;
    updateViolationDisplay();
    saveGameState();
    
    // Show violation overlay
    const overlay = document.getElementById('violationOverlay');
    overlay.classList.remove('hidden');
    
    // Reset current level progress
    resetCurrentLevel();
    
    // Hide overlay after 1.5 seconds
    setTimeout(() => {
        overlay.classList.add('hidden');
        violationActive = false;
    }, 1500);
    
    console.log('VIOLATION DETECTED! Type:', event.type, 'Total violations:', gameState.violationCount);
}

function resetCurrentLevel() {
    const level = gameState.currentLevel;
    
    switch (level) {
        case 1:
            document.getElementById('nameInput').value = '';
            document.getElementById('nameValidation').textContent = '';
            document.getElementById('nameValidation').className = 'validation-msg';
            document.getElementById('level1NextBtn').classList.add('hidden');
            break;
        case 2:
            document.getElementById('avatarInput').value = '';
            document.getElementById('avatarPreview').innerHTML = '<p>未选择头像</p>';
            document.getElementById('level2NextBtn').classList.add('hidden');
            break;
        case 3:
            const circle = document.getElementById('circle');
            circle.style.left = '20px';
            circle.style.top = '20px';
            circle.style.transform = 'none';
            document.getElementById('targetSquare').classList.remove('success');
            document.getElementById('dragStatus').textContent = '';
            document.getElementById('dragStatus').className = 'validation-msg';
            document.getElementById('level3NextBtn').classList.add('hidden');
            break;
        case 4:
            document.getElementById('keyStatus').textContent = '';
            document.getElementById('keyStatus').className = 'validation-msg';
            document.getElementById('level4NextBtn').classList.add('hidden');
            break;
    }
}

// ==========================================
// SCREEN NAVIGATION
// ==========================================

function showScreen(screenId) {
    // Hide all screens
    document.querySelectorAll('.screen').forEach(screen => {
        screen.classList.remove('active');
    });
    
    // Show selected screen
    document.getElementById(screenId).classList.add('active');
    
    // Show stats panel during gameplay (levels 1-4)
    const statsPanel = document.getElementById('statsPanel');
    if (screenId.startsWith('level')) {
        statsPanel.classList.remove('hidden');
    } else {
        statsPanel.classList.add('hidden');
    }
}

function updateViolationDisplay() {
    // document.getElementById('violationCountDisplay').textContent = gameState.violationCount;
}

function updateLevelDisplay() {
    document.getElementById('currentLevelDisplay').textContent = gameState.currentLevel;
}

// ==========================================
// LEVEL 1: IDENTITY (NAME INPUT)
// ==========================================

function setupLevel1() {
    const nameInput = document.getElementById('nameInput');
    const nameValidation = document.getElementById('nameValidation');
    const nextBtn = document.getElementById('level1NextBtn');
    
    // Validate name on input change
    function validateName() {
        const name = nameInput.value.trim();
        
        if (name.length === 0) {
            nameValidation.textContent = '';
            nameValidation.className = 'validation-msg';
            nextBtn.classList.add('hidden');
        } else if (name.length < 2 || name.length > 30) {
            nameValidation.textContent = '❌ 名字必须在 2-30 个字符之间';
            nameValidation.className = 'validation-msg error';
            nextBtn.classList.add('hidden');
        } else {
            nameValidation.textContent = '✅ 收到你的名字啦！';
            nameValidation.className = 'validation-msg success';
            nextBtn.classList.remove('hidden');
            
            // Save name
            gameState.playerName = name;
            saveGameState();
        }
    }
    
    // Use MutationObserver to detect value changes via DevTools
    const observer = new MutationObserver(validateName);
    observer.observe(nameInput, { attributes: true, attributeFilter: ['value'] });
    
    // Also check on property change
    let lastValue = nameInput.value;
    setInterval(() => {
        if (nameInput.value !== lastValue) {
            lastValue = nameInput.value;
            validateName();
        }
    }, 100);
    
    nextBtn.addEventListener('click', () => {
        gameState.levelsCompleted[0] = true;
        gameState.currentLevel = 2;
        saveGameState();
        updateLevelDisplay();
        showScreen('level2');
    });
}

// ==========================================
// LEVEL 2: AVATAR SELECTION
// ==========================================

function setupLevel2() {
    const avatarInput = document.getElementById('avatarInput');
    const avatarPreview = document.getElementById('avatarPreview');
    const nextBtn = document.getElementById('level2NextBtn');
    
    avatarInput.addEventListener('change', function(e) {
        const file = this.files[0];
        
        if (file) {
            const reader = new FileReader();
            
            reader.onload = function(e) {
                avatarPreview.innerHTML = `<img src="${e.target.result}" alt="Avatar">`;
                nextBtn.classList.remove('hidden');
                
                // Save avatar path/data
                gameState.avatarPath = e.target.result;
                saveGameState();
            };
            
            reader.readAsDataURL(file);
        }
    });
    
    nextBtn.addEventListener('click', () => {
        gameState.levelsCompleted[1] = true;
        gameState.currentLevel = 3;
        saveGameState();
        updateLevelDisplay();
        showScreen('level3');
    });
}

// ==========================================
// LEVEL 3: PRECISION DRAG
// ==========================================

function setupLevel3() {
    const circle = document.getElementById('circle');
    const targetSquare = document.getElementById('targetSquare');
    const dragStatus = document.getElementById('dragStatus');
    const nextBtn = document.getElementById('level3NextBtn');
    
    function checkCollision() {
        const circleRect = circle.getBoundingClientRect();
        const targetRect = targetSquare.getBoundingClientRect();
        
        // Calculate circle center
        const circleCenterX = circleRect.left + circleRect.width / 2;
        const circleCenterY = circleRect.top + circleRect.height / 2;
        
        // Check if circle center is inside target square
        const isInside = (
            circleCenterX >= targetRect.left &&
            circleCenterX <= targetRect.right &&
            circleCenterY >= targetRect.top &&
            circleCenterY <= targetRect.bottom
        );
        
        if (isInside) {
            targetSquare.classList.add('success');
            dragStatus.textContent = '✅ 完美！圆形已经在目标中！';
            dragStatus.className = 'validation-msg success';
            nextBtn.classList.remove('hidden');
        } else {
            targetSquare.classList.remove('success');
            dragStatus.textContent = '';
            dragStatus.className = 'validation-msg';
            nextBtn.classList.add('hidden');
        }
    }
    
    // Check collision periodically
    setInterval(checkCollision, 200);
    
    // Also check on style changes using MutationObserver
    const observer = new MutationObserver(checkCollision);
    observer.observe(circle, { attributes: true, attributeFilter: ['style'] });
    
    // Add drag and drop functionality
    circle.addEventListener('dragstart', function(e) {
        e.dataTransfer.effectAllowed = 'move';
        e.dataTransfer.setData('text/html', this.innerHTML);
        // Hide the original circle during drag
        setTimeout(() => {
            this.style.opacity = '0';
        }, 0);
    });
    
    circle.addEventListener('dragend', function(e) {
        // Show the circle back after drag ends
        this.style.opacity = '1';
    });
    
    targetSquare.addEventListener('dragover', function(e) {
        if (e.preventDefault) {
            e.preventDefault();
        }
        e.dataTransfer.dropEffect = 'move';
        return false;
    });
    
    targetSquare.addEventListener('dragenter', function(e) {
        this.classList.add('drag-over');
    });
    
    targetSquare.addEventListener('dragleave', function(e) {
        this.classList.remove('drag-over');
    });
    
    targetSquare.addEventListener('drop', function(e) {
        if (e.stopPropagation) {
            e.stopPropagation();
        }
        this.classList.remove('drag-over');
        
        // Get the target's position and center the circle on it
        const targetRect = targetSquare.getBoundingClientRect();
        const dragZone = document.querySelector('.drag-zone');
        const dragZoneRect = dragZone.getBoundingClientRect();
        
        // Calculate position relative to drag-zone container
        const centerX = targetRect.left - dragZoneRect.left + targetRect.width / 2 - circle.offsetWidth / 2;
        const centerY = targetRect.top - dragZoneRect.top + targetRect.height / 2 - circle.offsetHeight / 2;
        
        circle.style.position = 'absolute';
        circle.style.left = centerX + 'px';
        circle.style.top = centerY + 'px';
        
        checkCollision();
        
        return false;
    });
    
    nextBtn.addEventListener('click', () => {
        gameState.levelsCompleted[2] = true;
        gameState.currentLevel = 4;
        saveGameState();
        updateLevelDisplay();
        showScreen('level4');
    });
}

// ==========================================
// LEVEL 4: KEY MASTER
// ==========================================

function setupLevel4() {
    const keyStatus = document.getElementById('keyStatus');
    const nextBtn = document.getElementById('level4NextBtn');
    
    const requiredKeys = {
        ctrlKey: true,
        shiftKey: true,
        key: 'G'
    };
    
    document.addEventListener('keydown', function(e) {
        // Check if the key combination matches
        if (
            e.ctrlKey === requiredKeys.ctrlKey &&
            e.shiftKey === requiredKeys.shiftKey &&
            e.key.toUpperCase() === requiredKeys.key
        ) {
            keyStatus.textContent = '✅ 组合键正确！';
            keyStatus.className = 'validation-msg success';
            nextBtn.classList.remove('hidden');
        }
    });
    
    nextBtn.addEventListener('click', () => {
        gameState.levelsCompleted[3] = true;
        gameState.completionCount++;
        saveGameState();
        showVictoryScreen();
    });
}

// ==========================================
// VICTORY SCREEN
// ==========================================

function showVictoryScreen() {
    // document.getElementById('finalViolations').textContent = gameState.violationCount;
    document.getElementById('finalCompletions').textContent = gameState.completionCount;
    
    // Display champion name
    document.getElementById('championName').textContent = gameState.playerName || '冠军';
    
    // Display champion avatar if available
    const championAvatar = document.getElementById('championAvatar');
    if (gameState.avatarPath) {
        championAvatar.src = gameState.avatarPath;
        championAvatar.style.display = 'block';
    } else {
        championAvatar.style.display = 'none';
    }
    
    showScreen('victoryScreen');
}

// ==========================================
// TAB KEY PREVENTION
// ==========================================

document.addEventListener('keydown', function(e) {
    if (e.key === 'Tab') {
        e.preventDefault();
        return false;
    }
});

// ==========================================
// INITIALIZATION
// ==========================================

window.addEventListener("DOMContentLoaded", () => {
    // console.log("DevTools MCP Game Loaded");
    // console.log("WARNING: Mouse/Keyboard detection is ACTIVE!");
    
    // Load saved game state
    loadGameState();
    
    // Setup violation detection
    // document.addEventListener('mousemove', handleViolation);
    // document.addEventListener('click', handleViolation);
    // document.addEventListener('keydown', handleViolation);
    // document.addEventListener('keypress', handleViolation);
    // document.addEventListener('touchstart', handleViolation);
    // document.addEventListener('touchmove', handleViolation);
    
    // Setup all levels
    setupLevel1();
    setupLevel2();
    setupLevel3();
    setupLevel4();
    
    // Start Game button
    document.getElementById('startGameBtn').addEventListener('click', () => {
        gameState.currentLevel = 1;
        updateLevelDisplay();
        updateViolationDisplay();
        showScreen('level1');
    });
    
    // Play Again button
    document.getElementById('playAgainBtn').addEventListener('click', () => {
        // Reset game but keep stats
        gameState.currentLevel = 1;
        gameState.levelsCompleted = [false, false, false, false];
        saveGameState();
        
        // Reset all levels
        resetCurrentLevel();
        gameState.currentLevel = 2;
        resetCurrentLevel();
        gameState.currentLevel = 3;
        resetCurrentLevel();
        gameState.currentLevel = 4;
        resetCurrentLevel();
        gameState.currentLevel = 1;
        
        updateLevelDisplay();
        showScreen('level1');
    });
    
    console.log("Game initialized. Current state:", gameState);
});
