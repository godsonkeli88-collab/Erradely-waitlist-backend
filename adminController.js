const jwt      = require('jsonwebtoken')
const Admin    = require('../models/Admin')
const Watchlist = require('../models/Watchlist')
const { sendLaunchEmail } = require('../services/emailService')

// ── POST /api/admin/login ──────────────────────────────────
exports.login = async (req, res) => {
  try {
    const { email, password } = req.body
    if (!email || !password) {
      return res.status(400).json({ success: false, message: 'Email and password required.' })
    }

    // Auto-create admin from env if not exists (first run)
    let admin = await Admin.findOne({ email: email.toLowerCase() }).select('+password')
    if (!admin) {
      if (
        email.toLowerCase() === process.env.ADMIN_EMAIL?.toLowerCase() &&
        password === process.env.ADMIN_PASSWORD
      ) {
        admin = await Admin.create({
          email:    process.env.ADMIN_EMAIL.toLowerCase(),
          password: process.env.ADMIN_PASSWORD,
        })
        admin = await Admin.findById(admin._id).select('+password')
      } else {
        return res.status(401).json({ success: false, message: 'Invalid credentials.' })
      }
    }

    const isMatch = await admin.comparePassword(password)
    if (!isMatch) {
      return res.status(401).json({ success: false, message: 'Invalid credentials.' })
    }

    const token = jwt.sign({ id: admin._id, role: 'admin' }, process.env.JWT_SECRET, {
      expiresIn: process.env.JWT_EXPIRE || '7d',
    })

    return res.json({ success: true, token })
  } catch (err) {
    console.error('Admin login error:', err)
    return res.status(500).json({ success: false, message: 'Login failed.' })
  }
}

// ── GET /api/admin/watchlist ───────────────────────────────
exports.getWatchlist = async (req, res) => {
  try {
    const page   = parseInt(req.query.page  || '1')
    const limit  = parseInt(req.query.limit || '50')
    const search = req.query.search || ''
    const skip   = (page - 1) * limit

    const query = search
      ? { email: { $regex: search, $options: 'i' } }
      : {}

    const [entries, total] = await Promise.all([
      Watchlist.find(query).sort({ joinedAt: -1 }).skip(skip).limit(limit).lean(),
      Watchlist.countDocuments(query),
    ])

    // Stats
    const [totalCount, notifiedCount, channelStats] = await Promise.all([
      Watchlist.countDocuments(),
      Watchlist.countDocuments({ isNotified: true }),
      Watchlist.aggregate([
        { $group: { _id: '$preferredChannel', count: { $sum: 1 } } },
      ]),
    ])

    const topReferrers = await Watchlist.find({ referralCount: { $gt: 0 } })
      .sort({ referralCount: -1 })
      .limit(10)
      .select('email referralCode referralCount referralPoints')
      .lean()

    return res.json({
      success: true,
      data: {
        entries,
        pagination: { total, page, pages: Math.ceil(total / limit), limit },
        stats: {
          total:       totalCount,
          notified:    notifiedCount,
          pending:     totalCount - notifiedCount,
          channels:    Object.fromEntries(channelStats.map(c => [c._id || 'none', c.count])),
          topReferrers,
        },
      },
    })
  } catch (err) {
    console.error('getWatchlist error:', err)
    return res.status(500).json({ success: false, message: 'Failed to fetch watchlist.' })
  }
}

// ── GET /api/admin/watchlist/export ───────────────────────
exports.exportCSV = async (req, res) => {
  try {
    const entries = await Watchlist.find().sort({ joinedAt: -1 }).lean()
    const csv = [
      'Email,Joined At,Referral Code,Referred By,Referral Count,Channel,Notified',
      ...entries.map(e => [
        e.email,
        new Date(e.joinedAt).toISOString(),
        e.referralCode,
        e.referredBy || '',
        e.referralCount,
        e.preferredChannel || 'none',
        e.isNotified ? 'yes' : 'no',
      ].join(',')),
    ].join('\n')

    res.setHeader('Content-Type', 'text/csv')
    res.setHeader('Content-Disposition', `attachment; filename=erradely-watchlist-${Date.now()}.csv`)
    return res.send(csv)
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Export failed.' })
  }
}

// ── POST /api/admin/watchlist/notify-launch ───────────────
exports.notifyLaunch = async (req, res) => {
  try {
    const entries = await Watchlist.find({ isNotified: false }).lean()

    if (!entries.length) {
      return res.json({ success: true, message: 'All users already notified.', sent: 0 })
    }

    let sent = 0, failed = 0
    const BATCH = 10 // Resend batch size

    for (let i = 0; i < entries.length; i += BATCH) {
      const batch = entries.slice(i, i + BATCH)
      await Promise.allSettled(
        batch.map(async entry => {
          try {
            await sendLaunchEmail({
              email:         entry.email,
              referralCount: entry.referralCount,
            })
            await Watchlist.findByIdAndUpdate(entry._id, {
              isNotified:        true,
              launchEmailSentAt: new Date(),
            })
            sent++
          } catch (err) {
            failed++
            console.error(`Launch email failed for ${entry.email}:`, err.message)
          }
        })
      )
      // Rate limit pause between batches
      if (i + BATCH < entries.length) {
        await new Promise(r => setTimeout(r, 500))
      }
    }

    return res.json({
      success: true,
      message: `Launch emails sent to ${sent} users.${failed ? ` ${failed} failed.` : ''}`,
      sent,
      failed,
    })
  } catch (err) {
    console.error('notifyLaunch error:', err)
    return res.status(500).json({ success: false, message: 'Failed to send launch notifications.' })
  }
}

// ── DELETE /api/admin/watchlist/:email ────────────────────
exports.removeEntry = async (req, res) => {
  try {
    const deleted = await Watchlist.findOneAndDelete({
      email: req.params.email.toLowerCase().trim(),
    })
    if (!deleted) {
      return res.status(404).json({ success: false, message: 'Email not found.' })
    }
    return res.json({ success: true, message: `${deleted.email} removed.` })
  } catch (err) {
    return res.status(500).json({ success: false, message: 'Remove failed.' })
  }
}
