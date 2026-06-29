// Interactive Logic for 'Do You Love Me?' Website (Physics-Based Floating Chaser Version)

// DOM Elements
const btnYes = document.getElementById('btn-yes');
const btnNo = document.getElementById('btn-no');
const mainCard = document.getElementById('main-card');
const heartContainer = document.getElementById('heart-container');
const statusMsg = document.getElementById('status-msg');
const celebrationOverlay = document.getElementById('celebration-overlay');
const btnRestart = document.getElementById('btn-restart');

// List of funny responses when the 'Yes' button escapes
const funnyMessages = [
    "Too slow! 😜",
    "Nice try! 💨",
    "Can't touch this! 🕺",
    "Not that easy! 😏",
    "Oops, missed me! 🎯",
    "Try harder! 🚀",
    "No way! 🙅‍♂️",
    "Keep trying! 🏃‍♂️",
    "Over here! 📍",
    "Almost had it! 🔍",
    "Chase me! 🎈",
    "Getting warmer... or not! 🔥"
];

// Helper to calculate distance between two points
function distance(x1, y1, x2, y2) {
    return Math.sqrt(Math.pow(x2 - x1, 2) + Math.pow(y2 - y1, 2));
}

// Physics variables for the floating button
let posX = 0;
let posY = 0;
let velX = 0;
let velY = 0;
let mouseX = -1000; // start far away
let mouseY = -1000;
let isFloating = false;

// Track mouse position globally
window.addEventListener('mousemove', (e) => {
    mouseX = e.clientX;
    mouseY = e.clientY;
    
    // Automatically trigger floating physics mode if mouse gets close
    if (!isFloating) {
        const btnRect = btnYes.getBoundingClientRect();
        const distToCenter = distance(
            mouseX, 
            mouseY, 
            btnRect.left + btnRect.width / 2, 
            btnRect.top + btnRect.height / 2
        );
        if (distToCenter < 140) {
            startFloating();
        }
    }
});

// Track touch movement for mobile devices
window.addEventListener('touchmove', (e) => {
    if (e.touches.length > 0) {
        mouseX = e.touches[0].clientX;
        mouseY = e.touches[0].clientY;
        
        if (!isFloating) {
            startFloating();
        }
    }
}, { passive: true });

// Start the real-time physics engine
function startFloating() {
    if (isFloating) return;
    isFloating = true;
    
    const currentRect = btnYes.getBoundingClientRect();
    
    // Initialize starting position based on its static layout coordinates
    posX = currentRect.left;
    posY = currentRect.top;
    
    // Set static anchors to 0,0 and take control with CSS transforms
    btnYes.style.left = '0px';
    btnYes.style.top = '0px';
    btnYes.classList.add('escaping');
    
    // Apply an initial repulsion kick away from mouse/touch pointer
    applyInstantKick();
    
    requestAnimationFrame(updatePhysics);
}

// Apply an instant high-velocity dash away from the mouse/pointer
function applyInstantKick(e) {
    // Ensure the engine is running
    if (!isFloating) {
        startFloating();
        return;
    }
    
    const btnRect = btnYes.getBoundingClientRect();
    const btnCenterX = posX + btnRect.width / 2;
    const btnCenterY = posY + btnRect.height / 2;
    
    let clientX = mouseX;
    let clientY = mouseY;
    
    if (e) {
        if (e.clientX !== undefined) {
            clientX = e.clientX;
            clientY = e.clientY;
        } else if (e.touches && e.touches.length > 0) {
            clientX = e.touches[0].clientX;
            clientY = e.touches[0].clientY;
        }
    }
    
    const dx = btnCenterX - clientX;
    const dy = btnCenterY - clientY;
    const len = Math.sqrt(dx * dx + dy * dy) || 1;
    
    // Explode away with high velocity (dash effect)
    velX = (dx / len) * 22;
    velY = (dy / len) * 22;
    
    // Shake card slightly to show impact
    mainCard.style.transform = `scale(0.98) translate(${(Math.random() - 0.5) * 10}px, ${(Math.random() - 0.5) * 10}px)`;
    setTimeout(() => {
        mainCard.style.transform = '';
    }, 150);
    
    showFunnyMessage();
}

// Main Physics Loop (running at screen refresh rate)
function updatePhysics() {
    if (!isFloating) return;
    
    const btnRect = btnYes.getBoundingClientRect();
    const btnWidth = btnRect.width || 120;
    const btnHeight = btnRect.height || 50;
    
    const btnCenterX = posX + btnWidth / 2;
    const btnCenterY = posY + btnHeight / 2;
    
    // Calculate vector from mouse to button center
    const dx = btnCenterX - mouseX;
    const dy = btnCenterY - mouseY;
    const dist = distance(btnCenterX, btnCenterY, mouseX, mouseY);
    
    // Repulsion configurations
    const repelRadius = 240; // Area of effect around mouse
    
    // Active escaping logic
    if (dist < repelRadius) {
        // Quadratic force: gets extremely strong as the mouse gets closer
        const normalizedDist = (repelRadius - dist) / repelRadius;
        const force = Math.pow(normalizedDist, 2) * 5.5; // Exponential push
        const angle = Math.atan2(dy, dx);
        
        // Add velocity away from mouse
        velX += Math.cos(angle) * force;
        velY += Math.sin(angle) * force;
        
        // If the mouse gets too close, trigger an instant dash
        if (dist < 100) {
            velX = Math.cos(angle) * 20;
            velY = Math.sin(angle) * 20;
        }
        
        // Show status message dynamically
        if (Math.random() < 0.08) {
            showFunnyMessage();
        }
    } else {
        // Gentle random wandering (ambient float) when idle so it feels alive
        const timeFactor = Date.now() * 0.0015;
        velX += Math.sin(timeFactor) * 0.05;
        velY += Math.cos(timeFactor * 1.3) * 0.05;
    }
    
    // Friction (drag) slows the button down over time
    velX *= 0.92;
    velY *= 0.92;
    
    // Speed limits (higher speed cap for aggressive escaping)
    const maxSpeed = 26;
    const currentSpeed = Math.sqrt(velX * velX + velY * velY);
    if (currentSpeed > maxSpeed) {
        velX = (velX / currentSpeed) * maxSpeed;
        velY = (velY / currentSpeed) * maxSpeed;
    }
    
    // Apply velocity to position
    posX += velX;
    posY += velY;
    
    // Viewport Boundary Collision (bounce off walls)
    const padding = 25;
    const bounceFactor = -0.8; // Bounce back with good energy
    
    // Left edge
    if (posX < padding) {
        posX = padding;
        velX = velX * bounceFactor;
    }
    // Right edge
    else if (posX > window.innerWidth - btnWidth - padding) {
        posX = window.innerWidth - btnWidth - padding;
        velX = velX * bounceFactor;
    }
    
    // Top edge
    if (posY < padding) {
        posY = padding;
        velY = velY * bounceFactor;
    }
    // Bottom edge
    else if (posY > window.innerHeight - btnHeight - padding) {
        posY = window.innerHeight - btnHeight - padding;
        velY = velY * bounceFactor;
    }
    
    // Render using hardware-accelerated 3D Transform
    btnYes.style.transform = `translate3d(${posX}px, ${posY}px, 0)`;
    
    // Repeat on next frame
    requestAnimationFrame(updatePhysics);
}

// Rate-limited status messages
let lastMsgTime = 0;
function showFunnyMessage() {
    const now = Date.now();
    if (now - lastMsgTime < 500) return;
    lastMsgTime = now;
    
    const msg = funnyMessages[Math.floor(Math.random() * funnyMessages.length)];
    statusMsg.innerText = msg;
    statusMsg.style.opacity = '1';
}

// Background Ambient Hearts Generation
function createHeart(isCelebration = false) {
    const heart = document.createElement('div');
    heart.classList.add('floating-heart');
    
    const heartEmojis = ['💖', '❤️', '💕', '💘', '💝', '🌸', '✨'];
    heart.innerText = heartEmojis[Math.floor(Math.random() * heartEmojis.length)];
    
    const startX = Math.random() * 100;
    heart.style.left = `${startX}vw`;
    
    const scale = Math.random() * 0.8 + 0.6;
    const duration = isCelebration ? (Math.random() * 3 + 2) : (Math.random() * 5 + 5);
    
    heart.style.transform = `scale(${scale})`;
    heart.style.animationDuration = `${duration}s`;
    
    if (isCelebration) {
        const startY = Math.random() * 20 + 40;
        heart.style.bottom = `${startY}vh`;
        heart.style.left = `${Math.random() * 60 + 20}vw`;
        heart.style.animationName = 'floatUp';
        heart.style.fontSize = `${Math.random() * 1.5 + 1.5}rem`;
    }
    
    heartContainer.appendChild(heart);
    
    setTimeout(() => {
        heart.remove();
    }, duration * 1000);
}

// Ambient Background Heart Spawns
setInterval(() => {
    if (!celebrationOverlay.classList.contains('active')) {
        createHeart(false);
    }
}, 1200);

for (let i = 0; i < 8; i++) {
    setTimeout(() => createHeart(false), i * 300);
}

// Setup Event Listeners for the Fleeing Button (instant dash triggers)
btnYes.addEventListener('mouseover', applyInstantKick);
btnYes.addEventListener('pointerenter', applyInstantKick);
btnYes.addEventListener('touchstart', (e) => {
    e.preventDefault();
    applyInstantKick(e);
});
btnYes.addEventListener('click', (e) => {
    e.preventDefault();
    applyInstantKick(e);
});

// Click event listener for No button (success path)
btnNo.addEventListener('click', () => {
    celebrationOverlay.classList.add('active');
    isFloating = false;
    
    // Trigger intense heart burst
    for (let i = 0; i < 40; i++) {
        setTimeout(() => {
            createHeart(true);
        }, i * 80);
    }
});

// Restart logic
btnRestart.addEventListener('click', () => {
    celebrationOverlay.classList.remove('active');
    
    // Reset button states
    isFloating = false;
    btnYes.classList.remove('escaping');
    btnYes.style.left = '';
    btnYes.style.top = '';
    btnYes.style.transform = '';
    velX = 0;
    velY = 0;
    
    statusMsg.innerHTML = '&nbsp;';
});
