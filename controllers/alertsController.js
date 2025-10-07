const nodemailer = require('nodemailer');
const { Client } = require('twilio');

// Read configuration from env
const SMTP_HOST = process.env.SMTP_HOST || 'smtp.gmail.com';
const SMTP_PORT = process.env.SMTP_PORT ? Number(process.env.SMTP_PORT) : 587;
const SENDER_EMAIL = process.env.SENDER_EMAIL;
const EMAIL_PASSWORD = process.env.EMAIL_PASSWORD; // App password or SMTP password

const RECEIVER_EMAIL = process.env.RECEIVER_EMAIL;
const RECEIVER_WHATSAPP = process.env.RECEIVER_WHATSAPP; // e.g. +9190...

const TWILIO_ACCOUNT_SID = process.env.TWILIO_ACCOUNT_SID;
const TWILIO_AUTH_TOKEN = process.env.TWILIO_AUTH_TOKEN;
const TWILIO_WHATSAPP = process.env.TWILIO_WHATSAPP; // e.g. +1415...

function buildMessageBody(vitals, location_link) {
  return `\n🚨 Emergency Alert 🚨\nAbnormal Vitals Detected:\n\n❤️ Heart Rate: ${vitals.HR} bpm\n💉 Blood Pressure: ${vitals.BP_sys}/${vitals.BP_dia} mmHg\n🫁 SpO₂: ${vitals.SpO2} %\n\n📍 Location: ${location_link}\n`;
}

async function sendEmailAlert(vitals, location_link) {
  if (!SENDER_EMAIL || !EMAIL_PASSWORD || !RECEIVER_EMAIL) {
    throw new Error('Email environment variables not configured');
  }

  const transporter = nodemailer.createTransport({
    host: SMTP_HOST,
    port: SMTP_PORT,
    secure: SMTP_PORT === 465, // true for 465, false for other ports
    auth: {
      user: SENDER_EMAIL,
      pass: EMAIL_PASSWORD
    }
  });

  const body = `Dear Caregiver,\n\nAbnormal vitals detected for the patient.\n\nHeart Rate: ${vitals.HR} bpm\nBlood Pressure: ${vitals.BP_sys}/${vitals.BP_dia} mmHg\nSpO₂: ${vitals.SpO2} %\n\nPatient Location: ${location_link}\n\nPlease check immediately!\n`;

  const mailOptions = {
    from: SENDER_EMAIL,
    to: RECEIVER_EMAIL,
    subject: '🚨 Emergency Health Alert!',
    text: body
  };

  await transporter.sendMail(mailOptions);
}

async function sendWhatsAppAlert(vitals, location_link) {
  if (!TWILIO_ACCOUNT_SID || !TWILIO_AUTH_TOKEN || !TWILIO_WHATSAPP || !RECEIVER_WHATSAPP) {
    throw new Error('Twilio environment variables not configured');
  }

  const client = new Client(TWILIO_ACCOUNT_SID, TWILIO_AUTH_TOKEN);
  const body = buildMessageBody(vitals, location_link);

  await client.messages.create({
    body,
    from: `whatsapp:${TWILIO_WHATSAPP}`,
    to: `whatsapp:${RECEIVER_WHATSAPP}`
  });
}

// POST /api/alerts
// Accepts JSON body: { HR, BP_sys, BP_dia, SpO2, location_link }
async function createAlert(req, res, next) {
  try {
    const { HR, BP_sys, BP_dia, SpO2, location_link } = req.body;
    const vitals = { HR, BP_sys, BP_dia, SpO2 };

    // Basic validation
    if ([HR, BP_sys, BP_dia, SpO2].some((v) => v === undefined)) {
      return res.status(400).json({ message: 'Missing vitals in request body' });
    }

    // Decide if alert needed using same thresholds as original script
    const alertNeeded = (HR < 50 || HR > 120 || BP_sys > 140 || BP_dia > 90 || SpO2 < 90);

    if (!alertNeeded) {
      return res.json({ message: 'Vitals normal; no alert sent' });
    }

    // Send alerts (best-effort; if one fails, report error)
    const results = {};
    try {
      await sendEmailAlert(vitals, location_link || '');
      results.email = 'sent';
    } catch (err) {
      results.email = `error: ${err.message}`;
    }

    try {
      await sendWhatsAppAlert(vitals, location_link || '');
      results.whatsapp = 'sent';
    } catch (err) {
      results.whatsapp = `error: ${err.message}`;
    }

    return res.status(200).json({ message: 'Alert processed', results });
  } catch (err) {
    next(err);
  }
}

module.exports = { createAlert };
