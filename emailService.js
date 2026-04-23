const { Resend } = require('resend')

const resend = new Resend(process.env.RESEND_API_KEY)

const FROM        = process.env.EMAIL_FROM        || 'Erradely <hello@erradely.ng>'
const SITE        = process.env.CLIENT_URL         || 'https://erradely.ng'
const WHATSAPP    = process.env.WHATSAPP_LINK      || 'https://whatsapp.com/channel/0029Vb87s9g30LKOu02Me531'
const DISCORD     = process.env.DISCORD_LINK       || 'https://discord.gg/DqZ76fcdD'
const TELEGRAM    = process.env.TELEGRAM_LINK      || 'https://t.me/Erradely'

// ── Shared email wrapper ───────────────────────────────────
const send = async ({ to, subject, html, text }) => {
  const { data, error } = await resend.emails.send({
    from:    FROM,
    to:      Array.isArray(to) ? to : [to],
    subject,
    html,
    text,
  })
  if (error) throw new Error(error.message || 'Resend error')
  return data
}

// ── HTML base layout ───────────────────────────────────────
const layout = (body) => `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8"/>
  <meta name="viewport" content="width=device-width,initial-scale=1"/>
  <title>Erradely</title>
</head>
<body style="margin:0;padding:0;background:#060d09;font-family:'Segoe UI',sans-serif;color:#eef7f0">
  <div style="max-width:580px;margin:0 auto;padding:40px 20px">

    <!-- Logo -->
    <div style="text-align:center;margin-bottom:32px">
      <div style="display:inline-flex;align-items:center;gap:12px">
        <div style="width:44px;height:44px;background:linear-gradient(135deg,#060d09,#0f2014);border:2px solid rgba(34,197,94,.3);border-radius:11px;display:inline-flex;align-items:center;justify-content:center;font-size:24px;font-weight:800;color:#22c55e">E</div>
        <span style="font-size:24px;font-weight:700;color:#eef7f0;letter-spacing:-0.3px">Erradely</span>
      </div>
    </div>

    ${body}

    <!-- Footer -->
    <div style="border-top:1px solid rgba(34,197,94,.1);padding-top:20px;margin-top:32px;text-align:center">
      <p style="color:#4d7a60;font-size:12px;margin:0">
        © ${new Date().getFullYear()} Erradely Nigeria Ltd · Owerri, Imo State<br/>
        <a href="${SITE}/unsubscribe" style="color:#4d7a60">Unsubscribe</a>
      </p>
    </div>
  </div>
</body>
</html>`

// ── Welcome email ──────────────────────────────────────────
const welcomeHTML = ({ referralCode, referralLink }) => layout(`
  <!-- Main card -->
  <div style="background:#0f2014;border:1px solid rgba(34,197,94,.15);border-radius:18px;padding:32px;margin-bottom:20px">
    <div style="text-align:center;margin-bottom:24px">
      <div style="font-size:48px;margin-bottom:12px">🚀</div>
      <h1 style="font-size:24px;font-weight:800;color:#22c55e;margin:0 0 10px">You're on the Watchlist!</h1>
      <p style="color:#8fb8a0;font-size:15px;line-height:1.65;margin:0">
        You're officially part of the early group that will get<br/>first access when we launch.
      </p>
    </div>

    <div style="background:rgba(34,197,94,.06);border-left:3px solid #22c55e;border-radius:0 10px 10px 0;padding:14px 18px;margin-bottom:24px">
      <p style="margin:0;font-size:14px;color:#8fb8a0;line-height:1.75">
        <strong style="color:#eef7f0">Erradely</strong> is built to help you:<br/>
        ✅ &nbsp;Find work faster near you<br/>
        ✅ &nbsp;Get tasks done easily<br/>
        ✅ &nbsp;Connect with real people around you
      </p>
    </div>

    <!-- Referral section -->
    <div style="background:rgba(200,146,10,.08);border:1px solid rgba(200,146,10,.25);border-radius:14px;padding:18px;margin-bottom:24px">
      <h3 style="color:#f0b429;font-size:15px;font-weight:700;margin:0 0 8px">🎁 Your Referral Link</h3>
      <p style="color:#8fb8a0;font-size:13px;margin:0 0 12px;line-height:1.6">
        Refer friends and earn rewards! Every person who joins using your link counts as +1 referral for you.
      </p>
      <div style="background:#060d09;border:1px solid rgba(200,146,10,.3);border-radius:9px;padding:10px 14px;font-family:monospace;font-size:13px;color:#f0b429;word-break:break-all;margin-bottom:10px">
        ${referralLink}
      </div>
      <div style="text-align:center">
        <a href="${referralLink}" style="display:inline-block;padding:10px 22px;background:linear-gradient(135deg,#c8920a,#f0b429);color:#000;font-weight:800;font-size:13px;text-decoration:none;border-radius:9px">
          📤 Share My Referral Link
        </a>
      </div>
    </div>

    <!-- Community links -->
    <div style="text-align:center">
      <p style="color:#8fb8a0;font-size:14px;font-weight:600;margin-bottom:16px">🔗 Join our community while you wait</p>
      <div style="display:flex;gap:10px;justify-content:center;flex-wrap:wrap">
        <a href="${WHATSAPP}" style="display:inline-block;padding:11px 20px;background:#25D366;color:#fff;font-weight:700;font-size:13px;text-decoration:none;border-radius:10px">💬 WhatsApp</a>
        <a href="${DISCORD}"  style="display:inline-block;padding:11px 20px;background:#5865F2;color:#fff;font-weight:700;font-size:13px;text-decoration:none;border-radius:10px">🎮 Discord</a>
        <a href="${TELEGRAM}" style="display:inline-block;padding:11px 20px;background:#229ED9;color:#fff;font-weight:700;font-size:13px;text-decoration:none;border-radius:10px">✈️ Telegram</a>
      </div>
    </div>
  </div>

  <p style="text-align:center;color:#4d7a60;font-size:13px">
    We'll notify you immediately once we go live. Stay ready.<br/>
    <strong style="color:#8fb8a0">— Team Erradely</strong>
  </p>
`)

// ── Referral milestone email ───────────────────────────────
const referralMilestoneHTML = ({ count }) => layout(`
  <div style="background:#0f2014;border:1px solid rgba(200,146,10,.2);border-radius:18px;padding:32px;text-align:center">
    <div style="font-size:52px;margin-bottom:16px">🎉</div>
    <h1 style="font-size:22px;font-weight:800;color:#f0b429;margin:0 0 10px">You've referred ${count} ${count === 1 ? 'person' : 'people'}!</h1>
    <p style="color:#8fb8a0;font-size:15px;line-height:1.65;margin:0 0 22px">
      Your referral count is growing! Keep sharing your link to earn more rewards when Erradely launches.
    </p>
    <div style="background:rgba(200,146,10,.08);border:1px solid rgba(200,146,10,.2);border-radius:12px;padding:16px;margin-bottom:22px">
      <div style="font-size:36px;font-weight:700;color:#f0b429;font-family:Georgia,serif">${count}</div>
      <div style="font-size:12px;color:#8fb8a0;margin-top:4px">Total Referrals</div>
    </div>
    <p style="color:#4d7a60;font-size:13px">Keep sharing your referral link for even more rewards at launch!</p>
  </div>
`)

// ── Launch notification email ──────────────────────────────
const launchHTML = ({ referralCount }) => layout(`
  <div style="background:#0f2014;border:1px solid rgba(34,197,94,.15);border-radius:18px;padding:32px;text-align:center;margin-bottom:20px">
    <div style="font-size:56px;margin-bottom:16px">🚀🧨</div>
    <h1 style="font-size:28px;font-weight:800;color:#22c55e;margin:0 0 12px">Erradely is LIVE!</h1>
    <p style="color:#8fb8a0;font-size:15px;line-height:1.65;margin:0 0 28px">
      You're getting this because you joined early —<br/>
      you have <strong style="color:#eef7f0">priority access</strong> right now.
      ${referralCount > 0 ? `<br/><br/>You referred <strong style="color:#f0b429">${referralCount} ${referralCount === 1 ? 'person' : 'people'}</strong> — your rewards are waiting!` : ''}
    </p>
    <a href="${SITE}" style="display:inline-block;padding:16px 36px;background:linear-gradient(135deg,#16a34a,#4ade80);color:#000;font-weight:800;font-size:16px;text-decoration:none;border-radius:13px;box-shadow:0 4px 16px rgba(34,197,94,.35)">
      🔥 Get Started Now →
    </a>
  </div>

  <div style="background:#0f2014;border:1px solid rgba(34,197,94,.1);border-radius:16px;padding:24px;margin-bottom:20px">
    <h2 style="font-size:17px;font-weight:700;color:#eef7f0;margin:0 0 16px">What You Can Do Now</h2>
    ${[['📍','Find work near you','Browse jobs posted by clients around Owerri'],['💼','Post jobs instantly','Get matched with verified workers in minutes'],['💬','Connect & earn','Chat directly, agree on price, get it done']].map(([em,t,d]) => `
    <div style="display:flex;gap:14px;align-items:flex-start;margin-bottom:14px">
      <div style="font-size:22px;flex-shrink:0">${em}</div>
      <div><div style="font-weight:700;color:#eef7f0;font-size:14px;margin-bottom:3px">${t}</div><div style="color:#8fb8a0;font-size:13px">${d}</div></div>
    </div>`).join('')}
  </div>

  <p style="text-align:center;color:#4d7a60;font-size:13px">
    Early users get the best opportunities. Don't wait.<br/>
    <strong style="color:#8fb8a0">— Team Erradely</strong>
  </p>
`)

// ── Exported functions ─────────────────────────────────────
exports.sendWelcomeEmail = async ({ email, referralCode }) => {
  const referralLink = `${SITE}?ref=${referralCode}`
  await send({
    to:      email,
    subject: "You're on the Erradely Watchlist 🚀",
    html:    welcomeHTML({ referralCode, referralLink }),
    text:    `You're on the Erradely Watchlist!\n\nYour referral link: ${referralLink}\n\nJoin our community:\nWhatsApp: ${WHATSAPP}\nDiscord: ${DISCORD}\nTelegram: ${TELEGRAM}\n\n— Team Erradely`,
  })
}

exports.sendReferralMilestone = async ({ email, count }) => {
  await send({
    to:      email,
    subject: `You've referred ${count} ${count === 1 ? 'person' : 'people'} to Erradely! 🎉`,
    html:    referralMilestoneHTML({ count }),
    text:    `You've referred ${count} ${count === 1 ? 'person' : 'people'} to Erradely! Keep sharing your link for more rewards.\n\n— Team Erradely`,
  })
}

exports.sendLaunchEmail = async ({ email, referralCount }) => {
  await send({
    to:      email,
    subject: 'Erradely is LIVE 🚀 Start Now',
    html:    launchHTML({ referralCount }),
    text:    `Erradely is now LIVE!\n\nGet started now: ${SITE}\n\nEarly users get the best opportunities.\n\n— Team Erradely`,
  })
}
