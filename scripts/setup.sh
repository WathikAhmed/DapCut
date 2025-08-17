#!/bin/bash

# DapCut Setup Script
echo "🎬 Setting up DapCut - Professional Video Editing Application"
echo "============================================================"

# Check if Node.js is installed
if ! command -v node &> /dev/null; then
    echo "❌ Node.js is not installed. Please install Node.js 18+ first."
    echo "   Download from: https://nodejs.org/"
    exit 1
fi

# Check Node.js version
NODE_VERSION=$(node -v | cut -d'v' -f2 | cut -d'.' -f1)
if [ "$NODE_VERSION" -lt 18 ]; then
    echo "❌ Node.js version 18+ is required. Current version: $(node -v)"
    exit 1
fi

echo "✅ Node.js $(node -v) detected"

# Install dependencies
echo "📦 Installing dependencies..."
npm install

if [ $? -ne 0 ]; then
    echo "❌ Failed to install dependencies"
    exit 1
fi

# Build core packages
echo "🔨 Building core packages..."
cd packages/core && npm run build
cd ../video-engine && npm run build
cd ../..

# Install mobile dependencies
echo "📱 Setting up mobile app..."
cd apps/mobile
npm install

# Check if Expo CLI is installed
if ! command -v expo &> /dev/null; then
    echo "📲 Installing Expo CLI..."
    npm install -g @expo/cli
fi

cd ../..

# Install desktop dependencies
echo "🖥️  Setting up desktop app..."
cd apps/desktop
npm install
cd ../..

# Create necessary directories
echo "📁 Creating project directories..."
mkdir -p projects media exports video-cache thumbnails

echo ""
echo "🎉 DapCut setup completed successfully!"
echo ""
echo "🚀 Quick start commands:"
echo "  npm run dev:mobile    # Start mobile development server"
echo "  npm run dev:desktop   # Start desktop development server"
echo ""
echo "📱 Mobile development:"
echo "  cd apps/mobile && expo start"
echo ""
echo "🖥️  Desktop development:"
echo "  cd apps/desktop && npm run electron:dev"
echo ""
echo "📚 Documentation: README.md"
echo ""
echo "Happy editing! 🎬✨"