# Health Monitor Backend

This repository contains the backend for a simple health monitoring system (Heart Rate, Blood Pressure, SpO2) built with Node.js, Express, and MongoDB. It also includes an alerts endpoint that can send email (SMTP) and WhatsApp (Twilio) notifications when vitals cross thresholds.

## Setup

1. Install dependencies:

```bash
cd /Users/vijeyroshan/Desktop/Health_App/health-monitor-backend
npm install
```

2. Create a `.env` file based on `.env.example` and fill in your credentials (don't commit `.env`):

- `MONGO_URI` — MongoDB connection string
- `SENDER_EMAIL` / `EMAIL_PASSWORD` — SMTP sender (Gmail App Password recommended)
- `RECEIVER_EMAIL` — recipient email
- `TWILIO_ACCOUNT_SID`, `TWILIO_AUTH_TOKEN`, `TWILIO_WHATSAPP`, `RECEIVER_WHATSAPP` — Twilio WhatsApp settings

3. Start server (dev):

```bash
npm run dev
```

## Alerts endpoint

POST /api/alerts

Request body (JSON):

```json
{
  "HR": 130,
  "BP_sys": 150,
  "BP_dia": 95,
  "SpO2": 88,
  "location_link": "https://maps.google.com/?q=12.9716,77.5946"
}
```

If thresholds are crossed (HR < 50 or HR > 120 or BP_sys > 140 or BP_dia > 90 or SpO2 < 90), the server will attempt to send an email and a WhatsApp message and return a JSON result indicating success or error for each channel.

## Notes

- No credentials are stored in source. Use `.env` for secrets.
- Consider adding authentication and rate-limiting to `/api/alerts` before exposing it publicly.
