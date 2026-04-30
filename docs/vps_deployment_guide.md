# Hostinger VPS Deployment Guide (MBK Carrierz - Optimized)

This guide provides instructions to deploy the MBK Carrierz Portal using pre-built Docker images.

## Step 1: Build and Push (RUN ON LOCAL COMPUTER)
Before deploying to the VPS, you must build and push your images from your local machine.

1.  Open PowerShell in the project root.
2.  Ensure you are logged in: `docker login`.
3.  Run the build script:
    ```powershell
    .\scripts\build_and_push.ps1
    ```

## Step 2: Connect to your VPS
```bash
ssh root@your_vps_ip
```

## Step 3: Initial Setup (One-time)
```bash
# Update and install Docker/Nginx
sudo apt update && sudo apt upgrade -y
sudo apt install docker.io docker-compose-v2 nginx -y
```

## Step 4: Prepare the Files on VPS
You only need a few files on the VPS now (no source code required if using Docker images):
1.  `docker-compose.prod.yml`
2.  `.env.production` (Created by you)
3.  `scripts/deploy.sh`

```bash
mkdir -p /var/www/portal
cd /var/www/portal
# Upload files via SCP or SFTP
```

## Step 5: Configure Environment
```bash
nano .env.production
# Fill in your database URIs, Secrets, etc.
```

## Step 6: Deploy
```bash
chmod +x scripts/deploy.sh
./scripts/deploy.sh
```

## Step 7: Nginx & SSL
Follow Step 5 and 7 from the previous guide to set up your domain and HTTPS.
- Site config: `/etc/nginx/sites-available/portal`
- SSL: `sudo certbot --nginx -d yourdomain.com`

---
### Why this is better?
- **Speed**: The VPS only downloads the ready-to-use images. No heavy builds on the server.
- **Reliability**: If it builds on your computer, it will work on the server.
- **Cleanliness**: You don't need to install Node.js or Git on the VPS if you just want to run the app.
