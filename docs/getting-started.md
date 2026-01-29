# Getting Started

This guide will walk you through creating your first webpart by examining the profile-webpart sample.

## Prerequisites

- Basic knowledge of HTML, CSS, and JavaScript
- A web server running (e.g., `python3 -m http.server 8080`)
- Text editor or IDE

## Understanding the Sample Webpart

The best way to learn is to examine the `profile-webpart` sample in `samples/profile-webpart/`. This fully-functional example demonstrates:

✅ Property-based configuration  
✅ Query string parsing  
✅ postMessage communication  
✅ Microsoft Graph API integration  
✅ Dynamic resizing  
✅ Error handling  

## File Structure

```
samples/profile-webpart/
├── index.html          # Main webpart implementation (444 lines)
├── properties.json     # Schema with 3 properties
└── favicon.svg         # Blue document icon
```

## Step 1: Create properties.json

Define your webpart's metadata and configurable properties:

```json
{
  "schemaVersion": "1.0.0",
  "name": "Sample Webpart",
  "icon": "favicon.svg",
  "width": "100%",
  "height": "500px",
  "properties": [
    {
      "name": "title",
      "type": "text",
      "label": "Title",
      "defaultValue": "Welcome",
      "description": "The title to display in the webpart"
    },
    {
      "name": "theme",
      "type": "select",
      "label": "Theme",
      "defaultValue": "blue",
      "description": "Color theme for the webpart",
      "options": ["blue", "green", "red", "purple"]
    },
    {
      "name": "message",
      "type": "text",
      "label": "Message",
      "defaultValue": "Hello from Page App",
      "description": "Message to display"
    }
  ]
}
```

**Key points:**
- `schemaVersion` identifies the format version
- `name` appears in sample selector and loading screen
- `width` and `height` set preferred dimensions
- `properties` array defines configurable options

## Step 2: Create index.html

### Basic Structure

```html
<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Webpart App - Embedded</title>
    <link rel="icon" type="image/svg+xml" href="favicon.svg">
    <style>
        /* Your styles */
    </style>
</head>
<body>
    <div class="webpart-container">
        <!-- Your UI -->
    </div>
    <script>
        // Your JavaScript
    </script>
</body>
</html>
```

### Parse Query String (Initial Properties)

The profile-webpart parses properties from the URL on load:

```javascript
function parseQueryString() {
    const params = new URLSearchParams(window.location.search);
    
    currentProperties.title = params.get('title') || '';
    currentProperties.theme = params.get('theme') || '';
    currentProperties.message = params.get('message') || '';
    currentProperties.timestamp = new Date().toISOString();

    if (params.toString()) {
        addLog(`Received initial properties: ${params.toString()}`, 'QueryString');
        updateDisplay('querystring');
    }
}
```

### Listen for postMessage Updates

Handle dynamic property updates from the host:

```javascript
window.addEventListener('message', (event) => {
    // In production, verify event.origin for security
    if (event.data.type === 'UPDATE_PROPERTIES') {
        currentProperties = {
            ...currentProperties,
            ...event.data.data
        };
        
        addLog(`Properties updated: ${JSON.stringify(event.data.data)}`, 'postMessage');
        updateDisplay('postmessage');
    } else if (event.data.type === 'GRAPH_RESPONSE') {
        handleGraphResponse(event.data);
    }
});
```

### Notify Host When Ready

Tell the host your webpart has finished loading:

```javascript
function notifyReady() {
    if (window.parent !== window) {
        window.parent.postMessage({
            type: 'WEBPART_READY',
            timestamp: new Date().toISOString()
        }, '*');
        addLog('Sent WEBPART_READY message to parent', 'postMessage');
    }
}
```

### Initialize Your Webpart

```javascript
// Initialize
parseQueryString();
notifyReady();
addLog('Webpart initialized', 'System');

// Request initial size from parent
requestResize('100%', '500px');
```

## Step 3: Add Microsoft Graph Integration (Optional)

The profile-webpart demonstrates Graph API integration:

### Query Graph API

```javascript
function queryGraph(queryPath) {
    if (window.parent !== window) {
        const requestId = `graph_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
        window.parent.postMessage({
            type: 'GRAPH_QUERY',
            query: queryPath,
            requestId: requestId,
            timestamp: new Date().toISOString()
        }, '*');
        addLog(`Sent Graph query: ${queryPath} (ID: ${requestId})`, 'postMessage');
        return requestId;
    }
    return null;
}

// Usage
document.getElementById('graphQueryBtn').addEventListener('click', () => {
    queryGraph('/v1.0/me');
});
```

### Handle Graph Response

```javascript
function handleGraphResponse(message) {
    if (message.response.error) {
        // Handle error
        showProfileError(message.response.error, message.response.status);
    } else if (message.response.isImage) {
        // Handle image response (e.g., profile photo)
        updateProfilePhoto(message.response.data);
    } else {
        // Handle JSON response
        if (message.response.data.displayName) {
            updateUserProfile(message.response.data);
        }
    }
}
```

## Step 4: Add Dynamic Resizing (Optional)

Request dimension changes at runtime:

```javascript
function requestResize(width, height) {
    if (window.parent !== window) {
        window.parent.postMessage({
            type: 'REQUEST_RESIZE',
            width: width,
            height: height,
            timestamp: new Date().toISOString()
        }, '*');
        addLog(`Requested resize: ${width || 'unchanged'} x ${height || 'unchanged'}`, 'postMessage');
    }
}

// Example: Resize on button click
document.getElementById('resizeBtn').addEventListener('click', () => {
    requestResize(null, '600px');  // Change height only
});
```

## Step 5: Register Your Webpart

Add your webpart to `samples/samples.json`:

```json
{
  "samples": [
    {
      "id": "profile-webpart",
      "name": "User Profile Webpart",
      "description": "Displays Microsoft Graph user profile information",
      "path": "profile-webpart"
    },
    {
      "id": "my-webpart",
      "name": "My Custom Webpart",
      "description": "Your webpart description",
      "path": "my-webpart"
    }
  ]
}
```

## Step 6: Test Your Webpart

1. **Start web server:**
   ```bash
   python3 -m http.server 8080
   ```

2. **Open host app:**
   http://localhost:8080/page/index.html

3. **Select your webpart** from the sample selector

4. **Test features:**
   - Verify properties load from query string
   - Change properties and send via postMessage
   - Test Graph API queries (if implemented)
   - Try dynamic resizing (if implemented)

## Profile Webpart Features

The profile-webpart demonstrates these advanced features:

### 1. Communication Logging
```javascript
function addLog(message, source) {
    const entry = document.createElement('div');
    entry.className = 'log-entry';
    entry.textContent = `[${new Date().toLocaleTimeString()}] ${source}: ${message}`;
    logContainer.insertBefore(entry, logContainer.firstChild);
}
```

### 2. Theme-Based Styling
```javascript
// Update theme styling
propertiesDisplay.className = `properties-display theme-${currentProperties.theme}`;
```

CSS classes for themes:
```css
.theme-blue { border-left-color: #007bff; }
.theme-green { border-left-color: #28a745; }
.theme-red { border-left-color: #dc3545; }
.theme-purple { border-left-color: #6f42c1; }
```

### 3. Source Indicators
Shows whether properties came from query string or postMessage:
```javascript
const sourceClass = source === 'querystring' ? 'source-querystring' : 'source-postmessage';
const sourceText = source === 'querystring' ? 'Query String' : 'postMessage';

titleSource.className = `source-indicator ${sourceClass}`;
titleSource.textContent = sourceText;
```

### 4. Error Handling
```javascript
function showProfileError(errorMessage, status) {
    let displayMessage = errorMessage;
    
    if (status === 401) {
        displayMessage = 'Authentication failed. Please check your access token.';
    } else if (status === 403) {
        displayMessage = 'Access denied. Your token may not have the required permissions.';
    }
    
    profileErrorMessageEl.textContent = displayMessage;
    profileErrorEl.style.display = 'block';
}
```

### 5. Profile Photo Display
```javascript
function updateProfilePhoto(imageDataUrl) {
    userPhotoEl.src = imageDataUrl;  // Base64 data URL
    userPhotoEl.style.display = 'block';
    noPhotoEl.style.display = 'none';  // Hide placeholder
}
```

## Key Takeaways

1. **Always check if embedded**: `if (window.parent !== window)`
2. **Parse query string on load**: Initial properties
3. **Listen for UPDATE_PROPERTIES**: Dynamic updates
4. **Send WEBPART_READY**: Notify host when loaded
5. **Use unique request IDs**: For async operations (Graph queries)
6. **Handle errors gracefully**: Show user-friendly messages
7. **Log communication**: Helps with debugging

## Next Steps

- Review [Properties Schema](properties-schema.md) for property types
- Learn [Communication Protocol](communication-protocol.md) for all message types
- Explore [Graph API Integration](graph-api.md) for Microsoft Graph
- Check [Best Practices](best-practices.md) for production tips

## Quick Reference

### Message Types You'll Use

| Type | Direction | Purpose |
|------|-----------|---------|
| WEBPART_READY | Webpart → Host | Notify loading complete |
| UPDATE_PROPERTIES | Host → Webpart | Send property updates |
| REQUEST_RESIZE | Webpart → Host | Request size change |
| GRAPH_QUERY | Webpart → Host | Request Graph API call |
| GRAPH_RESPONSE | Host → Webpart | Return Graph API results |

### Essential Functions

```javascript
// Parse initial properties
parseQueryString();

// Notify host
notifyReady();

// Request resize
requestResize('100%', '600px');

// Query Graph API
queryGraph('/v1.0/me');
```
