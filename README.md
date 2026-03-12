# 🚀 acfextv2 | Next.js Enterprise Core
![Azure](https://img.shields.io/badge/azure-%230072C6.svg?style=for-the-badge&logo=microsoftazure&logoColor=white)
![Entra ID](https://img.shields.io/badge/Microsoft_Entra_ID-0078D4?style=for-the-badge&logo=microsoft&logoColor=white)
![NodeJS](https://img.shields.io/badge/node.js-6DA55F?style=for-the-badge&logo=node.js&logoColor=white)
![Next JS](https://img.shields.io/badge/Next-black?style=for-the-badge&logo=next.js&logoColor=white)
![TypeScript](https://img.shields.io/badge/typescript-%23007ACC.svg?style=for-the-badge&logo=typescript&logoColor=white)
![React](https://img.shields.io/badge/react-%2320232a.svg?style=for-the-badge&logo=react&logoColor=%2361DAFB)
![Docker](https://img.shields.io/badge/docker-%230db7ed.svg?style=for-the-badge&logo=docker&logoColor=white)
![PowerShell](https://img.shields.io/badge/PowerShell-%235391FE.svg?style=for-the-badge&logo=powershell&logoColor=white)
![Bash Script](https://img.shields.io/badge/bash_script-%23121011.svg?style=for-the-badge&logo=gnu-bash&logoColor=white)
![ESLint](https://img.shields.io/badge/ESLint-4B3263?style=for-the-badge&logo=eslint&logoColor=white)




A high-performance extension for Automate Control platform built with **Next.js 15**, **HeroUI (v2)**, and **Azure MSAL**. Designed for systematic scalability and enterprise-grade deployment.

---

## 🎨 Professional Standard & Architecture

> [!IMPORTANT]
> **Priority Rule:** In this project, `NEXT_PUBLIC_` environment variables are baked into the client-side bundle at build time. They **TAKE PRECEDENCE** over Azure App Service "App Settings" for client-side logic. Ensure your `.env.prod` is accurate before running the build script.

---

## 🛠️ Local Development Setup

### 1. Prerequisites

* **Node.js**: v20+
* **Package Manager**: `pnpm` (v10+ required)
* **Azure CLI**: For ACR & DB authentication.

### 2. Installation

```bash
# Clone the repository
git clone <repo-url>
cd acfextv2

# Install dependencies with strict lockfile
pnpm install

# Development
pnpm run dev

```
## ⚙️ Environment Configuration

To protect sensitive infrastructure, real values are stored in a private `.env.prod` or Azure App Settings. Use the following schema to prepare your environment:

### 🟦 CYAN: CLIENT CONFIG (`.env.local` / `.env.prod`)
> **Note:** These are baked into the JS bundle at build time. 
> Priority: Local `.env` > Azure AppSettings.

| Variable | Description | Example / Format |
| :--- | :--- | :--- |
| `NEXT_PUBLIC_BG_IMAGE_DARK` | Dark mode background URL | `Suggest 4K image URL` |
| `NEXT_PUBLIC_BG_IMAGE_LIGHT` | Light mode background URL | `Suggest 4K image URL` |
| `NEXT_PUBLIC_TENANT_ID` | Microsoft Entra Tenant ID | `UUID` |
| `NEXT_PUBLIC_CLIENTAPP_CLIENT_ID` | App Registration Client ID | `UUID` |
| `NEXT_PUBLIC_CLIENT_LOOPBACK_URL` | Redirect URI for MSAL | `https://<your-app>.azurewebsites.net` |

### 🟪 VIOLET: SERVER SECRETS (Runtime Only)
> **Warning:** NEVER commit real values for these to Git. Use Azure Key Vault or App Service Environment Variables.

* `AZURE_SQL_SERVER`: The FQDN of your Azure SQL instance.
* `AZURE_SQL_DATABASE`: Target database name.
* `HARDTOKEN`: Secure integration token for internal API validation.
* `BASE_QUERY_STATEMENT`: (Optional) Default SQL execution context.

---

## 🚀 Deployment (Azure Container Registry)

We use a systematic PowerShell script for deployment to ensure **zero-downtime** risk and clean local environments.

> [!TIP]
> **Mint Note:** Our build script handles `az login` and `az acr login` automatically with error catching. You don't need to log in manually before starting.

### Deployment Workflow

Run the deployment script located in `/scripts/deploy.ps1`:

```powershell
./scripts/deploy.ps1

```

**What the script does:**

1. **Validates Session**: Checks if your Azure account is active.
2. **ACR Auth**: Authenticates Docker with `acfextension.azurecr.io`.
3. **UTC Tagging**: Generates a globalized tag (e.g., `build-2026.03.05-0954`).
4. **Safe Push**: Builds the `linux/amd64` image and pushes it.
5. **Rotation**: Keeps the **3 latest images** and safely prunes the rest.

---

## 🧹 Maintenance & Safety

### Image Rotation Policy

To prevent disk bloat on your workstation and ACR, the system follows a **N-3 Retention Policy**:

* **Active**: 1 Latest Build.
* **Rollback**: 2 Previous Builds.
* **Pruned**: Everything else.

> [!WARNING]
> **Amber Warning:** The cleanup logic checks for active containers using `ancestor` filtering. If an image is being deleted, the script will **Force Stop** and **Remove** the associated container. Save your work before deploying!

### Systematic Linting

Before pushing, always run the linter to maintain "MUI-grade" code quality:

```bash
pnpm run lint

```

*Note: We use an override for `@eslint/eslintrc: 3.2.0` to ensure stability with ESLint 9.*

---

## 🍱 Tech Stack Detail

| Component | Technology |
| --- | --- |
| **Framework** | Next.js 15 (App Router) |
| **Styling** | Tailwind CSS 4 + HeroUI |
| **Data Fetching** | TanStack Query v5 |
| **Auth** | MSAL React + Azure Identity |
| **Database** | MSSQL (Azure SQL) |
| **Icons** | Lucide React |

---

**Built with ❤️ by [`Migthy-Duck 💛⚡🦆`](https://github.com/mightyy-duck) | Version 2.0.1**