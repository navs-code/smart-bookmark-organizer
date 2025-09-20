# 📚 Smart Bookmark Organizer

An intelligent Chrome extension that automatically organizes your bookmarks into relevant folders using AI-powered categorization and smart analysis.

## ✨ Features

- **🤖 AI-Powered Categorization**: Automatically categorizes bookmarks based on content, domain, and URL patterns
- **📁 Smart Folder Creation**: Creates organized folder structure with 10+ predefined categories
- **🔄 Auto-Organization**: Automatically organizes new bookmarks as you save them
- **📊 Analytics Dashboard**: View statistics about your bookmark organization
- **🎯 Advanced Page Analysis**: Analyzes page content, meta tags, and structure for better categorization
- **⚡ Bulk Organization**: Organize all existing bookmarks with one click
- **🎨 Beautiful UI**: Modern, responsive interface with smooth animations

## 📂 Categories

The extension automatically organizes bookmarks into these categories:

- **Development** - GitHub, Stack Overflow, documentation, coding resources
- **Social Media** - Facebook, Twitter, LinkedIn, Instagram, etc.
- **News & Media** - News websites, articles, journalism
- **Shopping** - E-commerce sites, online stores
- **Entertainment** - Netflix, YouTube, gaming, streaming
- **Education** - Courses, tutorials, learning platforms
- **Finance** - Banking, investments, crypto, trading
- **Health & Fitness** - Medical sites, fitness apps, wellness
- **Travel** - Booking sites, travel guides, hotels
- **Tools & Utilities** - Productivity tools, converters, utilities
- **Miscellaneous** - Everything else

## 🚀 Installation

### Method 1: Developer Mode (Recommended)

1. **Download the Extension**
   - Save all the provided files in a folder named `smart-bookmark-organizer`
   - Create an `icons` folder and add icon files (16x16, 32x32, 48x48, 128x128 px)

2. **File Structure**
   ```
   smart-bookmark-organizer/
   ├── manifest.json
   ├── background.js
   ├── popup.html
   ├── popup.js
   ├── content.js
   ├── icons/
   │   ├── icon16.png
   │   ├── icon32.png
   │   ├── icon48.png
   │   └── icon128.png
   └── README.md
   ```

3. **Load in Chrome**
   - Open Chrome and go to `chrome://extensions/`
   - Enable "Developer mode" (toggle in top right)
   - Click "Load unpacked"
   - Select your `smart-bookmark-organizer` folder
   - The extension icon should appear in your toolbar

### Method 2: Create Icons (if you don't have them)

Create simple placeholder icons or download free icons from sites like:
- [Icons8](https://icons8.com)
- [Flaticon](https://flaticon.com)
- [Feather Icons](https://feathericons.com)

Save them as PNG files in the required sizes.

## 📖 Usage Guide

### First Time Setup

1. **Click the Extension Icon** in your Chrome toolbar
2. **Enable Settings**:
   - ✅ Auto-organize new bookmarks
   - ✅ Create smart folders
3. **Click "Organize All"** to organize existing bookmarks

### Daily Usage

**Automatic Organization:**
- Simply bookmark pages normally (Ctrl+D)
- The extension automatically categorizes and moves them to appropriate folders

**Smart Bookmarking:**
- Press `Ctrl+Shift+B` on any page for enhanced bookmark dialog
- Get AI-powered folder suggestions
- Save with smart categorization

**Manual Organization:**
- Open the extension popup
- Click "Organize All" to re-organize all bookmarks
- Click "Quick Scan" to analyze your bookmark structure

### Dashboard Features

- **Total Bookmarks**: See your total bookmark count
- **Organized Count**: Track how many are properly organized
- **Quick Actions**: Organize or analyze with one click
- **Settings**: Toggle auto-organization and smart folders

## ⚙️ Advanced Features

### Page Analysis

The extension analyzes:
- Page title and meta description
- URL structure and domain
- Content keywords and headings
- Social media links
- Technology stack detection
- E-commerce indicators
- Article/blog structure

### Smart Categorization Algorithm

1. **Domain Matching**: Direct domain-to-category mapping
2. **Keyword Analysis**: Content and title keyword matching
3. **URL Pattern Recognition**: Path-based categorization
4. **Meta Information**: Description and keyword tags
5. **Content Structure**: Page type detection

### Customization Options

**Add Custom Categories:**
Edit the `background.js` file to add new categories:

```javascript
'Your Custom Category': {
    keywords: ['custom', 'keyword', 'list'],
    domains: ['example.com', 'custom-site.com']
}
```

**Modify Existing Categories:**
Update keyword lists or domain mappings in the `categories` object.

## 🔧 Troubleshooting

### Common Issues

**Extension not working:**
- Ensure all files are in the correct structure
- Check that Developer mode is enabled
- Reload the extension after changes

**Bookmarks not organizing:**
- Check that "Auto-organize" is enabled
- Verify bookmark permissions are granted
- Try manually clicking "Organize All"

**Categories not accurate:**
- The AI learns from domain patterns and keywords
- You can manually move bookmarks to train the system
- Consider adding custom keywords for better accuracy

### Debug Mode

Open Chrome DevTools (`F12`) and check:
- Console for error messages
- Extensions tab for service worker logs
- Storage tab to verify settings

## 🛠️ Development

### File Overview

- **`manifest.json`**: Extension configuration and permissions
- **`background.js`**: Core logic, categorization engine, bookmark management
- **`popup.html/js`**: User interface and dashboard
- **`content.js`**: Page analysis and smart bookmark suggestions

### API Usage

The extension uses Chrome's Bookmarks API:
- `chrome.bookmarks.getTree()`: Read bookmark structure
- `chrome.bookmarks.create()`: Create folders and bookmarks
- `chrome.bookmarks.move()`: Organize bookmarks
- `chrome.bookmarks.onCreated`: Listen for new bookmarks

### Adding New Features

1. **New Categories**: Update the `categories` object in `background.js`
2. **Enhanced Analysis**: Modify `content.js` page analyzer
3. **UI Improvements**: Update `popup.html` and `popup.js`
4. **Settings**: Add new options to Chrome storage sync

## 📊 Performance

- **Lightweight**: Minimal memory footprint
- **Fast Processing**: Efficient categorization algorithms
- **Batch Operations**: Optimized for large bookmark collections
- **Rate Limiting**: Prevents API overwhelming with delays

## 🔒 Privacy

- **Local Processing**: All analysis happens locally
- **No Data Collection**: Extension doesn't send data anywhere
- **Permissions**: Only requests necessary bookmark access
- **Open Source**: Full code visibility for security review

## 🆕 Version History

**v1.0.0** - Initial Release
- Core bookmark organization
- 10+ predefined categories
- Auto-organization feature
- Analytics dashboard
- Smart page analysis

## 🤝 Contributing

Want to improve the extension? Here's how:

1. **Report Issues**: Found a bug? Report it with details
2. **Suggest Features**: Have ideas? Share them!
3. **Code Improvements**: Submit pull requests
4. **Category Suggestions**: Help improve categorization

## 📄 License

This project is open source. Feel free to modify and distribute according to your needs.

---

**Happy Organizing! 🎉**

Transform your chaotic bookmark collection into a beautifully organized knowledge base with Smart Bookmark Organizer.