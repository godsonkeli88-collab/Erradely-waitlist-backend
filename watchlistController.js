const Watchlist = require('../models/Watchlist')
const { sendWelcomeEmail, sendReferralMilestone } = require('../services/emailService')

// ── POST /api/watchlist ────────────────────────────────────
exports.join = async (req, res) => {
  try {
    const { email, ref } = req.body

    if (!email?.trim() || !email.includes('@')) {
      return res.status(400).json({ success: false, message: 'Please enter a valid email address.' })
    }

    const clean = email.trim().toLowerCase()

    // Check duplicate
    const existing = await Watchlist.findOne({ email: clean })
    if (existing) {
      return res.status(409).json({
        success:       false,
        alreadyJoined: true,
        message:       "You're already on the watchlist! We'll notify you at launch.",
        data: {
          referralCode: existing.referralCode,
          referralLink: `${process.env.CLIENT_URL || 'https://erradely.ng'}?ref=${existing.referralCode}`,
          referralCount: existing.referralCount,
        },
      })
    }

    // Validate referral code
    let referrer = null
    if (ref) {
      referrer = await Watchlist.findOne({ referralCode: ref })
    }

    // Create entry
    const entry = await Watchlist.create({
      email:     clean,
      referredBy: referrer ? ref : null,
      ipAddress:  req.ip || req.headers['x-forwarded-for'] || null,
    })

    // Credit referrer
    if (referrer) {
      referrer.referralCount  += 1
      referrer.referralPoints += 1
      await referrer.save()

      // Send milestone notification email (non-blocking)
      sendReferralMilestone({
        email: referrer.email,
        count: referrer.referralCount,
      }).catch(err => console.error('Referral milestone email failed:', err.message))
    }

    // Send welcome email (non-blocking)
    sendWelcomeEmail({
      email:        clean,
      referralCode: entry.referralCode,
    }).catch(err => console.error('Welcome email failed:', err.message))

    const referralLink = `${process.env.CLIENT_URL || 'https://erradely.ng'}?ref=${entry.referralCode}`

    return res.status(201).json({
      success: true,
      message: "You're on the watchlist! Check your email for your referral link.",
      data: {
        email:         entry.email,
        referralCode:  entry.referralCode,
        referralLink,
        referralCount: 0,
        joinedAt:      entry.joinedAt,
      },
    })
  } catch (err) {
    console.error('join error:', err)
    return res.status(500).json({ success: false, message: 'Something went wrong. Please try again.' })
  }
}

// ── PATCH /api/watchlist/channel ──────────────────────────
exports.setChannel = async (req, res) => {
  try {
    const { email, channel } = req.body
    const allowed = ['whatsapp', 'discord', 'telegram']

    if (!email || !channel) {
      return res.status(400).json({ success: false, message: 'Email and channel required.' })
    }
    if (!allowed.includes(channel)) {
      return res.status(400).json({ success: false, message: `Channel must be one of: ${allowed.join(', ')}` })
    }

    const entry = await Watchlist.findOneAndUpdate(
      { email: email.toLowerCase().trim() },
      { preferredChannel: channel },
      { new: true }
    )
    if (!entry) {
      return res.status(404).json({ success: false, message: 'Email not found on watchlist.' })
    }

    return res.json({ success: true, message: `Saved! See you in the ${channel} community.` })
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Something went wrong.' })
  }
}

// ── GET /api/watchlist/referral/:code ─────────────────────
exports.getReferralStats = async (req, res) => {
  try {
    const entry = await Watchlist.findOne({ referralCode: req.params.code })
      .select('email referralCode referralCount referralPoints joinedAt')
    if (!entry) {
      return res.status(404).json({ success: false, message: 'Referral code not found.' })
    }
    return res.json({ success: true, data: entry })
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Error fetching referral stats.' })
  }
}
