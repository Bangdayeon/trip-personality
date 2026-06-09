import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { Helmet } from 'react-helmet-async'

type Photo = { src: string; rotate: number; top: string; topMobile?: string; left: string; w: number; wMobile: number; h: number; floatDuration: number; floatDelay: number }

const PHOTOS: Photo[] = [
  { src: '/images/landing01.png', rotate: -8,  top: '15%',                   left: '50%', w: 158, wMobile: 104, h: 88, floatDuration: 2.4, floatDelay: 0   },
  { src: '/images/landing02.png', rotate:  6,  top: 'calc(32% - 8px)', topMobile: 'calc(35% - 8px)', left: '74%', w: 172, wMobile: 113, h: 94, floatDuration: 2.8, floatDelay: 0.7 },
  { src: '/images/landing03.png', rotate: -4,  top: 'calc(67% - 8px)', topMobile: 'calc(63% - 8px)', left: '74%', w: 114, wMobile: 76,  h: 86, floatDuration: 2.6, floatDelay: 1.4 },
  { src: '/images/landing04.png', rotate:  9,  top: '82%',                                            left: '50%', w: 122, wMobile: 80,  h: 90, floatDuration: 3.0, floatDelay: 0.3 },
  { src: '/images/landing05.png', rotate: -6,  top: 'calc(67% + 8px)', topMobile: 'calc(63% + 8px)', left: '26%', w: 124, wMobile: 82,  h: 92, floatDuration: 2.5, floatDelay: 1.1 },
  { src: '/images/landing06.png', rotate:  4,  top: 'calc(32% + 8px)', topMobile: 'calc(35% + 8px)', left: '26%', w: 148, wMobile: 97,  h: 86, floatDuration: 2.9, floatDelay: 0.9 },
]

function useIsMobile() {
  const [isMobile, setIsMobile] = useState(() => window.innerWidth < 640)
  useEffect(() => {
    const handler = () => setIsMobile(window.innerWidth < 640)
    window.addEventListener('resize', handler)
    return () => window.removeEventListener('resize', handler)
  }, [])
  return isMobile
}

export function LandingPage() {
  const isMobile = useIsMobile()

  return (
    <>
      <Helmet>
        <title>여행 성격 테스트 - 나의 여행 유형은?</title>
        <meta
          name="description"
          content="나는 어떤 여행자일까? 간단한 성격 검사로 나의 여행 스타일을 알아보세요. 계획형, 즉흥형, 모험형, 휴양형 등 다양한 여행 유형 중 나는?"
        />
      </Helmet>

      <div className="h-screen relative overflow-hidden flex items-center justify-center">

        {/* 사진들 */}
        {PHOTOS.map((photo, i) => (
          <div
            key={i}
            className="absolute select-none"
            style={{
              top: isMobile ? (photo.topMobile ?? photo.top) : photo.top,
              left: photo.left,
              transform: 'translate(-50%, -50%)',
              zIndex: 1,
            }}
          >
            <div style={{ transform: `rotate(${photo.rotate}deg)` }}>
              <div
                style={{
                  animation: `photoFloat ${photo.floatDuration}s linear infinite ${photo.floatDelay}s`,
                }}
              >
                <img
                  src={photo.src}
                  alt=""
                  draggable={false}
                  className="block"
                  style={{ width: isMobile ? photo.wMobile : photo.w }}
                />
              </div>
            </div>
          </div>
        ))}

        {/* 중앙 콘텐츠 */}
        <div
          className="relative z-10 text-center"
          style={{ fontFamily: "'KyoboHandwriting', sans-serif" }}
        >
          <p className="text-gray-800 text-2xl md:text-5xl mb-6">
            나의 여행 스타일
          </p>
          <Link
            to="/test"
            className="inline-block text-gray-900 text-lg md:text-3xl px-8 py-3 rounded-full transition-colors hover:opacity-70"
          >
            기록하기 &gt;&gt;
          </Link>
        </div>
      </div>
    </>
  )
}
