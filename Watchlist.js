const mongoose = require('mongoose')
const shortid  = require('shortid')

const watchlistSchema = new mongoose.Schema(
  {
    email: {
      type:      String,
      required:  [true, 'Email is required'],
      unique:    true,
      lowercase: true,
      trim:      true,
      match:     [/^\S+@\S+\.\S+$/, 'Please enter a valid email address'],
    },

    // Referral system
    referralCode:    { type: String, unique: true, default: () => shortid.generate() },
    referredBy:      { type: String, default: null },        // referralCode of who referred them
    referralCount:   { type: Number, default: 0 },           // how many people this user referred
    referralPoints:  { type: Number, default: 0 },           // points/rewards accumulated

    // Community channel preference
    preferredChannel: {
      type:    String,
      enum:    ['whatsapp', 'discord', 'telegram', null],
      default: null,
    },

    // Status
    isNotified:        { type: Boolean, default: false },
    launchEmailSentAt: { type: Date,    default: null  },
    joinedAt:          { type: Date,    default: Date.now },

    // Meta
    ipAddress: { type: String, default: null },
  },
  { timestamps: true }
)

// ── Indexes ────────────────────────────────────────────────
watchlistSchema.index({ email: 1 })
watchlistSchema.index({ referralCode: 1 })
watchlistSchema.index({ referredBy:   1 })
watchlistSchema.index({ isNotified:   1 })
watchlistSchema.index({ joinedAt:     -1 })

module.exports = mongoose.model('Watchlist', watchlistSchema)
