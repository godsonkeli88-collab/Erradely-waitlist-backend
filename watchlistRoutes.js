const express = require('express')
const router  = express.Router()
const { join, setChannel, getReferralStats } = require('../controllers/watchlistController')

// POST /api/watchlist          — join watchlist
router.post('/', join)

// PATCH /api/watchlist/channel — save community channel
router.patch('/channel', setChannel)

// GET /api/watchlist/referral/:code — get referral stats
router.get('/referral/:code', getReferralStats)

module.exports = router
