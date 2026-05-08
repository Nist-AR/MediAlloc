import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAuth } from '../context/AuthContext';

const steps = [
  {
    num: '01',
    title: 'Input Zones',
    desc: 'Define healthcare zones with population, infection rates, mortality data, and resource requirements.',
    icon: '📍',
  },
  {
    num: '02',
    title: 'Calculate Risk',
    desc: 'A weighted formula computes a risk score for each zone based on four key epidemiological factors.',
    icon: '📊',
  },
  {
    num: '03',
    title: 'Greedy Allocation',
    desc: 'Zones are sorted by risk score (O(n log n)) and resources are distributed to highest-risk zones first.',
    icon: '⚙️',
  },
  {
    num: '04',
    title: 'View Results',
    desc: 'Inspect per-zone allocations, shortfalls, heatmap visualization, and simulate disaster scenarios.',
    icon: '✅',
  },
];

export default function Landing() {
  const { isAuthenticated } = useAuth();

  return (
    <div className="min-h-screen bg-transparent">
      {/* Header */}
      <header className="border-b border-surface-700/60 bg-surface-800/70" style={{backdropFilter:'blur(12px)',WebkitBackdropFilter:'blur(12px)'}}>
        <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-primary-700 rounded-lg flex items-center justify-center">
              <span className="text-white text-sm font-bold">+</span>
            </div>
            <span className="font-semibold" style={{color:'#0f172a'}}>MediAlloc</span>
          </div>
          <div className="flex items-center gap-3">
            {isAuthenticated ? (
              <Link to="/dashboard" className="btn-primary text-sm">
                Go to Dashboard
              </Link>
            ) : (
              <>
                <Link to="/login" className="btn-secondary text-sm">
                  Login
                </Link>
                <Link to="/register" className="btn-primary text-sm">
                  Register
                </Link>
              </>
            )}
          </div>
        </div>
      </header>

      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-b from-rose-50/30 via-transparent to-transparent pointer-events-none" />

        <div className="relative max-w-4xl mx-auto px-6 py-24 text-center">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <div className="inline-flex items-center gap-2 bg-rose-50 border border-rose-200 rounded-full px-4 py-1.5 mb-6" style={{backdropFilter:'blur(8px)'}}>
              <span className="w-2 h-2 bg-rose-500 rounded-full animate-pulse" />
              <span className="text-rose-700 text-sm font-medium">DAA Project — Greedy Algorithm</span>
            </div>

            <h1 className="text-4xl sm:text-5xl md:text-6xl font-bold leading-tight" style={{color:'#0f172a'}}>
              Allocate Medical Resources
              <span className="block mt-2" style={{color:'#1d4ed8'}}>Where It Matters Most</span>
            </h1>
            <p className="mt-6 text-lg max-w-2xl mx-auto leading-relaxed" style={{color:'#4b5563'}}>
              A data-driven platform that uses a Greedy Algorithm to distribute limited healthcare
              resources — vaccines, oxygen, ambulances — to the highest-risk zones during emergencies.
            </p>

            <div className="mt-10 flex flex-col sm:flex-row items-center justify-center gap-4">
              {isAuthenticated ? (
                <Link to="/dashboard" className="btn-primary px-8 py-3 text-base">
                  Open Dashboard →
                </Link>
              ) : (
                <>
                  <Link to="/register" className="btn-primary px-8 py-3 text-base">
                    Get Started →
                  </Link>
                  <Link to="/login" className="btn-secondary px-8 py-3 text-base">
                    Login with Demo
                  </Link>
                </>
              )}
            </div>
          </motion.div>

          {/* Risk score formula preview */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.3 }}
            className="mt-16 card p-6 text-left max-w-2xl mx-auto"
          >
            <p className="text-xs uppercase tracking-wider mb-3 font-semibold" style={{color:'#6b7280'}}>Risk Score Formula</p>
            <code className="text-sm leading-relaxed" style={{color:'#2563eb'}}>
              Risk Score = (Infection Rate × <span style={{color:'#d97706',fontWeight:600}}>0.4</span>) + (Mortality Rate × <span style={{color:'#d97706',fontWeight:600}}>0.3</span>)
              <br />
              &nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;&nbsp;+ (Density Normalized × <span style={{color:'#d97706',fontWeight:600}}>0.2</span>) + (Hospital Shortage × <span style={{color:'#d97706',fontWeight:600}}>0.1</span>)
            </code>
            <div className="mt-3 flex items-center gap-2">
              <span className="text-xs" style={{color:'#6b7280'}}>Time Complexity:</span>
              <span className="text-xs font-mono px-2 py-0.5 rounded"
                style={{background:'rgba(220,252,231,0.8)',color:'#15803d',border:'1px solid rgba(134,239,172,0.5)'}}>O(n log n)</span>
            </div>
          </motion.div>
        </div>
      </section>

      {/* How it works */}
      <section className="max-w-6xl mx-auto px-6 py-16">
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5 }}
        >
          <h2 className="text-2xl font-bold text-center mb-3" style={{color:'#0f172a'}}>How It Works</h2>
          <p className="text-center mb-12 text-sm" style={{color:'#4b5563'}}>Four steps from raw data to optimised allocation</p>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {steps.map((step, i) => (
              <motion.div
                key={step.num}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.4, delay: i * 0.1 }}
                className="card p-6"
              >
                <div className="text-3xl mb-3">{step.icon}</div>
                <div className="text-xs font-mono mb-1" style={{color:'#2563eb'}}>{step.num}</div>
                <h3 className="font-semibold mb-2" style={{color:'#111827'}}>{step.title}</h3>
                <p className="text-sm leading-relaxed" style={{color:'#4b5563'}}>{step.desc}</p>
              </motion.div>
            ))}
          </div>
        </motion.div>
      </section>

      {/* Footer */}
      <footer className="border-t py-8 text-center text-sm" style={{borderColor:'rgba(203,213,225,0.4)',color:'#6b7280'}}>
        <p>MediAlloc — DAA Course Project · Greedy Algorithm for Healthcare Resource Allocation</p>
      </footer>
    </div>
  );
}
