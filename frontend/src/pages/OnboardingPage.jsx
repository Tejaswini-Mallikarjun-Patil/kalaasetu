import { useState, useEffect, useRef } from 'react'
import { useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { toast } from 'react-hot-toast'
import { Upload, Mic, MicOff, Sparkles, CheckCircle, ChevronRight, RefreshCw } from 'lucide-react'
import { useDropzone } from 'react-dropzone'
import { onboardingApi } from '../api'
import { useAuthStore } from '../store/authStore'

const TOTAL_STEPS = 10

function ProgressBar({ step, total }) {
  return (
    <div className="mb-8">
      <div className="flex justify-between text-xs text-color-faint mb-2">
        <span>Onboarding Progress</span>
        <span>{step}/{total} steps</span>
      </div>
      <div className="h-1.5 bg-white/5 rounded-full overflow-hidden">
        <motion.div
          className="h-full bg-gradient-to-r from-amber-500 to-amber-400 rounded-full"
          animate={{ width: `${(step / total) * 100}%` }}
          transition={{ duration: 0.5 }}
        />
      </div>
    </div>
  )
}

function WaveformAnimation() {
  return (
    <div className="flex items-center gap-1 h-8">
      {[...Array(7)].map((_, i) => (
        <div key={i} className="waveform-bar" />
      ))}
    </div>
  )
}

export default function OnboardingPage() {
  const [sessionId, setSessionId] = useState(null)
  const [currentQuestion, setCurrentQuestion] = useState(null)
  const [step, setStep] = useState(0)
  const [answer, setAnswer] = useState('')
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  const [isComplete, setIsComplete] = useState(false)
  const [uploadedImage, setUploadedImage] = useState(null)
  const [detectedFields, setDetectedFields] = useState({})
  const [isListening, setIsListening] = useState(false)
  const [inputMode, setInputMode] = useState('text') // 'text' | 'image' | 'voice'
  const { updateVendor, token } = useAuthStore()
  const navigate = useNavigate()
  const recognitionRef = useRef(null)

  // Wait for Zustand persist to hydrate the JWT token before calling the API.
  // On a fresh page load the token starts as null for one render cycle.
  useEffect(() => {
    if (!token) return
    startSession()
  }, [token])

  const startSession = async () => {
    setLoading(true)
    setError(null)
    try {
      const res = await onboardingApi.start()
      const data = res.data
      setSessionId(data.session_id)
      setCurrentQuestion(data.question)
      setStep(data.step || 0)
    } catch (err) {
      const msg = err.response?.data?.detail || 'Failed to start onboarding. Please try again.'
      setError(msg)
      toast.error(msg)
    } finally {
      setLoading(false)
    }
  }

  const submitAnswer = async () => {
    if (!answer.trim()) return
    setLoading(true)
    try {
      const res = await onboardingApi.answer(sessionId, answer)
      const data = res.data
      setDetectedFields(data.completed_fields || {})
      setAnswer('')
      if (data.is_complete) {
        setIsComplete(true)
        updateVendor({ onboarding_complete: true })
      } else {
        setCurrentQuestion(data.next_question)
        setStep(data.next_question?.step || step + 1)
      }
    } catch {
      toast.error('Failed to process answer')
    } finally {
      setLoading(false)
    }
  }

  const { getRootProps, getInputProps, isDragActive } = useDropzone({
    accept: { 'image/*': [] },
    maxFiles: 1,
    onDrop: async (files) => {
      if (!files[0] || !sessionId) return
      setLoading(true)
      setUploadedImage(URL.createObjectURL(files[0]))
      try {
        const res = await onboardingApi.uploadImage(sessionId, files[0])
        const data = res.data
        if (!data.success) {
          toast.error(data.message)
          setUploadedImage(null)
        } else {
          setDetectedFields(data.detected || {})
          setCurrentQuestion(data.question)
          toast.success('Product detected! AI filled in what it found 🎉')
          setInputMode('text')
        }
      } catch {
        toast.error('Image upload failed')
        setUploadedImage(null)
      } finally {
        setLoading(false)
      }
    },
  })

  const startVoice = () => {
    const SR = window.SpeechRecognition || window.webkitSpeechRecognition
    if (!SR) { toast.error('Voice not supported in this browser'); return }
    const recognition = new SR()
    recognition.lang = 'kn-IN'
    recognition.interimResults = false
    recognition.onresult = (e) => {
      setAnswer(e.results[0][0].transcript)
      setIsListening(false)
    }
    recognition.onerror = () => setIsListening(false)
    recognition.onend = () => setIsListening(false)
    recognitionRef.current = recognition
    recognition.start()
    setIsListening(true)
  }

  if (isComplete) {
    return (
      <div className="min-h-screen flex items-center justify-center px-4 pt-20">
        <motion.div
          className="text-center max-w-md"
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.6, type: 'spring' }}
        >
          <motion.div
            animate={{ rotate: [0, 10, -10, 0] }}
            transition={{ duration: 0.6, delay: 0.3 }}
            className="text-7xl mb-6"
          >🎉</motion.div>
          <h2 className="font-display text-4xl font-bold text-color-heading mb-4">
            Your storefront is <span className="gradient-text">ready!</span>
          </h2>
          <p className="text-color-muted mb-8">
            AI has catalogued your product and generated business insights.
            Let's explore your dashboard.
          </p>
          <button onClick={() => navigate('/dashboard')} className="btn-primary px-8 py-4 flex items-center gap-2 mx-auto">
            <Sparkles size={18} /> View My Dashboard
          </button>
        </motion.div>
      </div>
    )
  }

  return (
    <div className="min-h-screen pt-20 pb-16 px-4">
      <div className="max-w-xl mx-auto">

        {/* Header */}
        <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="text-center mb-10">
          <div className="inline-flex items-center gap-2 glass-card px-4 py-2 mb-4">
            <Sparkles size={14} className="text-terracotta-500" />
            <span className="text-terracotta-500 text-xs font-semibold uppercase tracking-widest">AI-Guided Onboarding</span>
          </div>
          <h1 className="font-display text-3xl font-bold text-color-heading">Set up your storefront</h1>
          <p className="text-color-muted text-sm mt-2">One question at a time. Your AI guide is ready.</p>
        </motion.div>

        <ProgressBar step={step} total={TOTAL_STEPS} />

        {/* Loading state */}
        {loading && !currentQuestion && !error && (
          <motion.div
            key="loading"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center py-16"
          >
            <div className="spinner w-10 h-10 mx-auto mb-4" />
            <p className="text-color-muted">Starting your AI guide…</p>
          </motion.div>
        )}

        {/* Error state */}
        {error && !loading && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="glass-card p-8 text-center rounded-2xl mb-6"
          >
            <p className="text-red-400 mb-2 font-medium">Something went wrong</p>
            <p className="text-color-muted text-sm mb-6">{error}</p>
            <button onClick={startSession} className="btn-primary inline-flex items-center gap-2 mx-auto">
              <RefreshCw size={16} /> Try Again
            </button>
          </motion.div>
        )}

        {/* Detected Fields Summary */}
        {Object.keys(detectedFields).length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            className="glass-card-warm p-4 mb-6 rounded-xl"
          >
            <p className="text-terracotta-500 text-xs font-semibold uppercase tracking-wide mb-2">AI Detected So Far</p>
            <div className="flex flex-wrap gap-2">
              {Object.entries(detectedFields).map(([k, v]) => (
                <span key={k} className="flex items-center gap-1 bg-terracotta-soft border border-terracotta-light text-terracotta-400 text-xs px-2 py-1 rounded-full">
                  <CheckCircle size={10} /> {k}: {String(v)}
                </span>
              ))}
            </div>
          </motion.div>
        )}

        {/* Question Card */}
        <AnimatePresence mode="wait">
          {currentQuestion && (
            <motion.div
              key={currentQuestion.field}
              initial={{ opacity: 0, x: 30 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -30 }}
              transition={{ duration: 0.35 }}
              className="glass-card p-8 mb-6 rounded-2xl"
            >
              <div className="flex items-start gap-3 mb-6">
                <div className="w-8 h-8 rounded-full bg-terracotta-500 flex items-center justify-center flex-shrink-0 mt-0.5">
                  <Sparkles size={14} className="text-color-heading" />
                </div>
                <p className="text-color-heading text-lg leading-relaxed font-medium">
                  {currentQuestion.question}
                </p>
              </div>

              {/* Input mode switcher */}
              {step === 0 && (
                <div className="flex gap-2 mb-6">
                  {[
                    { mode: 'text', label: 'Type', icon: '⌨️' },
                    { mode: 'image', label: 'Upload Photo', icon: '📷' },
                    { mode: 'voice', label: 'Voice', icon: '🎤' },
                  ].map(({ mode: m, label, icon }) => (
                    <button
                      key={m}
                      onClick={() => setInputMode(m)}
                      className={`flex-1 py-2 rounded-xl text-xs font-medium border transition-all ${
                        inputMode === m
                          ? 'border-terracotta-500 bg-terracotta-soft text-terracotta-500'
                          : 'border-warm text-color-muted hover:border-warm'
                      }`}
                    >
                      {icon} {label}
                    </button>
                  ))}
                </div>
              )}

              {/* Image Drop Zone */}
              {inputMode === 'image' && (
                <div
                  {...getRootProps()}
                  className={`border-2 border-dashed rounded-xl p-8 text-center cursor-pointer transition-all mb-4 ${
                    isDragActive ? 'border-terracotta-500 bg-terracotta-500/5' : 'border-warm hover:border-terracotta-500/40'
                  }`}
                >
                  <input {...getInputProps()} />
                  {uploadedImage ? (
                    <img src={uploadedImage} alt="product" className="w-32 h-32 object-cover rounded-xl mx-auto" />
                  ) : (
                    <>
                      <Upload size={32} className="text-color-faint mx-auto mb-3" />
                      <p className="text-color-muted text-sm">Drop your product photo here</p>
                      <p className="text-color-faint text-xs mt-1">AI will auto-detect category, material & more</p>
                    </>
                  )}
                </div>
              )}

              {/* Voice Input */}
              {inputMode === 'voice' && (
                <div className="text-center mb-4">
                  <button
                    onClick={isListening ? () => { recognitionRef.current?.stop(); setIsListening(false) } : startVoice}
                    className={`w-20 h-20 rounded-full mx-auto flex items-center justify-center transition-all mb-4 ${
                      isListening ? 'bg-red-500 animate-pulse' : 'bg-terracotta-500 hover:bg-amber-400'
                    }`}
                  >
                    {isListening ? <MicOff size={28} className="text-white" /> : <Mic size={28} className="text-color-heading" />}
                  </button>
                  {isListening && <WaveformAnimation />}
                  <p className="text-color-muted text-xs mt-2">
                    {isListening ? 'Listening in Kannada/English…' : 'Tap to speak'}
                  </p>
                </div>
              )}

              {/* Text Input */}
              {inputMode !== 'image' && (
                <div className="flex gap-3">
                  <input
                    type="text"
                    value={answer}
                    onChange={e => setAnswer(e.target.value)}
                    onKeyDown={e => e.key === 'Enter' && submitAnswer()}
                    placeholder="Your answer…"
                    className="input-field flex-1"
                    autoFocus
                  />
                  <button
                    onClick={submitAnswer}
                    disabled={loading || !answer.trim()}
                    className="btn-primary px-4 flex items-center gap-1"
                  >
                    {loading ? <div className="spinner w-4 h-4" /> : <ChevronRight size={18} />}
                  </button>
                </div>
              )}
            </motion.div>
          )}



        </AnimatePresence>
      </div>
    </div>
  )
}
