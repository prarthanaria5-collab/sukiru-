import { useState } from 'react'
import api from '../api/axios'

const QUIZ_DATA = {
  Programming: [
    { q: "What is the primary goal of JavaScript in web development?", a: ["Styling", "Interactivity", "Database storage", "Hardware control"], c: 1 },
    { q: "Which symbol is used for comments in many programming languages?", a: ["//", "##", "$$", "&&"], c: 0 },
    { q: "What does HTML stand for?", a: ["Hyper Text Markup Language", "High Tech Multi Language", "Hyper Tool Multi Logic", "Home Tool Markup Language"], c: 0 },
    { q: "In programming, what is a 'variable'?", a: ["A fixed value", "A container for storing data", "A type of error", "A hardware component"], c: 1 },
    { q: "Which of these is a popular JavaScript framework?", a: ["Python", "React", "Excel", "Figma"], c: 1 },
  ],
  Design: [
    { q: "What is the main purpose of UI design?", a: ["Writing code", "Creating the visual layout and interface", "Managing servers", "Marketing products"], c: 1 },
    { q: "Which tool is standard for modern UI/UX prototyping?", a: ["Word", "Figma", "Paint", "Excel"], c: 1 },
    { q: "What does 'User Experience' (UX) focus on?", a: ["How fast the site loads", "The overall feeling of the user while interacting", "The color of the logo only", "The price of the software"], c: 1 },
    { q: "Which color model is primarily used for digital screens?", a: ["CMYK", "RGB", "RYB", "Pantone"], c: 1 },
    { q: "What is 'White Space' in design?", a: ["A mistake", "The empty space between elements", "A type of font", "A background image"], c: 1 },
  ],
  Music: [
    { q: "How many strings does a standard acoustic guitar have?", a: ["4", "6", "8", "12"], c: 1 },
    { q: "What is 'Music Production'?", a: ["Just singing", "The process of creating and refining a musical track", "Selling instruments", "Organizing concerts"], c: 1 },
    { q: "Which instrument is known as the 'King of Instruments'?", a: ["Guitar", "Piano", "Violin", "Drums"], c: 1 },
    { q: "What does 'Tempo' refer to in music?", a: ["The volume", "The speed or pace", "The pitch", "The duration"], c: 1 },
    { q: "What is a 'Melody'?", a: ["A sequence of notes", "The background noise", "The lyrics only", "The instrument used"], c: 0 },
  ],
  General: [
    { q: "What is the name of our platform?", a: ["SkillSwap", "Sukiru Intercambio", "EduMarket", "PeerLearn"], c: 1 },
    { q: "How do you earn credits on Sukiru Intercambio?", a: ["By teaching others", "By waiting", "By doing nothing", "By deleting your account"], c: 0 },
    { q: "What can you do with credits?", a: ["Buy food", "Book learning sessions", "Exchange for cash", "Nothing"], c: 1 },
    { q: "What is a 'Peer-to-Peer' exchange?", a: ["Direct exchange between individuals", "Buying from a store", "Learning from a robot", "Watching TV"], c: 0 },
    { q: "Where can you find your session history?", a: ["Settings", "Dashboard/Sessions", "Profile", "Login page"], c: 1 },
  ]
};

export default function QuizModal({ isOpen, onClose, onReward, category = 'General' }) {
  const [currentStep, setCurrentStep] = useState(0) // 0: Start, 1: Quiz, 2: Result
  const [answers, setAnswers] = useState({})
  const [loading, setLoading] = useState(false)
  const [result, setResult] = useState(null)

  if (!isOpen) return null

  const questions = QUIZ_DATA[category] || QUIZ_DATA.General

  const handleAnswer = (questionIdx, answerIdx) => {
    setAnswers({ ...answers, [questionIdx]: answerIdx })
  }

  const handleSubmit = async () => {
    if (Object.keys(answers).length < questions.length) {
      alert(`Please answer all ${questions.length} questions!`)
      return
    }

    let correct = 0
    questions.forEach((q, idx) => {
      if (answers[idx] === q.c) correct++
    })

    setLoading(true)
    try {
      const res = await api.post('/users/quiz-reward', { correctAnswers: correct })
      setResult({ correct, total: questions.length, reward: correct * 0.5, message: res.data.message })
      setCurrentStep(2)
      onReward?.()
    } catch (e) {
      alert("Error submitting quiz results.")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="modal-overlay" style={{ 
      display: 'flex', 
      alignItems: 'center', 
      justifyContent: 'center',
      position: 'fixed',
      top: 0,
      left: 0,
      right: 0,
      bottom: 0,
      backgroundColor: 'rgba(0, 0, 0, 0.8)',
      zIndex: 9999,
      backdropFilter: 'blur(8px)'
    }}>
      <div className="modal-content" style={{ 
        maxWidth: 600, 
        width: '90%', 
        maxHeight: '90vh', 
        overflowY: 'auto',
        position: 'relative',
        zIndex: 10000,
        backgroundColor: '#1a1a1a',
        borderRadius: '16px',
        border: '1px solid rgba(255, 255, 255, 0.1)',
        padding: '32px'
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 24, alignItems: 'center' }}>
          <h2 style={{ fontSize: 24, fontWeight: 800, margin: 0 }}>🧠 {category} Quiz</h2>
          <button className="btn-close" onClick={onClose} style={{ fontSize: 32, cursor: 'pointer', background: 'none', border: 'none', color: '#fff' }}>&times;</button>
        </div>

        {currentStep === 0 && (
          <div className="text-center" style={{ padding: '20px 0' }}>
            <div style={{ fontSize: 60, marginBottom: 24 }}>📚</div>
            <p style={{ fontSize: 18, marginBottom: 32, lineHeight: 1.6, color: 'var(--text-secondary)' }}>
              Test your knowledge on <strong>{category}</strong> and earn <strong>0.5 credits</strong> for every correct answer!
            </p>
            <button className="btn btn-primary" onClick={() => setCurrentStep(1)}>Start {category} Quiz</button>
          </div>
        )}

        {currentStep === 1 && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 24 }}>
            {questions.map((q, idx) => (
              <div key={idx} className="card" style={{ background: 'rgba(255,255,255,0.03)', border: '1px solid rgba(255,255,255,0.05)' }}>
                <p style={{ fontWeight: 600, marginBottom: 16, fontSize: 16 }}>{idx + 1}. {q.q}</p>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 12 }}>
                  {q.a.map((opt, optIdx) => (
                    <button
                      key={optIdx}
                      onClick={() => handleAnswer(idx, optIdx)}
                      className={`btn btn-sm ${answers[idx] === optIdx ? 'btn-primary' : 'btn-ghost'}`}
                      style={{ textAlign: 'left', justifyContent: 'flex-start', padding: '12px 16px' }}
                    >
                      {opt}
                    </button>
                  ))}
                </div>
              </div>
            ))}
            <button className="btn btn-primary" style={{ marginTop: 24, padding: '16px' }} onClick={handleSubmit} disabled={loading}>
              {loading ? 'Submitting...' : 'Submit Quiz'}
            </button>
          </div>
        )}

        {currentStep === 2 && (
          <div className="text-center" style={{ padding: '20px 0' }}>
            <div style={{ fontSize: 60, marginBottom: 24 }}>🎉</div>
            <h3 style={{ fontSize: 28, marginBottom: 12 }}>Quiz Completed!</h3>
            <p style={{ fontSize: 18, color: 'var(--text-secondary)', marginBottom: 32 }}>
              You got <strong>{result.correct} / {result.total}</strong> correct.
            </p>
            <div className="alert alert-success" style={{ marginBottom: 32, padding: '16px' }}>
              {result.message}
            </div>
            <button className="btn btn-primary" onClick={onClose}>Back to Learning</button>
          </div>
        )}
      </div>
    </div>
  )
}
