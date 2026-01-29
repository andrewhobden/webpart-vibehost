# Webpart Samples

This directory contains example webparts that demonstrate different capabilities and use cases.

## Available Samples

### profile-webpart
A webpart that displays Microsoft Graph user profile information including:
- Display name
- Email address
- Profile photo
- Demonstrates Graph API integration via GRAPH_QUERY message type

## Structure

Each sample webpart should contain:
- `index.html` - The webpart UI
- `properties.json` - Schema definition with properties, dimensions, and metadata
- `favicon.svg` - Icon for the webpart (optional)

## Creating a New Sample

1. Create a new folder in `samples/` with your webpart name
2. Add `index.html` with your webpart implementation
3. Add `properties.json` with schema definition:
   ```json
   {
     "schemaVersion": "1.0.0",
     "name": "My Webpart",
     "icon": "favicon.svg",
     "width": "100%",
     "height": "500px",
     "properties": [
       {
         "name": "propertyName",
         "type": "text",
         "label": "Property Label",
         "defaultValue": "default",
         "description": "Property description"
       }
     ]
   }
   ```
4. Update the page app to point to your new webpart

## Message Types

Webparts can communicate with the host using these message types:
- `WEBPART_READY` - Notify host that webpart has loaded
- `REQUEST_RESIZE` - Request dimension changes
- `GRAPH_QUERY` - Request Microsoft Graph API query
- `UPDATE_PROPERTIES` - Receive property updates from host
- `GRAPH_RESPONSE` - Receive Graph API responses
