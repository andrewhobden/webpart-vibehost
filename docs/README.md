# Webpart Documentation

Welcome to the Webpart framework documentation. This guide will help you create custom webparts that can be embedded and communicate with the host application.

## Table of Contents

1. [Getting Started](getting-started.md) - Create your first webpart
2. [Properties Schema](properties-schema.md) - Define webpart properties and configuration
3. [Communication Protocol](communication-protocol.md) - Message types and data flow
4. [Graph API Integration](graph-api.md) - Query Microsoft Graph API
5. [Icons and Branding](icons-branding.md) - Customize webpart appearance
6. [Best Practices](best-practices.md) - Security, performance, and UX guidelines

## Quick Start

```bash
# 1. Create a new webpart folder
mkdir samples/my-webpart

# 2. Create required files
touch samples/my-webpart/index.html
touch samples/my-webpart/properties.json
touch samples/my-webpart/favicon.svg

# 3. Register in samples.json
# Add your webpart entry to samples/samples.json

# 4. Test your webpart
# Open http://localhost:8080/page/index.html
```

## What is a Webpart?

A webpart is a self-contained web component that:
- Runs in an isolated iframe for security
- Communicates with the host via postMessage
- Receives configuration through query strings and dynamic updates
- Can request Microsoft Graph API queries through the host
- Defines its own properties, dimensions, and behavior

## Architecture

```
┌─────────────────────────────────────────┐
│           Host Application              │
│  ┌─────────────────────────────────┐   │
│  │     Access Token (Global)       │   │
│  └─────────────────────────────────┘   │
│  ┌─────────────────────────────────┐   │
│  │     Sample Selector             │   │
│  └─────────────────────────────────┘   │
│  ┌─────────────────────────────────┐   │
│  │  Webpart Properties Controls    │   │
│  └─────────────────────────────────┘   │
│  ┌─────────────────────────────────┐   │
│  │  ┌───────────────────────────┐  │   │
│  │  │   Webpart (iframe)        │  │   │
│  │  │   - Isolated context      │  │   │
│  │  │   - postMessage API       │  │   │
│  │  └───────────────────────────┘  │   │
│  └─────────────────────────────────┘   │
└─────────────────────────────────────────┘
```

## Key Features

### 1. Property-Based Configuration
Webparts declare their properties in `properties.json`. The host automatically generates UI controls for these properties.

### 2. Secure Communication
All communication happens via the postMessage API, ensuring webparts are isolated from the host page DOM.

### 3. Graph API Proxy
Webparts request Graph API calls through the host, which uses a centralized access token. Webparts never handle tokens directly.

### 4. Dynamic Loading
Webparts load with a splash screen showing their icon, name, and a security warning for third-party components.

### 5. Responsive Design
Webparts can request their preferred dimensions and dynamically resize as needed.

## Example Webpart Structure

```
my-webpart/
├── index.html          # Main webpart UI and logic
├── properties.json     # Schema definition
└── favicon.svg         # Webpart icon (optional)
```

## Next Steps

- Follow the [Getting Started](getting-started.md) guide to create your first webpart
- Learn about [Properties Schema](properties-schema.md) to configure your webpart
- Review [Communication Protocol](communication-protocol.md) to understand message types
- Check out [Best Practices](best-practices.md) for security and performance tips

## Support

For issues or questions:
- Review existing samples in `samples/` directory
- Check the documentation files in this folder
- Examine the profile-webpart sample for a complete example
