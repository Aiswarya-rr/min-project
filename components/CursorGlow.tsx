"use client"

import { useEffect, useRef } from "react"

export default function GlowCursor() {
  const mainRef = useRef<HTMLDivElement>(null)
  const dot1Ref = useRef<HTMLDivElement>(null)
  const dot2Ref = useRef<HTMLDivElement>(null)
  const dot3Ref = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const main = mainRef.current
    const d1 = dot1Ref.current
    const d2 = dot2Ref.current
    const d3 = dot3Ref.current
    if (!main || !d1 || !d2 || !d3) return

    let mouseX = 0
    let mouseY = 0

    let x1 = 0, y1 = 0
    let x2 = 0, y2 = 0
    let x3 = 0, y3 = 0
    let xMain = 0, yMain = 0

    const onMove = (e: MouseEvent) => {
      mouseX = e.clientX
      mouseY = e.clientY
    }

    window.addEventListener("mousemove", onMove)

    const animate = () => {
      // Main glow
      xMain += (mouseX - xMain) * 0.15
      yMain += (mouseY - yMain) * 0.15

      // Trailing dots
      x1 += (xMain - x1) * 0.12
      y1 += (yMain - y1) * 0.12

      x2 += (x1 - x2) * 0.12
      y2 += (y1 - y2) * 0.12

      x3 += (x2 - x3) * 0.12
      y3 += (y2 - y3) * 0.12

      main.style.transform = `translate(${xMain}px, ${yMain}px)` 
      d1.style.transform = `translate(${x1}px, ${y1}px)` 
      d2.style.transform = `translate(${x2}px, ${y2}px)` 
      d3.style.transform = `translate(${x3}px, ${y3}px)` 

      requestAnimationFrame(animate)
    }

    animate()
    return () => window.removeEventListener("mousemove", onMove)
  }, [])

  return (
    <>
      {/* Main Glow */}
      <div
        ref={mainRef}
        className="fixed top-0 left-0 w-5 h-5 rounded-full
        bg-yellow-300/80 blur-md
        shadow-[0_0_40px_20px_rgba(253,224,71,0.5)]
        pointer-events-none z-[9999]"
      />

      {/* Small Dots */}
      <div
        ref={dot1Ref}
        className="fixed top-0 left-0 w-2 h-2 rounded-full
        bg-yellow-300/50 pointer-events-none z-[9998]"
      />

      <div
        ref={dot2Ref}
        className="fixed top-0 left-0 w-1.5 h-1.5 rounded-full
        bg-yellow-200  pointer-events-none z-[9997]"
      />

      <div
        ref={dot3Ref}
        className="fixed top-0 left-0 w-1 h-1 rounded-full
        bg-blue-500 blur-sm pointer-events-none z-[9996]"
      />
    </>
  )
}
