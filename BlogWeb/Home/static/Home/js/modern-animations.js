/**
 * Modern Blog Animations & Interactions
 * Enhanced Pink & Black Theme
 */

document.addEventListener('DOMContentLoaded', function() {
    
    // ===== SCROLL REVEAL ANIMATION =====
    function revealOnScroll() {
        const reveals = document.querySelectorAll('.reveal');
        
        reveals.forEach(element => {
            const windowHeight = window.innerHeight;
            const elementTop = element.getBoundingClientRect().top;
            const elementVisible = 150;
            
            if (elementTop < windowHeight - elementVisible) {
                element.classList.add('active');
            }
        });
    }

    // ===== INTERSECTION OBSERVER FOR PERFORMANCE =====
    if ('IntersectionObserver' in window) {
        const revealObserver = new IntersectionObserver((entries) => {
            entries.forEach(entry => {
                if (entry.isIntersecting) {
                    entry.target.classList.add('active');
                    revealObserver.unobserve(entry.target);
                }
            });
        }, {
            threshold: 0.1,
            rootMargin: '0px 0px -50px 0px'
        });

        document.querySelectorAll('.reveal').forEach(el => {
            revealObserver.observe(el);
        });
    } else {
        // Fallback cho browsers cũ
        window.addEventListener('scroll', revealOnScroll);
        revealOnScroll();
    }

    // ===== DYNAMIC BACKGROUND PARTICLES =====
    function createFloatingElements() {
        const container = document.body;
        const elements = ['💖', '✨', '🌸', '💫', '🎀', '💕'];
        
        for (let i = 0; i < 8; i++) {
            const particle = document.createElement('div');
            particle.className = 'floating-particle';
            particle.textContent = elements[Math.floor(Math.random() * elements.length)];
            
            // Random position
            particle.style.left = Math.random() * 100 + 'vw';
            particle.style.animationDelay = Math.random() * 20 + 's';
            particle.style.animationDuration = (Math.random() * 10 + 15) + 's';
            
            container.appendChild(particle);
        }
    }

    // ===== INTERACTIVE CARD EFFECTS =====
    function enhanceCards() {
        const cards = document.querySelectorAll('.post, .thread, .sidebar-left .box, .sidebar-right .box');
        
        cards.forEach(card => {
            // Add reveal class for scroll animation
            card.classList.add('reveal');
            
            // Enhanced hover effect
            card.addEventListener('mouseenter', function() {
                this.style.transform = 'translateY(-12px) scale(1.02)';
                this.style.boxShadow = '0 20px 60px rgba(233, 30, 99, 0.25)';
            });
            
            card.addEventListener('mouseleave', function() {
                this.style.transform = '';
                this.style.boxShadow = '';
            });
        });
    }

    // ===== SMOOTH SCROLLING FOR LINKS =====
    function initSmoothScrolling() {
        const links = document.querySelectorAll('a[href^="#"]');
        
        links.forEach(link => {
            link.addEventListener('click', function(e) {
                e.preventDefault();
                
                const targetId = this.getAttribute('href');
                const targetSection = document.querySelector(targetId);
                
                if (targetSection) {
                    targetSection.scrollIntoView({
                        behavior: 'smooth',
                        block: 'start'
                    });
                }
            });
        });
    }

    // ===== LOADING ANIMATIONS =====
    function addLoadingEffects() {
        const buttons = document.querySelectorAll('.btn, button');
        
        buttons.forEach(button => {
            button.addEventListener('click', function() {
                if (this.type === 'submit' || this.tagName === 'A') {
                    this.classList.add('loading');
                    
                    setTimeout(() => {
                        this.classList.remove('loading');
                    }, 2000);
                }
            });
        });
    }

    // ===== PARALLAX EFFECT FOR HEADER =====
    function initParallax() {
        const header = document.querySelector('header, #topbar');
        
        if (header) {
            window.addEventListener('scroll', () => {
                const scrolled = window.pageYOffset;
                const rate = scrolled * -0.5;
                
                if (scrolled > 100) {
                    header.style.transform = `translateY(${rate}px)`;
                    header.style.boxShadow = '0 8px 32px rgba(233, 30, 99, 0.3)';
                } else {
                    header.style.transform = '';
                    header.style.boxShadow = '';
                }
            });
        }
    }

    // ===== INTERACTIVE GALLERY =====
    function enhanceGallery() {
        const galleryImages = document.querySelectorAll('.gallery-grid img');
        
        galleryImages.forEach(img => {
            img.addEventListener('click', function() {
                // Create modal overlay
                const modal = document.createElement('div');
                modal.className = 'image-modal';
                modal.innerHTML = `
                    <div class="modal-backdrop">
                        <div class="modal-content">
                            <img src="${this.src}" alt="${this.alt}">
                            <button class="modal-close">&times;</button>
                        </div>
                    </div>
                `;
                
                document.body.appendChild(modal);
                
                // Close modal
                modal.addEventListener('click', function(e) {
                    if (e.target === this || e.target.classList.contains('modal-close')) {
                        document.body.removeChild(modal);
                    }
                });
            });
        });
    }

    // ===== TEXT TYPING ANIMATION =====
    function initTypingAnimation() {
        const typingElements = document.querySelectorAll('.typing-effect');
        
        typingElements.forEach(element => {
            const text = element.textContent;
            element.textContent = '';
            element.style.borderRight = '2px solid var(--link)';
            
            let i = 0;
            const timer = setInterval(() => {
                element.textContent += text[i];
                i++;
                
                if (i >= text.length) {
                    clearInterval(timer);
                    setTimeout(() => {
                        element.style.borderRight = 'none';
                    }, 1000);
                }
            }, 100);
        });
    }

    // ===== NOTIFICATION ENHANCEMENTS =====
    function enhanceNotifications() {
        const notifications = document.querySelectorAll('.notification');
        
        notifications.forEach((notif, index) => {
            setTimeout(() => {
                notif.classList.add('animate-slide-up');
            }, index * 200);
        });
    }

    // ===== THEME SWITCHER ANIMATION =====
    function addThemeSwitcher() {
        // Tạo nút chuyển đổi theme nếu cần
        const themeSwitcher = document.createElement('button');
        themeSwitcher.className = 'theme-switcher';
        themeSwitcher.innerHTML = '🌙';
        themeSwitcher.style.cssText = `
            position: fixed;
            bottom: 20px;
            right: 20px;
            width: 50px;
            height: 50px;
            border-radius: 50%;
            border: none;
            background: var(--gradient-primary);
            color: white;
            font-size: 20px;
            cursor: pointer;
            box-shadow: var(--soft-shadow);
            z-index: 1000;
            transition: all var(--transition-fast);
        `;
        
        document.body.appendChild(themeSwitcher);
        
        themeSwitcher.addEventListener('click', function() {
            document.body.classList.toggle('theme-pink-black');
            this.innerHTML = document.body.classList.contains('theme-pink-black') ? '☀️' : '🌙';
            
            // Animation effect
            this.style.transform = 'scale(1.2) rotate(180deg)';
            setTimeout(() => {
                this.style.transform = '';
            }, 300);
        });
    }

    // ===== INIT ALL FUNCTIONS =====
    try {
        enhanceCards();
        initSmoothScrolling();
        addLoadingEffects();
        initParallax();
        enhanceGallery();
        initTypingAnimation();
        enhanceNotifications();
        
        // Tạo floating particles sau 1 giây để không ảnh hưởng performance
        setTimeout(createFloatingElements, 1000);
        
        // Add theme switcher (optional)
        // addThemeSwitcher();
        
        console.log('✨ Modern blog animations initialized!');
    } catch (error) {
        console.warn('Some animations could not be initialized:', error);
    }
});

// ===== CSS ANIMATIONS IN JS =====
const style = document.createElement('style');
style.textContent = `
    .floating-particle {
        position: fixed;
        pointer-events: none;
        z-index: -1;
        font-size: 20px;
        animation: float-particle linear infinite;
        opacity: 0.6;
    }

    @keyframes float-particle {
        0% {
            transform: translateY(100vh) rotate(0deg);
            opacity: 0;
        }
        10% {
            opacity: 0.6;
        }
        90% {
            opacity: 0.6;
        }
        100% {
            transform: translateY(-100px) rotate(360deg);
            opacity: 0;
        }
    }

    .image-modal {
        position: fixed;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        z-index: 9999;
        animation: fadeInScale 0.3s ease;
    }

    .modal-backdrop {
        width: 100%;
        height: 100%;
        background: rgba(0, 0, 0, 0.8);
        display: flex;
        align-items: center;
        justify-content: center;
        padding: 20px;
    }

    .modal-content {
        position: relative;
        max-width: 90%;
        max-height: 90%;
    }

    .modal-content img {
        width: 100%;
        height: auto;
        border-radius: var(--card-radius);
        box-shadow: var(--hover-shadow);
    }

    .modal-close {
        position: absolute;
        top: -10px;
        right: -10px;
        width: 40px;
        height: 40px;
        border-radius: 50%;
        border: none;
        background: var(--gradient-primary);
        color: white;
        font-size: 20px;
        cursor: pointer;
        transition: all var(--transition-fast);
    }

    .modal-close:hover {
        transform: scale(1.2);
        background: var(--gradient-secondary);
    }

    .typing-effect {
        animation: blink-caret 1s step-end infinite;
    }

    @keyframes blink-caret {
        from, to { border-color: transparent; }
        50% { border-color: var(--link); }
    }
`;

document.head.appendChild(style);