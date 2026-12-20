// ─────────────────────────────────────────────────────────────────────────────
// api/index.js — the API on Vercel.
//
// On Vercel there is no always-running server. Instead, each request to
// /api/... starts this "serverless function", which hands the request to the
// same Express app we use locally (server/src/app.js). vercel.json sends every
// /api/... URL here.
// ─────────────────────────────────────────────────────────────────────────────
import { createApp } from '../server/src/app.js'

export default createApp()
