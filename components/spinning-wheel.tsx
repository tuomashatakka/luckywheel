'use client'

import React, { useState, useRef, useEffect, useCallback } from 'react'
import { motion, useAnimation, AnimatePresence, useAnimationFrame } from 'motion/react'
import { Settings, X } from 'lucide-react'
import confetti from 'canvas-confetti'

const SEGMENTS = 7
const COLORS = [
  '#FF6B6B', // Red
  '#4ECDC4', // Teal
  '#FFE66D', // Yellow
  '#FF9F43', // Orange
  '#6C5CE7', // Purple
  '#A8E6CF', // Mint
  '#FF8B94'  // Pink
]

const LABELS = [
  'Lucky Day!',
  'Big Win!',
  'Try Again',
  'Super Star',
  'Magic Moment',
  'Golden Ticket',
  'Happy Times'
]

const FACES: Record<string, React.ReactNode> = {
  'Lucky Day!': (
    <svg viewBox="0 0 100 100" className="w-full h-full">
      <circle cx="35" cy="40" r="5" fill="#333" />
      <circle cx="65" cy="40" r="5" fill="#333" />
      <path d="M 30 70 Q 50 85 70 70" stroke="#333" strokeWidth="4" fill="none" strokeLinecap="round" />
      <path d="M 20 30 Q 35 20 45 30" stroke="#333" strokeWidth="2" fill="none" />
      <path d="M 55 30 Q 65 20 80 30" stroke="#333" strokeWidth="2" fill="none" />
    </svg>
  ),
  'Big Win!': (
    <svg viewBox="0 0 100 100" className="w-full h-full">
      <path d="M 25 45 Q 35 35 45 45" stroke="#333" strokeWidth="6" fill="none" strokeLinecap="round" />
      <path d="M 55 45 Q 65 35 75 45" stroke="#333" strokeWidth="6" fill="none" strokeLinecap="round" />
      <path d="M 30 65 Q 50 95 70 65 Z" fill="#FF6B6B" stroke="#333" strokeWidth="2" />
      <circle cx="20" cy="60" r="8" fill="#FFDADA" opacity="0.6" />
      <circle cx="80" cy="60" r="8" fill="#FFDADA" opacity="0.6" />
    </svg>
  ),
  'Try Again': (
    <svg viewBox="0 0 100 100" className="w-full h-full">
      <path d="M 30 45 L 40 35 M 30 35 L 40 45" stroke="#333" strokeWidth="4" strokeLinecap="round" />
      <path d="M 60 45 L 70 35 M 60 35 L 70 45" stroke="#333" strokeWidth="4" strokeLinecap="round" />
      <path d="M 40 75 Q 50 65 60 75" stroke="#333" strokeWidth="4" fill="none" strokeLinecap="round" />
      <path d="M 80 20 Q 85 35 75 50" stroke="#4ECDC4" strokeWidth="3" fill="none" opacity="0.8" />
    </svg>
  ),
  'Super Star': (
    <svg viewBox="0 0 100 100" className="w-full h-full">
      <path d="M 35 40 L 40 30 L 45 40 L 55 40 L 47 48 L 50 58 L 40 52 L 30 58 L 33 48 L 25 40 Z" fill="#FFE66D" stroke="#333" strokeWidth="2" />
      <path d="M 65 40 L 70 30 L 75 40 L 85 40 L 77 48 L 80 58 L 70 52 L 60 58 L 63 48 L 55 40 Z" fill="#FFE66D" stroke="#333" strokeWidth="2" />
      <path d="M 35 75 Q 50 85 65 75" stroke="#333" strokeWidth="5" fill="none" strokeLinecap="round" />
    </svg>
  ),
  'Magic Moment': (
    <svg viewBox="0 0 100 100" className="w-full h-full">
      <path d="M 30 40 Q 35 30 40 40" stroke="#333" strokeWidth="4" fill="none" />
      <path d="M 60 40 Q 65 30 70 40" stroke="#333" strokeWidth="4" fill="none" />
      <rect x="45" y="65" width="10" height="4" rx="2" fill="#333" />
      <circle cx="20" cy="30" r="3" fill="#FFE66D" />
      <circle cx="80" cy="70" r="4" fill="#6C5CE7" />
    </svg>
  ),
  'Golden Ticket': (
    <svg viewBox="0 0 100 100" className="w-full h-full">
      <text x="25" y="50" fontSize="20" fill="#333" fontWeight="bold">$</text>
      <text x="55" y="50" fontSize="20" fill="#333" fontWeight="bold">$</text>
      <path d="M 30 75 Q 50 90 70 75" stroke="#333" strokeWidth="4" fill="none" strokeLinecap="round" />
      <path d="M 10 20 L 20 10 M 80 10 L 90 20" stroke="#FFE66D" strokeWidth="4" />
    </svg>
  ),
  'Happy Times': (
    <svg viewBox="0 0 100 100" className="w-full h-full">
      <path d="M 30 40 C 30 30, 40 30, 40 40" stroke="#333" strokeWidth="4" fill="none" />
      <path d="M 60 40 C 60 30, 70 30, 70 40" stroke="#333" strokeWidth="4" fill="none" />
      <path d="M 35 65 Q 50 80 65 65" stroke="#333" strokeWidth="4" fill="none" strokeLinecap="round" />
    </svg>
  )
}

export default function SpinningWheel() {
  const [segments, setSegments] = useState(7)
  const [customLabels, setCustomLabels] = useState<string[]>(LABELS)
  const [customColors, setCustomColors] = useState<string[]>(COLORS)
  const [isSpinning, setIsSpinning] = useState(false)
  const [result, setResult] = useState<string | null>(null)
  const [winningColor, setWinningColor] = useState('#FF6B6B')
  const [showWin, setShowWin] = useState(false)
  const [isSettingsOpen, setIsSettingsOpen] = useState(false)
  const controls = useAnimation()
  const wheelRef = useRef<HTMLDivElement>(null)
  const rotationRef = useRef(0)
  const velocityRef = useRef(0)
  const isDraggingRef = useRef(false)
  const startAngleRef = useRef(0)
  const startRotationRef = useRef(0)
  const lastTimeRef = useRef(0)

  const friction = 0.988 // Deceleration factor
  const stopThreshold = 0.5 // Speed at which the wheel stops

  // Generate dynamic labels and colors based on segment count
  const currentLabels = Array.from({ length: segments }).map((_, i) => {
    return customLabels[i] || LABELS[i % LABELS.length]
  })
  const currentColors = Array.from({ length: segments }).map((_, i) => {
    return customColors[i] || COLORS[i % COLORS.length]
  })

  const updateColor = (index: number, value: string) => {
    const newColors = [...customColors]
    while (newColors.length <= index) {
      newColors.push(COLORS[newColors.length % COLORS.length])
    }
    newColors[index] = value
    setCustomColors(newColors)
  }

  const triggerWinEffects = useCallback((color: string) => {
    const duration = 5 * 1000
    const animationEnd = Date.now() + duration
    const defaults = { startVelocity: 30, spread: 360, ticks: 60, zIndex: 0, colors: [color, '#ffffff', '#ffd700'] }

    const randomInRange = (min: number, max: number) => Math.random() * (max - min) + min

    const interval: any = setInterval(function() {
      const timeLeft = animationEnd - Date.now()

      if (timeLeft <= 0) {
        return clearInterval(interval)
      }

      const particleCount = 50 * (timeLeft / duration)
      
      confetti({
        ...defaults,
        particleCount,
        origin: { x: randomInRange(0.1, 0.3), y: Math.random() - 0.2 }
      })
      confetti({
        ...defaults,
        particleCount,
        origin: { x: randomInRange(0.7, 0.9), y: Math.random() - 0.2 }
      })

      const scalar = 2
      const dollar = confetti.shapeFromText({ text: '💵', scalar })
      confetti({
        ...defaults,
        particleCount: 5,
        shapes: [dollar],
        scalar,
        origin: { x: Math.random(), y: -0.1 }
      })
    }, 250)
  }, [])

  const calculateResult = useCallback(() => {
    const finalRotation = rotationRef.current % 360
    const normalizedRotation = finalRotation < 0 ? finalRotation + 360 : finalRotation
    const segmentAngle = 360 / segments
    
    // Pointer is at the top (-90 degrees). 
    // Segment 0 starts at 0 degrees (right).
    // The segment at the top is the one that was at (270 - rotation) mod 360.
    const winningIndex = (Math.floor((270 - normalizedRotation) / segmentAngle) % segments + segments) % segments
    
    const winLabel = currentLabels[winningIndex]
    const winColor = currentColors[winningIndex]
    setResult(winLabel)
    setWinningColor(winColor)

    // Trigger win effects for "good" results or small wheels
    const isBigWin = winLabel.toLowerCase().includes('win') || 
                     winLabel.toLowerCase().includes('star') || 
                     winLabel.toLowerCase().includes('ticket') ||
                     segments < 4;

    if (isBigWin) {
      setShowWin(true)
      triggerWinEffects(winColor)
      setTimeout(() => setShowWin(false), 6000)
    }
  }, [segments, currentLabels, currentColors, triggerWinEffects])

  useAnimationFrame((time, delta) => {
    if (isDraggingRef.current) return

    if (Math.abs(velocityRef.current) > 0) {
      // Apply momentum
      const step = velocityRef.current * (delta / 1000)
      rotationRef.current += step
      controls.set({ rotate: rotationRef.current })

      // Apply friction (normalized to delta)
      const frictionStep = Math.pow(friction, delta / 16)
      velocityRef.current *= frictionStep

      // Stop condition
      if (Math.abs(velocityRef.current) < stopThreshold) {
        velocityRef.current = 0
        if (isSpinning) {
          setIsSpinning(false)
          calculateResult()
        }
      }
    }
  })

  const updateLabel = (index: number, value: string) => {
    const newLabels = [...customLabels]
    while (newLabels.length <= index) {
      newLabels.push(LABELS[newLabels.length % LABELS.length])
    }
    newLabels[index] = value
    setCustomLabels(newLabels)
  }

  const addMomentum = (velocity = 0) => {
    setIsSpinning(true)
    setResult(null)
    
    // Add a base "kick" plus any flick velocity
    const kickBase = 1800 + Math.random() * 1200
    const flickBonus = Math.abs(velocity) * 0.5
    
    // Ensure we always spin in the direction of the flick, or clockwise for button
    const direction = velocity === 0 ? 1 : Math.sign(velocity)
    velocityRef.current += (kickBase + flickBonus) * direction
  }

  const getAngle = (x: number, y: number) => {
    if (!wheelRef.current) return 0
    const rect = wheelRef.current.getBoundingClientRect()
    const centerX = rect.left + rect.width / 2
    const centerY = rect.top + rect.height / 2
    return Math.atan2(y - centerY, x - centerX) * (180 / Math.PI)
  }

  const handlePanStart = (event: any, info: any) => {
    isDraggingRef.current = true
    setIsSpinning(false)
    velocityRef.current = 0
    startAngleRef.current = getAngle(info.point.x, info.point.y)
    startRotationRef.current = rotationRef.current
  }

  const handlePan = (event: any, info: any) => {
    const currentAngle = getAngle(info.point.x, info.point.y)
    const delta = currentAngle - startAngleRef.current
    const newRotation = startRotationRef.current + delta
    rotationRef.current = newRotation
    controls.set({ rotate: newRotation })
  }

  const handlePanEnd = (event: any, info: any) => {
    isDraggingRef.current = false
    
    // Calculate angular velocity from linear velocity
    // v = omega * r -> omega = v / r
    // We'll use a simplified conversion factor for "feel"
    const linearVelocity = info.velocity.x + info.velocity.y
    const angularVelocity = linearVelocity * 0.8
    
    if (Math.abs(angularVelocity) > 150) {
      setIsSpinning(true)
      setResult(null)
      velocityRef.current = angularVelocity
    } else {
      // Snap to result if we stopped dragging slowly
      calculateResult()
    }
  }

  return (
    <div className="flex flex-col items-center justify-center gap-12 p-8 relative w-full overflow-hidden">
      {/* Floating Settings Button */}
      <button
        onClick={() => setIsSettingsOpen(true)}
        className="fixed bottom-6 right-6 z-40 p-4 rounded-full bg-rose-500 text-white shadow-lg hover:bg-rose-600 hover:scale-110 active:scale-90 transition-all duration-300 group"
      >
        <Settings className="w-6 h-6 group-hover:rotate-90 transition-transform duration-500" />
      </button>

      {/* Settings Popover */}
      <AnimatePresence>
        {isSettingsOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsSettingsOpen(false)}
              className="fixed inset-0 bg-rose-950/20 backdrop-blur-sm z-[45]"
            />
            <motion.div
              initial={{ opacity: 0, scale: 0.9, y: 20, x: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0, x: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20, x: 20 }}
              className="fixed bottom-24 right-6 z-[50] w-[calc(100vw-3rem)] sm:w-96 bg-white/95 backdrop-blur-md p-6 rounded-[2.5rem] border-4 border-rose-100 shadow-2xl space-y-6"
            >
              <div className="flex justify-between items-center border-b border-rose-50 pb-4">
                <h3 className="text-rose-500 font-black text-lg uppercase tracking-widest">Wheel Settings</h3>
                <button 
                  onClick={() => setIsSettingsOpen(false)}
                  className="p-2 hover:bg-rose-50 rounded-full text-rose-300 transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="space-y-6 max-h-[60vh] overflow-y-auto pr-2 custom-scrollbar">
                {/* Segment Control */}
                <div className="space-y-4">
                  <div className="flex justify-between items-center">
                    <label className="text-rose-400 font-bold text-xs uppercase tracking-widest">Segments</label>
                    <span className="bg-rose-500 text-white px-3 py-1 rounded-full text-xs font-bold">{segments}</span>
                  </div>
                  <input 
                    type="range" 
                    min="2" 
                    max="12" 
                    value={segments} 
                    onChange={(e) => {
                      setSegments(parseInt(e.target.value))
                      setResult(null)
                      rotationRef.current = 0
                      velocityRef.current = 0
                      controls.set({ rotate: 0 })
                    }}
                    className="w-full h-2 bg-rose-100 rounded-lg appearance-none cursor-pointer accent-rose-500"
                  />
                  <p className="text-[10px] text-rose-300 font-bold text-center italic">Resets the wheel! (◕‿◕✿)</p>
                </div>

                {/* Custom Labels Editor */}
                <div className="space-y-4">
                  <label className="text-rose-400 font-bold text-xs uppercase tracking-widest block">Labels & Colors</label>
                  <div className="grid grid-cols-1 gap-3">
                    {Array.from({ length: segments }).map((_, i) => (
                      <div key={i} className="flex items-center gap-3 p-2 rounded-2xl bg-rose-50/50 border border-rose-100">
                        <input
                          type="color"
                          value={currentColors[i]}
                          onChange={(e) => updateColor(i, e.target.value)}
                          className="w-8 h-8 rounded-lg border-none cursor-pointer bg-transparent shrink-0"
                        />
                        <input
                          type="text"
                          value={customLabels[i] || ''}
                          placeholder={LABELS[i % LABELS.length]}
                          onChange={(e) => updateLabel(i, e.target.value)}
                          className="w-full px-3 py-2 text-xs rounded-xl border border-white focus:outline-none focus:ring-2 focus:ring-rose-400 text-rose-600 font-medium placeholder:text-rose-200 bg-white/80"
                        />
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>

      {/* Big Win Overlay */}
      <AnimatePresence>
        {showWin && (
          <motion.div
            initial={{ opacity: 0, scale: 0.5, rotate: -10 }}
            animate={{ 
              opacity: 1, 
              scale: [1, 1.1, 1], 
              rotate: [0, 2, -2, 0],
            }}
            transition={{
              duration: 0.5,
              scale: { repeat: Infinity, duration: 0.8, ease: "easeInOut" },
              rotate: { repeat: Infinity, duration: 0.4, ease: "easeInOut" }
            }}
            exit={{ opacity: 0, scale: 2, rotate: 20, filter: 'blur(10px)' }}
            className="fixed inset-0 z-50 flex items-center justify-center pointer-events-none p-4"
          >
            <motion.div 
              initial={{ y: 100, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              style={{ backgroundColor: winningColor + 'F2', borderColor: 'white' }}
              className="backdrop-blur-xl p-8 sm:p-16 rounded-[3rem] sm:rounded-[5rem] border-8 sm:border-[12px] shadow-[0_0_120px_rgba(255,255,255,0.9)] flex flex-col items-center gap-4 sm:gap-8 text-center relative overflow-hidden"
            >
               {/* Animated background shine */}
               <motion.div 
                 animate={{ x: ['-100%', '200%'] }}
                 transition={{ repeat: Infinity, duration: 2, ease: "linear" }}
                 className="absolute inset-0 bg-gradient-to-r from-transparent via-white/30 to-transparent skew-x-12 pointer-none"
               />

               <h2 className="text-6xl sm:text-9xl font-black text-white tracking-tighter drop-shadow-[0_8px_0_rgba(0,0,0,0.3)] italic">
                 BIG WIN!
               </h2>
               <p className="text-2xl sm:text-5xl font-black text-white drop-shadow-lg uppercase tracking-[0.2em] animate-pulse">
                 JACKPOT ✧･ﾟ
               </p>
               
               <div className="flex gap-4 sm:gap-8">
                 {Array.from({ length: 5 }).map((_, i) => (
                   <motion.span 
                    key={i}
                    animate={{ 
                      y: [0, -40, 0],
                      scale: [1, 1.8, 1],
                      rotate: [0, 360]
                    }}
                    transition={{ 
                      repeat: Infinity, 
                      duration: 0.6, 
                      delay: i * 0.1,
                      rotate: { duration: 1.5, repeat: Infinity, ease: "linear" }
                    }}
                    className="text-4xl sm:text-7xl drop-shadow-2xl"
                   >
                     💰
                   </motion.span>
                 ))}
               </div>

               <motion.div
                 animate={{ scale: [1, 1.2, 1] }}
                 transition={{ repeat: Infinity, duration: 1 }}
                 className="mt-4 text-white font-black text-xl sm:text-3xl tracking-widest"
               >
                 {result} ＼(≧▽≦)／
               </motion.div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      <div className="relative">
        {/* The Pointer */}
        <div className="absolute -top-4 left-1/2 -translate-x-1/2 z-10 w-6 h-8 sm:w-8 sm:h-10 bg-white shadow-lg clip-path-triangle flex items-center justify-center">
           <div className="w-0 h-0 border-l-[10px] sm:border-l-[12px] border-l-transparent border-r-[10px] sm:border-r-[12px] border-r-transparent border-t-[16px] sm:border-t-[20px] border-t-rose-500" />
        </div>

        {/* The Wheel */}
        <motion.div
          ref={wheelRef}
          animate={controls}
          onPanStart={handlePanStart}
          onPan={handlePan}
          onPanEnd={handlePanEnd}
          whileTap={{ scale: 0.95 }}
          className="relative w-[280px] h-[280px] sm:w-80 sm:h-80 rounded-full border-4 sm:border-8 border-white shadow-2xl overflow-hidden bg-white cursor-grab active:cursor-grabbing"
          style={{ transformOrigin: 'center', touchAction: 'none' }}
        >
          <svg viewBox="0 0 100 100" className="w-full h-full">
            {Array.from({ length: segments }).map((_, i) => {
              const startAngle = (i * 360) / segments
              const endAngle = ((i + 1) * 360) / segments
              const x1 = 50 + 50 * Math.cos((Math.PI * startAngle) / 180)
              const y1 = 50 + 50 * Math.sin((Math.PI * startAngle) / 180)
              const x2 = 50 + 50 * Math.cos((Math.PI * endAngle) / 180)
              const y2 = 50 + 50 * Math.sin((Math.PI * endAngle) / 180)

              const largeArcFlag = endAngle - startAngle <= 180 ? '0' : '1'

              return (
                <g key={i}>
                  <path
                    d={`M 50 50 L ${x1} ${y1} A 50 50 0 ${largeArcFlag} 1 ${x2} ${y2} Z`}
                    fill={currentColors[i]}
                  />
                  <text
                    x="75"
                    y="50"
                    fill="white"
                    fontSize={segments > 10 ? "3" : "4"}
                    fontWeight="bold"
                    transform={`rotate(${startAngle + 180 / segments}, 50, 50)`}
                    textAnchor="middle"
                    className="select-none"
                    style={{ textShadow: '0 1px 2px rgba(0,0,0,0.3)' }}
                  >
                    {currentLabels[i]}
                  </text>
                </g>
              )
            })}
          </svg>
          
          {/* Center Hub */}
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-16 h-16 bg-white rounded-full shadow-inner border-4 border-gray-100 flex items-center justify-center overflow-hidden">
            <AnimatePresence mode="wait">
              {result ? (
                <motion.div
                  key={result}
                  initial={{ scale: 0, rotate: -180 }}
                  animate={{ scale: 1, rotate: 0 }}
                  className="w-12 h-12"
                >
                  {FACES[result] || FACES['Lucky Day!']}
                </motion.div>
              ) : (
                <motion.div
                  key="idle"
                  animate={{ scale: [1, 1.1, 1] }}
                  transition={{ repeat: Infinity, duration: 1 }}
                  className="w-8 h-8 bg-rose-400 rounded-full"
                />
              )}
            </AnimatePresence>
          </div>
        </motion.div>
      </div>

      <div className="flex flex-col items-center gap-6 w-full">
        <button
          onClick={() => addMomentum()}
          className={`
            w-full sm:w-auto px-12 py-4 rounded-full text-xl sm:text-2xl font-bold tracking-wider transition-all duration-300
            bg-rose-500 text-white hover:bg-rose-600 hover:scale-105 active:scale-95 shadow-[0_8px_0_rgb(190,18,60)] hover:shadow-[0_4px_0_rgb(190,18,60)] hover:translate-y-[4px] active:shadow-none active:translate-y-[8px]
          `}
        >
          {isSpinning ? 'MORE MOMENTUM!' : 'SPIN THE WHEEL!'}
        </button>

        <div className="h-24 flex flex-col items-center justify-center gap-2 text-center">
          {result && (
            <>
              <motion.div
                initial={{ opacity: 0, y: 20, scale: 0.5 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                className="text-3xl sm:text-4xl font-black text-rose-600 drop-shadow-sm"
              >
                {result}
              </motion.div>
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="text-rose-400 font-bold text-sm sm:text-base"
              >
                {result === 'Try Again' ? 'Don\'t give up! (╥﹏╥)' : 'Amazing luck! (≧◡≦)'}
              </motion.div>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
