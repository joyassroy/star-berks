# star-berks

Mobile-first green energy web application built with **Next.js 15 (App Router)**, **Tailwind CSS v4**, and **SQLite (`node:sqlite`)**.

## Features
- Phone + password authentication (`+880`) with `scrypt` password hashing & HTTP-only sessions
- Home dashboard with live balance, recharge total, total income, quick actions, and energy categories
- Daily **Start power** earning task
- **Equipment** VIP upgrade plans (`Vip 1` – `Vip 4`)
- **Deposit** (`Nagad`, `bKash`, `USDT` with live `1 USD = 127 BDT` conversion) & Deposit History
- **Wallet** one-time E-Wallet binding (`Nagad`, `bKash`, `USDT TRC-20 / BEP-20`)
- **Withdraw** with min/max limits, 15% fee calculation, withdrawal password verification & Withdrawal History
- Account tools: Invite Friend & referral link, My Team, Records, Gift code redemption (`WELCOME50`, `JEXO100`, `GREEN25`), Language switcher (`English` / `বাংলা`), Notices, Support, and FAQ

## Run Locally
```bash
npm install
npm run dev
```

Open `http://localhost:3000` in your browser.
SQLite database (`data/app.db`) is created and seeded automatically on first run.

## Demo Account
- **Phone:** `01783148871`
- **Login Password:** `password123`
- **Withdrawal Password:** `123456`
