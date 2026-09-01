import nodemailer from 'nodemailer'
import 'dotenv/config'
import { logger } from './logger.js'

const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS, SMTP_SECURE, NOTIFY_EMAIL } = process.env

const transporter =
  SMTP_HOST && SMTP_USER && SMTP_PASS
    ? nodemailer.createTransport({
        host: SMTP_HOST,
        port: Number(SMTP_PORT) || 587,
        secure: SMTP_SECURE === 'true',
        auth: { user: SMTP_USER, pass: SMTP_PASS },
      })
    : null

function formatTime12h(hhmm) {
  const [h, m] = String(hhmm).slice(0, 5).split(':').map(Number)
  const period = h >= 12 ? 'PM' : 'AM'
  const hour12 = h % 12 === 0 ? 12 : h % 12
  return `${hour12}:${String(m).padStart(2, '0')} ${period}`
}

function formatPrice(price) {
  return price == null ? 'N/A' : `₹${price}`
}

function row(label, value) {
  return `
    <tr>
      <td style="padding:10px 16px;color:#8a94a6;font-size:13px;border-bottom:1px solid #232b3d;white-space:nowrap;">${label}</td>
      <td style="padding:10px 16px;color:#e8ecf3;font-size:14px;font-weight:600;border-bottom:1px solid #232b3d;text-align:right;">${value}</td>
    </tr>`
}

function buildHtml(booking) {
  const rows = [
    row('Customer', booking.customer_name),
    row('Phone', booking.phone),
    row('Date', booking.booking_date),
    row('Time', `${formatTime12h(booking.start_time)} · ${booking.duration_minutes} min`),
    row('Players', booking.players),
    row('Platform', booking.platform),
    row('Game', booking.game_title || '—'),
    booking.notes ? row('Notes', booking.notes) : '',
  ].join('')

  return `
  <div style="background:#0b0f1a;padding:32px 16px;font-family:Segoe UI,Roboto,Helvetica,Arial,sans-serif;">
    <div style="max-width:480px;margin:0 auto;background:#131a29;border-radius:12px;overflow:hidden;border:1px solid #232b3d;">
      <div style="background:linear-gradient(135deg,#0d1b2a,#3fa7ff);padding:24px;text-align:center;">
        <p style="margin:0;color:#cfe6ff;font-size:12px;letter-spacing:2px;text-transform:uppercase;">New Booking Request</p>
        <h1 style="margin:8px 0 0;color:#ffffff;font-size:22px;">${booking.customer_name}</h1>
      </div>
      <table style="width:100%;border-collapse:collapse;">
        ${rows}
      </table>
      <div style="display:flex;justify-content:space-between;align-items:center;padding:18px 16px;background:#0f1522;">
        <span style="color:#8a94a6;font-size:13px;">Estimated Price</span>
        <span style="color:#3fa7ff;font-size:20px;font-weight:700;">${formatPrice(booking.price)}</span>
      </div>
      <div style="padding:16px;text-align:center;">
        <span style="display:inline-block;padding:6px 14px;border-radius:999px;background:#1f2937;color:#f5c542;font-size:12px;font-weight:600;text-transform:uppercase;letter-spacing:1px;">${booking.status}</span>
      </div>
    </div>
  </div>`
}

function buildText(booking) {
  return [
    `New booking request`,
    ``,
    `Customer: ${booking.customer_name}`,
    `Phone: ${booking.phone}`,
    `Date: ${booking.booking_date}`,
    `Time: ${formatTime12h(booking.start_time)} (${booking.duration_minutes} min)`,
    `Players: ${booking.players}`,
    `Platform: ${booking.platform}`,
    `Game: ${booking.game_title || '—'}`,
    `Price: ${formatPrice(booking.price)}`,
    booking.notes ? `Notes: ${booking.notes}` : null,
  ]
    .filter(Boolean)
    .join('\n')
}

export async function sendBookingNotification(booking) {
  if (!transporter || !NOTIFY_EMAIL) {
    logger.warn('booking_notification_skipped', { reason: 'mailer not configured', bookingId: booking.id })
    return
  }

  try {
    await transporter.sendMail({
      from: `"NEXUS Gaming Cafe" <${SMTP_USER}>`,
      to: NOTIFY_EMAIL,
      subject: `New booking: ${booking.customer_name} - ${booking.platform} on ${booking.booking_date}`,
      text: buildText(booking),
      html: buildHtml(booking),
    })
  } catch (err) {
    logger.error('booking_notification_failed', { bookingId: booking.id, errorMessage: err.message })
  }
}
