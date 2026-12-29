# MeshAI

MeshAI is a full-stack AI assistant where users upload documents to a personal knowledge base and ask questions about them through chat. It retrieves relevant document content to ground AI responses.

**Live:** [https://project2tripleten.csproject.org](https://project2tripleten.csproject.org)

## Tech stack

- React
- TypeScript
- Express
- MongoDB
- Docker
- Caddy
- AWS EC2
- GitHub Actions

## Getting started

Prerequisites: Git, Node.js 22 or later, and Docker with Docker Compose.

1. Clone the repository and change into its root directory.
2. Install dependencies:

   ```sh
   npm run install:all
   ```

3. Create the root environment file from the example and fill in the required values:

   ```sh
   cp .env.example .env
   ```

   In PowerShell, use `Copy-Item .env.example .env`. Set `SITE_ADDRESS=localhost` for the local Docker stack.

### Run the full stack with Docker

```sh
docker compose up --build
```

Open `https://localhost`. The local Caddy certificate may prompt a browser security warning.

### Run the development servers

The backend loads its environment from `server/.env`. Copy the example there as well, then set `MONGO_URI=mongodb://localhost:27017/meshai` and provide the required secrets:

```sh
cp .env.example server/.env
docker compose up -d mongo
npm run dev
```

In PowerShell, use `Copy-Item .env.example server/.env` for the copy step. The Vite frontend is served at `http://localhost:5173`.

## Environment variables

| Variable | Description |
| --- | --- |
| `MONGO_URI` | MongoDB connection string. Use `mongodb://localhost:27017/meshai` for local development; Compose configures the backend to use its MongoDB service. |
| `JWT_SECRET` | Secret used to sign and verify authentication tokens. Use a strong, unique value. |
| `NEBIUS_API_KEY` | API key used to access the Nebius AI service. |
| `SITE_ADDRESS` | Hostname Caddy serves, without an `https://` prefix. Use `localhost` locally or `project2tripleten.csproject.org` in production. |
| `NODE_ENV` | Runtime environment; set to `production` for production logging and authentication rate limits. Compose sets this automatically. |
| `PORT` | Backend HTTP port; optional and defaults to `3000`. |
