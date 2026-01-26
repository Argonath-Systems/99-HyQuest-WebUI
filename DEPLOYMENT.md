# Deployment Configuration Guide

HyQuestUI supports two deployment modes: **Public** and **Private**.

## Deployment Modes

### Public Mode (Default)
**For mod creators without server access**

Public mode uses mock data and doesn't require a running Hytale server. Perfect for:
- Quest design and prototyping
- Learning the quest editor interface
- Sharing quest designs with others
- Development and testing

**Configuration:**
```env
VITE_DEPLOYMENT_MODE=public
```

**Features:**
- ✅ Works offline (no server required)
- ✅ Any credentials accepted for login
- ✅ Data persists in browser memory (lost on refresh)
- ✅ Sample quest included
- ❌ No real server integration
- ❌ No persistent storage

### Private Mode
**For server administrators with Hytale server access**

Private mode connects to a real Hytale server running the Nitrado Web Servlet mod.

**Configuration:**
```env
VITE_DEPLOYMENT_MODE=private
VITE_API_BASE_URL=http://your-server:19133/api/v1
```

**Features:**
- ✅ Real server integration
- ✅ Persistent quest storage
- ✅ Multi-user support
- ✅ Server-side validation
- ❌ Requires Hytale server with Nitrado mod
- ❌ Requires network access to server

---

## Setup Instructions

### Getting Started (Public Mode)

1. **Clone or download** the project
2. **Copy environment file:**
   ```bash
   cp .env.example .env
   ```
3. **Ensure public mode is set** (default):
   ```env
   VITE_DEPLOYMENT_MODE=public
   ```
4. **Install dependencies:**
   ```bash
   npm install
   ```
5. **Start development server:**
   ```bash
   npm run dev
   ```
6. **Login:** Use any credentials (username: `admin`, password: `demo` pre-filled)

### Switching to Private Mode

1. **Update `.env` file:**
   ```env
   VITE_DEPLOYMENT_MODE=private
   VITE_API_BASE_URL=http://localhost:19133/api/v1
   ```
   
   Replace `localhost:19133` with your Hytale server address.

2. **Configure server endpoint:**
   - Ensure your Hytale server is running
   - Verify the Nitrado Web Servlet mod is installed
   - Check firewall allows port 19133

3. **Restart dev server:**
   ```bash
   npm run dev
   ```

---

## Account Management

### Public Mode Accounts
In public mode, **any username/password combination works**. The system creates a temporary mock session.

**Default credentials (pre-filled):**
- Username: `admin`
- Password: `demo`

You can modify defaults in `.env`:
```env
VITE_DEFAULT_USERNAME=Argonath-Systems
VITE_DEFAULT_PASSWORD=your_password
```

### Private Mode Accounts

Accounts are managed on the **Hytale server side**, not in this application.

#### Adding Users via Hytale Server

1. **Access your Hytale server console**
2. **Use the admin command:**
   ```
   /hyquestui adduser <username> <password> <role>
   ```
   
   Example:
   ```
   /hyquestui adduser john_doe SecurePass123! ADMIN
   /hyquestui adduser quest_designer MyPass456 DESIGNER
   ```

3. **Roles available:**
   - `ADMIN` - Full access (create, edit, delete, publish quests)
   - `DESIGNER` - Create and edit quests (cannot publish or delete)
   - `VIEWER` - Read-only access

#### Manage Users

```bash
# List all users
/hyquestui listusers

# Change password
/hyquestui changepass <username> <new_password>

# Change role
/hyquestui changerole <username> <new_role>

# Remove user
/hyquestui removeuser <username>
```

#### API Token Management

Tokens are automatically generated on login and stored in browser `localStorage`.

**Token lifespan:** 24 hours (configurable on server)

**Manual token management:**
```javascript
// Clear token (logout)
localStorage.removeItem('hyquestui_token');

// View current token
console.log(localStorage.getItem('hyquestui_token'));
```

---

## Security Recommendations

### For Public Mode Deployments

⚠️ **Do NOT use public mode in production environments**

Public mode is intended for:
- Local development
- Quest design/prototyping
- Educational purposes
- Sharing quest templates

### For Private Mode Deployments

#### Server Configuration

1. **Use HTTPS** for production:
   ```env
   VITE_API_BASE_URL=https://your-server.com/api/v1
   ```

2. **Configure CORS** on your Hytale server:
   ```yaml
   # server config
   cors:
     allowed_origins:
       - https://your-quest-ui-domain.com
     allow_credentials: true
   ```

3. **Strong passwords:**
   - Minimum 12 characters
   - Mix of uppercase, lowercase, numbers, symbols
   - Avoid common words

4. **Use environment variables** (never commit secrets):
   ```bash
   # .env (add to .gitignore)
   VITE_API_BASE_URL=https://prod-server.com/api/v1
   VITE_DEFAULT_USERNAME=  # Leave empty for production
   VITE_DEFAULT_PASSWORD=  # Leave empty for production
   ```

5. **Rate limiting:** Configure on server to prevent brute force attacks

6. **Audit logging:** Enable on server to track quest changes

---

## Troubleshooting

### Cannot connect to server (Private Mode)

**Error:** `Network Error` or `Connection refused`

**Solutions:**
1. Verify server IP and port in `.env`
2. Check Hytale server is running: `systemctl status hytale`
3. Test connectivity: `curl http://your-server:19133/api/v1/health`
4. Check firewall rules: `sudo ufw allow 19133`
5. Verify CORS settings on server

### Login fails (Private Mode)

**Error:** `Invalid credentials`

**Solutions:**
1. Double-check username and password
2. Verify account exists: `/hyquestui listusers` on server
3. Check server logs for authentication errors
4. Ensure account is not locked

### Data not persisting (Public Mode)

**Expected behavior:** Public mode uses in-memory storage. Data is **lost on page refresh**.

**Workaround:**
- Use "Export Quest" feature to save as JSON
- Switch to Private Mode for persistent storage

### Mode indicator not showing

**Check `.env` setting:**
```env
VITE_SHOW_MODE_INDICATOR=true
```

Restart dev server after changing.

---

## Production Deployment

### Building for Production

```bash
# Build optimized bundle
npm run build

# Output directory: dist/
```

### Serve Static Files

#### Option 1: Nginx

```nginx
server {
    listen 80;
    server_name hyquestui.yourdomain.com;
    
    root /var/www/hyquestui/dist;
    index index.html;
    
    location / {
        try_files $uri $uri/ /index.html;
    }
    
    # Proxy API requests to Hytale server (Private Mode)
    location /api/ {
        proxy_pass http://hytale-server:19133/api/;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
    }
}
```

#### Option 2: Caddy

```caddyfile
hyquestui.yourdomain.com {
    root * /var/www/hyquestui/dist
    file_server
    try_files {path} /index.html
    
    reverse_proxy /api/* hytale-server:19133
}
```

### Docker Deployment

```dockerfile
# Build stage
FROM node:20-alpine AS builder
WORKDIR /app
COPY package*.json ./
RUN npm ci
COPY . .
ARG DEPLOYMENT_MODE=public
ARG API_BASE_URL=http://localhost:19133/api/v1
ENV VITE_DEPLOYMENT_MODE=$DEPLOYMENT_MODE
ENV VITE_API_BASE_URL=$API_BASE_URL
RUN npm run build

# Production stage
FROM nginx:alpine
COPY --from=builder /app/dist /usr/share/nginx/html
COPY nginx.conf /etc/nginx/conf.d/default.conf
EXPOSE 80
CMD ["nginx", "-g", "daemon off;"]
```

Run:
```bash
# Public mode
docker build --build-arg DEPLOYMENT_MODE=public -t hyquestui .
docker run -p 8080:80 hyquestui

# Private mode
docker build \
  --build-arg DEPLOYMENT_MODE=private \
  --build-arg API_BASE_URL=https://your-hytale-server.com/api/v1 \
  -t hyquestui .
docker run -p 8080:80 hyquestui
```

---

## Environment Variables Reference

| Variable | Type | Default | Description |
|----------|------|---------|-------------|
| `VITE_DEPLOYMENT_MODE` | `public` \| `private` | `public` | Deployment mode |
| `VITE_API_BASE_URL` | URL | `http://localhost:19133/api/v1` | API endpoint (private mode) |
| `VITE_DEFAULT_USERNAME` | string | `admin` | Pre-filled username |
| `VITE_DEFAULT_PASSWORD` | string | `demo` | Pre-filled password |
| `VITE_APP_NAME` | string | `HyQuestUI` | Application name |
| `VITE_APP_VERSION` | string | `1.0.0` | Version number |
| `VITE_ENABLE_DEBUG` | boolean | `true` | Enable debug logging |
| `VITE_SHOW_MODE_INDICATOR` | boolean | `true` | Show mode badge on login |

---

## Support

For issues specific to:
- **HyQuestUI application:** Open issue on GitHub
- **Hytale server integration:** Check Nitrado Web Servlet mod documentation
- **Account management:** Contact your server administrator
