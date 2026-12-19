# NexaStore Docker + Render CI/CD

## Architecture

Browser  
→ Frontend Docker image (Nginx on Render)  
→ NestJS Backend Docker image (Render)  
→ Prisma ORM  
→ Supabase PostgreSQL

GitHub push to `main`  
→ GitHub Actions CI  
→ NestJS compile check  
→ Docker image builds  
→ images pushed to GitHub Container Registry (GHCR)  
→ Render deploy hooks  
→ updated live services

## 1. Local Docker test

Make sure `backend/.env` already contains your Supabase `DATABASE_URL` and `DIRECT_URL`.

From the repository root:

```powershell
docker compose up --build
```

Open:

```text
http://localhost:8080
```

Backend health check:

```text
http://localhost:3000/health
```

Stop:

```powershell
docker compose down
```

## 2. Push this version to GitHub

```powershell
git add .
git commit -m "Add Docker deployment and CI CD pipeline"
git push
```

The workflow `.github/workflows/cicd.yml` runs automatically.

## 3. GHCR images

The pipeline publishes:

```text
ghcr.io/naz21saba/nexastore-backend:latest
ghcr.io/naz21saba/nexastore-frontend:latest
```

After the first successful workflow, open both packages on GitHub and set their visibility to **Public** so Render can pull them without registry credentials.

## 4. First Render deployment

Create TWO Render **Web Services** using **Existing Image**.

### Backend service

Image:

```text
ghcr.io/naz21saba/nexastore-backend:latest
```

Choose **Free**.

Environment variables:

```text
DATABASE_URL = your existing Supabase Transaction Pooler URL
DIRECT_URL   = your existing Supabase Session Pooler URL
NODE_ENV     = production
```

Do not add your database URLs to GitHub.

Health check path:

```text
/health
```

Do not manually set `PORT`; Render provides it automatically.

After deployment, copy the backend URL, for example:

```text
https://nexastore-api-xxxx.onrender.com
```

### Frontend service

Image:

```text
ghcr.io/naz21saba/nexastore-frontend:latest
```

Choose **Free**.

Environment variable:

```text
API_URL = https://YOUR-BACKEND-SERVICE.onrender.com
```

Do not add a trailing `/`.

Deploy and open the frontend `.onrender.com` URL.

## 5. Turn on automatic CD

For each Render service:

1. Open the service.
2. Open **Settings**.
3. Find **Deploy Hook**.
4. Copy the secret hook URL.

In GitHub open:

`Repository → Settings → Secrets and variables → Actions`

Create these two repository secrets:

```text
RENDER_BACKEND_DEPLOY_HOOK
RENDER_FRONTEND_DEPLOY_HOOK
```

Paste the matching Render deploy hook into each secret.

After this, every push to `main` automatically:

1. installs backend dependencies;
2. generates Prisma Client;
3. compiles NestJS;
4. builds both Docker images;
5. pushes both images to GHCR;
6. calls the backend Render deploy hook;
7. calls the frontend Render deploy hook.

Pull requests run CI checks but do not publish or deploy.

## 6. Viva summary

**Docker:** packages frontend and backend with their runtime dependencies.

**Docker Compose:** runs both containers together locally.

**CI:** GitHub Actions validates the NestJS build and both Docker images.

**CD:** after a successful `main` build, GitHub Actions publishes the images and triggers Render deployments.

**Supabase:** remains the hosted PostgreSQL database.

**Prisma:** remains the ORM between NestJS and Supabase.
