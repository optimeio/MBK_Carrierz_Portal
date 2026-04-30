#!/bin/bash

# MBK Carrierz - Server Diagnostic Script
# Use this script on your VPS to check the health of all workflows.

echo "=========================================="
echo "   MBK CARRIERZ - SERVER DIAGNOSTICS      "
echo "=========================================="
date
echo ""

# 1. Check Docker Containers
echo "--- Docker Containers Status ---"
docker ps --format "table {{.Names}}\t{{.Status}}\t{{.Ports}}"
echo ""

# 2. Check Resource Usage
echo "--- Resource Usage (Stats) ---"
docker stats --no-stream --format "table {{.Name}}\t{{.CPUPerc}}\t{{.MemUsage}}\t{{.NetIO}}"
echo ""

# 3. Check App Logs (Server)
echo "--- Last 20 Lines of Server Logs ---"
docker logs --tail 20 mbkcarrierz_server_prod || echo "Server container not found."
echo ""

# 4. Check App Logs (Client)
echo "--- Last 20 Lines of Client Logs ---"
docker logs --tail 20 mbkcarrierz_client_prod || echo "Client container not found."
echo ""

# 5. Check API Connectivity
echo "--- API Health Check ---"
curl -s http://localhost:5000/api/health | python3 -m json.tool || echo "Could not reach API on port 5000."
echo ""

# 6. Check Disk Space
echo "--- System Disk Space ---"
df -h | grep '^/dev/'
echo ""

echo "=========================================="
echo "   DIAGNOSTICS COMPLETE                   "
echo "=========================================="
