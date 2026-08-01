require('dotenv').config()
const passport = require('passport')
const GitHubStrategy = require('passport-github2').Strategy
const User = require('../models/User')

passport.use(new GitHubStrategy({
  clientID: process.env.GITHUB_CLIENT_ID,
  clientSecret: process.env.GITHUB_CLIENT_SECRET,
  callbackURL: `${process.env.BACKEND_URL}/api/auth/github/callback`
},
async (accessToken, refreshToken, profile, done) => {
  try {
    let user = await User.findOne({ githubId: profile.id })
    if (!user) {
      const email = profile.emails?.[0]?.value || null
      user = await User.create({
        githubId: profile.id,
        name: profile.displayName || profile.username,
        email
      })
    }
    return done(null, user)
  } catch (err) {
    return done(err, null)
  }
}))

module.exports = passport