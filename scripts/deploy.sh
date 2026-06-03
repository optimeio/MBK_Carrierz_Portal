#!/bin/bash

# Deployment script for MBK Carrierz Portal (Hostinger VPS - Non-Docker)
# This script should be placed in your project root on the VPS (e.g., /var/www/MBK_Carrierz_Portal).
# Pre-requisites on VPS: git, nodejs, pm2 installed (npm install -g pm2)

echo "🚀 Starting MBK Carrierz VPS Deployment..."

# 1. Pull latest code from repository
echo "📥 Fetching latest code from Git..."
git pull origin main

# 2. Install Root dependencies
echo "📦 Installing root dependencies..."
npm install --legacy-peer-deps --no-audit --no-fund

# 3. Install M-server dependencies
echo "📦 Installing backend (M-server) dependencies..."
cd M-server
npm install --legacy-peer-deps --no-audit --no-fund
cd ..

# 4. Install M-client dependencies & build Next.js
echo "📦 Installing frontend (M-client) dependencies..."
cd M-client
npm install --legacy-peer-deps --no-audit --no-fund

echo "🏗️ Building Next.js production bundle..."
export NODE_ENV=production
npm run build
cd ..

# 5. Process Management (PM2)
# Check if PM2 processes are running, else start them
echo "🔄 Restarting application processes under PM2..."

# Backend API
pm2 describe mbk-api > /dev/null
if [ $? -eq 0 ]; then
    echo "Reloading backend (mbk-api)..."
    pm2 reload mbk-api
else
    echo "Starting backend (mbk-api)..."
    pm2 start M-server/server.mjs --name "mbk-api" --node-args="-r dotenv/config"
fi

# Frontend Client
pm2 describe mbk-client > /dev/null
if [ $? -eq 0 ]; then
    echo "Reloading frontend (mbk-client)..."
    pm2 reload mbk-client
else
    echo "Starting frontend (mbk-client)..."
    # Runs standard next start on default port 3000
    pm2 start npm --name "mbk-client" --cwd M-client -- run start
fi

# Save PM2 state
pm2 save

echo "✅ VPS Deployment complete!"
pm2 status
