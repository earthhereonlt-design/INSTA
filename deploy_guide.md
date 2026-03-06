# 🚀 Deploying InstaCity to Render.com (Python + React Hybrid)

We have switched to a **Python/Flask + React** architecture. This allows us to use **Instaloader**, **ScraperAPI**, and **Gemini AI Search** for the ultimate scraping reliability.

---

## 🛠️ How to Deploy (The Reliable Way)

The most reliable way to deploy this hybrid app is using **Docker**. This ensures both Python and Node.js are correctly configured.

1.  **Go to Render Dashboard**: [dashboard.render.com](https://dashboard.render.com)
2.  **Click "New +"** -> **"Web Service"**.
3.  **Connect your GitHub Repository**.
4.  **Settings**:
    *   **Runtime**: `Docker`
    *   **Build Command**: (Render handles this automatically via the `Dockerfile`)
    *   **Start Command**: (Render handles this automatically via the `Dockerfile`)
5.  **Environment Variables**:
    *   Add `GEMINI_API_KEY`: Your Google Gemini API Key.
    *   Add `SCRAPER_API_KEY`: Your ScraperAPI Key (e.g., `cd3bdcff939e0251440edcc4b68c853d`).
    *   Add `NODE_ENV`: `production`
6.  **Click "Deploy Web Service"**.

---

## 🆘 Troubleshooting: "open Dockerfile: no such file or directory"

If you see this error on Render, it means Render cannot find the `Dockerfile` in your repository. Check these 3 things:

1.  **File Name**: Ensure the file is named exactly `Dockerfile` (capital **D**, no extension).
2.  **File Location**: The `Dockerfile` must be in the **root directory** of your repository (not inside the `backend/` folder).
3.  **Git Commit**: Ensure you have actually committed and pushed the `Dockerfile` to GitHub. Run these commands:
    ```bash
    git add Dockerfile .dockerignore
    git commit -m "Add Dockerfile"
    git push origin main
    ```
4.  **Render Settings**: In Render, make sure the **"Root Directory"** field is empty (or set to `.`) and the **"Dockerfile Path"** is set to `./Dockerfile`.

---

## 🏗️ Alternative (Manual Python Setup)

If you don't want to use Docker, you can use Render's **Python** runtime, but you must build the React frontend locally first:

1.  **Build Locally**: Run `npm install && npm run build` on your computer.
2.  **Push `dist/`**: Make sure the `dist` folder is committed to your GitHub repo (remove it from `.gitignore`).
3.  **Render Settings**:
    *   **Runtime**: `Python`
    *   **Build Command**: `pip install -r backend/requirements.txt`
    *   **Start Command**: `python backend/main.py`
4.  **Environment Variables**:
    *   Add `GEMINI_API_KEY`: Your Google Gemini API Key.

---

## ✨ Why this is better:
*   **Hybrid Power**: Uses Gemini AI for fast landing page data and Instaloader for deep user searches.
*   **No Blocking**: If Instagram blocks the scraper, the app automatically falls back to AI Search.
*   **Private Accounts**: If you upload a `session` file to the `backend/` folder, you can even access private accounts.

---

## 📂 What I've Updated:
1.  **`backend/main.py`**: The new hybrid Python server.
2.  **`Dockerfile`**: A production-ready container for Render.
3.  **`App.tsx`**: Updated to call the Python API.
