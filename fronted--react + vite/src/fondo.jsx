import { useState, useEffect } from 'react'
import Particles, { initParticlesEngine } from '@tsparticles/react'
import { loadSlim } from '@tsparticles/slim'

function Fondo() {
  const [listas, setListas] = useState(false)

  useEffect(() => {
    initParticlesEngine(async (engine) => {
      await loadSlim(engine)
    }).then(() => setListas(true))
  }, [])

  if (!listas) return null

  return (
    <Particles
      id="particulas"
      options={{
        fullScreen: { enable: true, zIndex: -1 },
        background: { color: '#0f172a' },
        fpsLimit: 60,
        detectRetina: true,
        particles: {
          number: { value: 70 },
          color: { value: '#60a5fa' },
          links: { enable: true, color: '#60a5fa', distance: 140, opacity: 0.4 },
          move: { enable: true, speed: 1 },
          opacity: { value: 0.6 },
          size: { value: { min: 1, max: 3 } }
        },
        interactivity: {
          events: {
            onHover: { enable: true, mode: 'grab' },
            onClick: { enable: true, mode: 'push' }
          },
          modes: {
            grab: { distance: 160 },
            push: { quantity: 3 }
          }
        }
      }}
    />
  )
}

export default Fondo