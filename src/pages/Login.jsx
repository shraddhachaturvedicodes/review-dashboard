import { useState } from 'react'
import Footer from '../components/Footer'
import { useNavigate, Link } from 'react-router-dom'
import { Button, Input } from '../components/ui'
import { useAuth } from '../context/AuthContext'
import { loginUser } from '../utils/api'

function Login() {
  const navigate = useNavigate()
  const { login } = useAuth()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async () => {
    if (!email || !password) { setError('Please fill in all fields'); return }
    setLoading(true); setError('')
    try {
      const data = await loginUser(email, password)
      login(data.token, data.user)
      navigate('/dashboard')
    } catch (err) { setError(err.message) }
    setLoading(false)
  }

  return (
    <div className="min-h-screen flex flex-col bg-[#f7f4ef] dark:bg-stone-900">
      <main className="flex-1 flex items-center justify-center px-6 py-16">
        <div className="bg-white dark:bg-stone-800 rounded-2xl border border-[#e8e0d4] dark:border-stone-700 p-10 w-full max-w-md">
          <div className="mb-6">
            <span className="text-xs font-semibold tracking-widest uppercase" style={{ color: '#e8682a' }}>Welcome back</span>
            <h1 className="text-3xl font-bold mt-1 text-[#1a1a1a] dark:text-white">Sign in to GuestLens</h1>
            <p className="text-sm mt-2 text-[#8a7a6a] dark:text-stone-400">Access your review intelligence dashboard</p>
          </div>
          {error && <div className="mb-4 px-4 py-3 rounded-xl text-sm" style={{ backgroundColor: '#fef2f2', color: '#dc2626' }}>{error}</div>}
          <div className="space-y-4">
            <Input label="Email" type="email" placeholder="you@example.com" value={email} onChange={(e) => setEmail(e.target.value)} />
            <Input label="Password" type="password" placeholder="••••••••" value={password} onChange={(e) => setPassword(e.target.value)} />
            <Button variant="primary" size="lg" onClick={handleSubmit} disabled={loading}>
              {loading ? 'Signing in...' : 'Sign in'}
            </Button>
          </div>
          <div className="mt-4">
            <a href={`${import.meta.env.VITE_API_URL || 'http://localhost:5000/api'}/auth/github`} className="w-full flex items-center justify-center gap-2 px-6 py-3 rounded-full text-sm font-semibold border transition-all hover:bg-stone-50" style={{ borderColor: '#1a1a1a', color: '#1a1a1a' }}>
              <span>🐙</span> Sign in with GitHub
            </a>
          </div>
          <p className="text-center text-xs mt-6 text-[#8a7a6a] dark:text-stone-400">
            Don't have an account?{' '}
            <Link to="/register" style={{ color: '#e8682a' }} className="underline">Sign up</Link>
          </p>
        </div>
      </main>
      <Footer />
    </div>
  )
}

export default Login
