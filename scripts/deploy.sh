#!/bin/bash

# Deployment script for MBK Carrierz Portal (PULL version)
# Run this on the VPS after pushing images from local.

echo "🚀 Starting MBK Carrierz Deployment (Optimized Pull)..."

# 1. Check if .env.production exists
if [ ! -f .env.production ]; then
    echo "❌ Error: .env.production file not found!"
    echo "Please create a .env.production file on your VPS."
    exit 1
fi

# 2. Pull the latest images from Docker Hub
echo "📥 Pulling latest images from Docker Hub..."
docker compose -f docker-compose.prod.yml pull

# 3. Restart containers with the new images
echo "🔄 Restarting containers..."
docker compose -f docker-compose.prod.yml up -d

# 4. Cleanup
echo "🧹 Cleaning up old unused images..."
docker image prune -f

echo "✅ Update complete!"
echo "Check status: docker compose -f docker-compose.prod.yml ps"
