<!-- Use this file to provide workspace-specific custom instructions to Copilot. For more details, visit https://code.visualstudio.com/docs/copilot/copilot-customization#_use-a-githubcopilotinstructionsmd-file -->

# Copilot Instructions for 小红书布局优化器

This is a Microsoft Edge browser extension project that optimizes the layout of Xiaohongshu (Little Red Book) website. The extension transforms the default waterfall layout into a two-column design with list view on the left and detailed content view on the right.

## Project Context

- **Project Type**: Browser Extension (Microsoft Edge/Chrome)
- **Manifest Version**: 3
- **Target Website**: https://www.xiaohongshu.com
- **Primary Language**: JavaScript
- **Styling**: CSS3

## Key Components

1. **manifest.json**: Extension configuration with permissions and content script registration
2. **content.js**: Main logic for DOM manipulation and layout transformation
3. **styles.css**: Complete styling for the new two-column layout
4. **popup.html/popup.js**: Extension popup interface for user controls

## Code Guidelines

- Use ES6+ JavaScript features
- Follow Chrome Extension Manifest V3 standards
- Implement responsive design principles
- Use semantic CSS class names with 'xhs-' prefix
- Maintain compatibility with dynamic content loading
- Include proper error handling and fallbacks

## Browser Extension Best Practices

- Use content scripts for DOM manipulation
- Implement proper message passing between popup and content scripts
- Store user preferences using chrome.storage API
- Use debouncing for performance optimization
- Respect the original website's functionality while enhancing UX

## DOM Manipulation Strategy

- Hide original content instead of removing it
- Create new layout structure with semantic HTML
- Extract data from original DOM elements
- Implement mutation observers for dynamic content
- Use efficient selectors and avoid performance bottlenecks

## Styling Approach

- Use CSS Grid/Flexbox for layout
- Implement smooth transitions and animations
- Ensure mobile responsiveness
- Follow modern CSS practices
- Maintain visual consistency with Xiaohongshu's design language
