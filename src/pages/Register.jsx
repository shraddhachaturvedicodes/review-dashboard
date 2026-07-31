import { useState } from 'react'
import Footer from '../components/Footer'
import { useNavigate, Link } from 'react-router-dom'
import { Button, Input } from '../components/ui'
import { useAuth } from '../context/AuthContext'
import { registerUser } from '../utils/api'

function Register() {
  const navigate = useNavigate()
  const { login } = useAuth()
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async () => {
    if (!name || !email || !password) { setError('Please fill in all fields'); return }
    if (password.length < 6) { setError('Password must be at least 6 characters'); return }
    setLoading(true); setError('')
    try {
      const data = await registerUser(name, email, password)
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
            <span className="text-xs font-semibold tracking-widest uppercase" style={{ color: '#e8682a' }}>Get started</span>
            <h1 className="text-3xl font-bold mt-1 text-[#1a1a1a] dark:text-white">Create your account</h1>
            <p className="text-sm mt-2 text-[#8a7a6a] dark:text-stone-400">Start analyzing guest reviews today</p>
          </div>
          {error && <div className="mb-4 px-4 py-3 rounded-xl text-sm" style={{ backgroundColor: '#fef2f2', color: '#dc2626' }}>{error}</div>}
          <div className="space-y-4">
            <Input label="Full Name" type="text" placeholder="Shraddha Chaturvedi" value={name} onChange={(e) => setName(e.target.value)} />
            <Input label="Email" type="email" placeholder="you@example.com" value={email} onChange={(e) => setEmail(e.target.value)} />
            <Input label="Password" type="password" placeholder="Min. 6 characters" value={password} onChange={(e) => setPassword(e.target.value)} />
            <Button variant="primary" size="lg" onClick={handleSubmit} disabled={loading}>
              {loading ? 'Creating account...' : 'Create account'}
            </Button>
          </div>
          <div className="mt-4">
            <a href={`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api/auth/github`} className="w-full flex items-center justify-center gap-2 px-6 py-3 rounded-full text-sm font-semibold border transition-all hover:bg-stone-50" style={{ borderColor: '#1a1a1a', color: '#1a1a1a' }}>
              <span>🐙</span> Sign up with GitHub
            </a>
          </div>
          <p className="text-center text-xs mt-6 text-[#8a7a6a] dark:text-stone-400">
            Already have an account?{' '}
            <Link to="/login" style={{ color: '#e8682a' }} className="underline">Sign in</Link>
          </p>
        </div>
      </main>
      <Footer />
    </div>
  )
}

export default Register
