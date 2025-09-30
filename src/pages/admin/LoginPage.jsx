// src/pages/admin/LoginPage.jsx
import React, { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import authService from '../../api/authService'
import Logo from '../../assets/images/logo.png'
import { FiUser, FiLock, FiEye, FiEyeOff } from 'react-icons/fi'

const LoginPage = () => {
  const [username, setUsername] = useState('')
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()
  const { login } = useAuth()

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const data = await authService.login(username, password)
      login(data.user, data.token)
      navigate('/admin/dashboard')
    } catch (err) {
      setError(err.toString())
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="flex min-h-screen font-sans">
      {/* Sol tərəf - Qara Fon üzərində Loqo və Brendinq */}
      <div className="hidden md:flex flex-1 items-center justify-center bg-slate-900 p-12 relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-br from-slate-800 to-slate-950 opacity-75"></div>
        <div className="absolute -top-1/4 -left-1/4 z-0 h-96 w-96 rounded-full bg-sky-500/10 blur-3xl animate-pulse"></div>
        <div className="absolute -bottom-1/4 -right-1/4 z-0 h-96 w-96 rounded-full bg-lime-500/10 blur-3xl animate-pulse animation-delay-4000"></div>

        <div className="relative z-10 text-center text-white">
          <img
            src={Logo}
            alt="Cigir Logo"
            className="w-64 h-auto mx-auto mb-8 animate-fade-in mix-blend-screen"
          />
          <h1 className="text-5xl font-extrabold tracking-tight">
            "Cığır" İctimai Birliyi
          </h1>
          <p className="mt-4 text-xl text-slate-300">Admin Panel</p>
        </div>
      </div>

      {/* Sağ tərəf - Ağ Fon üzərində Login Formu */}
      <div className="flex flex-1 items-center justify-center bg-slate-50 p-6 md:p-12">
        <div className="w-full max-w-md">
          <div className="p-10 md:p-12 bg-white rounded-2xl shadow-xl space-y-8">
            <div className="text-center">
              <h2 className="text-4xl font-bold text-slate-900">Login</h2>
              <p className="mt-2 text-slate-600">
                Hesab məlumatlarınızı daxil edin
              </p>
            </div>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="group relative">
                <FiUser className="absolute top-1/2 left-4 -translate-y-1/2 text-slate-400 transition-colors group-focus-within:text-sky-500" />
                <input
                  id="username"
                  type="text"
                  value={username}
                  onChange={(e) => setUsername(e.target.value)}
                  placeholder="İstifadəçi adı"
                  required
                  className="w-full pl-12 pr-4 py-3 bg-white border-2 border-slate-200 rounded-xl shadow-sm transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-sky-500/50 focus:border-sky-500"
                />
              </div>

              <div className="group relative">
                <FiLock className="absolute top-1/2 left-4 -translate-y-1/2 text-slate-400 transition-colors group-focus-within:text-sky-500" />
                <input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Şifrə"
                  required
                  className="w-full pl-12 pr-12 py-3 bg-white border-2 border-slate-200 rounded-xl shadow-sm transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-sky-500/50 focus:border-sky-500"
                />
                <div
                  className="absolute top-1/2 right-4 -translate-y-1/2 cursor-pointer text-slate-400 hover:text-slate-600"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? <FiEyeOff /> : <FiEye />}
                </div>
              </div>

              {error && (
                <p className="text-sm text-center text-red-600">{error}</p>
              )}

              <div>
                <button
                  type="submit"
                  disabled={loading}
                  className="w-full px-4 py-3 font-bold text-white opacity-100 transition-all duration-300 ease-in-out rounded-xl bg-sky-500 hover:bg-sky-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-sky-500 disabled:bg-slate-400 disabled:text-white shadow-lg shadow-sky-500/40 hover:shadow-xl hover:shadow-sky-600/30"
                >
                  {loading ? 'Yoxlanılır...' : 'Daxil Ol'}
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
    </div>
  )
}

export default LoginPage