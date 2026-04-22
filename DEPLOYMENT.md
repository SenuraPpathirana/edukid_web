# EduKid VM Deployment Guide

## Prerequisites on VM

- Ubuntu/Debian Linux (recommended)
- Node.js >= 18
- npm >= 9
- Git
- PM2 (for process management)
- Nginx (for reverse proxy, optional but recommended)

## Step 1: Prepare Your VM

```bash
# Update system
sudo apt update && sudo apt upgrade -y

# Install Node.js 18+
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt install -y nodejs

# Install PM2 globally
sudo npm install -g pm2

# Install Nginx (optional, for reverse proxy)
sudo apt install -y nginx
```

## Step 2: Clone Repository

```bash
# Clone your repository
git clone https://github.com/your-username/edukid.git
cd edukid
```

## Step 3: Configure Environment Variables

### Frontend Environment

```bash
# Copy template and edit
cp .env.example .env.production

# Edit with your VM's IP and credentials
nano .env.production
```

Update these values:
- `VITE_API_URL=http://YOUR_VM_IP:3000/api` (or use domain name)
- Add your Supabase credentials

### Backend Environment

```bash
# Copy template and edit
cp backend/.env.example backend/.env

# Edit with your credentials
nano backend/.env
```

Update these values:
- `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY`
- `JWT_SECRET` (generate a strong random string)
- Email configuration for Nodemailer
- `FRONTEND_URL=http://YOUR_VM_IP:8080` (or domain)

## Step 4: Install Dependencies

```bash
# Install frontend dependencies
npm install

# Install backend dependencies
cd backend
npm install
cd ..
```

## Step 5: Build Frontend

```bash
# Build for production
npm run build
```

This creates a `dist/` folder with optimized static files.

## Step 6: Start Backend with PM2

```bash
cd backend
pm2 start src/server.js --name edukid-backend
pm2 save
pm2 startup  # Follow the instructions to enable auto-start on reboot
```

## Step 7: Serve Frontend

### Option A: Using PM2 with serve

```bash
# Install serve globally
sudo npm install -g serve

# Serve the built frontend
pm2 start "serve -s dist -l 8080" --name edukid-frontend
pm2 save
```

### Option B: Using Nginx (Recommended)

```bash
# Create Nginx configuration
sudo nano /etc/nginx/sites-available/edukid
```

Add this configuration:

```nginx
server {
    listen 80;
    server_name your-domain.com;  # or VM IP

    # Frontend
    location / {
        root /path/to/edukid/dist;
        try_files $uri $uri/ /index.html;
    }

    # Backend API proxy
    location /api {
        proxy_pass http://localhost:3000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```

Enable the site:

```bash
sudo ln -s /etc/nginx/sites-available/edukid /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl restart nginx
```

## Step 8: Configure Firewall

```bash
# Allow HTTP, HTTPS, and custom ports
sudo ufw allow 80/tcp
sudo ufw allow 443/tcp
sudo ufw allow 3000/tcp  # Backend (if not using Nginx proxy)
sudo ufw allow 8080/tcp  # Frontend (if not using Nginx)
sudo ufw enable
```

## Step 9: Verify Deployment

```bash
# Check PM2 processes
pm2 status

# Check logs
pm2 logs edukid-backend
pm2 logs edukid-frontend  # if using PM2 for frontend

# Test backend
curl http://localhost:3000/api/health  # or your health check endpoint

# Test frontend
curl http://localhost:8080  # or your configured port
```

## Step 10: Set Up SSL (Optional but Recommended)

```bash
# Install Certbot
sudo apt install certbot python3-certbot-nginx

# Get SSL certificate
sudo certbot --nginx -d your-domain.com
```

## Monitoring and Maintenance

```bash
# View logs
pm2 logs

# Restart services
pm2 restart edukid-backend
pm2 restart edukid-frontend

# Update application
cd /path/to/edukid
git pull
npm install
npm run build
cd backend && npm install
pm2 restart all
```

## Troubleshooting

### Backend won't start
- Check `pm2 logs edukid-backend`
- Verify `.env` file exists in `backend/` directory
- Ensure port 3000 is not in use: `sudo lsof -i :3000`

### Frontend shows API errors
- Verify `VITE_API_URL` in `.env.production` matches your backend URL
- Check CORS settings in backend `.env` (`FRONTEND_URL`)
- Ensure backend is running: `pm2 status`

### Database connection issues
- Verify Supabase credentials in `backend/.env`
- Check if VM can reach Supabase (firewall/network)
- Test connection: `curl https://your-project.supabase.co`

## Security Checklist

- [ ] All `.env` files have proper permissions (600)
- [ ] JWT_SECRET is a strong random string
- [ ] Firewall is configured (ufw)
- [ ] SSL certificate installed (for production)
- [ ] Supabase RLS policies are configured
- [ ] Regular backups are scheduled
- [ ] PM2 is set to auto-start on reboot
