# Pre-Deployment Checklist for VM

## ✅ Before Pushing to GitHub

### 1. Verify Sensitive Files Are Not Tracked

```bash
# Check git status - .env files should NOT appear here
git status

# If .env files appear, remove them from git tracking
git rm --cached .env .env.development .env.production backend/.env
git commit -m "Remove sensitive environment files from tracking"
```

### 2. Security Review

- [ ] `.gitignore` includes all `.env*` files ✓ (Already configured)
- [ ] `.env.example` files created ✓ (Just created)
- [ ] No API keys or secrets in code
- [ ] No hardcoded passwords or tokens

### 3. Check What Will Be Pushed

```bash
# See what files will be pushed
git ls-files

# Make sure no .env files are listed
git ls-files | grep .env
# Should only show: .env.example and backend/.env.example
```

### 4. Update README (Optional)

Add a note in README.md about environment setup:

```markdown
## Environment Setup

1. Copy `.env.example` to `.env.production`
2. Copy `backend/.env.example` to `backend/.env`
3. Fill in your actual credentials
```

## ✅ What to Push to GitHub

### Safe to Push:
- ✅ All source code (`src/`, `backend/src/`)
- ✅ Configuration files (`package.json`, `tsconfig.json`, etc.)
- ✅ `.env.example` and `backend/.env.example` (templates)
- ✅ `.gitignore` file
- ✅ Documentation (`README.md`, `DEPLOYMENT.md`)
- ✅ Build configurations (`vite.config.ts`, etc.)

### NEVER Push:
- ❌ `.env` files with real credentials
- ❌ `node_modules/` (already in .gitignore)
- ❌ `dist/` or `build/` folders (already in .gitignore)
- ❌ Any files containing API keys, passwords, or secrets

## ✅ On Your VM

### 1. After Cloning

```bash
git clone https://github.com/your-username/edukid.git
cd edukid
```

### 2. Set Up Environment Files

```bash
# Frontend
cp .env.example .env.production
nano .env.production  # Edit with your VM's IP and credentials

# Backend
cp backend/.env.example backend/.env
nano backend/.env  # Edit with your credentials
```

### 3. Important Environment Variables to Update

**Frontend (`.env.production`):**
- `VITE_API_URL` → Use your VM's IP or domain
- `VITE_SUPABASE_URL` → Your Supabase project URL
- `VITE_SUPABASE_ANON_KEY` → Your Supabase anon key

**Backend (`backend/.env`):**
- `SUPABASE_URL` → Your Supabase project URL
- `SUPABASE_SERVICE_ROLE_KEY` → Your Supabase service role key (NOT anon key)
- `JWT_SECRET` → Generate a new strong random string
- `EMAIL_USER` and `EMAIL_PASS` → Your email credentials
- `FRONTEND_URL` → Your VM's IP or domain where frontend is hosted

### 4. Generate Strong JWT Secret

```bash
# Generate a random JWT secret
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
```

Copy the output and use it as your `JWT_SECRET` in `backend/.env`

## ✅ Deployment Steps Summary

1. **Push to GitHub** (after verifying no secrets)
2. **Clone on VM**
3. **Create `.env` files from templates**
4. **Install dependencies** (`npm install` in both root and backend)
5. **Build frontend** (`npm run build`)
6. **Start backend** with PM2
7. **Serve frontend** with Nginx or PM2
8. **Configure firewall**
9. **Test the application**

## ⚠️ Common Issues

### Issue: "Cannot find module" errors
**Solution:** Run `npm install` in both root and `backend/` directories

### Issue: API calls fail with CORS errors
**Solution:** Check `FRONTEND_URL` in `backend/.env` matches your frontend URL

### Issue: Database connection fails
**Solution:** Verify Supabase credentials and check VM can reach Supabase

### Issue: Build fails
**Solution:** Ensure Node.js version >= 18 and all dependencies installed

## 🔒 Security Best Practices

1. **Never commit `.env` files** - Use `.env.example` templates instead
2. **Use strong JWT secrets** - Generate random 64+ character strings
3. **Enable firewall** - Only open necessary ports
4. **Use HTTPS** - Install SSL certificate with Let's Encrypt
5. **Regular updates** - Keep dependencies and system packages updated
6. **Backup database** - Regular Supabase backups
7. **Monitor logs** - Use `pm2 logs` to watch for issues
8. **Rotate secrets** - If any credentials are exposed, rotate them immediately

## 📝 Post-Deployment

- [ ] Test all major features (login, registration, games, etc.)
- [ ] Verify email sending works
- [ ] Check mobile app can connect to VM backend
- [ ] Set up monitoring/alerts
- [ ] Document any custom configurations
- [ ] Create backup strategy
