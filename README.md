# TaskApp

A small task tracker built with Node.js and Express for ITEC 490 deployment practice. Add tasks, mark them complete, and remove them. Tasks are kept in memory, so they reset when the server restarts.

## Run locally

Requirements: Node.js 20 or newer and npm.

```bash
npm install
cp .env.example .env
npm run dev
```

Open [http://localhost:3000](http://localhost:3000). Run the tests with `npm test`.

## Deploy to Ubuntu with Nginx and PM2

These steps assume Ubuntu Server 24.04, a GitHub repository, and an SSH connection to the server.

1. Install Git, Nginx, Node.js 22, and PM2:

   ```bash
   sudo apt update
   sudo apt install -y git nginx curl
   curl -fsSL https://deb.nodesource.com/setup_22.x | sudo -E bash -
   sudo apt install -y nodejs
   sudo npm install -g pm2
   ```

2. Clone your GitHub repository and install production dependencies:

   ```bash
   sudo mkdir -p /var/www/taskapp
   sudo chown "$USER":"$USER" /var/www/taskapp
   git clone https://github.com/YOUR-USERNAME/taskapp.git /var/www/taskapp
   cd /var/www/taskapp
   npm ci --omit=dev
   ```

3. Start the app and configure it to restart after a reboot:

   ```bash
   pm2 start ecosystem.config.js
   pm2 save
   pm2 startup
   ```

   Run the `sudo` command printed by `pm2 startup` to finish enabling startup.

4. Configure Nginx as a reverse proxy:

   Replace `YOUR-SERVER-IP` below with the server's public IP address or domain.

   ```bash
   sudo tee /etc/nginx/sites-available/taskapp > /dev/null <<'EOF'
   server {
       listen 80;
       listen [::]:80;
       server_name YOUR-SERVER-IP;

       location / {
           proxy_pass http://127.0.0.1:3000;
           proxy_http_version 1.1;
           proxy_set_header Host $host;
           proxy_set_header X-Real-IP $remote_addr;
           proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
           proxy_set_header X-Forwarded-Proto $scheme;
       }
   }
   EOF
   sudo ln -s /etc/nginx/sites-available/taskapp /etc/nginx/sites-enabled/taskapp
   sudo nginx -t
   sudo systemctl reload nginx
   ```

5. Allow SSH and web traffic, and check the app:

   ```bash
   sudo ufw allow OpenSSH
   sudo ufw allow 'Nginx Full'
   sudo ufw enable
   curl http://127.0.0.1:3000/health
   ```

   Visit `http://YOUR-SERVER-IP` in a browser. Keep port 3000 private; Nginx is the public entry point.

## API

| Method | Path | Purpose |
|---|---|---|
| GET | `/health` | Health check and app version |
| GET | `/api/tasks` | List tasks |
| POST | `/api/tasks` | Add a task with `{ "title": "..." }` |
| PATCH | `/api/tasks/:id` | Set completion with `{ "done": true }` |
| DELETE | `/api/tasks/:id` | Remove a task |
