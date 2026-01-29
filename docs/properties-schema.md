# Properties Schema

The `properties.json` file defines your webpart's metadata, dimensions, and configurable properties.

## Real Example from profile-webpart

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

## Top-Level Fields

### schemaVersion (required)
- **Current version**: `"1.0.0"`
- **Purpose**: Identifies format version for compatibility

### name (required)
- **Example**: `"Sample Webpart"`
- **Displayed**: Sample selector, loading screen
- **Keep concise**: 2-4 words ideal

### icon (optional)
- **Example**: `"favicon.svg"`
- **Format**: Relative path to icon file
- **Recommended**: SVG format for scalability
- **Falls back**: to default icon if omitted

### width (optional)
- **Example**: `"100%"`
- **Default**: `"100%"` if omitted
- **Valid units**: `px`, `%`, `vw`, `em`
- **Common values**: `"100%"`, `"800px"`, `"50vw"`

### height (optional)
- **Example**: `"500px"`
- **Default**: `"500px"` if omitted
- **Valid units**: `px`, `%`, `vh`, `em`
- **Common values**: `"400px"`, `"600px"`, `"80vh"`

### properties (required)
- **Example**: Array of 3 properties shown above
- **Can be empty**: `[]` for no configurable properties
- **Best practice**: 2-5 properties max for good UX

## Property Types

### text

Basic single-line text input:

```json
{
  "name": "title",
  "type": "text",
  "label": "Title",
  "defaultValue": "Welcome",
  "description": "The title to display in the webpart"
}
```

**Rendered as**: `<input type="text">`

### select

Dropdown with predefined options:

```json
{
  "name": "theme",
  "type": "select",
  "label": "Theme",
  "defaultValue": "blue",
  "description": "Color theme for the webpart",
  "options": ["blue", "green", "red", "purple"]
}
```

**Rendered as**: `<select>` with `<option>` elements  
**Requires**: `options` array

### Other Supported Types

```json
{ "type": "number" }      // Numeric input
{ "type": "password" }    // Masked input
{ "type": "email" }       // Email with validation
{ "type": "url" }         // URL with validation
```

## How Properties Are Used

### 1. Initial Load (Query String)

Host passes properties via URL:

```
/samples/profile-webpart/index.html?title=Welcome&theme=blue&message=Hello
```

Webpart parses them:

```javascript
function parseQueryString() {
    const params = new URLSearchParams(window.location.search);
    
    currentProperties.title = params.get('title') || '';
    currentProperties.theme = params.get('theme') || '';
    currentProperties.message = params.get('message') || '';
}
```

### 2. Dynamic Updates (postMessage)

Host sends updates via postMessage:

```javascript
{
  type: 'UPDATE_PROPERTIES',
  data: {
    schemaVersion: '1.0.0',
    timestamp: '2024-01-29T00:00:00.000Z',
    title: 'Hello',
    theme: 'green',
    message: 'Updated message'
  }
}
```

Webpart receives and applies:

```javascript
window.addEventListener('message', (event) => {
    if (event.data.type === 'UPDATE_PROPERTIES') {
        currentProperties = {
            ...currentProperties,
            ...event.data.data
        };
        updateDisplay('postmessage');
    }
});
```

### 3. Applying to UI

From profile-webpart:

```javascript
function updateDisplay(source) {
    titleValue.textContent = currentProperties.title || '-';
    themeValue.textContent = currentProperties.theme || '-';
    messageValue.textContent = currentProperties.message || '-';
    
    // Apply theme styling
    propertiesDisplay.className = `properties-display theme-${currentProperties.theme}`;
}
```

## Host Auto-Generation

The host automatically generates UI controls based on your schema:

### For text properties:
```html
<div class="control-group">
    <label for="input_title">Title:</label>
    <input type="text" id="input_title" value="Welcome" />
    <span class="property-description">The title to display in the webpart</span>
</div>
```

### For select properties:
```html
<div class="control-group">
    <label for="input_theme">Theme:</label>
    <select id="input_theme">
        <option value="blue">blue</option>
        <option value="green">green</option>
        <option value="red">red</option>
        <option value="purple">purple</option>
    </select>
    <span class="property-description">Color theme for the webpart</span>
</div>
```

## Best Practices

### Property Naming

✅ **Good**:
```json
{ "name": "backgroundColor" }
{ "name": "refreshInterval" }
{ "name": "showHeader" }
```

❌ **Avoid**:
```json
{ "name": "bg_color" }      // snake_case
{ "name": "x" }             // not descriptive
{ "name": "prop1" }         // generic
```

### Descriptions

✅ **Good** (specific and helpful):
```json
{ "description": "The title to display in the webpart" }
{ "description": "Color theme for the webpart" }
{ "description": "Refresh data every N seconds" }
```

❌ **Avoid** (vague or redundant):
```json
{ "description": "The title" }
{ "description": "Theme" }
{ "description": "Value" }
```

### Default Values

Always provide sensible defaults:

```json
{
  "name": "refreshInterval",
  "type": "number",
  "defaultValue": "60",     // Always as string
  "description": "Refresh data every N seconds"
}
```

### Options Order

Put most common/recommended option first:

```json
{
  "options": ["light", "dark", "auto"]  // light is most common
}
```

## Validation

The host does NOT validate property values. Your webpart must:

### Handle Missing Values

```javascript
const title = currentProperties.title || 'Default Title';
```

### Validate Types

```javascript
function getRefreshInterval() {
    const interval = parseInt(currentProperties.refreshInterval);
    return isNaN(interval) || interval < 10 ? 60 : interval;
}
```

### Validate Options

```javascript
function getValidTheme() {
    const validThemes = ['blue', 'green', 'red', 'purple'];
    return validThemes.includes(currentProperties.theme) 
        ? currentProperties.theme 
        : 'blue';
}
```

## Example: Complete Schema

```json
{
  "schemaVersion": "1.0.0",
  "name": "Data Dashboard",
  "icon": "dashboard-icon.svg",
  "width": "100%",
  "height": "600px",
  "properties": [
    {
      "name": "dataSource",
      "type": "url",
      "label": "Data Source",
      "defaultValue": "https://api.example.com/data",
      "description": "API endpoint to fetch data from"
    },
    {
      "name": "refreshInterval",
      "type": "number",
      "label": "Refresh Interval (seconds)",
      "defaultValue": "60",
      "description": "How often to refresh the data"
    },
    {
      "name": "displayMode",
      "type": "select",
      "label": "Display Mode",
      "defaultValue": "cards",
      "description": "How to display the data",
      "options": ["cards", "table", "grid"]
    },
    {
      "name": "showTimestamp",
      "type": "select",
      "label": "Show Timestamp",
      "defaultValue": "yes",
      "description": "Display last update time",
      "options": ["yes", "no"]
    }
  ]
}
```

## Troubleshooting

### Properties Not Updating

**Problem**: Changes in host don't reflect in webpart

**Check**:
1. Webpart is listening for `UPDATE_PROPERTIES`
2. Property names match exactly (case-sensitive)
3. `updateDisplay()` function is called
4. Browser console for errors

### Property Values Wrong Type

**Problem**: Expecting number, getting string

**Solution**: Cast values in webpart:
```javascript
const interval = parseInt(event.data.data.refreshInterval);
const showTimestamp = event.data.data.showTimestamp === 'yes';
```

### Select Options Not Showing

**Problem**: Dropdown doesn't have options

**Check**:
1. `type` is `"select"` (not `"dropdown"`)
2. `options` array is provided
3. Options are strings, not objects

## Next Steps

- See [Getting Started](getting-started.md) for complete example
- Review [Communication Protocol](communication-protocol.md) for property updates
- Check [Best Practices](best-practices.md) for production tips
