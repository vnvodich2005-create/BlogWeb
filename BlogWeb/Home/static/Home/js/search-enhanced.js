/**
 * Enhanced Search Functionality
 * Features: Real-time search, suggestions, filters
 */

class SearchEnhancer {
    constructor() {
        this.searchInput = document.querySelector('.search-input');
        this.searchForm = document.querySelector('.search-form');
        this.searchContainer = document.querySelector('.search-container');
        this.suggestions = null;
        this.debounceTimer = null;
        
        if (this.searchInput) {
            this.init();
        }
    }

    init() {
        this.createSuggestions();
        this.bindEvents();
        this.addSearchFilters();
    }

    createSuggestions() {
        this.suggestions = document.createElement('div');
        this.suggestions.className = 'search-suggestions';
        this.searchContainer.style.position = 'relative';
        this.searchContainer.appendChild(this.suggestions);
    }

    bindEvents() {
        // Real-time search suggestions
        this.searchInput.addEventListener('input', (e) => {
            clearTimeout(this.debounceTimer);
            this.debounceTimer = setTimeout(() => {
                this.handleSearch(e.target.value);
            }, 300);
        });

        // Show/hide suggestions
        this.searchInput.addEventListener('focus', () => {
            if (this.searchInput.value.trim()) {
                this.handleSearch(this.searchInput.value);
            }
        });

        this.searchInput.addEventListener('blur', () => {
            setTimeout(() => {
                this.hideSuggestions();
            }, 200);
        });

        // Enhanced form submission
        this.searchForm.addEventListener('submit', (e) => {
            this.handleSubmit(e);
        });

        // Keyboard navigation
        this.searchInput.addEventListener('keydown', (e) => {
            this.handleKeyboard(e);
        });
    }

    async handleSearch(query) {
        if (query.length < 2) {
            this.hideSuggestions();
            return;
        }

        try {
            const suggestions = this.getSearchSuggestions(query);
            this.displaySuggestions(suggestions, query);
        } catch (error) {
            console.error('Search error:', error);
        }
    }

    getSearchSuggestions(query) {
        // Mock suggestions - in real app, this would be an API call
        const mockSuggestions = [
            'Công nghệ AI',
            'Lập trình Python',
            'Thiết kế web',
            'Marketing digital',
            'Khởi nghiệp',
            'Du lịch Việt Nam',
            'Ẩm thực',
            'Sức khỏe',
            'Thể thao',
            'Giải trí'
        ];

        return mockSuggestions
            .filter(item => item.toLowerCase().includes(query.toLowerCase()))
            .slice(0, 5);
    }

    displaySuggestions(suggestions, query) {
        if (suggestions.length === 0) {
            this.hideSuggestions();
            return;
        }

        this.suggestions.innerHTML = '';
        
        suggestions.forEach((suggestion, index) => {
            const item = document.createElement('div');
            item.className = 'search-suggestion';
            item.innerHTML = this.highlightQuery(suggestion, query);
            item.addEventListener('click', () => {
                this.selectSuggestion(suggestion);
            });
            this.suggestions.appendChild(item);
        });

        this.suggestions.style.display = 'block';
    }

    highlightQuery(text, query) {
        const regex = new RegExp(`(${query})`, 'gi');
        return text.replace(regex, '<span class="search-highlight">$1</span>');
    }

    hideSuggestions() {
        if (this.suggestions) {
            this.suggestions.style.display = 'none';
        }
    }

    selectSuggestion(suggestion) {
        this.searchInput.value = suggestion;
        this.hideSuggestions();
        this.searchForm.submit();
    }

    handleSubmit(e) {
        const query = this.searchInput.value.trim();
        if (!query) {
            e.preventDefault();
            this.showEmptyQueryMessage();
            return;
        }
        
        // Add loading animation
        this.addSearchingAnimation();
    }

    showEmptyQueryMessage() {
        // Create temporary notification
        const notification = document.createElement('div');
        notification.className = 'search-notification';
        notification.style.cssText = `
            position: fixed;
            top: 100px;
            right: 20px;
            background: var(--gradient-primary);
            color: white;
            padding: 16px 20px;
            border-radius: var(--card-radius);
            box-shadow: var(--shadow-hover);
            z-index: 1000;
            animation: slideInUp 0.3s ease-out;
        `;
        notification.innerHTML = '🔍 Vui lòng nhập từ khóa tìm kiếm!';
        
        document.body.appendChild(notification);
        
        setTimeout(() => {
            notification.remove();
        }, 3000);
    }

    addSearchingAnimation() {
        const searchBtn = document.querySelector('.search-btn');
        if (searchBtn) {
            searchBtn.innerHTML = `
                <span class="search-loading" style="
                    display: inline-block;
                    width: 16px;
                    height: 16px;
                    border: 2px solid rgba(255,255,255,0.3);
                    border-radius: 50%;
                    border-top-color: white;
                    animation: spin 1s ease-in-out infinite;
                "></span>
            `;
        }
    }

    handleKeyboard(e) {
        const suggestions = this.suggestions.querySelectorAll('.search-suggestion');
        let current = this.suggestions.querySelector('.search-suggestion.active');
        
        switch (e.key) {
            case 'ArrowDown':
                e.preventDefault();
                if (current) {
                    current.classList.remove('active');
                    const next = current.nextElementSibling || suggestions[0];
                    next.classList.add('active');
                } else if (suggestions.length > 0) {
                    suggestions[0].classList.add('active');
                }
                break;
                
            case 'ArrowUp':
                e.preventDefault();
                if (current) {
                    current.classList.remove('active');
                    const prev = current.previousElementSibling || suggestions[suggestions.length - 1];
                    prev.classList.add('active');
                } else if (suggestions.length > 0) {
                    suggestions[suggestions.length - 1].classList.add('active');
                }
                break;
                
            case 'Enter':
                if (current) {
                    e.preventDefault();
                    this.selectSuggestion(current.textContent);
                }
                break;
                
            case 'Escape':
                this.hideSuggestions();
                this.searchInput.blur();
                break;
        }
    }

    addSearchFilters() {
        // Add search filters if on search results page
        const searchResults = document.querySelector('.search-results');
        if (!searchResults || !window.location.search.includes('q=')) {
            return;
        }

        const filters = document.createElement('div');
        filters.className = 'search-filters reveal';
        filters.innerHTML = `
            <div style="display: flex; align-items: center; gap: 8px; font-weight: 600; color: var(--text);">
                🎯 Lọc theo:
            </div>
            <a href="?q=${this.getCurrentQuery()}" class="search-filter active">Tất cả</a>
            <a href="?q=${this.getCurrentQuery()}&type=recent" class="search-filter">Mới nhất</a>
            <a href="?q=${this.getCurrentQuery()}&type=popular" class="search-filter">Phổ biến</a>
            <a href="?q=${this.getCurrentQuery()}&type=discussed" class="search-filter">Nhiều bình luận</a>
        `;

        searchResults.insertBefore(filters, searchResults.querySelector('.search-container'));
    }

    getCurrentQuery() {
        const params = new URLSearchParams(window.location.search);
        return encodeURIComponent(params.get('q') || '');
    }
}

// Initialize search enhancement
document.addEventListener('DOMContentLoaded', () => {
    new SearchEnhancer();
});

// Add CSS for active suggestion
const style = document.createElement('style');
style.textContent = `
    .search-suggestion.active {
        background: var(--panel-2) !important;
        color: var(--pink) !important;
    }
    
    @keyframes spin {
        to { transform: rotate(360deg); }
    }
    
    .search-notification {
        animation: slideInUp 0.3s ease-out;
    }
    
    @keyframes slideInUp {
        from {
            transform: translateY(30px);
            opacity: 0;
        }
        to {
            transform: translateY(0);
            opacity: 1;
        }
    }
`;
document.head.appendChild(style);