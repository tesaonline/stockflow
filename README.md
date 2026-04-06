# StockFlow — Inventory Planner

A professional inventory tracking and demand forecasting tool for product-based businesses. Built with React + TypeScript, deployable to Vercel in minutes — no backend required.

---

## ✨ Features

| Module | What it does |
|---|---|
| **Dashboard** | Live inventory summary, days-of-stock (DOS) alerts, per-warehouse breakdown |
| **PO List** | Track all purchase orders — status, ETA, quantities, unit pricing |
| **Shipping Board** | Container-level shipment tracking with ETD/ETA and freight payment status |
| **Forecasting** | Day-by-day inventory projection with reorder signal calendar |
| **Suggested Orders** | Auto-calculates how many units to order based on velocity & lead times |
| **Monthly Velocity** | Edit your sales velocity per product per month to tune forecasts |
| **PO Payments** | Multi-vendor payment schedules with paid/unpaid tracking |
| **Reports** | Change log, version notes, JSON export/import |

---

## 🚀 Quick Deploy (Vercel)

### Prerequisites
- [Node.js 18+](https://nodejs.org)
- [Git](https://git-scm.com)
- A free [GitHub](https://github.com) account
- A free [Vercel](https://vercel.com) account

### Steps

**1. Clone or download this repository**
```bash
git clone https://github.com/YOUR_USERNAME/stockflow.git
cd stockflow
```

**2. Install dependencies**
```bash
npm install
```

**3. Run locally to test**
```bash
npm run dev
# Open http://localhost:5173
```

**4. Push to GitHub**
```bash
git init
git add .
git commit -m "Initial StockFlow deployment"
git remote add origin https://github.com/YOUR_USERNAME/stockflow.git
git push -u origin main
```

**5. Deploy on Vercel**
1. Go to [vercel.com](https://vercel.com) → New Project
2. Import your GitHub repo
3. Framework: **Vite** (auto-detected)
4. Build Command: `npm run build`
5. Output Directory: `dist`
6. Click **Deploy** ✅

---

## 🔧 Customizing Your Data

### Replace demo data with your own
1. Open the app in your browser
2. Navigate through each tab and enter your real products, POs, and shipments
3. Go to **Reports → Export JSON**
4. Open `src/App.tsx`, find the `LATEST_EXPORT` constant near the top
5. Replace the entire object with your exported JSON
6. Commit and push → Vercel auto-redeploys

### Rename warehouses
Go to **Dashboard → Warehouse Settings** and rename "EFC" / "WFC" to match your fulfillment center names (e.g., "BNA7", "LGB8", etc.)

---

## 💾 Data Storage

This app stores all data **in-browser localStorage** — no database required. The `LATEST_EXPORT` constant in `App.tsx` is the "seed" data that loads fresh on any new device or cleared browser.

**Best practice:** Export your JSON weekly and update `LATEST_EXPORT` in the code to keep your deployed version in sync.

---

## 🛠 Tech Stack

- **React 18** + TypeScript
- **Chart.js** — forecasting charts
- **Vite** — build tool
- **Vercel** — hosting (free tier works great)

---

## 📄 License

MIT — free to use and modify for your business.
