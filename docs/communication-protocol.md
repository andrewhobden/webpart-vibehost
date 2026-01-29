# Communication Protocol

All communication between webpart and host uses the `postMessage` API. This document covers all message types with real examples from the profile-webpart.

## Message Flow Diagram

```
Host                                  Webpart
 │                                      │
 │  1. Load iframe with query string   │
 ├─────────────────────────────────────>│
 │  ?title=Welcome&theme=blue          │
 │                                      │
 │  2. WEBPART_READY                   │
 │<─────────────────────────────────────┤
 │                                      │
 │  3. REQUEST_RESIZE                  │
 │<─────────────────────────────────────┤
 │  {width:"100%", height:"500px"}     │
 │                                      │
 │  4. UPDATE_PROPERTIES               │
 ├─────────────────────────────────────>│
 │  {title:"Hi", theme:"green"}        │
 │                                      │
 │  5. GRAPH_QUERY                     │
 │<─────────────────────────────────────┤
 │  {query:"/v1.0/me"}                 │
 │                                      │
 │  6. GRAPH_RESPONSE                  │
 ├─────────────────────────────────────>│
 │  {data:{...}, status:200}           │
```

## 1. Initial Communication (Query String)

**Not postMessage - uses URL parameters**

### Format
```
/samples/profile-webpart/index.html?title=Welcome&theme=blue&message=Hello
```

### Webpart Implementation
From profile-webpart (lines 266-278):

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

## 2. WEBPART_READY

**Direction**: Webpart → Host  
**When**: Once during initialization  
**Purpose**: Notify host that webpart has finished loading

### Message Format
```javascript
{
  type: 'WEBPART_READY',
  timestamp: '2024-01-29T00:00:00.000Z'
}
```

### Webpart Implementation
From profile-webpart (lines 298-306):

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

// Called during initialization (line 421)
notifyReady();
```

### Host Implementation
Host displays iframe once ready signal received after minimum 4 seconds.

## 3. UPDATE_PROPERTIES

**Direction**: Host → Webpart  
**When**: User clicks "Send Update via postMessage"  
**Purpose**: Send updated property values to webpart

### Message Format
```javascript
{
  type: 'UPDATE_PROPERTIES',
  data: {
    schemaVersion: '1.0.0',
    timestamp: '2024-01-29T00:15:30.000Z',
    accessToken: 'eyJ0eXAi...',  // If provided
    title: 'Hello',
    theme: 'green',
    message: 'Updated message'
  }
}
```

### Webpart Implementation
From profile-webpart (lines 281-295):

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

### Update Display
From profile-webpart (lines 243-263):

```javascript
function updateDisplay(source) {
    titleValue.textContent = currentProperties.title || '-';
    themeValue.textContent = currentProperties.theme || '-';
    messageValue.textContent = currentProperties.message || '-';

    // Update source indicators
    const sourceClass = source === 'querystring' ? 'source-querystring' : 'source-postmessage';
    const sourceText = source === 'querystring' ? 'Query String' : 'postMessage';
    
    titleSource.className = `source-indicator ${sourceClass}`;
    titleSource.textContent = sourceText;
    
    // Update theme styling
    propertiesDisplay.className = `properties-display theme-${currentProperties.theme}`;
}
```

## 4. REQUEST_RESIZE

**Direction**: Webpart → Host  
**When**: Webpart needs to change dimensions  
**Purpose**: Request host to resize the iframe

### Message Format
```javascript
{
  type: 'REQUEST_RESIZE',
  width: '100%',    // null to keep current
  height: '600px',  // null to keep current
  timestamp: '2024-01-29T00:15:30.000Z'
}
```

### Webpart Implementation
From profile-webpart (lines 309-322):

```javascript
function requestResize(width, height) {
    console.log('requestResize called:', { width, height, isEmbedded: window.parent !== window });
    if (window.parent !== window) {
        window.parent.postMessage({
            type: 'REQUEST_RESIZE',
            width: width,
            height: height,
            timestamp: new Date().toISOString()
        }, '*');
        addLog(`Requested resize: ${width || 'unchanged'} x ${height || 'unchanged'}`, 'postMessage');
    } else {
        addLog('Cannot request resize: not embedded in iframe', 'System');
    }
}
```

### Usage Examples
From profile-webpart:

```javascript
// Initial size request (line 426)
requestResize('100%', '500px');

// Change height only (line 430)
document.getElementById('resizeBtn').addEventListener('click', () => {
    requestResize(null, '600px');
});
```

## 5. GRAPH_QUERY

**Direction**: Webpart → Host  
**When**: Webpart needs Microsoft Graph data  
**Purpose**: Request Graph API query execution by host

### Message Format
```javascript
{
  type: 'GRAPH_QUERY',
  query: '/v1.0/me',
  requestId: 'graph_1738146930123_abc123xyz',
  timestamp: '2024-01-29T00:15:30.000Z'
}
```

### Webpart Implementation
From profile-webpart (lines 324-340):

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
    } else {
        addLog('Cannot query Graph: not embedded in iframe', 'System');
        return null;
    }
}
```

### Usage Examples
From profile-webpart:

```javascript
// Query user profile (line 435)
document.getElementById('graphQueryBtn').addEventListener('click', () => {
    queryGraph('/v1.0/me');
});

// Query profile photo (line 440)
document.getElementById('photoQueryBtn').addEventListener('click', () => {
    queryGraph('/v1.0/me/photo/$value');
});
```

## 6. GRAPH_RESPONSE

**Direction**: Host → Webpart  
**When**: Host completes Graph API request  
**Purpose**: Return results or error to webpart

### Success - JSON Response
```javascript
{
  type: 'GRAPH_RESPONSE',
  requestId: 'graph_1738146930123_abc123xyz',
  response: {
    data: {
      displayName: 'John Doe',
      mail: 'john.doe@example.com',
      userPrincipalName: 'john.doe@example.com',
      id: '12345678-1234-1234-1234-123456789012'
    },
    status: 200,
    statusText: 'OK'
  },
  timestamp: '2024-01-29T00:15:31.000Z'
}
```

### Success - Image Response
```javascript
{
  type: 'GRAPH_RESPONSE',
  requestId: 'graph_1738146930456_xyz789abc',
  response: {
    data: 'data:image/jpeg;base64,/9j/4AAQSkZJRg...',
    status: 200,
    statusText: 'OK',
    contentType: 'image/jpeg',
    isImage: true
  },
  timestamp: '2024-01-29T00:15:32.000Z'
}
```

### Error Response
```javascript
{
  type: 'GRAPH_RESPONSE',
  requestId: 'graph_1738146930789_def456ghi',
  response: {
    error: 'No access token provided',
    status: 401
  },
  timestamp: '2024-01-29T00:15:33.000Z'
}
```

### Webpart Implementation
From profile-webpart (lines 343-374):

```javascript
function handleGraphResponse(message) {
    addLog(`Received Graph response (ID: ${message.requestId})`, 'postMessage');
    
    const responseDiv = document.createElement('div');
    responseDiv.className = 'log-entry';
    
    if (message.response.error) {
        responseDiv.innerHTML = `<strong style="color: #dc3545;">Error:</strong> ${message.response.error}<br>Status: ${message.response.status}`;
        showProfileError(message.response.error, message.response.status);
    } else if (message.response.isImage) {
        // Handle image response (profile photo)
        responseDiv.innerHTML = `<strong style="color: #28a745;">Success:</strong> Profile photo loaded (${message.response.contentType})`;
        updateProfilePhoto(message.response.data);
        profileErrorEl.style.display = 'none';
    } else {
        responseDiv.innerHTML = `<strong style="color: #28a745;">Success:</strong> Status ${message.response.status}<br><pre style="margin-top: 5px; white-space: pre-wrap; word-wrap: break-word;">${JSON.stringify(message.response.data, null, 2)}</pre>`;
        profileErrorEl.style.display = 'none';
        
        // If this is user profile data, update the display
        if (message.response.data && (message.response.data.displayName || message.response.data.userPrincipalName)) {
            updateUserProfile(message.response.data);
        }
    }
    
    graphResponseContainer.insertBefore(responseDiv, graphResponseContainer.firstChild);
}
```

### Update User Profile
From profile-webpart (lines 399-409):

```javascript
function updateUserProfile(userData) {
    if (userData.displayName) {
        userDisplayNameEl.textContent = userData.displayName;
    }
    
    // Graph API may return 'mail' or 'userPrincipalName'
    const email = userData.mail || userData.userPrincipalName || '-';
    userEmailEl.textContent = email;
    
    addLog(`Updated user profile: ${userData.displayName} (${email})`, 'System');
}
```

### Update Profile Photo
From profile-webpart (lines 412-417):

```javascript
function updateProfilePhoto(imageDataUrl) {
    userPhotoEl.src = imageDataUrl;  // data:image/jpeg;base64,...
    userPhotoEl.style.display = 'block';
    noPhotoEl.style.display = 'none';  // Hide placeholder (👤)
    addLog('Profile photo updated', 'System');
}
```

### Error Handling
From profile-webpart (lines 377-396):

```javascript
function showProfileError(errorMessage, status) {
    let displayMessage = errorMessage;
    
    if (status === 401) {
        displayMessage = 'Authentication failed. Please check your access token.';
    } else if (status === 403) {
        displayMessage = 'Access denied. Your token may not have the required permissions.';
    } else if (status === 500) {
        displayMessage = errorMessage || 'Network error or invalid request.';
    }
    
    profileErrorMessageEl.textContent = displayMessage;
    profileErrorEl.style.display = 'block';
    
    // Clear profile data
    userDisplayNameEl.textContent = '-';
    userEmailEl.textContent = '-';
    
    addLog(`Profile error: ${displayMessage}`, 'System');
}
```

## Security Considerations

### Origin Validation

⚠️ **CRITICAL**: The profile-webpart uses `'*'` for development. In production, always validate origins:

```javascript
// Development (current)
window.parent.postMessage(message, '*');

// Production
const HOST_ORIGIN = 'https://your-domain.com';
window.parent.postMessage(message, HOST_ORIGIN);

// Host listening
window.addEventListener('message', (event) => {
    if (event.origin !== 'https://your-domain.com') {
        console.warn('Rejected message from:', event.origin);
        return;
    }
    handleMessage(event.data);
});
```

### Check Parent Window

Always verify webpart is embedded:

```javascript
if (window.parent !== window) {
    // Embedded in iframe, safe to post message
    window.parent.postMessage(message, '*');
} else {
    // Running standalone, don't post message
    console.log('Not embedded, skipping postMessage');
}
```

## Complete Initialization Sequence

From profile-webpart (lines 420-441):

```javascript
// Initialize
parseQueryString();          // Parse ?title=Welcome&theme=blue
notifyReady();               // Send WEBPART_READY
addLog('Webpart initialized', 'System');

// Request initial size from parent
requestResize('100%', '500px');

// Add button handlers
document.getElementById('resizeBtn').addEventListener('click', () => {
    requestResize(null, '600px');
});

document.getElementById('graphQueryBtn').addEventListener('click', () => {
    queryGraph('/v1.0/me');
});

document.getElementById('photoQueryBtn').addEventListener('click', () => {
    queryGraph('/v1.0/me/photo/$value');
});
```

## Debugging Tips

### Communication Logging
Profile-webpart includes comprehensive logging:

```javascript
function addLog(message, source) {
    const entry = document.createElement('div');
    entry.className = 'log-entry';
    entry.textContent = `[${new Date().toLocaleTimeString()}] ${source}: ${message}`;
    logContainer.insertBefore(entry, logContainer.firstChild);
}
```

### Console Logging
Profile-webpart logs to console:

```javascript
console.log('requestResize called:', { width, height, isEmbedded: window.parent !== window });
```

### Browser DevTools
1. Open DevTools (F12)
2. Check Console tab for messages
3. Use Network tab to see Graph requests (in host context)
4. Verify request IDs match between query and response

## Next Steps

- See [Graph API Integration](graph-api.md) for Graph query details
- Review [Getting Started](getting-started.md) for complete examples
- Check [Best Practices](best-practices.md) for production security
