// Advanced Animation Controller
class AnimationController {
    constructor() {
        this.observers = new Map();
        this.animatedElements = new Set();
        this.init();
    }
    
    init() {
        this.setupIntersectionObserver();
        this.setupScrollAnimations();
        this.setupHoverAnimations();
        this.setupStaggeredAnimations();
    }
    
    // Intersection Observer for element visibility
    setupIntersectionObserver() {
        const observerOptions = {
            root: null,
            rootMargin: '0px 0px -100px 0px',
            threshold: [0, 0.1, 0.3, 0.5, 0.7, 1]
        };
        
        const observer = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    this.triggerAnimation(entry.target);
                }
            });
        }, observerOptions);
        
        // Observe all animation elements
        const animationElements = document.querySelectorAll(
            '.fade-in, .fade-in-up, .fade-in-left, .fade-in-right, .slide-in-bottom, .zoom-in, .stagger-item'
        );
        
        animationElements.forEach(element => {
            observer.observe(element);
        });
        
        this.observers.set('visibility', observer);
    }
    
    // Trigger animations when elements become visible
    triggerAnimation(element) {
        if (this.animatedElements.has(element)) return;
        
        this.animatedElements.add(element);
        
        // Add animation classes based on element's data attributes or classes
        if (element.classList.contains('stagger-item')) {
            this.handleStaggeredAnimation(element);
        } else {
            element.classList.add('animate');
            element.style.animationPlayState = 'running';
        }
        
        // Fire custom event
        element.dispatchEvent(new CustomEvent('elementAnimated', {
            detail: { element, timestamp: Date.now() }
        }));
    }
    
    // Staggered animations for groups of elements
    setupStaggeredAnimations() {
        const staggerContainers = document.querySelectorAll('.stagger-container');
        
        staggerContainers.forEach(container => {
            const items = container.querySelectorAll('.stagger-item');
            let delay = 0;
            
            items.forEach((item, index) => {
                item.style.animationDelay = `${delay}s`;
                delay += 0.1; // 100ms between each item
            });
        });
    }
    
    handleStaggeredAnimation(element) {
        const container = element.closest('.stagger-container');
        if (container && !container.classList.contains('animate')) {
            container.classList.add('animate');
            
            const items = container.querySelectorAll('.stagger-item');
            items.forEach((item, index) => {
                setTimeout(() => {
                    item.classList.add('animate');
                }, index * 100);
            });
        }
    }
    
    // Scroll-based animations
    setupScrollAnimations() {
        let ticking = false;
        
        const updateAnimations = () => {
            const scrollY = window.pageYOffset;
            const windowHeight = window.innerHeight;
            
            // Parallax elements
            const parallaxElements = document.querySelectorAll('[data-parallax]');
            parallaxElements.forEach(element => {
                const speed = parseFloat(element.dataset.parallax) || 0.5;
                const rect = element.getBoundingClientRect();
                const elementTop = rect.top + scrollY;
                const elementHeight = rect.height;
                
                // Only apply parallax if element is in viewport
                if (elementTop < scrollY + windowHeight && elementTop + elementHeight > scrollY) {
                    const yPos = (scrollY - elementTop) * speed;
                    element.style.transform = `translate3d(0, ${yPos}px, 0)`;
                }
            });
            
            // Scale elements based on scroll
            const scaleElements = document.querySelectorAll('[data-scroll-scale]');
            scaleElements.forEach(element => {
                const rect = element.getBoundingClientRect();
                const elementCenter = rect.top + rect.height / 2;
                const windowCenter = windowHeight / 2;
                const distance = Math.abs(elementCenter - windowCenter);
                const maxDistance = windowHeight / 2;
                const scale = Math.max(0.8, 1 - (distance / maxDistance) * 0.2);
                
                element.style.transform = `scale(${scale})`;
            });
            
            ticking = false;
        };
        
        const requestAnimationUpdate = () => {
            if (!ticking) {
                requestAnimationFrame(updateAnimations);
                ticking = true;
            }
        };
        
        window.addEventListener('scroll', requestAnimationUpdate, { passive: true });
    }
    
    // Enhanced hover animations
    setupHoverAnimations() {
        // Magnetic effect for buttons
        const magneticElements = document.querySelectorAll('.magnetic');
        
        magneticElements.forEach(element => {
            element.addEventListener('mousemove', (e) => {
                const rect = element.getBoundingClientRect();
                const x = e.clientX - rect.left - rect.width / 2;
                const y = e.clientY - rect.top - rect.height / 2;
                
                const strength = 0.3;
                const deltaX = x * strength;
                const deltaY = y * strength;
                
                element.style.transform = `translate(${deltaX}px, ${deltaY}px) scale(1.05)`;
            });
            
            element.addEventListener('mouseleave', () => {
                element.style.transform = 'translate(0px, 0px) scale(1)';
            });
        });
        
        // Tilt effect for cards
        const tiltElements = document.querySelectorAll('.tilt');
        
        tiltElements.forEach(element => {
            element.addEventListener('mousemove', (e) => {
                const rect = element.getBoundingClientRect();
                const centerX = rect.left + rect.width / 2;
                const centerY = rect.top + rect.height / 2;
                
                const mouseX = e.clientX - centerX;
                const mouseY = e.clientY - centerY;
                
                const rotateX = (mouseY / (rect.height / 2)) * 10;
                const rotateY = (mouseX / (rect.width / 2)) * 10;
                
                element.style.transform = `perspective(1000px) rotateX(${-rotateX}deg) rotateY(${rotateY}deg) scale(1.02)`;
            });
            
            element.addEventListener('mouseleave', () => {
                element.style.transform = 'perspective(1000px) rotateX(0deg) rotateY(0deg) scale(1)';
            });
        });
    }
    
    // Custom animation methods
    animateCounter(element, target, duration = 2000) {
        const start = parseInt(element.textContent) || 0;
        const startTime = performance.now();
        
        const updateCounter = (currentTime) => {
            const elapsed = currentTime - startTime;
            const progress = Math.min(elapsed / duration, 1);
            
            // Easing function
            const easeOutCubic = 1 - Math.pow(1 - progress, 3);
            const current = Math.floor(start + (target - start) * easeOutCubic);
            
            element.textContent = current.toLocaleString();
            
            if (progress < 1) {
                requestAnimationFrame(updateCounter);
            }
        };
        
        requestAnimationFrame(updateCounter);
    }
    
    // Typewriter effect
    typewriter(element, text, speed = 50) {
        element.textContent = '';
        element.style.borderRight = '2px solid';
        
        let i = 0;
        const type = () => {
            if (i < text.length) {
                element.textContent += text.charAt(i);
                i++;
                setTimeout(type, speed);
            } else {
                // Blinking cursor
                setInterval(() => {
                    element.style.borderRight = element.style.borderRight === 'none' 
                        ? '2px solid' 
                        : 'none';
                }, 500);
            }
        };
        
        type();
    }
    
    // Morphing animation
    morphElement(element, newContent, duration = 500) {
        element.style.transition = `all ${duration}ms ease`;
        element.style.opacity = '0';
        element.style.transform = 'scale(0.8)';
        
        setTimeout(() => {
            element.innerHTML = newContent;
            element.style.opacity = '1';
            element.style.transform = 'scale(1)';
        }, duration / 2);
    }
    
    // Cleanup method
    destroy() {
        this.observers.forEach(observer => observer.disconnect());
        this.observers.clear();
        this.animatedElements.clear();
    }
}

// Text Animation Effects
class TextAnimations {
    static splitText(element, type = 'chars') {
        const text = element.textContent;
        element.innerHTML = '';
        
        if (type === 'chars') {
            [...text].forEach(char => {
                const span = document.createElement('span');
                span.textContent = char === ' ' ? '\u00A0' : char;
                span.style.display = 'inline-block';
                element.appendChild(span);
            });
        } else if (type === 'words') {
            text.split(' ').forEach((word, index) => {
                const span = document.createElement('span');
                span.textContent = word;
                span.style.display = 'inline-block';
                if (index > 0) span.style.marginLeft = '0.3em';
                element.appendChild(span);
            });
        }
        
        return element.querySelectorAll('span');
    }
    
    static animateChars(element, animationType = 'fadeIn') {
        const chars = this.splitText(element, 'chars');
        
        chars.forEach((char, index) => {
            char.style.opacity = '0';
            char.style.transform = 'translateY(50px)';
            char.style.transition = 'all 0.5s ease';
            
            setTimeout(() => {
                char.style.opacity = '1';
                char.style.transform = 'translateY(0)';
            }, index * 50);
        });
    }
    
    static waveAnimation(element) {
        const chars = this.splitText(element, 'chars');
        
        chars.forEach((char, index) => {
            char.style.animation = `wave 2s ease-in-out infinite`;
            char.style.animationDelay = `${index * 0.1}s`;
        });
    }
}

// Initialize animation controller
const animationController = new AnimationController();

// CSS for additional animations
const additionalStyles = `
    .magnetic {
        transition: transform 0.3s cubic-bezier(0.23, 1, 0.320, 1);
        cursor: pointer;
    }
    
    .tilt {
        transition: transform 0.3s cubic-bezier(0.23, 1, 0.320, 1);
        transform-style: preserve-3d;
    }
    
    @keyframes wave {
        0%, 100% { transform: translateY(0); }
        50% { transform: translateY(-10px); }
    }
    
    .notification {
        position: fixed;
        top: 20px;
        right: 20px;
        padding: 16px 24px;
        border-radius: 8px;
        color: white;
        font-weight: 500;
        z-index: 10000;
        transform: translateX(400px);
        opacity: 0;
        transition: all 0.3s ease;
    }
    
    .notification.show {
        transform: translateX(0);
        opacity: 1;
    }
    
    .notification.success {
        background: var(--moss-green);
    }
    
    .notification.error {
        background: #dc3545;
    }
    
    .notification.info {
        background: var(--sage-green);
    }
    
    .lightbox {
        position: fixed;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        background: rgba(0, 0, 0, 0.9);
        display: flex;
        align-items: center;
        justify-content: center;
        z-index: 10000;
        opacity: 0;
        transition: opacity 0.3s ease;
    }
    
    .lightbox-content {
        position: relative;
        max-width: 90%;
        max-height: 90%;
    }
    
    .lightbox-content img {
        max-width: 100%;
        max-height: 100%;
        object-fit: contain;
    }
    
    .lightbox-close {
        position: absolute;
        top: -40px;
        right: 0;
        color: white;
        font-size: 30px;
        cursor: pointer;
        font-weight: bold;
    }
    
    .lightbox-caption {
        color: white;
        text-align: center;
        margin-top: 16px;
        font-size: 18px;
    }
`;

// Add additional styles to head
const styleSheet = document.createElement('style');
styleSheet.textContent = additionalStyles;
document.head.appendChild(styleSheet);

// Export for use in other modules
if (typeof module !== 'undefined' && module.exports) {
    module.exports = { AnimationController, TextAnimations };
}