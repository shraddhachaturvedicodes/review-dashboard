import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { Loader } from '../components/ui'

function AuthCallback() {
  const navigate = useNavigate()
  const { login } = useAuth()

  useEffect(() => {
    const params = new URLSearchParams(window.location.search)
    const token = params.get('token')
    if (token) {
      fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:5000'}/api/auth/me`, {
        headers: { 'Authorization': `Bearer ${token}` }
      })
        .then(r => r.json())
        .then(user => {
          login(token, { id: user._id, email: user.email, name: user.name })
          navigate('/dashboard')
        })
        .catch(() => navigate('/login'))
    } else {
      navigate('/login')
    }
  }, [])

  return (
    <div className="min-h-screen flex items-center justify-center bg-[#f7f4ef] dark:bg-stone-900">
      <div className="text-center">
        <Loader variant="spinner" size="lg" />
        <p className="mt-4 text-sm text-[#8a7a6a] dark:text-stone-400">Completing sign in...</p>
      </div>
    </div>
  )
}

export default AuthCallback