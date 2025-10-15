/**
 * Responsive Helper for Blog Layout
 * Handles dynamic viewport adjustments and layout fixes
 */

document.addEventListener('DOMContentLoaded', function() {
    
    // ===== VIEWPORT & LAYOUT FIXES =====
    function handleViewportFixes() {
        const viewport = document.querySelector('meta[name="viewport"]');
        if (!viewport) {
            const meta = document.createElement('meta');
            meta.name = 'viewport';
            meta.content = 'width=device-width, initial-scale=1.0, maximum-scale=1.0, user-scalable=no';
            document.getElementsByTagName('head')[0].appendChild(meta);
        }
        
        // Fix container width issues
        const containers = document.querySelectorAll('.container, .grid-3col');
        containers.forEach(container => {
            container.style.maxWidth = '100%';
            container.style.overflowX = 'hidden';
        });
    }

    // ===== RESPONSIVE BREAKPOINTS DETECTION =====
    function getBreakpoint() {
        const width = window.innerWidth;
        if (width >= 1400) return 'xl';
        if (width >= 1200) return 'lg';
        if (width >= 992) return 'md';
        if (width >= 768) return 'sm';
        if (width >= 480) return 'xs';
        return 'xxs';
    }

    // ===== DYNAMIC LAYOUT ADJUSTMENTS =====
    function adjustLayout() {
        const breakpoint = getBreakpoint();
        const body = document.body;
        const gridContainer = document.querySelector('.grid-3col');
        
        // Remove existing breakpoint classes
        body.classList.remove('bp-xxs', 'bp-xs', 'bp-sm', 'bp-md', 'bp-lg', 'bp-xl');
        
        // Add current breakpoint class
        body.classList.add(`bp-${breakpoint}`);
        
        if (!gridContainer) return;
        
        switch(breakpoint) {
            case 'xl':
            case 'lg':
                // Large screens - show all 3 columns
                gridContainer.style.display = 'grid';
                gridContainer.style.gridTemplateColumns = breakpoint === 'xl' ? '320px 1fr 320px' : '280px 1fr 280px';
                showSidebars();
                break;
                
            case 'md':
                // Medium screens - 2 columns (hide right sidebar)
                gridContainer.style.display = 'grid';
                gridContainer.style.gridTemplateColumns = '240px 1fr';
                showLeftSidebar();
                hideRightSidebar();
                break;
                
            case 'sm':
            case 'xs':
            case 'xxs':
                // Small screens - 1 column (hide both sidebars)
                gridContainer.style.display = 'block';
                hideSidebars();
                break;
        }
    }

    function showSidebars() {
        const leftSidebar = document.querySelector('.sidebar-left');
        const rightSidebar = document.querySelector('.sidebar-right');
        if (leftSidebar) leftSidebar.style.display = 'block';
        if (rightSidebar) rightSidebar.style.display = 'block';
    }

    function showLeftSidebar() {
        const leftSidebar = document.querySelector('.sidebar-left');
        if (leftSidebar) leftSidebar.style.display = 'block';
    }

    function hideRightSidebar() {
        const rightSidebar = document.querySelector('.sidebar-right');
        if (rightSidebar) rightSidebar.style.display = 'none';
    }

    function hideSidebars() {
        const leftSidebar = document.querySelector('.sidebar-left');
        const rightSidebar = document.querySelector('.sidebar-right');
        if (leftSidebar) leftSidebar.style.display = 'none';
        if (rightSidebar) rightSidebar.style.display = 'none';
    }

    // ===== RESPONSIVE IMAGES =====
    function handleResponsiveImages() {
        const images = document.querySelectorAll('img');
        images.forEach(img => {
            if (!img.style.maxWidth) {
                img.style.maxWidth = '100%';
                img.style.height = 'auto';
            }
        });
    }

    // ===== TOUCH DEVICE OPTIMIZATIONS =====
    function handleTouchOptimizations() {
        if ('ontouchstart' in window) {
            document.body.classList.add('touch-device');
            
            // Increase touch target sizes
            const buttons = document.querySelectorAll('.btn, button, a');
            buttons.forEach(btn => {
                const computedStyle = getComputedStyle(btn);
                const minSize = 44; // Minimum 44px for good touch experience
                
                if (parseInt(computedStyle.height) < minSize) {
                    btn.style.minHeight = minSize + 'px';
                }
                if (parseInt(computedStyle.width) < minSize) {
                    btn.style.minWidth = minSize + 'px';
                }
            });
        }
    }

    // ===== PERFORMANCE MONITORING =====
    function optimizePerformance() {
        const breakpoint = getBreakpoint();
        
        // Disable heavy animations on mobile
        if (['xs', 'xxs'].includes(breakpoint)) {
            document.body.classList.add('reduced-motion');
            
            // Remove heavy animations
            const animatedElements = document.querySelectorAll('.animate-float, .bg-gradient-primary, .bg-gradient-secondary');
            animatedElements.forEach(el => {
                el.style.animation = 'none';
            });
        } else {
            document.body.classList.remove('reduced-motion');
        }
    }

    // ===== FONT SIZE SCALING =====
    function handleFontScaling() {
        const breakpoint = getBreakpoint();
        const html = document.documentElement;
        
        switch(breakpoint) {
            case 'xl':
                html.style.fontSize = '18px';
                break;
            case 'lg':
                html.style.fontSize = '16px';
                break;
            case 'md':
                html.style.fontSize = '16px';
                break;
            case 'sm':
                html.style.fontSize = '15px';
                break;
            case 'xs':
                html.style.fontSize = '14px';
                break;
            case 'xxs':
                html.style.fontSize = '13px';
                break;
        }
    }

    // ===== INITIALIZE =====
    function init() {
        handleViewportFixes();
        adjustLayout();
        handleResponsiveImages();
        handleTouchOptimizations();
        optimizePerformance();
        handleFontScaling();
    }

    // ===== EVENT LISTENERS =====
    let resizeTimeout;
    window.addEventListener('resize', function() {
        clearTimeout(resizeTimeout);
        resizeTimeout = setTimeout(() => {
            adjustLayout();
            optimizePerformance();
            handleFontScaling();
        }, 250);
    });

    window.addEventListener('orientationchange', function() {
        setTimeout(() => {
            adjustLayout();
            handleResponsiveImages();
        }, 100);
    });

    // ===== LOAD EVENT =====
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', init);
    } else {
        init();
    }

    // ===== EXPORT FOR DEBUGGING =====
    window.ResponsiveHelper = {
        getBreakpoint,
        adjustLayout,
        handleViewportFixes,
        optimizePerformance
    };
    
    console.log('🎯 Responsive Helper initialized!');
});