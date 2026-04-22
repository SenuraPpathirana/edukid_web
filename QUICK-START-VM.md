# 🚀 Quick Start: Deploy EduKid on VM

## One-Command Setup Script

Save this as `deploy.sh` on your VM and run it:

```bash
#!/bin/bash

# Colors for output
GREEN='\033[0;32m'
BLUE='\033[0;34m'
RED='\033[0;31m'
NC='\033[0m' # No Color

echo -e "${BLUE}=== EduKid VM Deployment Script ===${NC}"

# Update system
echo -e "${GREEN}[1/10] Updating system...${NC}"
sudo apt update && sudo apt upgrade -y

# Install Node.js
echo -e "${GREEN}[2/10] Installing Node.js 18...${NC}"
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt install -y nodejs

# Install PM2
echo -e "${GREEN}[3/10] Installing PM2...${NC}"
sudo npm install -g pm2

# Clone repository
echo -e "${GREEN}[4/10] Cloning repository...${NC}"
cd ~
git clone https://github.com/SenuraPpathirana/edukid_web.git
cd edukid_web

# Setup environment files
echo -e "${GREEN}[5/10] Setting up environment files...${NC}"
cp .env.example .env.production
cp backend/.env.example backend/.env

echo -e "${RED}⚠️  IMPORTANT: Edit environment files with your credentials${NC}"
echo -e "Edit .env.production and backend/.env before continuing"
echo -e "Press Enter when ready to continue..."
read

# Install dependencies
echo -e "${GREEN}[6/10] Installing frontend dependencies...${NC}"
npm install

echo -e "${GREEN}[7/10] Installing backend dependencies...${NC}"
cd backend
npm install
cd ..

# Build frontend
echo -e "${GREEN}[8/10] Building frontend...${NC}"
npm run build

# Start services
echo -e "${GREEN}[9/10] Starting services with PM2...${NC}"
cd backend
pm2 start src/server.js --name edukid-backend
cd ..

sudo npm install -g serve
pm2 start "serve -s dist -l 8080" --name edukid-frontend

pm2 save
pm2 startup

# Configure firewall
echo -e "${GREEN}[10/10] Configuring firewall...${NC}"
sudo ufw allow 80/tcp
sudo ufw allow 443/tcp
sudo ufw allow 3000/tcp
sudo ufw allow 8080/tcp
sudo ufw --force enable

echo -e "${BLUE}=== Deployment Complete! ===${NC}"
echo -e "${GREEN}✅ Backend running on port 3000${NC}"
echo -e "${GREEN}✅ Frontend running on port 8080${NC}"
echo ""
echo -e "Check status: ${BLUE}pm2 status${NC}"
echo -e "View logs: ${BLUE}pm2 logs${NC}"
echo -e "Restart: ${BLUE}pm2 restart all${NC}"
```

## Manual Quick Steps

### 1. Prepare VM
```bash
sudo apt update && sudo apt upgrade -y
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt install -y nodejs
sudo npm install -g pm2
```

### 2. Clone & Setup
```bash
git clone https://github.com/SenuraPpathirana/edukid_web.git
cd edukid_web
cp .env.example .env.production
cp backend/.env.example backend/.env
```

### 3. Edit Environment Files

**Frontend (.env.production):**
```bash
nano .env.production
```
Update: `VITE_API_URL=http://YOUR_VM_IP:3000/api`

**Backend (backend/.env):**
```bash
nano backend/.env
```
Update: JWT_SECRET, Supabase keys, email config

### 4. Install & Build
```bash
npm install
cd backend && npm install && cd ..
npm run build
```

### 5. Start Services
```bash
cd backend
pm2 start src/server.js --name edukid-backend
cd ..
sudo npm install -g serve
pm2 start "serve -s dist -l 8080" --name edukid-frontend
pm2 save
pm2 startup
```

### 6. Configure Firewall
```bash
sudo ufw allow 80,443,3000,8080/tcp
sudo ufw enable
```

## Essential Commands

```bash
# Check status
pm2 status

# View logs
pm2 logs
pm2 logs edukid-backend
pm2 logs edukid-frontend

# Restart services
pm2 restart all
pm2 restart edukid-backend
pm2 restart edukid-frontend

# Stop services
pm2 stop all

# Update application
cd ~/edukid_web
git pull
npm install
npm run build
cd backend && npm install
pm2 restart all
```

## Access Your Application

- **Frontend:** http://YOUR_VM_IP:8080
- **Backend API:** http://YOUR_VM_IP:3000/api
- **Health Check:** http://YOUR_VM_IP:3000/api/health

## Troubleshooting

### Backend won't start
```bash
pm2 logs edukid-backend
# Check if port 3000 is in use
sudo lsof -i :3000
```

### Frontend shows blank page
```bash
# Check if build was successful
ls -la dist/
# Restart frontend
pm2 restart edukid-frontend
```

### API calls fail
```bash
# Verify VITE_API_URL in .env.production
cat .env.production | grep VITE_API_URL
# Check CORS settings in backend/.env
cat backend/.env | grep FRONTEND_URL
```

### Database connection fails
```bash
# Test Supabase connection
curl https://YOUR_PROJECT.supabase.co
# Verify credentials in backend/.env
```

## Security Checklist

- [ ] Changed JWT_SECRET to a strong random value
- [ ] Updated all Supabase credentials
- [ ] Configured email settings
- [ ] Firewall is enabled
- [ ] All .env files have proper permissions (600)
- [ ] SSL certificate installed (for production)

## Next Steps

1. ✅ Test login and registration
2. ✅ Verify email sending works
3. ✅ Test all major features
4. ✅ Set up SSL with Let's Encrypt
5. ✅ Configure domain name (optional)
6. ✅ Set up automated backups
7. ✅ Configure monitoring

---

**Repository:** https://github.com/SenuraPpathirana/edukid_web.git
**Full Documentation:** See DEPLOYMENT.md for detailed instructions
