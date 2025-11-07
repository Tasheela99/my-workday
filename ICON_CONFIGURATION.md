# Application Icon Configuration

## Overview

The Daily Tasks application now uses `public/my-daily-tasks-logo.png` as the application icon for the desktop application build.

## Configuration Changes Made

### 1. Electron Window Icon (main.js)
- Added `icon` property to the BrowserWindow configuration
- Points to `public/my-daily-tasks-logo.png`
- This sets the window icon when the application is running

### 2. Build Configuration (package.json)
- Updated electron-builder configuration to use the PNG logo
- Added cross-platform icon support for Windows, macOS, and Linux
- Included the logo file in the build files array

## Icon Requirements

### Current Setup
- **File**: `public/my-daily-tasks-logo.png`
- **Usage**: Application icon for all platforms
- **Supported Formats**: PNG (recommended), ICO, ICNS

### Recommended Icon Specifications
For optimal results across all platforms, consider creating multiple icon sizes:

#### Windows (.ico format recommended)
- 16x16, 32x32, 48x48, 256x256 pixels
- ICO format provides better Windows integration

#### macOS (.icns format recommended)  
- 16x16 to 1024x1024 pixels in various sizes
- ICNS format for better macOS integration

#### Linux
- PNG format works well
- Common sizes: 16x16, 32x32, 48x48, 64x64, 128x128, 256x256, 512x512

### Current Configuration
```json
"build": {
  "icon": "public/my-daily-tasks-logo.png",
  "win": {
    "icon": "public/my-daily-tasks-logo.png"
  },
  "mac": {
    "icon": "public/my-daily-tasks-logo.png"
  },
  "linux": {
    "icon": "public/my-daily-tasks-logo.png"
  }
}
```

## Build Commands

### Development
```bash
npm run electron
```

### Production Build
```bash
npm run dist
```

### Directory Build (for testing)
```bash
npm run pack
```

## Icon Conversion Tools (Optional)

If you want to create native format icons for better platform integration:

### Windows ICO
- Use online converters or tools like ImageMagick
- Convert PNG to ICO with multiple sizes

### macOS ICNS
- Use `iconutil` on macOS:
  ```bash
  iconutil -c icns icon.iconset
  ```

### Command Line Conversion
```bash
# Convert PNG to ICO (requires ImageMagick)
magick convert my-daily-tasks-logo.png -define icon:auto-resize=256,128,64,48,32,16 icon.ico

# Convert PNG to ICNS (macOS only)
sips -s format icns my-daily-tasks-logo.png --out icon.icns
```

## Verification

After building the application:

1. **Windows**: Check the executable file properties to see the icon
2. **macOS**: The app bundle should show the icon in Finder
3. **Linux**: The application should display the icon in the application menu
4. **Runtime**: The window title bar should show the icon

## Troubleshooting

### Icon Not Showing
1. Ensure the PNG file exists in the `public/` directory
2. Check file permissions (readable)
3. Verify the file path in configuration
4. Try rebuilding the application completely

### Build Errors
1. If electron-builder complains about icon format, consider converting to native formats
2. Ensure the icon file is included in the build files array
3. Check console output for specific error messages

## File Structure
```
my-daily-tasks/
├── public/
│   ├── my-daily-tasks-logo.png  ← Application icon
│   └── favicon.ico
├── main.js                      ← Electron window configuration
├── package.json                 ← Build configuration
└── dist/                        ← Built application files
```

## Notes

- The PNG format is supported by electron-builder and will work across platforms
- For production applications, consider creating native format icons for better OS integration
- The icon will appear in the taskbar, window title, and application shortcuts
- File size should be reasonable (typically under 1MB for icon files)
