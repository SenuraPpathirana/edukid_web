# VM Deployment Guide - Step by Step

Complete guide to deploy EduKid application on a Linux VM (Ubuntu/Debian).

---

## 📋 Prerequisites

- Ubuntu 20.04+ or Debian 11+ VM
- Root or sudo access
- Domain name or VM public IP address
- GitHub repository access
- Supabase account with project created

---

## 🚀 Step 1: Initial VM Setup

### 1.1 Connect to Your VM

```bash
# SSH into your VM
ssh username@your-vm-ip

# Or if using a key file
ssh -i /path/to/key.pem username@your-vm-ip
```

### 1.2 Update System Packages

```bash
# Update package list
sudo apt update

# Upgrade installed packages
sudo apt upgrade -y

# Install essential tools
sudo apt install -y curl wget git build-essential
```

---

## 🔧 Step 2: Install Node.js and npm

### 2.1 Install Node.js 20.x (LTS)

```bash
# Download and run NodeSource setup script
curl -fsSL https://deb.nodesource.com/setup_20.x | sudo -E bash -

# Install Node.js
sudo apt install -y nodejs

# Verify installation
node --version  # Should show v20.x.x
npm --version   # Should show 10.x.x
```

---

## 📦 Step 3: Install PM2 Process Manager

```bash
# Install PM2 globally
sudo npm install -g pm2

# Verify installation
pm2 --version

# Set PM2 to start on system boot
pm2 startup
# Follow the command it outputs (usually starts with 'sudo env PATH=...')

# Save PM2 configuration
pm2 save
```

---

## 🌐 Step 4: Install and Configure Nginx

### 4.1 Install Nginx

```bash
# Install Nginx
sudo apt install -y nginx

# Start Nginx
sudo systemctl start nginx

# Enable Nginx to start on boot
sudo systemctl enable nginx

# Check status
sudo systemctl status nginx
```

### 4.2 Configure Firewall

```bash
# Allow SSH (important - don't lock yourself out!)
sudo ufw allow OpenSSH

# Allow HTTP
sudo ufw allow 'Nginx HTTP'

# Allow HTTPS (for future SSL setup)
sudo ufw allow 'Nginx HTTPS'

# Allow backend port (3000)
sudo ufw allow 3000/tcp

# Enable firewall
sudo ufw enable

# Check firewall status
sudo ufw status
```

---

## 📥 Step 5: Clone Your Repository

### 5.1 Clone from GitHub

```bash
# Navigate to home directory
cd ~

# Clone your repository (replace with your repo URL)
git clone https://github.com/YOUR-USERNAME/edukid.git

# Navigate into project
cd edukid

# Verify files
ls -la
```

### 5.2 Alternative: If Repository is Private

```bash
# Generate SSH key on VM
ssh-keygen -t ed25519 -C "your-email@example.com"

# Display public key
cat ~/.ssh/id_ed25519.pub

# Copy the output and add it to GitHub:
# GitHub → Settings → SSH and GPG keys → New SSH key

# Then clone using SSH
git clone git@github.com:YOUR-USERNAME/edukid.git
```

---

## ⚙️ Step 6: Configure Environment Variables

### 6.1 Create Frontend Environment File

```bash
# Copy example file
cp .env.example .env.production

# Edit the file
nano .env.production
```

**Add these values to `.env.production`:**

```env
# Backend API URL - Use your VM's IP or domain
VITE_API_URL=http://YOUR-VM-IP:3000/api

# Supabase Configuration
VITE_SUPABASE_URL=https://your-project-id.supabase.co
VITE_SUPABASE_ANON_KEY=your-supabase-anon-key-here
VITE_SUPABASE_MATERIALS_BUCKET=learning_materials
```

**Save and exit:** Press `Ctrl+X`, then `Y`, then `Enter`

### 6.2 Create Backend Environment File

```bash
# Navigate to backend directory
cd backend

# Copy example file
cp .env.example .env

# Edit the file
nano .env
```

**Add these values to `backend/.env`:**

```env
# Server Configuration
PORT=3000
NODE_ENV=production

# Supabase Configuration
SUPABASE_URL=https://your-project-id.supabase.co
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key-here

# JWT Configuration - Generate a strong secret
JWT_SECRET=your-generated-jwt-secret-here
JWT_EXPIRES_IN=7d

# Email Configuration (Gmail example)
EMAIL_USER=your-email@gmail.com
EMAIL_PASS=your-app-specific-password
EMAIL_FROM=EduKid <your-email@gmail.com>

# Frontend URL - For CORS
FRONTEND_URL=http://YOUR-VM-IP

# File Upload Configuration
MAX_FILE_SIZE=10485760
ALLOWED_FILE_TYPES=image/jpeg,image/png,image/gif,application/pdf,video/mp4
```

**Save and exit:** Press `Ctrl+X`, then `Y`, then `Enter`

### 6.3 Generate Strong JWT Secret

```bash
# Generate a random JWT secret
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"

# Copy the output and paste it as JWT_SECRET in backend/.env
```

### 6.4 Return to Project Root

```bash
cd ~/edukid
```

---

## 📦 Step 7: Install Dependencies

### 7.1 Install Frontend Dependencies

```bash
# In project root
npm install

# This may take 2-5 minutes
```

### 7.2 Install Backend Dependencies

```bash
# Navigate to backend
cd backend

# Install dependencies
npm install

# Return to root
cd ..
```

---

## 🏗️ Step 8: Build Frontend

### 8.1 Build Production Bundle

```bash
# Build frontend (this creates the dist/ folder)
npm run build

# Verify build was successful
ls -la dist/

# You should see index.html and assets/ folder
```

---

## 🚀 Step 9: Start Backend with PM2

### 9.1 Start Backend Server

```bash
# Start backend with PM2
pm2 start backend/src/server.js --name edukid-backend

# Check status
pm2 status

# View logs
pm2 logs edukid-backend --lines 50

# Save PM2 configuration
pm2 save
```

### 9.2 Verify Backend is Running

```bash
# Test backend health endpoint
curl http://localhost:3000/api/health

# Should return: {"status":"ok","timestamp":"..."}
```

---

## 🌐 Step 10: Configure Nginx to Serve Frontend

### 10.1 Create Nginx Configuration

```bash
# Create new Nginx site configuration
sudo nano /etc/nginx/sites-available/edukid
```

**Add this configuration:**

```nginx
server {
    listen 80;
    server_name YOUR-VM-IP;  # Replace with your IP or domain

    # Frontend - Serve static files
    location / {
        root /home/YOUR-USERNAME/edukid/dist;  # Update YOUR-USERNAME
        try_files $uri $uri/ /index.html;
        
        # Cache static assets
        location ~* \.(js|css|png|jpg|jpeg|gif|ico|svg|woff|woff2|ttf|eot)$ {
            expires 1y;
            add_header Cache-Control "public, immutable";
        }
    }

    # Backend API - Proxy to Node.js
    location /api/ {
        proxy_pass http://localhost:3000/api/;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
        proxy_cache_bypass $http_upgrade;
        
        # Increase timeouts for large file uploads
        proxy_connect_timeout 600;
        proxy_send_timeout 600;
        proxy_read_timeout 600;
        send_timeout 600;
    }

    # Security headers
    add_header X-Frame-Options "SAMEORIGIN" always;
    add_header X-Content-Type-Options "nosniff" always;
    add_header X-XSS-Protection "1; mode=block" always;

    # Max upload size (match backend config)
    client_max_body_size 10M;
}
```

**Important:** Replace `YOUR-VM-IP` and `YOUR-USERNAME` with actual values!

**Save and exit:** Press `Ctrl+X`, then `Y`, then `Enter`

### 10.2 Enable the Site

```bash
# Create symbolic link to enable site
sudo ln -s /etc/nginx/sites-available/edukid /etc/nginx/sites-enabled/

# Remove default site (optional)
sudo rm /etc/nginx/sites-enabled/default

# Test Nginx configuration
sudo nginx -t

# Should show: "syntax is ok" and "test is successful"

# Reload Nginx
sudo systemctl reload nginx
```

---

## ✅ Step 11: Verify Deployment

### 11.1 Check All Services

```bash
# Check PM2 processes
pm2 status

# Check Nginx status
sudo systemctl status nginx

# Check backend logs
pm2 logs edukid-backend --lines 20

# Check Nginx logs
sudo tail -f /var/log/nginx/access.log
sudo tail -f /var/log/nginx/error.log
```

### 11.2 Test the Application

```bash
# Test backend API
curl http://localhost:3000/api/health

# Test frontend (from another machine or browser)
# Open: http://YOUR-VM-IP
```

### 11.3 Test from Browser

1. Open browser and go to: `http://YOUR-VM-IP`
2. You should see the EduKid login page
3. Try registering a new account
4. Try logging in
5. Test creating a game or uploading materials

---

## 🔒 Step 12: Security Hardening (Recommended)

### 12.1 Set Up SSL with Let's Encrypt (If using domain)

```bash
# Install Certbot
sudo apt install -y certbot python3-certbot-nginx

# Get SSL certificate (replace with your domain)
sudo certbot --nginx -d yourdomain.com -d www.yourdomain.com

# Certbot will automatically configure Nginx for HTTPS

# Test auto-renewal
sudo certbot renew --dry-run
```

### 12.2 Update Environment Variables for HTTPS

```bash
# Update frontend .env.production
nano .env.production
# Change: VITE_API_URL=https://yourdomain.com/api

# Update backend .env
nano backend/.env
# Change: FRONTEND_URL=https://yourdomain.com

# Rebuild frontend
npm run build

# Restart backend
pm2 restart edukid-backend

# Reload Nginx
sudo systemctl reload nginx
```

### 12.3 Additional Security

```bash
# Disable root SSH login
sudo nano /etc/ssh/sshd_config
# Set: PermitRootLogin no
sudo systemctl restart sshd

# Keep system updated
sudo apt update && sudo apt upgrade -y

# Set up automatic security updates
sudo apt install -y unattended-upgrades
sudo dpkg-reconfigure -plow unattended-upgrades
```

---

## 🔄 Step 13: Useful Management Commands

### PM2 Commands

```bash
# View all processes
pm2 status

# View logs
pm2 logs edukid-backend
pm2 logs edukid-backend --lines 100

# Restart backend
pm2 restart edukid-backend

# Stop backend
pm2 stop edukid-backend

# Start backend
pm2 start edukid-backend

# Delete process
pm2 delete edukid-backend

# Monitor resources
pm2 monit
```

### Nginx Commands

```bash
# Test configuration
sudo nginx -t

# Reload (graceful restart)
sudo systemctl reload nginx

# Restart
sudo systemctl restart nginx

# Stop
sudo systemctl stop nginx

# Start
sudo systemctl start nginx

# View logs
sudo tail -f /var/log/nginx/access.log
sudo tail -f /var/log/nginx/error.log
```

### Application Updates

```bash
# Pull latest code
cd ~/edukid
git pull origin main

# Update frontend
npm install
npm run build
sudo systemctl reload nginx

# Update backend
cd backend
npm install
cd ..
pm2 restart edukid-backend

# View logs to verify
pm2 logs edukid-backend --lines 50
```

---

## 🐛 Troubleshooting

### Issue: Backend won't start

```bash
# Check logs
pm2 logs edukid-backend

# Common fixes:
# 1. Check .env file exists and has correct values
cat backend/.env

# 2. Check port 3000 is not in use
sudo lsof -i :3000

# 3. Reinstall dependencies
cd backend && npm install && cd ..

# 4. Restart with PM2
pm2 restart edukid-backend
```

### Issue: Frontend shows blank page

```bash
# Check Nginx error logs
sudo tail -f /var/log/nginx/error.log

# Verify dist folder exists
ls -la dist/

# Rebuild frontend
npm run build

# Check Nginx configuration
sudo nginx -t

# Reload Nginx
sudo systemctl reload nginx
```

### Issue: API calls fail (CORS errors)

```bash
# Check backend .env has correct FRONTEND_URL
cat backend/.env | grep FRONTEND_URL

# Should match your frontend URL exactly
# Update if needed:
nano backend/.env

# Restart backend
pm2 restart edukid-backend
```

### Issue: File uploads fail

```bash
# Check Nginx client_max_body_size
sudo nano /etc/nginx/sites-available/edukid
# Should have: client_max_body_size 10M;

# Check backend MAX_FILE_SIZE
cat backend/.env | grep MAX_FILE_SIZE

# Reload Nginx
sudo systemctl reload nginx

# Restart backend
pm2 restart edukid-backend
```

### Issue: Cannot connect to Supabase

```bash
# Test connection from VM
curl https://your-project-id.supabase.co

# Check backend logs
pm2 logs edukid-backend

# Verify Supabase credentials
cat backend/.env | grep SUPABASE

# Check if VM can reach external services
ping supabase.co
```

---

## 📊 Monitoring and Maintenance

### Set Up Log Rotation

```bash
# PM2 logs can grow large, set up rotation
pm2 install pm2-logrotate

# Configure rotation (keep 7 days)
pm2 set pm2-logrotate:max_size 10M
pm2 set pm2-logrotate:retain 7
pm2 set pm2-logrotate:compress true
```

### Monitor Disk Space

```bash
# Check disk usage
df -h

# Check largest directories
du -h --max-depth=1 /home/YOUR-USERNAME | sort -hr

# Clean old logs if needed
pm2 flush  # Clear PM2 logs
sudo journalctl --vacuum-time=7d  # Clean system logs
```

### Monitor System Resources

```bash
# Check CPU and memory
htop

# Or use top
top

# Check PM2 resource usage
pm2 monit
```

### Backup Strategy

```bash
# Backup environment files (store securely!)
cp .env.production .env.production.backup
cp backend/.env backend/.env.backup

# Backup Nginx config
sudo cp /etc/nginx/sites-available/edukid /etc/nginx/sites-available/edukid.backup

# Note: Database is in Supabase (backed up automatically)
# But export important data periodically from Supabase dashboard
```

---

## 🎉 Deployment Complete!

Your EduKid application should now be running at:
- **Frontend:** `http://YOUR-VM-IP` (or `https://yourdomain.com` if SSL configured)
- **Backend API:** `http://YOUR-VM-IP/api` (or `https://yourdomain.com/api`)

### Next Steps:

1. ✅ Test all features thoroughly
2. ✅ Set up SSL certificate (if using domain)
3. ✅ Configure email sending (test registration emails)
4. ✅ Set up monitoring/alerts
5. ✅ Document any custom configurations
6. ✅ Create backup strategy
7. ✅ Test mobile app connection to VM backend

### Support Resources:

- **PM2 Documentation:** https://pm2.keymetrics.io/docs/usage/quick-start/
- **Nginx Documentation:** https://nginx.org/en/docs/
- **Supabase Documentation:** https://supabase.com/docs
- **Let's Encrypt:** https://letsencrypt.org/getting-started/

---

## 📞 Quick Reference Card

```bash
# Start/Stop Services
pm2 restart edukid-backend
sudo systemctl reload nginx

# View Logs
pm2 logs edukid-backend
sudo tail -f /var/log/nginx/error.log

# Update Application
cd ~/edukid && git pull
npm run build
pm2 restart edukid-backend
sudo systemctl reload nginx

# Check Status
pm2 status
sudo systemctl status nginx
sudo ufw status

# Test Endpoints
curl http://localhost:3000/api/health
curl http://YOUR-VM-IP
```

---

**Good luck with your deployment! 🚀**
