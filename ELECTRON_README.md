# 1. Clean previous builds
rd /s /q dist release

# 2. Build Angular app
npm run build

# 3. Package Electron app into installer and .exe
npm run dist
