#!/bin/bash
# Script to build and deploy dist folder to separate repository

echo "🏗️  Building production bundle..."
npm run build

if [ $? -ne 0 ]; then
    echo "❌ Build failed!"
    exit 1
fi

echo "📦 Navigating to dist folder..."
cd dist

echo "🔄 Updating git repository..."
git add .
git commit -m "Update: Production build $(date '+%Y-%m-%d %H:%M:%S')"
git push origin main

if [ $? -eq 0 ]; then
    echo "✅ Successfully deployed to https://github.com/SenuraPpathirana/edukid_web.git"
else
    echo "❌ Push failed!"
    exit 1
fi

cd ..
echo "🎉 Deployment complete!"
