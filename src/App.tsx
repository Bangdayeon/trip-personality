import { createBrowserRouter, RouterProvider } from 'react-router-dom'
import { HelmetProvider } from 'react-helmet-async'
import { QuizProvider } from './context/QuizContext'
import { LandingPage } from './pages/LandingPage'
import { TestPage } from './pages/TestPage'
import { ResultPage } from './pages/ResultPage'

const router = createBrowserRouter([
  { path: '/', element: <LandingPage /> },
  { path: '/test', element: <TestPage /> },
  { path: '/result', element: <ResultPage /> },
])

export function App() {
  return (
    <HelmetProvider>
      <QuizProvider>
        {/* 전체 페이지 공통 종이 질감 레이어 */}
        <svg
          aria-hidden="true"
          style={{ position: 'fixed', inset: 0, width: '100%', height: '100%', pointerEvents: 'none', zIndex: 0 }}
        >
          <defs>
            <filter id="paper-grain" x="0%" y="0%" width="100%" height="100%" colorInterpolationFilters="sRGB">
              <feTurbulence type="fractalNoise" baseFrequency="0.2" numOctaves="4" seed="3" stitchTiles="stitch" result="noise" />
              <feDiffuseLighting in="noise" lightingColor="#ffffff" surfaceScale="0.8" result="lit">
                <feDistantLight azimuth="40" elevation="55" />
              </feDiffuseLighting>
              <feGaussianBlur in="lit" stdDeviation="0.6" result="blurred" />
            </filter>
          </defs>
          <rect width="100%" height="100%" filter="url(#paper-grain)" opacity="0.12" style={{ mixBlendMode: 'multiply' }} />
        </svg>
        <RouterProvider router={router} />
      </QuizProvider>
    </HelmetProvider>
  )
}
