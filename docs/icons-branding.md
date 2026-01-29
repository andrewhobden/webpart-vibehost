# Icons and Branding

Icons are displayed in the sample selector, loading screen, and browser tab. The profile-webpart provides a complete example.

## Profile Webpart Icon

Location: `samples/profile-webpart/favicon.svg`

```svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32">
  <rect width="32" height="32" fill="#007bff" rx="4"/>
  <rect x="6" y="6" width="20" height="14" fill="white" rx="2"/>
  <rect x="9" y="9" width="14" height="2" fill="#007bff" rx="1"/>
  <rect x="9" y="13" width="10" height="2" fill="#007bff" rx="1"/>
  <circle cx="16" cy="25" r="2" fill="white"/>
</svg>
```

**Design elements:**
- Blue background (#007bff) with rounded corners
- White document/card shape
- Blue lines representing text
- Circle at bottom representing user avatar
- Total size: ~368 bytes

## Referencing Icons

From profile-webpart properties.json (line 4):

```json
{
  "schemaVersion": "1.0.0",
  "name": "Sample Webpart",
  "icon": "favicon.svg",
  ...
}
```

From profile-webpart HTML (line 7):

```html
<link rel="icon" type="image/svg+xml" href="favicon.svg">
```

## Icon Specifications

### Recommended Format: SVG
- **Scalable**: Works at any size
- **Small**: Profile icon is 368 bytes
- **Sharp**: Looks crisp on all displays
- **Easy to edit**: Text-based format

### ViewBox
```svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32">
```
- Use `0 0 32 32` for consistency
- All shapes relative to 32x32 grid

### Colors
Profile-webpart uses Bootstrap colors:
- **Primary**: #007bff (blue)
- **Success**: #28a745 (green)
- **Danger**: #dc3545 (red)
- **Warning**: #fd7e14 (orange)
- **Info**: #17a2b8 (cyan)
- **Purple**: #6f42c1

### File Size
- Keep under 50KB
- Profile icon: 368 bytes (excellent)
- Optimize paths and remove unnecessary attributes

## Icon Display Locations

### 1. Sample Selector
Host renders icon next to webpart name when listing samples.

### 2. Loading Screen
Icon displayed prominently during 4-second minimum load time with security warning.

### 3. Browser Tab
Favicon appears in browser tab when webpart is embedded.

## Creating Similar Icons

### Document Icon (like profile-webpart)
```svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32">
  <rect width="32" height="32" fill="#007bff" rx="4"/>
  <rect x="6" y="6" width="20" height="20" fill="white" rx="2"/>
  <rect x="9" y="10" width="14" height="2" fill="#007bff" rx="1"/>
  <rect x="9" y="14" width="10" height="2" fill="#007bff" rx="1"/>
  <rect x="9" y="18" width="12" height="2" fill="#007bff" rx="1"/>
</svg>
```

### User Icon
```svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32">
  <rect width="32" height="32" fill="#17a2b8" rx="4"/>
  <circle cx="16" cy="12" r="5" fill="white"/>
  <path d="M 8 28 Q 8 20 16 20 Q 24 20 24 28 Z" fill="white"/>
</svg>
```

### Chart Icon
```svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32">
  <rect width="32" height="32" fill="#6f42c1" rx="4"/>
  <rect x="7" y="18" width="4" height="8" fill="white" rx="1"/>
  <rect x="14" y="12" width="4" height="14" fill="white" rx="1"/>
  <rect x="21" y="15" width="4" height="11" fill="white" rx="1"/>
</svg>
```

### Calendar Icon
```svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32">
  <rect width="32" height="32" fill="#28a745" rx="4"/>
  <rect x="6" y="8" width="20" height="18" fill="white" rx="2"/>
  <rect x="6" y="8" width="20" height="5" fill="#28a745" rx="2"/>
  <rect x="10" y="5" width="2" height="6" fill="white" rx="1"/>
  <rect x="20" y="5" width="2" height="6" fill="white" rx="1"/>
</svg>
```

## Best Practices

### 1. Use Simple Shapes
The profile icon uses basic shapes:
- Rectangles for background and document
- Lines for text
- Circle for avatar

### 2. High Contrast
- White foreground on colored background
- Or colored foreground on white background
- Profile icon: white shapes on blue background

### 3. Rounded Corners
```svg
<rect width="32" height="32" fill="#007bff" rx="4"/>
```
`rx="4"` creates 4px rounded corners

### 4. Consistent Sizing
- All icons use 32x32 viewBox
- Main background always fills entire viewBox
- Icon elements scaled proportionally

### 5. Keep It Simple
Profile icon has only 5 shapes:
1. Background rectangle
2. Document/card rectangle
3. Top line
4. Bottom line
5. Avatar circle

## Testing Your Icon

### In Browser Tab
```bash
open http://localhost:8080/samples/your-webpart/index.html
```
Check favicon in browser tab.

### In Sample Selector
1. Add webpart to `samples/samples.json`
2. Open http://localhost:8080/page/index.html
3. Icon should appear next to webpart name

### In Loading Screen
1. Select your webpart
2. Icon appears during 4-second loading period
3. Should be clear and recognizable

## Common Issues

### Icon Not Showing
- Check `icon` field in properties.json
- Verify file exists in webpart folder
- Check file name matches exactly (case-sensitive)
- Look for 404 errors in browser console

### Icon Distorted
- Ensure viewBox is `0 0 32 32`
- Keep aspect ratio 1:1 (square)
- Use SVG instead of raster formats

### Icon Too Small/Large
- Check viewBox coordinates
- Ensure shapes are within 0-32 range
- Scale element positions proportionally

## Tools

### Online Editors
- SVG Editor: https://svg-edit.github.io
- Boxy SVG: https://boxy-svg.com
- Figma: https://figma.com (export to SVG)

### Icon Inspiration
- Heroicons: https://heroicons.com
- Feather Icons: https://feathericons.com
- Bootstrap Icons: https://icons.getbootstrap.com

## Next Steps

- Create your own icon using the examples above
- Update `properties.json` with icon filename
- Test icon in all three locations
- Review [Getting Started](getting-started.md) for complete setup
