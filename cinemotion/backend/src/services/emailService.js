const nodemailer = require('nodemailer')
const logger = require('../utils/logger')

let transporter = null

function getTransporter() {
  if (transporter) return transporter

  if (process.env.SMTP_HOST) {
    transporter = nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: parseInt(process.env.SMTP_PORT) || 587,
      secure: process.env.SMTP_PORT === '465',
      auth: {
        user: process.env.SMTP_USER,
        pass: process.env.SMTP_PASS,
      },
    })
  } else {
    // Dev: log emails to console
    transporter = {
      sendMail: async (opts) => {
        logger.info('[Email - Dev]', { to: opts.to, subject: opts.subject })
        return { messageId: `dev-${Date.now()}` }
      },
    }
  }

  return transporter
}

const FROM = process.env.EMAIL_FROM || 'CineMotion AI <noreply@cinemotion.ai>'

async function sendWelcomeEmail(user) {
  return getTransporter().sendMail({
    from: FROM,
    to: user.email,
    subject: 'Welcome to CineMotion AI 🎬',
    html: `
      <div style="font-family:sans-serif;max-width:520px;margin:0 auto;background:#08090b;color:#f0f0f0;border-radius:16px;padding:40px;">
        <h1 style="color:#e8c547;font-size:28px;margin-bottom:8px;">Welcome, ${user.name}!</h1>
        <p style="color:#a0a0b0;margin-bottom:24px;">Your CineMotion AI account is ready. Start generating cinematic videos from images and videos with advanced AI motion control.</p>
        <a href="${process.env.CLIENT_URL || 'http://localhost:3000'}" style="display:inline-block;padding:12px 28px;background:#e8c547;color:#08090b;font-weight:700;border-radius:8px;text-decoration:none;">Open Studio →</a>
        <p style="color:#606070;font-size:12px;margin-top:32px;">You received this because you created a CineMotion AI account.</p>
      </div>
    `,
  })
}

async function sendJobCompleteEmail(user, job) {
  return getTransporter().sendMail({
    from: FROM,
    to: user.email,
    subject: '🎬 Your video is ready — CineMotion AI',
    html: `
      <div style="font-family:sans-serif;max-width:520px;margin:0 auto;background:#08090b;color:#f0f0f0;border-radius:16px;padding:40px;">
        <h1 style="color:#e8c547;font-size:24px;">Your video is ready!</h1>
        <p style="color:#a0a0b0;">Job <code style="color:#7c5af5;">${job.id}</code> has finished processing.</p>
        <ul style="color:#a0a0b0;line-height:2;">
          <li>Duration: ${job.params?.duration}s</li>
          <li>Resolution: ${job.params?.resolution}</li>
          <li>Style: ${job.params?.style}</li>
        </ul>
        <a href="${process.env.CLIENT_URL}/gallery" style="display:inline-block;padding:12px 28px;background:#e8c547;color:#08090b;font-weight:700;border-radius:8px;text-decoration:none;margin-top:16px;">Download Now →</a>
      </div>
    `,
  })
}

async function sendPasswordResetEmail(user, resetToken) {
  const resetUrl = `${process.env.CLIENT_URL}/reset-password?token=${resetToken}`
  return getTransporter().sendMail({
    from: FROM,
    to: user.email,
    subject: 'Reset your CineMotion AI password',
    html: `
      <div style="font-family:sans-serif;max-width:520px;margin:0 auto;background:#08090b;color:#f0f0f0;border-radius:16px;padding:40px;">
        <h1 style="color:#e8c547;font-size:24px;">Reset your password</h1>
        <p style="color:#a0a0b0;">Click the link below to reset your password. This link expires in 1 hour.</p>
        <a href="${resetUrl}" style="display:inline-block;padding:12px 28px;background:#7c5af5;color:#fff;font-weight:700;border-radius:8px;text-decoration:none;margin-top:16px;">Reset Password →</a>
        <p style="color:#606070;font-size:12px;margin-top:24px;">If you didn't request this, ignore this email.</p>
      </div>
    `,
  })
}

module.exports = { sendWelcomeEmail, sendJobCompleteEmail, sendPasswordResetEmail }
