# Monitoring Your Server Workflow

This guide explains how to check the state of your MBK Carrierz platform on your Hostinger VPS and identify any "delays".

## 🛠️ The Diagnostic Tool
We have provided a script in `infra/check-server.sh`. Upload this to your VPS and run it to get a snapshot of everything:

```bash
# How to run on VPS:
chmod +x check-server.sh
./check-server.sh
```

## 🔍 Identifying Bottlenecks

### 1. The "Pull" Delay (Deployment)
If the delay happens when you try to update the site:
- **Check Docker Hub**: Ensure your images are fully uploaded.
- **Check Bandwidth**: Hostinger VPS might have local network congestion during large pulls.
- **Tip**: Our "Nano" Dockerfile (Alpine) will make this pull much faster!

### 2. The "Startup" Delay (Container Up)
If the containers take a long time to start:
- **Check MongoDB**: If Mongo is slow to initialize, the Backend will wait.
- **Check `docker-compose logs -f`**: Watch live for any hanging processes.

### 3. The "Response" Delay (Live Site)
If clicking buttons is slow:
- **Check /api/health**: Run `curl http://localhost:5000/api/health`. If `uptime` is high but `database` is "disconnected", check your `MONGO_URI`.
- **Check Memory**: If `heapUsed` is close to the VPS limit, Node.js will slow down due to Garbage Collection.

## 📜 Key Commands to Remember

| Goal | Command |
| :--- | :--- |
| **See Live Logs** | `docker compose logs -f --tail 100` |
| **Restart Services** | `docker compose -f docker-compose.prod.yml up -d --build` |
| **Check Active Connections** | `netstat -tulnp` |
| **Monitor CPU/RAM** | `htop` (if installed) or `top` |

> [!TIP]
> Always check the **Nginx logs** (usually at `/var/log/nginx/error.log`) if you are seeing 502 Bad Gateway errors; these are often caused by the Docker container crashing or timing out.
