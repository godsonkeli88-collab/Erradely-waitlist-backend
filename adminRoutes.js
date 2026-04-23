const express    = require('express')
const router     = express.Router()
const { adminAuth } = require('../middleware/auth')
const {
  login,
  getWatchlist,
  exportCSV,
  notifyLaunch,
  removeEntry,
} = require('../controllers/adminController')

// POST /api/admin/login                     — admin login → JWT
router.post('/login', login)

// All routes below require admin token
router.use(adminAuth)

// GET  /api/admin/watchlist                 — all entries + stats
router.get('/watchlist', getWatchlist)

// GET  /api/admin/watchlist/export          — download CSV
router.get('/watchlist/export', exportCSV)

// POST /api/admin/watchlist/notify-launch   — blast launch email
router.post('/watchlist/notify-launch', notifyLaunch)

// DELETE /api/admin/watchlist/:email        — remove entry
router.delete('/watchlist/:email', removeEntry)

module.exports = router
