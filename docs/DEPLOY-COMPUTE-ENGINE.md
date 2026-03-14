# Deploy to Google Cloud Compute Engine

This guide deploys the inventory-management app (frontend + backend + PostgreSQL) on a single **Google Cloud Compute Engine** VM using Docker Compose.

## Prerequisites

- [Google Cloud SDK (gcloud)](https://cloud.google.com/sdk/docs/install) installed and logged in
- A GCP project with billing enabled

## 1. Create the VM

```bash
# Set your project and region
export PROJECT_ID=your-gcp-project-id
export REGION=us-central1
export ZONE=${REGION}-a
export VM_NAME=inventory-app

gcloud config set project $PROJECT_ID

# Create a small VM (e2-small is enough for light traffic; use e2-medium for more)
gcloud compute instances create $VM_NAME \
  --zone=$ZONE \
  --machine-type=e2-small \
  --image-family=ubuntu-2204-lts \
  --image-project=ubuntu-os-cloud \
  --boot-disk-size=20GB \
  --tags=http-server
```

## 2. Open HTTP traffic

```bash
# Allow HTTP (port 80) from the internet
gcloud compute firewall-rules create allow-http \
  --allow=tcp:80 \
  --target-tags=http-server \
  --source-ranges=0.0.0.0/0
```

## 3. SSH into the VM and install Docker

```bash
gcloud compute ssh $VM_NAME --zone=$ZONE
```

On the VM:

```bash
# Install Docker (Ubuntu 22.04)
sudo apt-get update
sudo apt-get install -y ca-certificates curl
sudo install -m 0755 -d /etc/apt/keyrings
sudo curl -fsSL https://download.docker.com/linux/ubuntu/gpg -o /etc/apt/keyrings/docker.asc
sudo chmod a+r /etc/apt/keyrings/docker.asc
echo "deb [arch=$(dpkg --print-architecture) signed-by=/etc/apt/keyrings/docker.asc] https://download.docker.com/linux/ubuntu $(. /etc/os-release && echo "$VERSION_CODENAME") stable" | sudo tee /etc/apt/sources.list.d/docker.list > /dev/null
sudo apt-get update
sudo apt-get install -y docker-ce docker-ce-cli containerd.io docker-compose-plugin

# Allow your user to run Docker without sudo (optional)
sudo usermod -aG docker $USER
# Log out and back in for the group to take effect, or run: newgrp docker
```

## 4. Deploy the application

**Option A: Clone from Git on the VM**

```bash
# Clone your repo (replace with your repo URL)
git clone https://github.com/your-org/inventory-management.git
cd inventory-management
```

**Option B: Copy files from your machine**

From your local machine:

```bash
# From the project root
gcloud compute scp --zone=$ZONE --recurse \
  . ${VM_NAME}:~/inventory-management --exclude="node_modules" --exclude=".git"
```

Then on the VM:

```bash
cd ~/inventory-management
```

**Configure and start:**

```bash
# Create production env from template
cp .env.production.example .env
nano .env   # Set strong POSTGRES_PASSWORD and JWT_SECRET

# Build and run (from project root)
docker compose --env-file .env -f docker/docker-compose.yml -f docker/docker-compose.prod.yml up -d --build
```

## 5. Verify

- Get the VM’s external IP: **Compute Engine → VM instances → External IP**
- Open `http://<EXTERNAL_IP)` in a browser. You should see the app.
- Default seed users: `admin@example.com` / `admin123`, `employee@example.com` / `emp123` (change or disable in production.)

## 6. Optional: Start on boot

To start the stack after a reboot, you can use a systemd service or a simple script.

Create a startup script on the VM:

```bash
sudo tee /etc/systemd/system/inventory-app.service << 'EOF'
[Unit]
Description=Inventory Management App
After=docker.service
Requires=docker.service

[Service]
Type=oneshot
RemainAfterExit=yes
WorkingDirectory=/home/YOUR_USER/inventory-management
ExecStart=/usr/bin/docker compose --env-file .env -f docker/docker-compose.yml -f docker/docker-compose.prod.yml up -d
ExecStop=/usr/bin/docker compose -f docker/docker-compose.yml -f docker/docker-compose.prod.yml down
User=YOUR_USER

[Install]
WantedBy=multi-user.target
EOF
```

Replace `YOUR_USER` with your SSH username (e.g. from `whoami`). Then:

```bash
sudo systemctl daemon-reload
sudo systemctl enable inventory-app.service
sudo systemctl start inventory-app.service
```

## 7. HTTPS (recommended for production)

For HTTPS you can:

1. Put a reverse proxy (e.g. **Caddy** or **Nginx**) in front of the app and use **Let’s Encrypt**.
2. Use **Google Cloud Load Balancing** with a managed SSL certificate and forward traffic to the VM.

## Summary

| Step | Action |
|------|--------|
| 1 | Create a GCE VM (e.g. e2-small, Ubuntu 22.04) |
| 2 | Open firewall for `tcp:80` |
| 3 | SSH in and install Docker + Compose |
| 4 | Clone/copy app, copy `.env.production.example` to `.env`, set secrets |
| 5 | Run `docker compose --env-file .env -f docker/docker-compose.yml -f docker/docker-compose.prod.yml up -d --build` |
| 6 | Open `http://<EXTERNAL_IP>` |

For other clouds (e.g. **AWS EC2**, **Azure VM**), use the same VM + Docker steps; only the creation and firewall commands differ.
