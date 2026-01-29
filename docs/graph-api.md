# Microsoft Graph API Integration

Webparts query Microsoft Graph through the host. The profile-webpart demonstrates complete Graph integration including user profile and photo.

## Profile Webpart Implementation

The profile-webpart queries two Graph endpoints:
1. `/v1.0/me` - User profile data
2. `/v1.0/me/photo/$value` - Profile photo (binary image)

## Query Function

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

**Key points:**
- Generates unique request ID using timestamp + random string
- Checks if embedded before sending
- Logs query for debugging
- Returns request ID for tracking

## User Profile Query

From profile-webpart button handler (line 435):

```javascript
document.getElementById('graphQueryBtn').addEventListener('click', () => {
    queryGraph('/v1.0/me');
});
```

### Expected Response

```json
{
  "displayName": "John Doe",
  "mail": "john.doe@example.com",
  "userPrincipalName": "john.doe@example.com",
  "id": "12345678-1234-1234-1234-123456789012",
  "jobTitle": "Software Engineer",
  "officeLocation": "Building 1"
}
```

### Processing Response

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

**Handles edge cases:**
- Missing `displayName`
- `mail` field may be null (uses `userPrincipalName` as fallback)
- Fallback to '-' if both are null

## Profile Photo Query

From profile-webpart button handler (line 440):

```javascript
document.getElementById('photoQueryBtn').addEventListener('click', () => {
    queryGraph('/v1.0/me/photo/$value');
});
```

### Expected Response

```javascript
{
  type: 'GRAPH_RESPONSE',
  response: {
    data: 'data:image/jpeg;base64,/9j/4AAQSkZJRg...',
    status: 200,
    contentType: 'image/jpeg',
    isImage: true  // Flag to identify image response
  }
}
```

### Processing Image Response

From profile-webpart (lines 412-417):

```javascript
function updateProfilePhoto(imageDataUrl) {
    userPhotoEl.src = imageDataUrl;  // Set base64 data URL
    userPhotoEl.style.display = 'block';
    noPhotoEl.style.display = 'none';  // Hide placeholder 👤
    addLog('Profile photo updated', 'System');
}
```

### HTML Structure for Photo

From profile-webpart (lines 190-193):

```html
<div class="profile-photo">
    <div class="no-photo" id="noPhoto">👤</div>
    <img id="userPhoto" style="display: none;" alt="User Profile Photo">
</div>
```

### CSS Styling

From profile-webpart (lines 99-121):

```css
.profile-photo {
    text-align: center;
    margin-bottom: 15px;
}
.profile-photo img {
    width: 100px;
    height: 100px;
    border-radius: 50%;        /* Circular */
    object-fit: cover;
    border: 3px solid #007bff;
}
.profile-photo .no-photo {
    width: 100px;
    height: 100px;
    border-radius: 50%;
    background: #e9ecef;
    display: inline-flex;
    align-items: center;
    justify-content: center;
    font-size: 40px;
    color: #6c757d;
    border: 3px solid #dee2e6;
}
```

## Error Handling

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

### Error UI

From profile-webpart (lines 186-189):

```html
<div id="profileError" class="error-message" style="display: none;">
    <strong>⚠️ Error Loading Profile</strong>
    <span id="profileErrorMessage"></span>
</div>
```

### Error CSS

From profile-webpart (lines 87-98):

```css
.error-message {
    background: #f8d7da;
    border: 1px solid #f5c6cb;
    color: #721c24;
    padding: 12px;
    border-radius: 4px;
    margin: 10px 0;
}
.error-message strong {
    display: block;
    margin-bottom: 5px;
}
```

## Response Handler

From profile-webpart (lines 343-374):

```javascript
function handleGraphResponse(message) {
    addLog(`Received Graph response (ID: ${message.requestId})`, 'postMessage');
    
    const responseDiv = document.createElement('div');
    responseDiv.className = 'log-entry';
    
    if (message.response.error) {
        // Handle error
        responseDiv.innerHTML = `<strong style="color: #dc3545;">Error:</strong> ${message.response.error}<br>Status: ${message.response.status}`;
        showProfileError(message.response.error, message.response.status);
        
    } else if (message.response.isImage) {
        // Handle image response
        responseDiv.innerHTML = `<strong style="color: #28a745;">Success:</strong> Profile photo loaded (${message.response.contentType})`;
        updateProfilePhoto(message.response.data);
        profileErrorEl.style.display = 'none';
        
    } else {
        // Handle JSON response
        responseDiv.innerHTML = `<strong style="color: #28a745;">Success:</strong> Status ${message.response.status}<br><pre>${JSON.stringify(message.response.data, null, 2)}</pre>`;
        profileErrorEl.style.display = 'none';
        
        // If this is user profile data, update the display
        if (message.response.data && (message.response.data.displayName || message.response.data.userPrincipalName)) {
            updateUserProfile(message.response.data);
        }
    }
    
    // Add to response log
    graphResponseContainer.insertBefore(responseDiv, graphResponseContainer.firstChild);
}
```

**Handles three response types:**
1. Error - Show error message
2. Image - Display photo
3. JSON - Parse and display data

## Common Graph Endpoints

### User Profile
```javascript
queryGraph('/v1.0/me');
queryGraph('/v1.0/me?$select=displayName,mail,jobTitle');
```

### Profile Photo
```javascript
queryGraph('/v1.0/me/photo/$value');        // Get photo
queryGraph('/v1.0/me/photos/48x48/$value'); // Specific size
```

### Calendar
```javascript
queryGraph('/v1.0/me/events?$top=10');
queryGraph('/v1.0/me/calendar/calendarView?startDateTime=2024-01-29T00:00:00Z&endDateTime=2024-01-30T00:00:00Z');
```

### Mail
```javascript
queryGraph('/v1.0/me/messages?$top=25');
queryGraph('/v1.0/me/mailFolders/inbox/messages');
```

### Files
```javascript
queryGraph('/v1.0/me/drive/root/children');
queryGraph('/v1.0/me/drive/recent');
```

### Teams
```javascript
queryGraph('/v1.0/me/joinedTeams');
queryGraph('/v1.0/teams/{team-id}/channels');
```

## Required Scopes

Profile webpart requires:
- `User.Read` - Read user profile
- `User.ReadBasic.All` - Read basic profile (for photo)

Other common scopes:
- `Calendars.Read` - Read calendar
- `Mail.Read` - Read mail
- `Files.Read` - Read files
- `Team.ReadBasic.All` - Read teams

## Best Practices from Profile Webpart

### 1. Use Unique Request IDs

```javascript
const requestId = `graph_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
```

Prevents response mismatch in concurrent requests.

### 2. Check Embedded Status

```javascript
if (window.parent !== window) {
    // Only send message if embedded
}
```

Prevents errors when testing standalone.

### 3. Provide User Feedback

```javascript
addLog(`Sent Graph query: ${queryPath} (ID: ${requestId})`, 'postMessage');
```

Shows users what's happening.

### 4. Handle Missing Fields

```javascript
const email = userData.mail || userData.userPrincipalName || '-';
```

Graph API fields may be null.

### 5. Clear UI on Error

```javascript
userDisplayNameEl.textContent = '-';
userEmailEl.textContent = '-';
```

Don't show stale data.

### 6. Log All Communication

Profile-webpart logs every message for debugging:

```javascript
function addLog(message, source) {
    const entry = document.createElement('div');
    entry.className = 'log-entry';
    entry.textContent = `[${new Date().toLocaleTimeString()}] ${source}: ${message}`;
    logContainer.insertBefore(entry, logContainer.firstChild);
}
```

### 7. Show Raw Response

Profile-webpart displays raw JSON for debugging:

```javascript
responseDiv.innerHTML = `<pre>${JSON.stringify(message.response.data, null, 2)}</pre>`;
```

## Testing Without Token

Profile-webpart handles missing token gracefully:

**Host returns:**
```javascript
{
  type: 'GRAPH_RESPONSE',
  response: {
    error: 'No access token provided',
    status: 401
  }
}
```

**Webpart shows:**
```
⚠️ Error Loading Profile
Authentication failed. Please check your access token.
```

## Getting an Access Token

1. Register app in Azure AD
2. Configure permissions (User.Read minimum)
3. Implement OAuth 2.0 flow
4. Obtain access token
5. Paste into host app "Access Token" field

## Next Steps

- See [Communication Protocol](communication-protocol.md) for message formats
- Review [Getting Started](getting-started.md) for complete examples
- Check [Best Practices](best-practices.md) for security tips
- Microsoft Graph docs: https://docs.microsoft.com/graph/
