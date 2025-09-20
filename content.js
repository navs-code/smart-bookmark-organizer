// Content script for Smart Bookmark Organizer
// This script helps analyze page content for better categorization

class PageAnalyzer {
    constructor() {
        this.setupMessageListener();
    }

    setupMessageListener() {
        chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
            if (message.action === 'analyzePage') {
                const analysis = this.analyzePage();
                sendResponse(analysis);
            }
            return true;
        });
    }

    analyzePage() {
        try {
            const analysis = {
                title: document.title,
                url: window.location.href,
                domain: window.location.hostname,
                description: this.getMetaDescription(),
                keywords: this.getMetaKeywords(),
                headings: this.getHeadings(),
                socialLinks: this.getSocialLinks(),
                pageType: this.detectPageType(),
                language: this.getPageLanguage(),
                technology: this.detectTechnology()
            };

            return analysis;
        } catch (error) {
            console.error('Error analyzing page:', error);
            return null;
        }
    }

    getMetaDescription() {
        const metaDesc = document.querySelector('meta[name="description"]');
        return metaDesc ? metaDesc.getAttribute('content') : '';
    }

    getMetaKeywords() {
        const metaKeywords = document.querySelector('meta[name="keywords"]');
        return metaKeywords ? metaKeywords.getAttribute('content').split(',').map(k => k.trim()) : [];
    }

    getHeadings() {
        const headings = [];
        const headingElements = document.querySelectorAll('h1, h2, h3');
        
        headingElements.forEach(heading => {
            if (heading.textContent.trim()) {
                headings.push({
                    level: heading.tagName.toLowerCase(),
                    text: heading.textContent.trim()
                });
            }
        });
        
        return headings.slice(0, 10); // Limit to first 10 headings
    }

    getSocialLinks() {
        const socialDomains = [
            'facebook.com', 'twitter.com', 'instagram.com', 'linkedin.com',
            'youtube.com', 'tiktok.com', 'pinterest.com', 'reddit.com'
        ];
        
        const socialLinks = [];
        const links = document.querySelectorAll('a[href]');
        
        links.forEach(link => {
            const href = link.href.toLowerCase();
            for (const domain of socialDomains) {
                if (href.includes(domain)) {
                    socialLinks.push({
                        platform: domain.split('.')[0],
                        url: link.href
                    });
                    break;
                }
            }
        });
        
        return socialLinks;
    }

    detectPageType() {
        const url = window.location.href.toLowerCase();
        const title = document.title.toLowerCase();
        const bodyText = document.body ? document.body.textContent.toLowerCase() : '';
        
        // E-commerce detection
        if (this.hasEcommerceIndicators()) {
            return 'shopping';
        }
        
        // Blog/Article detection
        if (this.isBlogOrArticle()) {
            return 'article';
        }
        
        // Documentation detection
        if (url.includes('/docs/') || title.includes('documentation') || 
            bodyText.includes('api reference') || bodyText.includes('getting started')) {
            return 'documentation';
        }
        
        // Social media detection
        if (url.includes('facebook.com') || url.includes('twitter.com') || 
            url.includes('instagram.com') || url.includes('linkedin.com')) {
            return 'social';
        }
        
        // Video/Entertainment detection
        if (url.includes('youtube.com') || url.includes('netflix.com') ||
            url.includes('twitch.tv') || title.includes('watch') || title.includes('video')) {
            return 'entertainment';
        }
        
        // News detection
        if (this.isNewsPage()) {
            return 'news';
        }
        
        // Educational content detection
        if (url.includes('coursera.org') || url.includes('udemy.com') ||
            title.includes('course') || title.includes('tutorial') || title.includes('learn')) {
            return 'education';
        }
        
        return 'general';
    }

    hasEcommerceIndicators() {
        const indicators = [
            'add to cart', 'buy now', 'purchase', 'checkout', 'shopping cart',
            'price', '₹', '€', '£', 'sale', 'discount', 'product'
        ];
        
        const bodyText = document.body ? document.body.textContent.toLowerCase() : '';
        const hasCartButton = document.querySelector('[class*="cart"], [id*="cart"], [class*="buy"], [id*="buy"]');
        const hasPriceElements = document.querySelector('[class*="price"], [id*="price"], .money, .currency');
        
        return indicators.some(indicator => bodyText.includes(indicator)) || hasCartButton || hasPriceElements;
    }

    isBlogOrArticle() {
        const articleSelectors = [
            'article', '[role="article"]', '.post', '.article', 
            '.blog-post', '.entry', '.content'
        ];
        
        const hasArticleStructure = articleSelectors.some(selector => 
            document.querySelector(selector)
        );
        
        const hasPublishDate = document.querySelector(
            '[class*="date"], [class*="publish"], time, .timestamp'
        );
        
        const hasAuthor = document.querySelector(
            '[class*="author"], [class*="writer"], [rel="author"]'
        );
        
        return hasArticleStructure || hasPublishDate || hasAuthor;
    }

    isNewsPage() {
        const newsIndicators = [
            'breaking news', 'latest news', 'news article', 'reporter',
            'published', 'updated', 'reuters', 'associated press'
        ];
        
        const bodyText = document.body ? document.body.textContent.toLowerCase() : '';
        const url = window.location.href.toLowerCase();
        
        const newsUrlPatterns = ['/news/', '/article/', '/story/', '/breaking/'];
        const hasNewsUrl = newsUrlPatterns.some(pattern => url.includes(pattern));
        
        return newsIndicators.some(indicator => bodyText.includes(indicator)) || hasNewsUrl;
    }

    getPageLanguage() {
        return document.documentElement.lang || 
               document.querySelector('meta[http-equiv="content-language"]')?.getAttribute('content') ||
               'en';
    }

    detectTechnology() {
        const technologies = [];
        
        // React detection
        if (window.React || document.querySelector('[data-reactroot]') || 
            document.body.innerHTML.includes('react')) {
            technologies.push('React');
        }
        
        // Vue detection
        if (window.Vue || document.querySelector('[data-v-]')) {
            technologies.push('Vue');
        }
        
        // Angular detection
        if (window.angular || document.querySelector('[ng-app], [data-ng-app]')) {
            technologies.push('Angular');
        }
        
        // WordPress detection
        if (document.body.innerHTML.includes('wp-content') || 
            document.querySelector('link[href*="wp-content"]')) {
            technologies.push('WordPress');
        }
        
        // Shopify detection
        if (window.Shopify || document.body.innerHTML.includes('shopify')) {
            technologies.push('Shopify');
        }
        
        // GitHub detection
        if (window.location.hostname === 'github.com') {
            technologies.push('GitHub');
        }
        
        return technologies;
    }
}

// Initialize page analyzer
const pageAnalyzer = new PageAnalyzer();

// Enhanced bookmark suggestion
class BookmarkSuggester {
    constructor() {
        this.setupSuggestionSystem();
    }

    setupSuggestionSystem() {
        // Listen for keyboard shortcut (Ctrl+D override would need different approach)
        document.addEventListener('keydown', (e) => {
            if ((e.ctrlKey || e.metaKey) && e.key === 'b' && e.shiftKey) {
                e.preventDefault();
                this.showSmartBookmarkDialog();
            }
        });
    }

    async showSmartBookmarkDialog() {
        // Create and show a custom bookmark dialog with AI suggestions
        const dialog = this.createBookmarkDialog();
        document.body.appendChild(dialog);
        
        // Get AI-powered suggestions
        const suggestions = await this.getBookmarkSuggestions();
        this.updateDialogWithSuggestions(dialog, suggestions);
    }

    createBookmarkDialog() {
        const dialog = document.createElement('div');
        dialog.id = 'smart-bookmark-dialog';
        dialog.style.cssText = `
            position: fixed;
            top: 50%;
            left: 50%;
            transform: translate(-50%, -50%);
            background: white;
            border-radius: 12px;
            padding: 24px;
            box-shadow: 0 20px 60px rgba(0,0,0,0.3);
            z-index: 10000;
            min-width: 400px;
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
            border: 1px solid #e1e5e9;
        `;
        
        dialog.innerHTML = `
            <div style="margin-bottom: 20px;">
                <h3 style="margin: 0 0 16px 0; color: #1a1a1a; font-size: 18px;">Smart Bookmark</h3>
                <input type="text" id="bookmark-title" placeholder="Bookmark title" 
                       style="width: 100%; padding: 12px; border: 1px solid #ddd; border-radius: 6px; margin-bottom: 12px; font-size: 14px;"
                       value="${document.title}">
                <select id="bookmark-folder" style="width: 100%; padding: 12px; border: 1px solid #ddd; border-radius: 6px; font-size: 14px;">
                    <option value="">Suggested folder loading...</option>
                </select>
            </div>
            <div style="display: flex; gap: 12px; justify-content: flex-end;">
                <button id="cancel-bookmark" style="padding: 10px 20px; border: 1px solid #ddd; background: white; border-radius: 6px; cursor: pointer;">Cancel</button>
                <button id="save-bookmark" style="padding: 10px 20px; background: #007bff; color: white; border: none; border-radius: 6px; cursor: pointer;">Save</button>
            </div>
        `;
        
        // Event listeners
        dialog.querySelector('#cancel-bookmark').onclick = () => {
            dialog.remove();
        };
        
        dialog.querySelector('#save-bookmark').onclick = () => {
            this.saveSmartBookmark(dialog);
        };
        
        return dialog;
    }

    async getBookmarkSuggestions() {
        try {
            const pageAnalysis = pageAnalyzer.analyzePage();
            
            // Send to background script for processing
            const response = await chrome.runtime.sendMessage({
                action: 'getSuggestions',
                analysis: pageAnalysis
            });
            
            return response;
        } catch (error) {
            console.error('Error getting suggestions:', error);
            return { suggestedFolder: 'Miscellaneous', confidence: 0.5 };
        }
    }

    updateDialogWithSuggestions(dialog, suggestions) {
        const folderSelect = dialog.querySelector('#bookmark-folder');
        
        if (suggestions && suggestions.folders) {
            folderSelect.innerHTML = '';
            suggestions.folders.forEach(folder => {
                const option = document.createElement('option');
                option.value = folder.name;
                option.textContent = `${folder.name} ${folder.confidence > 0.8 ? '⭐' : ''}`;
                if (folder.isRecommended) {
                    option.selected = true;
                }
                folderSelect.appendChild(option);
            });
        } else {
            folderSelect.innerHTML = '<option value="Miscellaneous">Miscellaneous</option>';
        }
    }

    async saveSmartBookmark(dialog) {
        const title = dialog.querySelector('#bookmark-title').value;
        const folder = dialog.querySelector('#bookmark-folder').value;
        
        try {
            await chrome.runtime.sendMessage({
                action: 'saveBookmark',
                bookmark: {
                    title: title,
                    url: window.location.href,
                    folder: folder
                }
            });
            
            dialog.remove();
            this.showSuccessMessage();
        } catch (error) {
            console.error('Error saving bookmark:', error);
            alert('Failed to save bookmark. Please try again.');
        }
    }

    showSuccessMessage() {
        const message = document.createElement('div');
        message.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: #28a745;
            color: white;
            padding: 12px 24px;
            border-radius: 6px;
            font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
            z-index: 10001;
            animation: slideIn 0.3s ease;
        `;
        
        message.textContent = 'Bookmark saved successfully!';
        document.body.appendChild(message);
        
        setTimeout(() => {
            message.remove();
        }, 3000);
    }
}

// Initialize bookmark suggester
const bookmarkSuggester = new BookmarkSuggester();

// Add CSS animation
const style = document.createElement('style');
style.textContent = `
    @keyframes slideIn {
        from { transform: translateX(100%); opacity: 0; }
        to { transform: translateX(0); opacity: 1; }
    }
`;
document.head.appendChild(style);