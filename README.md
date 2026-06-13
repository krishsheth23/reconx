# ReconX: Automated Asset Discovery & Reconnaissance Dashboard

ReconX is a production-grade attack surface management and asset discovery dashboard designed for security researchers, bug bounty hunters, and organizations to map, profile, and monitor their internet-facing resources.

```
                    _____                      __   __
                   |  __ \                     \ \ / /
                   | |__) |___  ___ ___  _ __   \ V / 
                   |  _  // _ \/ __/ _ \| '_ \   > <  
                   | | \ \  __/ (_| (_) | | | | / . \ 
                   |_|  \_\___|\___\___/|_| |_|/_/ \_\
                   
                 [ Attack Surface Mapping Operations ]
```

---

## 🚀 Key Features

1. **User Authentication & RBAC**: Secure JWT-based session tokens and API key rotation for automated scanning configurations.
2. **Scoping Verification Engine**: Scan controls enforce target ownership verification via DNS TXT entries or HTTP `.well-known` file challenge challenges prior to scan execution.
3. **Subdomain Enumeration Engine**: Synthesizes passive cert log lookups (crt.sh API) and active dictionary brute forcing.
4. **DNS Intelligence Module**: Resolves complex DNS chains (A, AAAA, MX, CNAME, TXT, NS) and highlights common security misconfigurations (like missing anti-spoofing policies).
5. **Technology Profiling Engine**: Inspects HTTP responses, cookies, and headers to index runtime stacks (React, Next.js, Nginx, Cloudflare).
6. **Port & Service discovery**: Scans target host IP addresses for exposed ports and services using non-blocking socket checks.
7. **Interactive Topology Graph**: Render and navigate assets visually using a custom HTML5 canvas graph.

---

## 🛠️ System Architecture

ReconX uses a modern decoupled architecture:
* **Frontend UI**: Next.js 15, Tailwind CSS, Lucide icons, and Canvas Topology rendering.
* **Backend API**: Node.js, Express, TypeScript, and Prisma.
* **Scan Runner**: Non-blocking background worker queue (supporting BullMQ/Redis in production and direct async worker fallback for local execution).

---

## ⚙️ Quick Start Installation

ReconX supports running either directly in containers or locally for development.

### Method 1: Docker Compose (Production Setup)
To build and spin up the entire cluster (PostgreSQL, Redis, Express, Next.js Frontend) in one command:
```bash
docker compose up --build
```
* **Frontend Dashboard**: `http://localhost:3000`
* **Backend REST API**: `http://localhost:5001`

---

### Method 2: Local Run (Development Setup)

#### 1. Setup Backend
1. Go to the `backend` directory:
   ```bash
   cd backend
   ```
2. Install npm packages:
   ```bash
   npm install
   ```
3. Initialize the Prisma database client:
   ```bash
   npx prisma generate
   ```
4. Start the server:
   ```bash
   npm run start
   ```

#### 2. Setup Frontend
1. Open a new terminal and go to the `frontend` directory:
   ```bash
   cd frontend
   ```
2. Install packages:
   ```bash
   npm install
   ```
3. Start the Next.js development server:
   ```bash
   npm run dev
   ```
4. Open your browser and navigate to `http://localhost:3000`.

---

## 🛡️ Target Scoping Challenge Flow

To verify domain ownership, follow these steps in the modal:
1. Register target domain (e.g. `example.com`).
2. Add a DNS TXT record containing:
   * **Host**: `_reconx.example.com`
   * **Value**: `reconx-verification=<verification_token>`
3. Click "Verify Challenge". The background service queries target DNS servers to approve scan capabilities.

---

## 📖 API Endpoints

| Method | Endpoint | Description | Auth Required |
| :--- | :--- | :--- | :--- |
| **POST** | `/api/auth/register` | Register a new security analyst | No |
| **POST** | `/api/auth/login` | Login and retrieve JWT token | No |
| **GET** | `/api/auth/profile` | Retrieve user profile & current API keys | Yes |
| **POST** | `/api/projects` | Create a scoping project | Yes |
| **POST** | `/api/domains` | Register a new scoping target domain | Yes |
| **POST** | `/api/domains/:id/verify` | Verify domain challenge text | Yes |
| **POST** | `/api/scans/trigger` | Queue asset scanning job | Yes |
| **GET** | `/api/reports/export` | Download CSV or JSON report metrics | Yes |

---

## 👨‍💻 Portfolio Showcase

ReconX is designed as a portfolio item. If you are showcasing this project, highlight:
* **Decoupled Architecture**: Clean division of backend API, background workers, and responsive SOC dashboards.
* **Domain Ownership Safety Guard**: Practical showcase of security policies preventing unauthorized asset scanning.
* **Canvas Render Performance**: Efficient custom render engine handling high-density network layouts.
