@echo off
REM Script to build and deploy dist folder to separate repository (Windows)

echo 🏗️  Building production bundle...
call npm run build

if %errorlevel% neq 0 (
    echo ❌ Build failed!
    exit /b 1
)

echo 📦 Navigating to dist folder...
cd dist

echo 🔄 Updating git repository...
git add .
git commit -m "Update: Production build %date% %time%"
git push origin main

if %errorlevel% equ 0 (
    echo ✅ Successfully deployed to https://github.com/SenuraPpathirana/edukid_web.git
) else (
    echo ❌ Push failed!
    cd ..
    exit /b 1
)

cd ..
echo 🎉 Deployment complete!
