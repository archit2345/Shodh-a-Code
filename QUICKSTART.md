# 🚀 Quick Start Guide

Get Shodh-a-Code running on your system in minutes!

## 🎯 Choose Your Setup Method

### Option 1: Automated Setup (Recommended)
Run the setup script for your operating system:

**Windows:**
```cmd
setup-windows.bat
```

**Unix/Linux/macOS:**
```bash
chmod +x setup-unix.sh
./setup-unix.sh
```

### Option 2: Local Development
If you prefer to run the backend and frontend locally (only database in Docker):

**Windows:**
```cmd
setup-local.bat
```

**Unix/Linux/macOS:**
```bash
chmod +x setup-local.sh
./setup-local.sh
```

## ✅ What You Need

Before starting, make sure you have:

- **Docker Desktop** installed and running
- **Node.js 18+** installed
- **4GB+ RAM** available
- **10GB free storage**

## 🔍 Check Your System

Run this command to verify everything is ready:

```bash
npm run setup:check
```

## 🚀 Start the Application

### Full Docker Setup
```bash
npm start
```

### Local Development
```bash
npm run dev
```

## 📱 Access Your Application

Once running, you can access:

- **Frontend**: http://localhost:3000
- **Backend API**: http://localhost:3001
- **API Documentation**: http://localhost:3001/api

## 🔧 Common Commands

```bash
# Start services
npm start

# Stop services
npm run stop

# View logs
npm run logs

# Reset database
npm run db:migrate

# Seed with sample data
npm run db:seed
```

## 🆘 Need Help?

1. **Check requirements**: `npm run setup:check`
2. **View logs**: `npm run logs`
3. **Restart services**: `npm run stop && npm start`
4. **Clean install**: `npm run clean && npm run setup`

## 🎉 You're Ready!

Your Shodh-a-Code platform is now running! Start creating contests and coding problems.

---

**Happy Coding! 🏆**
