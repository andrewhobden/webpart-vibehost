# Best Practices

Security, performance, and UX best practices demonstrated in the profile-webpart.

## Security

### 1. Origin Validation

⚠️ **CRITICAL**: Profile-webpart currently uses `'*'` for development only.

**Current implementation (development):**
```javascript
window.parent.postMessage({
    type: 'WEBPART_READY',
    timestamp: new Date().toISOString()
}, '*');  // ❌ Accepts any origin
```

**Production implementation:**
```javascript
const HOST_ORIGIN = 'https://your-domain.com';

window.parent.postMessage({
    type: 'WEBPART_READY',
    timestamp: new Date().toISOString()
}, HOST_ORIGIN);  // ✅ Only specific origin

// Also validate incoming messages
window.addEventListener('message', (event) => {
    if (event.origin !== HOST_ORIGIN) {
        console.warn('Rejected message from:', event.origin);
        return;
    }
    handleMessage(event.data);
});
```

### 2. Check Parent Window

From profile-webpart (lines 311, 326):

```javascript
if (window.parent !== window) {
    // Safe to send message
    window.parent.postMessage(message, '*');
} else {
    // Not embedded, don't send
    addLog('Cannot query Graph: not embedded in iframe', 'System');
}
```

**Why**: Prevents errors when testing standalone.

### 3. Never Handle Tokens

Profile-webpart NEVER stores or handles access tokens:

✅ **Correct** (as implemented):
```javascript
// Request Graph query through host
queryGraph('/v1.0/me');
```

❌ **Never do this**:
```javascript
// Don't store tokens in webpart
localStorage.setItem('accessToken', token);
fetch('https://graph.microsoft.com/v1.0/me', {
    headers: { 'Authorization': `Bearer ${token}` }
});
```

### 4. Validate Message Types

From profile-webpart (lines 283-294):

```javascript
window.addEventListener('message', (event) => {
    if (event.data.type === 'UPDATE_PROPERTIES') {
        // Handle property update
    } else if (event.data.type === 'GRAPH_RESPONSE') {
        // Handle Graph response
    }
    // Ignore unknown message types
});
```

### 5. Sanitize Display Content

Profile-webpart uses `textContent` (safe) not `innerHTML`:

```javascript
// ✅ Safe
userDisplayNameEl.textContent = userData.displayName;

// ❌ Unsafe (vulnerable to XSS)
userDisplayNameEl.innerHTML = userData.displayName;
```

## Performance

### 1. Minimize Initial Load

Profile-webpart loads essential features first:

```javascript
// Parse initial properties (fast)
parseQueryString();

// Notify ready immediately
notifyReady();

// Request initial size
requestResize('100%', '500px');

// Graph queries happen on user action (lazy)
document.getElementById('graphQueryBtn').addEventListener('click', () => {
    queryGraph('/v1.0/me');
});
```

### 2. Use DocumentFragment

Profile-webpart adds logs efficiently:

```javascript
function addLog(message, source) {
    const entry = document.createElement('div');
    entry.className = 'log-entry';
    entry.textContent = `[${new Date().toLocaleTimeString()}] ${source}: ${message}`;
    logContainer.insertBefore(entry, logContainer.firstChild);  // Single reflow
}
```

### 3. Limit Log Size

Profile-webpart uses `max-height` and scrolling:

```css
.log {
    max-height: 200px;
    overflow-y: auto;
}
```

Prevents DOM bloat from unlimited log entries.

### 4. Cache DOM References

Profile-webpart caches all element references upfront (lines 209-225):

```javascript
// ✅ Cache references once
const titleValue = document.getElementById('titleValue');
const themeValue = document.getElementById('themeValue');
const messageValue = document.getElementById('messageValue');

// Then reuse them
function updateDisplay() {
    titleValue.textContent = currentProperties.title;
    themeValue.textContent = currentProperties.theme;
}
```

❌ **Avoid**:
```javascript
function updateDisplay() {
    document.getElementById('titleValue').textContent = currentProperties.title;  // Query DOM every time
}
```

## User Experience

### 1. Loading Feedback

Profile-webpart logs all actions:

```javascript
addLog('Webpart initialized', 'System');
addLog('Sent WEBPART_READY message to parent', 'postMessage');
addLog('Sent Graph query: /v1.0/me (ID: graph_123...)', 'postMessage');
```

Users always know what's happening.

### 2. Error Messages

Profile-webpart provides specific, actionable errors (lines 377-396):

```javascript
if (status === 401) {
    displayMessage = 'Authentication failed. Please check your access token.';
} else if (status === 403) {
    displayMessage = 'Access denied. Your token may not have the required permissions.';
} else if (status === 500) {
    displayMessage = errorMessage || 'Network error or invalid request.';
}
```

❌ **Avoid generic errors**:
```javascript
displayMessage = 'An error occurred';
```

### 3. Empty States

Profile-webpart shows placeholder before data loads:

```html
<div class="no-photo" id="noPhoto">👤</div>
<img id="userPhoto" style="display: none;">
```

```javascript
userDisplayNameEl.textContent = '-';  // Shows dash initially
```

### 4. Visual Feedback

Profile-webpart uses color-coded indicators:

**Source indicators:**
```javascript
const sourceClass = source === 'querystring' ? 'source-querystring' : 'source-postmessage';
```

**Theme styling:**
```javascript
propertiesDisplay.className = `properties-display theme-${currentProperties.theme}`;
```

**Status colors:**
```javascript
responseDiv.innerHTML = `<strong style="color: #28a745;">Success:</strong>`;  // Green
responseDiv.innerHTML = `<strong style="color: #dc3545;">Error:</strong>`;    // Red
```

### 5. Accessibility

Profile-webpart uses semantic HTML:

```html
<h1>Webpart App (Embedded)</h1>
<h2>Current Properties</h2>
<h3>Communication Log</h3>
```

```html
<button id="graphQueryBtn">Query Graph API (/v1.0/me)</button>
```

```html
<img id="userPhoto" alt="User Profile Photo">
```

## Code Organization

### 1. State Management

Profile-webpart maintains clean state (lines 227-232):

```javascript
let currentProperties = {
    title: '',
    theme: '',
    message: '',
    timestamp: ''
};
```

### 2. Function Organization

Profile-webpart groups related functions:

**Communication:**
- `parseQueryString()` - Initial properties
- `notifyReady()` - Ready notification
- `requestResize()` - Resize requests
- `queryGraph()` - Graph queries

**Display Updates:**
- `updateDisplay()` - Update properties display
- `updateUserProfile()` - Update user info
- `updateProfilePhoto()` - Update photo
- `showProfileError()` - Show errors

**Event Handling:**
- `handleGraphResponse()` - Process Graph responses

### 3. Clear Naming

Profile-webpart uses descriptive names:

```javascript
// ✅ Clear purpose
function updateProfilePhoto(imageDataUrl)
function showProfileError(errorMessage, status)
function addLog(message, source)

// ❌ Unclear
function update(data)
function show(msg)
function add(x)
```

### 4. Consistent Patterns

Profile-webpart follows consistent patterns:

**All element IDs end with descriptive suffix:**
- `titleValue` - Element displaying title
- `titleSource` - Element showing source indicator
- `userDisplayNameEl` - User display name element

**All functions have single responsibility:**
- `updateDisplay()` - Only updates display
- `parseQueryString()` - Only parses query string
- `notifyReady()` - Only sends ready message

## Debugging

### 1. Communication Logging

Profile-webpart logs every message (lines 235-240):

```javascript
function addLog(message, source) {
    const entry = document.createElement('div');
    entry.className = 'log-entry';
    entry.textContent = `[${new Date().toLocaleTimeString()}] ${source}: ${message}`;
    logContainer.insertBefore(entry, logContainer.firstChild);
}
```

**Usage throughout:**
```javascript
addLog('Webpart initialized', 'System');
addLog('Received initial properties: ...', 'QueryString');
addLog('Sent Graph query: /v1.0/me', 'postMessage');
addLog('Profile error: Authentication failed', 'System');
```

### 2. Console Logging

Profile-webpart uses console for detailed debugging (line 310):

```javascript
console.log('requestResize called:', { width, height, isEmbedded: window.parent !== window });
```

### 3. Display Raw Data

Profile-webpart shows raw Graph responses (line 362):

```javascript
responseDiv.innerHTML = `<pre style="white-space: pre-wrap;">${JSON.stringify(message.response.data, null, 2)}</pre>`;
```

Helps developers understand response structure.

## Error Handling

### 1. Graceful Degradation

Profile-webpart handles missing data:

```javascript
const email = userData.mail || userData.userPrincipalName || '-';
```

### 2. Clear Error State

Profile-webpart clears stale data on error (lines 391-393):

```javascript
userDisplayNameEl.textContent = '-';
userEmailEl.textContent = '-';
```

### 3. Error Visibility

Profile-webpart shows prominent error banner:

```html
<div id="profileError" class="error-message" style="display: none;">
    <strong>⚠️ Error Loading Profile</strong>
    <span id="profileErrorMessage"></span>
</div>
```

## Testing Checklist

Based on profile-webpart features:

- [ ] Properties load from query string
- [ ] Properties update via postMessage
- [ ] Source indicators show correct method
- [ ] Theme changes apply styling
- [ ] Resize requests work
- [ ] Graph queries execute
- [ ] Graph responses process correctly
- [ ] Errors display user-friendly messages
- [ ] Profile photo displays (if available)
- [ ] Communication log records all events
- [ ] Works when embedded in iframe
- [ ] Handles standalone mode gracefully
- [ ] No console errors
- [ ] Accessible via keyboard
- [ ] Screen reader compatible

## Deployment Checklist

Before publishing:

- [ ] Change `'*'` to specific origin
- [ ] Remove debug console.log statements
- [ ] Test with real access token
- [ ] Test error scenarios (401, 403, 500)
- [ ] Test with missing Graph permissions
- [ ] Test in different browsers
- [ ] Test at different screen sizes
- [ ] Validate all properties
- [ ] Minify JavaScript (optional)
- [ ] Optimize icon file size
- [ ] Update README.md
- [ ] Document required Graph scopes

## Common Pitfalls to Avoid

### 1. Forgetting Parent Check

❌ **Will error standalone**:
```javascript
window.parent.postMessage(message, '*');
```

✅ **Safe**:
```javascript
if (window.parent !== window) {
    window.parent.postMessage(message, '*');
}
```

### 2. Not Handling Null Values

❌ **Will throw error**:
```javascript
email.textContent = userData.mail.toLowerCase();
```

✅ **Safe**:
```javascript
const email = userData.mail || userData.userPrincipalName || '-';
emailEl.textContent = email;
```

### 3. Mixing Content Methods

❌ **Inconsistent**:
```javascript
element1.textContent = value1;
element2.innerHTML = value2;  // XSS risk
```

✅ **Consistent and safe**:
```javascript
element1.textContent = value1;
element2.textContent = value2;
```

### 4. Not Logging Actions

❌ **Silent failures**:
```javascript
function queryGraph(path) {
    window.parent.postMessage({...}, '*');
}
```

✅ **Traceable**:
```javascript
function queryGraph(path) {
    addLog(`Sent Graph query: ${path}`, 'postMessage');
    window.parent.postMessage({...}, '*');
}
```

## Next Steps

- Review [Getting Started](getting-started.md) for implementation guide
- Study [Communication Protocol](communication-protocol.md) for message details
- Check [Graph API Integration](graph-api.md) for Graph usage
- Examine profile-webpart source code in `samples/profile-webpart/`
