#!/bin/bash

# VSS Mobile Apps Setup Script
echo "🚀 Setting up VSS Mobile Apps..."

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed. Please install Node.js v16 or higher."
    exit 1
fi

# Check Node.js version
NODE_VERSION=$(node -v | cut -d'v' -f2 | cut -d'.' -f1)
if [ "$NODE_VERSION" -lt 16 ]; then
    echo "❌ Node.js version $NODE_VERSION is not supported. Please install Node.js v16 or higher."
    exit 1
fi

echo "✅ Node.js version $(node -v) detected"

# Install dependencies
echo "📦 Installing dependencies..."
npm install

# Check if React Native CLI is installed
if ! command -v react-native &> /dev/null; then
    echo "📦 Installing React Native CLI..."
    npm install -g react-native-cli
fi

# Create necessary directories
echo "📁 Creating necessary directories..."
mkdir -p android/app/src/main/assets
mkdir -p ios

# Check if Android SDK is available
if [ -d "$ANDROID_HOME" ]; then
    echo "✅ Android SDK found at $ANDROID_HOME"
else
    echo "⚠️  Android SDK not found. Please install Android Studio and set ANDROID_HOME environment variable."
fi

# Check if Xcode is available (macOS only)
if [[ "$OSTYPE" == "darwin"* ]]; then
    if command -v xcodebuild &> /dev/null; then
        echo "✅ Xcode found"
    else
        echo "⚠️  Xcode not found. Please install Xcode from the App Store."
    fi
fi

echo ""
echo "🎉 Setup completed!"
echo ""
echo "📋 Next steps:"
echo "1. Update API base URLs in shared/services/"
echo "2. Run 'npm start' to start Metro bundler"
echo "3. Run 'npm run android' or 'npm run ios' to run the app"
echo ""
echo "📚 For more information, see README.md"
