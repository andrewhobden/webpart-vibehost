# Iframe Communication Workspace

This workspace demonstrates communication between two webapps using iframes, query strings, and postMessage API.

## Structure

```
.
├── page/                       # Parent/host application
│   └── index.html              # Main page that embeds webparts
├── samples/                    # Webpart samples directory
│   ├── README.md              # Samples documentation
│   └── profile-webpart/       # Sample: User profile webpart
│       ├── index.html         # Webpart implementation
│       ├── properties.json    # Schema definition
│       └── favicon.svg        # Webpart icon
└── README.md                   # This file
```

## Features

### 1. Initial Communication (Query String)
- The **page** app passes initial properties to the **webpart** via query string parameters
- Properties include: `title`, `theme`, and `message`
- These are parsed by the webpart on load

### 2. Dynamic Communication (postMessage)
- The **page** app can send property updates to the **webpart** at any time
- Uses the `window.postMessage()` API for secure cross-origin communication
- The **webpart** listens for messages and updates its display
- Bidirectional: webpart can send messages back to parent (e.g., WEBPART_READY event)

### 3. Graph API Integration
- Webparts can query Microsoft Graph API through the host
- Host handles authentication tokens securely
- Webparts never handle tokens directly

### 4. Dynamic Webpart Loading
- Multiple sample webparts can be registered
- User selects which webpart to load from sample selector
- Loading screen with security warning

## Documentation

📚 **Comprehensive documentation available in `/docs` folder:**

- [Getting Started](docs/getting-started.md) - Create your first webpart
- [Properties Schema](docs/properties-schema.md) - Configure webpart properties
- [Communication Protocol](docs/communication-protocol.md) - Message types and formats
- [Graph API Integration](docs/graph-api.md) - Query Microsoft Graph
- [Icons and Branding](docs/icons-branding.md) - Customize appearance
- [Best Practices](docs/best-practices.md) - Security and performance

## Running the Apps

### Option 1: Using Python
```bash
# From the workspace root
python3 -m http.server 8000
```

Then open: http://localhost:8000/page/index.html

### Option 2: Using Node.js
```bash
# Install http-server globally
npm install -g http-server

# Run from workspace root
http-server -p 8000
```

Then open: http://localhost:8000/page/index.html

### Option 3: Using PHP
```bash
php -S localhost:8000
```

Then open: http://localhost:8000/page/index.html

## How It Works

1. **Initial Load**: The page app embeds the webpart in an iframe with query string parameters
2. **Webpart Initialization**: The webpart parses query string and displays initial properties
3. **Ready Notification**: The webpart sends a `WEBPART_READY` message to the parent
4. **Dynamic Updates**: Use the controls in the page app to send new properties via postMessage
5. **Property Display**: The webpart shows which communication method was used (color-coded)

## Security Considerations

⚠️ **Note**: This demo uses `'*'` as the target origin for postMessage for simplicity. In production:

```javascript
// Instead of:
iframe.contentWindow.postMessage(data, '*');

// Use specific origin:
iframe.contentWindow.postMessage(data, 'https://your-domain.com');
```

## Communication Protocol

### Message Types

#### Parent → Webpart
```javascript
{
    type: 'UPDATE_PROPERTIES',
    data: {
        title: string,
        theme: string,
        message: string,
        timestamp: string
    }
}
```

#### Webpart → Parent
```javascript
{
    type: 'WEBPART_READY',
    timestamp: string
}
```

## Customization

- **Add new properties**: Update query string in page/index.html and add handlers in webpart/index.html
- **Themes**: Modify CSS theme classes in webpart to change appearance
- **Validation**: Add property validation in the webpart message handler
- **Security**: Implement origin checking in production environments
