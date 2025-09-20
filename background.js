// Smart Bookmark Organizer V2 - Learning & Adaptive Background Script
class SmartBookmarkOrganizer {
    constructor() {
        // Base categories (more flexible now)
        this.baseCategories = {
            'Development': {
                keywords: ['github', 'gitlab', 'bitbucket', 'stackoverflow', 'codepen', 'jsfiddle', 'developer', 'programming', 'coding', 'api', 'documentation', 'tutorial', 'npm', 'package', 'repository', 'git', 'dev'],
                domains: ['github.com', 'gitlab.com', 'bitbucket.org', 'stackoverflow.com', 'codepen.io', 'jsfiddle.net', 'developer.mozilla.org', 'docs.microsoft.com', 'reactjs.org', 'nodejs.org'],
                subCategories: {
                    'Project Management': {
                        keywords: ['jira', 'confluence', 'trello', 'asana', 'monday', 'notion', 'project', 'task', 'ticket', 'sprint', 'kanban', 'scrum'],
                        domains: ['atlassian.com', 'jira.com', 'confluence.com', 'trello.com', 'asana.com', 'monday.com', 'notion.so']
                    },
                    'Cloud & DevOps': {
                        keywords: ['aws', 'azure', 'gcp', 'docker', 'kubernetes', 'jenkins', 'gitlab-ci', 'terraform', 'ansible', 'cloud', 'devops', 'ci/cd'],
                        domains: ['aws.amazon.com', 'portal.azure.com', 'console.cloud.google.com', 'docker.com', 'kubernetes.io']
                    },
                    'Documentation': {
                        keywords: ['docs', 'documentation', 'wiki', 'readme', 'guide', 'manual', 'reference'],
                        domains: ['docs.microsoft.com', 'developer.mozilla.org', 'docs.aws.amazon.com']
                    }
                }
            },
            'Work Tools': {
                keywords: ['work', 'office', 'team', 'collaboration', 'productivity', 'enterprise'],
                domains: ['office.com', 'outlook.com', 'teams.microsoft.com', 'slack.com', 'zoom.us'],
                subCategories: {
                    'Communication': {
                        keywords: ['slack', 'teams', 'zoom', 'meet', 'chat', 'video', 'call', 'meeting'],
                        domains: ['slack.com', 'teams.microsoft.com', 'zoom.us', 'meet.google.com']
                    },
                    'Email & Calendar': {
                        keywords: ['email', 'mail', 'calendar', 'outlook', 'gmail', 'schedule'],
                        domains: ['outlook.com', 'gmail.com', 'calendar.google.com']
                    }
                }
            },
            'Social Media': {
                keywords: ['social', 'media', 'post', 'share', 'follow', 'tweet', 'like', 'comment'],
                domains: ['facebook.com', 'twitter.com', 'instagram.com', 'linkedin.com', 'reddit.com', 'tiktok.com', 'youtube.com', 'pinterest.com']
            },
            'News & Media': {
                keywords: ['news', 'article', 'breaking', 'latest', 'report', 'journalism', 'media', 'press'],
                domains: ['cnn.com', 'bbc.com', 'nytimes.com', 'reuters.com', 'npr.org', 'techcrunch.com', 'medium.com', 'substack.com']
            },
            'Shopping': {
                keywords: ['buy', 'shop', 'purchase', 'cart', 'sale', 'deal', 'price', 'store', 'market'],
                domains: ['amazon.com', 'ebay.com', 'etsy.com', 'shopify.com', 'walmart.com', 'target.com', 'aliexpress.com']
            },
            'Entertainment': {
                keywords: ['movie', 'film', 'tv', 'show', 'series', 'music', 'game', 'streaming', 'watch', 'play'],
                domains: ['netflix.com', 'youtube.com', 'spotify.com', 'twitch.tv', 'imdb.com', 'steam.com', 'discord.com']
            },
            'Education': {
                keywords: ['learn', 'course', 'education', 'tutorial', 'study', 'university', 'school', 'academic', 'research'],
                domains: ['coursera.org', 'udemy.com', 'edx.org', 'khanacademy.org', 'mit.edu', 'stanford.edu', 'wikipedia.org']
            },
            'Finance': {
                keywords: ['bank', 'finance', 'money', 'investment', 'stock', 'crypto', 'trading', 'loan', 'credit'],
                domains: ['paypal.com', 'coinbase.com', 'robinhood.com', 'chase.com', 'bankofamerica.com', 'mint.com']
            },
            'Health & Fitness': {
                keywords: ['health', 'fitness', 'medical', 'doctor', 'exercise', 'nutrition', 'diet', 'wellness'],
                domains: ['webmd.com', 'mayoclinic.org', 'healthline.com', 'myfitnesspal.com', 'fitbit.com']
            },
            'Travel': {
                keywords: ['travel', 'trip', 'hotel', 'flight', 'vacation', 'booking', 'destination', 'tourism'],
                domains: ['booking.com', 'expedia.com', 'airbnb.com', 'tripadvisor.com', 'kayak.com', 'hotels.com']
            },
            'Tools & Utilities': {
                keywords: ['tool', 'utility', 'converter', 'calculator', 'generator', 'checker', 'validator', 'formatter'],
                domains: ['google.com', 'translate.google.com', 'drive.google.com', 'dropbox.com', 'canva.com']
            }
        };
        
        // Learned patterns from user's existing structure
        this.learnedPatterns = new Map();
        this.existingFolders = new Map();
        this.setupEventListeners();
        this.initializeExtension();
    }

    setupEventListeners() {
        chrome.bookmarks.onCreated.addListener((id, bookmark) => {
            this.handleNewBookmark(bookmark);
        });

        chrome.runtime.onMessage.addListener((message, sender, sendResponse) => {
            this.handleMessage(message, sender, sendResponse);
            return true;
        });
    }

    async initializeExtension() {
        const settings = await chrome.storage.sync.get(['autoOrganize', 'smartFolders', 'learnFromExisting', 'initialized']);
        
        if (!settings.initialized) {
            await chrome.storage.sync.set({
                autoOrganize: true,
                smartFolders: true,
                learnFromExisting: true,
                initialized: true
            });
        }
    }

    async handleMessage(message, sender, sendResponse) {
        try {
            switch (message.action) {
                case 'analyzeExisting':
                    const analysis = await this.analyzeExistingStructure();
                    sendResponse(analysis);
                    break;
                    
                case 'organizeAll':
                    const organizeResult = await this.smartOrganizeAll();
                    sendResponse(organizeResult);
                    break;
                    
                case 'organizeRespectfully':
                    const respectfulResult = await this.organizeRespectingExisting();
                    sendResponse(respectfulResult);
                    break;
                    
                case 'undoLastOrganization':
                    const undoResult = await this.undoLastOrganization();
                    sendResponse(undoResult);
                    break;
                    
                case 'getStats':
                    const stats = await this.getBookmarkStats();
                    sendResponse(stats);
                    break;
                    
                case 'updateSettings':
                    await chrome.storage.sync.set({
                        autoOrganize: message.autoOrganize,
                        learnFromExisting: message.learnFromExisting
                    });
                    sendResponse({success: true});
                    break;
                    
                case 'getSuggestions':
                    const suggestions = await this.getSuggestionsForBookmark(message.bookmark);
                    sendResponse(suggestions);
                    break;
            }
        } catch (error) {
            console.error('Error handling message:', error);
            sendResponse({success: false, error: error.message});
        }
    }

    // NEW: Analyze existing bookmark structure to learn user patterns
    async analyzeExistingStructure() {
        try {
            console.log('Analyzing existing bookmark structure...');
            
            const bookmarkTree = await chrome.bookmarks.getTree();
            const analysis = {
                existingFolders: [],
                patterns: [],
                suggestions: [],
                stats: {
                    totalFolders: 0,
                    totalBookmarks: 0,
                    organizedBookmarks: 0,
                    unorganizedBookmarks: 0
                }
            };
            
            // Reset learned data
            this.existingFolders.clear();
            this.learnedPatterns.clear();
            
            // Analyze the structure
            this.analyzeNode(bookmarkTree[0], analysis);
            
            // Learn patterns from existing organization
            await this.learnFromExistingOrganization(analysis.existingFolders);
            
            // Generate suggestions based on analysis
            analysis.suggestions = this.generateOrganizationSuggestions(analysis);
            
            console.log('Analysis complete:', analysis);
            return {
                success: true,
                analysis: analysis
            };
        } catch (error) {
            console.error('Error analyzing existing structure:', error);
            return {
                success: false,
                error: error.message
            };
        }
    }

    analyzeNode(node, analysis, parentPath = '', depth = 0) {
        if (!node) return;
        
        const currentPath = parentPath ? `${parentPath}/${node.title}` : node.title;
        
        if (node.url) {
            // It's a bookmark
            analysis.stats.totalBookmarks++;
            
            // Check if it's organized (not in root folders)
            if (depth > 1) {
                analysis.stats.organizedBookmarks++;
            } else {
                analysis.stats.unorganizedBookmarks++;
            }
        } else if (node.children && node.title !== 'Bookmarks bar' && node.title !== 'Other bookmarks') {
            // It's a folder
            analysis.stats.totalFolders++;
            
            const folderInfo = {
                id: node.id,
                title: node.title,
                path: currentPath,
                depth: depth,
                bookmarkCount: 0,
                subFolderCount: 0,
                bookmarks: [],
                children: []
            };
            
            // Store in our existing folders map
            this.existingFolders.set(node.title.toLowerCase(), {
                id: node.id,
                title: node.title,
                path: currentPath,
                keywords: this.extractKeywordsFromFolder(node),
                domains: this.extractDomainsFromFolder(node)
            });
            
            // Analyze children
            if (node.children) {
                for (const child of node.children) {
                    if (child.url) {
                        folderInfo.bookmarkCount++;
                        folderInfo.bookmarks.push({
                            title: child.title,
                            url: child.url,
                            domain: this.extractDomain(child.url)
                        });
                    } else {
                        folderInfo.subFolderCount++;
                    }
                    
                    this.analyzeNode(child, analysis, currentPath, depth + 1);
                }
            }
            
            analysis.existingFolders.push(folderInfo);
        }
        
        // Analyze children for non-folder nodes
        if (node.children && (node.title === 'Bookmarks bar' || node.title === 'Other bookmarks')) {
            for (const child of node.children) {
                this.analyzeNode(child, analysis, currentPath, depth + 1);
            }
        }
    }

    extractKeywordsFromFolder(folder) {
        const keywords = [];
        const folderTitle = folder.title.toLowerCase();
        
        // Add folder title words
        keywords.push(...folderTitle.split(/[\s\-_]+/));
        
        // Extract keywords from bookmarks in the folder
        if (folder.children) {
            for (const bookmark of folder.children) {
                if (bookmark.url && bookmark.title) {
                    const title = bookmark.title.toLowerCase();
                    const url = bookmark.url.toLowerCase();
                    keywords.push(...title.split(/[\s\-_]+/));
                    keywords.push(this.extractDomain(url));
                }
            }
        }
        
        return [...new Set(keywords)]; // Remove duplicates
    }

    extractDomainsFromFolder(folder) {
        const domains = [];
        
        if (folder.children) {
            for (const bookmark of folder.children) {
                if (bookmark.url) {
                    domains.push(this.extractDomain(bookmark.url));
                }
            }
        }
        
        return [...new Set(domains)]; // Remove duplicates
    }

    async learnFromExistingOrganization(existingFolders) {
        for (const folder of existingFolders) {
            if (folder.bookmarks.length > 0) {
                // Learn the pattern: folder name -> bookmark characteristics
                const pattern = {
                    folderName: folder.title,
                    keywords: [],
                    domains: [],
                    urlPatterns: []
                };
                
                for (const bookmark of folder.bookmarks) {
                    // Extract keywords from bookmark titles
                    if (bookmark.title) {
                        pattern.keywords.push(...bookmark.title.toLowerCase().split(/[\s\-_]+/));
                    }
                    
                    // Extract domains
                    if (bookmark.domain) {
                        pattern.domains.push(bookmark.domain);
                    }
                    
                    // Extract URL patterns
                    if (bookmark.url) {
                        const pathParts = new URL(bookmark.url).pathname.split('/').filter(p => p);
                        pattern.urlPatterns.push(...pathParts);
                    }
                }
                
                // Remove duplicates and store
                pattern.keywords = [...new Set(pattern.keywords)];
                pattern.domains = [...new Set(pattern.domains)];
                pattern.urlPatterns = [...new Set(pattern.urlPatterns)];
                
                this.learnedPatterns.set(folder.title.toLowerCase(), pattern);
            }
        }
        
        console.log('Learned patterns:', this.learnedPatterns);
    }

    generateOrganizationSuggestions(analysis) {
        const suggestions = [];
        
        // Suggest creating missing standard folders for unorganized bookmarks
        if (analysis.stats.unorganizedBookmarks > 10) {
            suggestions.push({
                type: 'organize_loose',
                title: 'Organize loose bookmarks',
                description: `You have ${analysis.stats.unorganizedBookmarks} unorganized bookmarks. We can help organize them into your existing folders or create new ones.`,
                action: 'organizeRespectfully'
            });
        }
        
        // Suggest consolidating similar folders
        const folderNames = analysis.existingFolders.map(f => f.title.toLowerCase());
        const similarFolders = this.findSimilarFolders(folderNames);
        
        if (similarFolders.length > 0) {
            suggestions.push({
                type: 'consolidate',
                title: 'Consolidate similar folders',
                description: `Found potentially similar folders: ${similarFolders.join(', ')}`,
                action: 'consolidateFolders',
                folders: similarFolders
            });
        }
        
        // Suggest creating sub-folders for large folders
        const largeFolders = analysis.existingFolders.filter(f => f.bookmarkCount > 20);
        if (largeFolders.length > 0) {
            suggestions.push({
                type: 'create_subfolders',
                title: 'Create sub-folders',
                description: `Folders with many bookmarks could benefit from sub-organization: ${largeFolders.map(f => f.title).join(', ')}`,
                folders: largeFolders.map(f => f.title)
            });
        }
        
        return suggestions;
    }

    findSimilarFolders(folderNames) {
        const similar = [];
        const threshold = 0.6; // Similarity threshold
        
        for (let i = 0; i < folderNames.length; i++) {
            for (let j = i + 1; j < folderNames.length; j++) {
                if (this.calculateSimilarity(folderNames[i], folderNames[j]) > threshold) {
                    similar.push(folderNames[i], folderNames[j]);
                }
            }
        }
        
        return [...new Set(similar)];
    }

    calculateSimilarity(str1, str2) {
        const longer = str1.length > str2.length ? str1 : str2;
        const shorter = str1.length > str2.length ? str2 : str1;
        
        if (longer.length === 0) return 1.0;
        
        const distance = this.levenshteinDistance(longer, shorter);
        return (longer.length - distance) / longer.length;
    }

    levenshteinDistance(str1, str2) {
        const matrix = [];
        
        for (let i = 0; i <= str2.length; i++) {
            matrix[i] = [i];
        }
        
        for (let j = 0; j <= str1.length; j++) {
            matrix[0][j] = j;
        }
        
        for (let i = 1; i <= str2.length; i++) {
            for (let j = 1; j <= str1.length; j++) {
                if (str2.charAt(i - 1) === str1.charAt(j - 1)) {
                    matrix[i][j] = matrix[i - 1][j - 1];
                } else {
                    matrix[i][j] = Math.min(
                        matrix[i - 1][j - 1] + 1,
                        matrix[i][j - 1] + 1,
                        matrix[i - 1][j] + 1
                    );
                }
            }
        }
        
        return matrix[str2.length][str1.length];
    }

    // NEW: Smart organize that respects existing structure
    async organizeRespectingExisting() {
        try {
            console.log('Starting respectful organization...');
            
            // First, analyze existing structure
            await this.analyzeExistingStructure();
            
            const bookmarkTree = await chrome.bookmarks.getTree();
            const allBookmarks = this.getAllBookmarks(bookmarkTree);
            
            // Only organize bookmarks that are truly unorganized (in root folders)
            const unorganizedBookmarks = allBookmarks.filter(bookmark => {
                return bookmark.url && this.isInRootFolder(bookmark, bookmarkTree);
            });
            
            console.log(`Found ${unorganizedBookmarks.length} unorganized bookmarks to process`);
            
            let organizedCount = 0;
            let newFoldersCreated = 0;
            const organizationLog = [];
            
            for (const bookmark of unorganizedBookmarks) {
                try {
                    const suggestion = await this.getBestFolderSuggestion(bookmark);
                    
                    if (suggestion) {
                        // Check if bookmark still exists
                        const bookmarkCheck = await chrome.bookmarks.get(bookmark.id);
                        if (!bookmarkCheck || bookmarkCheck.length === 0) continue;
                        
                        let targetFolder;
                        
                        if (suggestion.useExisting) {
                            // Use existing folder
                            targetFolder = { id: suggestion.folderId };
                        } else {
                            // Create new folder or subfolder
                            targetFolder = await this.findOrCreateSmartFolder(suggestion.folderName, suggestion.parentId);
                            if (suggestion.isNewFolder) {
                                newFoldersCreated++;
                            }
                        }
                        
                        if (targetFolder && bookmark.parentId !== targetFolder.id) {
                            await chrome.bookmarks.move(bookmark.id, {
                                parentId: targetFolder.id
                            });
                            
                            organizedCount++;
                            organizationLog.push({
                                bookmark: bookmark.title,
                                from: 'unorganized',
                                to: suggestion.folderName,
                                reason: suggestion.reason
                            });
                            
                            console.log(`Moved "${bookmark.title}" to "${suggestion.folderName}" (${suggestion.reason})`);
                        }
                        
                        // Delay to prevent overwhelming API
                        await new Promise(resolve => setTimeout(resolve, 100));
                    }
                } catch (error) {
                    console.error(`Error organizing bookmark ${bookmark.title}:`, error);
                }
            }
            
            return {
                success: true,
                organizedCount,
                newFoldersCreated,
                organizationLog
            };
        } catch (error) {
            console.error('Error in respectful organization:', error);
            return {
                success: false,
                error: error.message
            };
        }
    }

    async getBestFolderSuggestion(bookmark) {
        const url = bookmark.url.toLowerCase();
        const title = (bookmark.title || '').toLowerCase();
        const domain = this.extractDomain(url);
        
        // First, check if it matches any learned patterns
        for (const [folderName, pattern] of this.learnedPatterns.entries()) {
            let score = 0;
            
            // Domain match (highest priority)
            if (pattern.domains.includes(domain)) {
                score += 10;
            }
            
            // Keyword match in title
            for (const keyword of pattern.keywords) {
                if (title.includes(keyword) || url.includes(keyword)) {
                    score += 2;
                }
            }
            
            // URL pattern match
            for (const urlPattern of pattern.urlPatterns) {
                if (url.includes(urlPattern)) {
                    score += 1;
                }
            }
            
            // If good match found, suggest existing folder
            if (score >= 5) {
                const existingFolder = this.existingFolders.get(folderName);
                return {
                    folderName: existingFolder.title,
                    folderId: existingFolder.id,
                    useExisting: true,
                    score: score,
                    reason: `Matches pattern for "${existingFolder.title}"`
                };
            }
        }
        
        // If no learned pattern matches, check base categories
        const categoryMatch = await this.categorizeBookmarkSmart(bookmark);
        
        // Check if we should create a subfolder within existing structure
        const subfolderSuggestion = await this.suggestSubfolder(bookmark, categoryMatch);
        if (subfolderSuggestion) {
            return subfolderSuggestion;
        }
        
        // Fall back to base category
        return {
            folderName: categoryMatch.category,
            parentId: null,
            useExisting: false,
            isNewFolder: true,
            reason: `Categorized as ${categoryMatch.category} (confidence: ${categoryMatch.confidence})`
        };
    }

    async categorizeBookmarkSmart(bookmark) {
        const url = bookmark.url.toLowerCase();
        const title = (bookmark.title || '').toLowerCase();
        const domain = this.extractDomain(url);
        
        let bestMatch = { category: 'Miscellaneous', confidence: 0.3, subcategory: null };
        
        // Check base categories and subcategories
        for (const [categoryName, categoryConfig] of Object.entries(this.baseCategories)) {
            let score = 0;
            
            // Domain matching
            if (categoryConfig.domains && categoryConfig.domains.some(d => domain.includes(d))) {
                score += 10;
            }
            
            // Keyword matching
            if (categoryConfig.keywords) {
                for (const keyword of categoryConfig.keywords) {
                    if (title.includes(keyword) || url.includes(keyword)) {
                        score += 3;
                    }
                }
            }
            
            // Check subcategories
            let bestSubcategory = null;
            let subcategoryScore = 0;
            
            if (categoryConfig.subCategories) {
                for (const [subName, subConfig] of Object.entries(categoryConfig.subCategories)) {
                    let subScore = 0;
                    
                    if (subConfig.domains && subConfig.domains.some(d => domain.includes(d))) {
                        subScore += 15;
                    }
                    
                    if (subConfig.keywords) {
                        for (const keyword of subConfig.keywords) {
                            if (title.includes(keyword) || url.includes(keyword)) {
                                subScore += 5;
                            }
                        }
                    }
                    
                    if (subScore > subcategoryScore) {
                        subcategoryScore = subScore;
                        bestSubcategory = subName;
                    }
                }
            }
            
            const totalScore = score + subcategoryScore;
            const confidence = Math.min(totalScore / 15, 1);
            
            if (confidence > bestMatch.confidence) {
                bestMatch = {
                    category: categoryName,
                    subcategory: bestSubcategory,
                    confidence: confidence
                };
            }
        }
        
        return bestMatch;
    }

    async suggestSubfolder(bookmark, categoryMatch) {
        // For development bookmarks, be more specific
        if (categoryMatch.category === 'Development' && categoryMatch.subcategory) {
            // Check if we should use an existing related folder
            const devFolders = Array.from(this.existingFolders.values())
                .filter(f => f.title.toLowerCase().includes('dev') || 
                           f.title.toLowerCase().includes('work') ||
                           f.title.toLowerCase().includes('project'));
            
            if (devFolders.length > 0) {
                // Find the best matching existing dev folder
                const domain = this.extractDomain(bookmark.url);
                
                for (const folder of devFolders) {
                    if (folder.domains && folder.domains.includes(domain)) {
                        return {
                            folderName: folder.title,
                            folderId: folder.id,
                            useExisting: true,
                            reason: `Matches existing "${folder.title}" folder pattern`
                        };
                    }
                }
                
                // Suggest creating subfolder in most relevant existing dev folder
                const mainDevFolder = devFolders[0];
                return {
                    folderName: categoryMatch.subcategory,
                    parentId: mainDevFolder.id,
                    useExisting: false,
                    reason: `Creating "${categoryMatch.subcategory}" subfolder in "${mainDevFolder.title}"`
                };
            }
        }
        
        return null;
    }

    isInRootFolder(bookmark, bookmarkTree) {
        // Check if bookmark is directly in Bookmarks Bar or Other Bookmarks (not organized)
        const rootFolders = ['1', '2']; // Chrome's default IDs for Bookmarks Bar and Other Bookmarks
        return rootFolders.includes(bookmark.parentId);
    }

    async findOrCreateSmartFolder(folderName, parentId = null) {
        try {
            const bookmarkTree = await chrome.bookmarks.getTree();
            
            // Find bookmarks bar
            let bookmarksBar = bookmarkTree[0].children.find(child => 
                child.title === 'Bookmarks bar' || child.id === '1'
            );
            
            if (!bookmarksBar) {
                bookmarksBar = bookmarkTree[0].children[0];
            }
            
            const targetParentId = parentId || bookmarksBar.id;
            
            // Look for existing folder
            const parent = parentId ? 
                await this.findNodeById(bookmarkTree[0], parentId) : 
                bookmarksBar;
            
            if (parent && parent.children) {
                const existingFolder = parent.children.find(child => 
                    !child.url && child.title === folderName
                );
                
                if (existingFolder) {
                    return existingFolder;
                }
            }
            
            // Create new folder
            const newFolder = await chrome.bookmarks.create({
                parentId: targetParentId,
                title: folderName
            });
            
            console.log(`Created folder: ${folderName}${parentId ? ` in ${parent.title}` : ''}`);
            return newFolder;
        } catch (error) {
            console.error('Error creating smart folder:', error);
            return null;
        }
    }

    findNodeById(tree, targetId) {
        if (tree.id === targetId) {
            return tree;
        }
        
        if (tree.children) {
            for (const child of tree.children) {
                const result = this.findNodeById(child, targetId);
                if (result) return result;
            }
        }
        
        return null;
    }

    extractDomain(url) {
        try {
            return new URL(url).hostname.replace('www.', '');
        } catch {
            return '';
        }
    }

    getAllBookmarks(tree) {
        let bookmarks = [];
        
        function traverse(nodes) {
            if (!nodes) return;
            
            for (const node of nodes) {
                if (node.url) {
                    bookmarks.push(node);
                } else if (node.children) {
                    traverse(node.children);
                }
            }
        }
        
        traverse(tree);
        return bookmarks;
    }

    async getBookmarkStats() {
        try {
            const bookmarkTree = await chrome.bookmarks.getTree();
            const allBookmarks = this.getAllBookmarks(bookmarkTree);
            const bookmarksWithUrls = allBookmarks.filter(b => b.url);
            const unorganizedBookmarks = bookmarksWithUrls.filter(b => this.isInRootFolder(b, bookmarkTree));
            const organizedBookmarks = bookmarksWithUrls.filter(b => !this.isInRootFolder(b, bookmarkTree));
            
            return {
                total: bookmarksWithUrls.length,
                organized: organizedBookmarks.length,
                unorganized: unorganizedBookmarks.length,
                existingFolders: this.existingFolders.size
            };
        } catch (error) {
            console.error('Error getting bookmark stats:', error);
            return {
                total: 0,
                organized: 0,
                unorganized: 0,
                existingFolders: 0
            };
        }
    }

    async handleNewBookmark(bookmark) {
        const settings = await chrome.storage.sync.get(['autoOrganize', 'learnFromExisting']);
        
        if (settings.autoOrganize !== false && bookmark.url) {
            setTimeout(async () => {
                try {
                    // Ensure we have learned from existing structure
                    if (this.existingFolders.size === 0) {
                        await this.analyzeExistingStructure();
                    }
                    
                    const suggestion = await this.getBestFolderSuggestion(bookmark);
                    if (suggestion) {
                        let targetFolder;
                        
                        if (suggestion.useExisting) {
                            targetFolder = { id: suggestion.folderId };
                        } else {
                            targetFolder = await this.findOrCreateSmartFolder(suggestion.folderName, suggestion.parentId);
                        }
                        
                        if (targetFolder && bookmark.parentId !== targetFolder.id) {
                            await chrome.bookmarks.move(bookmark.id, {
                                parentId: targetFolder.id
                            });
                            
                            console.log(`Auto-organized "${bookmark.title}" to "${suggestion.folderName}"`);
                        }
                    }
                } catch (error) {
                    console.error('Error auto-organizing new bookmark:', error);
                }
            }, 1000);
        }
    }

    async getSuggestionsForBookmark(bookmark) {
        try {
            if (this.existingFolders.size === 0) {
                await this.analyzeExistingStructure();
            }
            
            const suggestion = await this.getBestFolderSuggestion(bookmark);
            const alternatives = await this.getAlternativeFolderSuggestions(bookmark);
            
            return {
                success: true,
                primary: suggestion,
                alternatives: alternatives.slice(0, 3) // Top 3 alternatives
            };
        } catch (error) {
            console.error('Error getting suggestions:', error);
            return {
                success: false,
                error: error.message
            };
        }
    }

    async getAlternativeFolderSuggestions(bookmark) {
        const alternatives = [];
        const categoryMatch = await this.categorizeBookmarkSmart(bookmark);
        const domain = this.extractDomain(bookmark.url);
        const title = (bookmark.title || '').toLowerCase();
        
        // Add base category suggestion
        alternatives.push({
            folderName: categoryMatch.category,
            reason: `Base category match`,
            confidence: categoryMatch.confidence,
            useExisting: false
        });
        
        // Add subcategory if available
        if (categoryMatch.subcategory) {
            alternatives.push({
                folderName: categoryMatch.subcategory,
                reason: `Subcategory match`,
                confidence: categoryMatch.confidence + 0.1,
                useExisting: false
            });
        }
        
        // Add existing folders with similar domains
        for (const [folderName, folder] of this.existingFolders.entries()) {
            if (folder.domains && folder.domains.includes(domain)) {
                alternatives.push({
                    folderName: folder.title,
                    folderId: folder.id,
                    reason: `Same domain as other bookmarks in this folder`,
                    confidence: 0.8,
                    useExisting: true
                });
            }
        }
        
        // Sort by confidence and remove duplicates
        const uniqueAlternatives = alternatives
            .filter((alt, index, arr) => 
                arr.findIndex(a => a.folderName === alt.folderName) === index
            )
            .sort((a, b) => (b.confidence || 0) - (a.confidence || 0));
        
        return uniqueAlternatives;
    }

    // NEW: Undo last organization operation
    async undoLastOrganization() {
        try {
            const lastOperation = await chrome.storage.local.get(['lastOrganization']);
            
            if (!lastOperation.lastOrganization) {
                return {
                    success: false,
                    error: 'No recent organization to undo'
                };
            }
            
            const operations = lastOperation.lastOrganization;
            let undoCount = 0;
            
            // Reverse the operations
            for (const op of operations.reverse()) {
                try {
                    if (op.action === 'move') {
                        // Move bookmark back to original location
                        await chrome.bookmarks.move(op.bookmarkId, {
                            parentId: op.originalParentId
                        });
                        undoCount++;
                    } else if (op.action === 'create_folder') {
                        // Remove created folder if empty
                        const folder = await chrome.bookmarks.getSubTree(op.folderId);
                        if (folder[0] && folder[0].children && folder[0].children.length === 0) {
                            await chrome.bookmarks.remove(op.folderId);
                        }
                    }
                } catch (error) {
                    console.error(`Error undoing operation:`, error);
                }
            }
            
            // Clear the undo history
            await chrome.storage.local.remove(['lastOrganization']);
            
            return {
                success: true,
                undoCount: undoCount
            };
        } catch (error) {
            console.error('Error undoing organization:', error);
            return {
                success: false,
                error: error.message
            };
        }
    }

    // Store organization operations for undo functionality
    async storeOrganizationForUndo(operations) {
        try {
            await chrome.storage.local.set({
                lastOrganization: operations,
                lastOrganizationTime: Date.now()
            });
        } catch (error) {
            console.error('Error storing undo information:', error);
        }
    }

    // Enhanced organize all that respects existing structure
    async smartOrganizeAll() {
        try {
            console.log('Starting smart organization...');
            
            // First analyze existing structure
            await this.analyzeExistingStructure();
            
            const bookmarkTree = await chrome.bookmarks.getTree();
            const allBookmarks = this.getAllBookmarks(bookmarkTree);
            
            // Get unorganized bookmarks (those in root folders)
            const unorganizedBookmarks = allBookmarks.filter(bookmark => 
                bookmark.url && this.isInRootFolder(bookmark, bookmarkTree)
            );
            
            console.log(`Found ${unorganizedBookmarks.length} unorganized bookmarks`);
            
            const operations = [];
            let organizedCount = 0;
            let newFoldersCreated = 0;
            
            // Process in batches
            const batchSize = 5;
            for (let i = 0; i < unorganizedBookmarks.length; i += batchSize) {
                const batch = unorganizedBookmarks.slice(i, i + batchSize);
                
                for (const bookmark of batch) {
                    try {
                        // Verify bookmark still exists
                        const bookmarkCheck = await chrome.bookmarks.get(bookmark.id);
                        if (!bookmarkCheck || bookmarkCheck.length === 0) continue;
                        
                        const suggestion = await this.getBestFolderSuggestion(bookmark);
                        
                        if (suggestion) {
                            let targetFolder;
                            
                            if (suggestion.useExisting) {
                                targetFolder = { id: suggestion.folderId };
                            } else {
                                targetFolder = await this.findOrCreateSmartFolder(
                                    suggestion.folderName, 
                                    suggestion.parentId
                                );
                                
                                if (suggestion.isNewFolder) {
                                    newFoldersCreated++;
                                    operations.push({
                                        action: 'create_folder',
                                        folderId: targetFolder.id,
                                        folderName: suggestion.folderName
                                    });
                                }
                            }
                            
                            if (targetFolder && bookmark.parentId !== targetFolder.id) {
                                const originalParentId = bookmark.parentId;
                                
                                await chrome.bookmarks.move(bookmark.id, {
                                    parentId: targetFolder.id
                                });
                                
                                operations.push({
                                    action: 'move',
                                    bookmarkId: bookmark.id,
                                    bookmarkTitle: bookmark.title,
                                    originalParentId: originalParentId,
                                    newParentId: targetFolder.id,
                                    folderName: suggestion.folderName,
                                    reason: suggestion.reason
                                });
                                
                                organizedCount++;
                                console.log(`Organized "${bookmark.title}" → "${suggestion.folderName}"`);
                            }
                        }
                        
                        await new Promise(resolve => setTimeout(resolve, 100));
                    } catch (error) {
                        console.error(`Error organizing bookmark ${bookmark.title}:`, error);
                    }
                }
                
                // Pause between batches
                await new Promise(resolve => setTimeout(resolve, 200));
            }
            
            // Store for undo functionality
            await this.storeOrganizationForUndo(operations);
            
            return {
                success: true,
                organizedCount,
                newFoldersCreated,
                canUndo: true,
                summary: `Organized ${organizedCount} bookmarks, created ${newFoldersCreated} new folders`
            };
        } catch (error) {
            console.error('Error in smart organize all:', error);
            return {
                success: false,
                error: error.message
            };
        }
    }
}

// Initialize the smart bookmark organizer
const smartBookmarkOrganizer = new SmartBookmarkOrganizer();