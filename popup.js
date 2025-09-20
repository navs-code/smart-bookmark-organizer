document.addEventListener('DOMContentLoaded', function() {
    const analyzeBtn = document.getElementById('analyzeBtn');
    const organizeBtn = document.getElementById('organizeBtn');
    const respectfulOrganizeBtn = document.getElementById('respectfulOrganizeBtn');
    const undoBtn = document.getElementById('undoBtn');
    const autoOrganizeToggle = document.getElementById('autoOrganize');
    const smartFoldersToggle = document.getElementById('smartFolders');
    const learnFromExistingToggle = document.getElementById('learnFromExisting');
    const statusDiv = document.getElementById('status');
    const totalBookmarksSpan = document.getElementById('totalBookmarks');
    const organizedCountSpan = document.getElementById('organizedCount');
    const unorganizedCountSpan = document.getElementById('unorganizedCount');
    const existingFoldersSpan = document.getElementById('existingFolders');
    const analysisSection = document.getElementById('analysisSection');
    const suggestionsDiv = document.getElementById('suggestions');

    // Load saved settings
    chrome.storage.sync.get(['autoOrganize', 'smartFolders', 'learnFromExisting'], function(result) {
        autoOrganizeToggle.checked = result.autoOrganize !== false;
        smartFoldersToggle.checked = result.smartFolders !== false;
        if (learnFromExistingToggle) {
            learnFromExistingToggle.checked = result.learnFromExisting !== false;
        }
    });

    // Check if undo is available
    chrome.storage.local.get(['lastOrganization'], function(result) {
        if (undoBtn) {
            undoBtn.style.display = result.lastOrganization ? 'inline-block' : 'none';
        }
    });

    // Load stats
    loadStats();

    // Event listeners
    if (analyzeBtn) {
        analyzeBtn.addEventListener('click', function() {
            analyzeExistingStructure();
        });
    }

    if (organizeBtn) {
        organizeBtn.addEventListener('click', function() {
            smartOrganizeAll();
        });
    }

    if (respectfulOrganizeBtn) {
        respectfulOrganizeBtn.addEventListener('click', function() {
            organizeRespectfully();
        });
    }

    if (undoBtn) {
        undoBtn.addEventListener('click', function() {
            undoLastOrganization();
        });
    }

    autoOrganizeToggle.addEventListener('change', function() {
        chrome.storage.sync.set({autoOrganize: this.checked});
        chrome.runtime.sendMessage({
            action: 'updateSettings',
            autoOrganize: this.checked
        });
    });

    smartFoldersToggle.addEventListener('change', function() {
        chrome.storage.sync.set({smartFolders: this.checked});
    });

    if (learnFromExistingToggle) {
        learnFromExistingToggle.addEventListener('change', function() {
            chrome.storage.sync.set({learnFromExisting: this.checked});
            chrome.runtime.sendMessage({
                action: 'updateSettings',
                learnFromExisting: this.checked
            });
        });
    }

    function updateStatus(message, type = 'info', showLoading = false) {
        statusDiv.innerHTML = '';
        
        if (showLoading) {
            const loader = document.createElement('div');
            loader.className = 'loading';
            statusDiv.appendChild(loader);
        }
        
        const textSpan = document.createElement('span');
        textSpan.textContent = message;
        statusDiv.appendChild(textSpan);
        
        statusDiv.className = `status ${type}`;
        
        if (type === 'success' || type === 'error') {
            setTimeout(() => {
                statusDiv.className = 'status';
                statusDiv.textContent = 'Ready to organize your bookmarks intelligently!';
            }, 4000);
        }
    }

    function loadStats() {
        chrome.runtime.sendMessage({action: 'getStats'}, function(response) {
            if (response) {
                totalBookmarksSpan.textContent = response.total || 0;
                organizedCountSpan.textContent = response.organized || 0;
                if (unorganizedCountSpan) {
                    unorganizedCountSpan.textContent = response.unorganized || 0;
                }
                if (existingFoldersSpan) {
                    existingFoldersSpan.textContent = response.existingFolders || 0;
                }
            }
        });
    }

    function analyzeExistingStructure() {
        updateStatus('Analyzing your bookmark structure...', 'info', true);
        if (analyzeBtn) analyzeBtn.disabled = true;
        
        chrome.runtime.sendMessage({action: 'analyzeExisting'}, function(response) {
            if (analyzeBtn) analyzeBtn.disabled = false;
            
            if (response && response.success) {
                const analysis = response.analysis;
                updateStatus(
                    `Found ${analysis.stats.totalFolders} folders, ${analysis.stats.totalBookmarks} bookmarks. ${analysis.stats.unorganizedBookmarks} need organization.`, 
                    'success'
                );
                
                displayAnalysisResults(analysis);
            } else {
                updateStatus('Analysis failed. Please try again.', 'error');
            }
        });
    }

    function displayAnalysisResults(analysis) {
        if (!analysisSection) return;
        
        analysisSection.style.display = 'block';
        
        // Display suggestions
        if (suggestionsDiv && analysis.suggestions && analysis.suggestions.length > 0) {
            suggestionsDiv.innerHTML = '';
            
            const suggestionsTitle = document.createElement('h4');
            suggestionsTitle.textContent = '💡 Smart Suggestions';
            suggestionsTitle.style.marginBottom = '10px';
            suggestionsDiv.appendChild(suggestionsTitle);
            
            analysis.suggestions.forEach(suggestion => {
                const suggestionDiv = document.createElement('div');
                suggestionDiv.className = 'suggestion-item';
                suggestionDiv.innerHTML = `
                    <div class="suggestion-title">${suggestion.title}</div>
                    <div class="suggestion-description">${suggestion.description}</div>
                `;
                
                if (suggestion.action === 'organizeRespectfully') {
                    suggestionDiv.addEventListener('click', () => {
                        organizeRespectfully();
                    });
                    suggestionDiv.style.cursor = 'pointer';
                }
                
                suggestionsDiv.appendChild(suggestionDiv);
            });
        }
        
        // Update stats after analysis
        loadStats();
    }

    function smartOrganizeAll() {
        updateStatus('Smart organizing all bookmarks...', 'info', true);
        if (organizeBtn) organizeBtn.disabled = true;
        
        chrome.runtime.sendMessage({action: 'organizeAll'}, function(response) {
            if (organizeBtn) organizeBtn.disabled = false;
            
            if (response && response.success) {
                updateStatus(
                    `${response.summary || `Successfully organized ${response.count || response.organizedCount} bookmarks!`}`, 
                    'success'
                );
                
                if (response.canUndo && undoBtn) {
                    undoBtn.style.display = 'inline-block';
                }
                
                loadStats();
            } else {
                updateStatus('Organization failed. Please try again.', 'error');
            }
        });
    }

    function organizeRespectfully() {
        updateStatus('Organizing while respecting your existing folders...', 'info', true);
        if (respectfulOrganizeBtn) respectfulOrganizeBtn.disabled = true;
        
        chrome.runtime.sendMessage({action: 'organizeRespectfully'}, function(response) {
            if (respectfulOrganizeBtn) respectfulOrganizeBtn.disabled = false;
            
            if (response && response.success) {
                let message = `Organized ${response.organizedCount} bookmarks`;
                if (response.newFoldersCreated > 0) {
                    message += `, created ${response.newFoldersCreated} new folders`;
                }
                message += '!';
                
                updateStatus(message, 'success');
                loadStats();
                
                // Show organization log if available
                if (response.organizationLog && response.organizationLog.length > 0) {
                    console.log('Organization Log:', response.organizationLog);
                }
            } else {
                updateStatus('Respectful organization failed. Please try again.', 'error');
            }
        });
    }

    function undoLastOrganization() {
        updateStatus('Undoing last organization...', 'info', true);
        if (undoBtn) undoBtn.disabled = true;
        
        chrome.runtime.sendMessage({action: 'undoLastOrganization'}, function(response) {
            if (undoBtn) undoBtn.disabled = false;
            
            if (response && response.success) {
                updateStatus(`Undid ${response.undoCount} bookmark moves!`, 'success');
                if (undoBtn) undoBtn.style.display = 'none';
                loadStats();
            } else {
                updateStatus(response.error || 'Undo failed. Please try again.', 'error');
            }
        });
    }
});