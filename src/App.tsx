import { useCallback, useEffect, useState } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
import { Navigation } from './components/Navigation';
import { Footer } from './components/Footer';
import { LandingPage } from './components/LandingPage';
import { WriteLetterPage } from './components/WriteLetterPage';
import { ExploreSkyPage } from './components/ExploreSkyPage';
import { MyLettersPage } from './components/MyLettersPage';
import { PrivacyModal } from './components/PrivacyModal';
import { repository } from './lib/repository';
import { soundFX } from './lib/sound';
import type { AppRoute } from './types/afterwords';

export default function App() {
  const [route, setRoute] = useState<AppRoute>('home');
  const [scrolled, setScrolled] = useState(false);
  const [soundEnabled, setSoundEnabled] = useState(false);
  const [privacyOpen, setPrivacyOpen] = useState(false);
  const [skyRefreshToken, setSkyRefreshToken] = useState(0);

  // Initialize anonymous session quietly on load (errors are surfaced per view)
  useEffect(() => {
    repository.ensureSession().catch(() => {
      // View-level fetches display clear retryable states if auth fails
    });
  }, []);

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 36);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const handleNavigate = useCallback((nextRoute: AppRoute, sectionId?: string) => {
    setRoute(nextRoute);
    if (nextRoute === 'home' && sectionId) {
      window.setTimeout(() => {
        const el = document.getElementById(sectionId);
        if (el) {
          el.scrollIntoView({ behavior: 'smooth' });
        }
      }, 120);
      return;
    }
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleToggleSound = useCallback(() => {
    setSoundEnabled((prev) => {
      const next = !prev;
      soundFX.setEnabled(next);
      return next;
    });
  }, []);

  const bumpSkyRefresh = useCallback(() => {
    setSkyRefreshToken((prev) => prev + 1);
  }, []);

  return (
    <MotionConfig reducedMotion="user">
      <div className="flex min-h-screen flex-col text-[#253B56]">
        <Navigation
          currentRoute={route}
          onNavigate={handleNavigate}
          scrolled={scrolled}
        />

        <main className="flex-1">
          <AnimatePresence mode="wait">
            {route === 'home' && (
              <motion.div
                key="home"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.32, ease: [0.16, 1, 0.3, 1] }}
              >
                <LandingPage onNavigate={(next) => handleNavigate(next)} />
              </motion.div>
            )}

            {route === 'write' && (
              <motion.div
                key="write"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -12 }}
                transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
              >
                <WriteLetterPage
                  onNavigate={(next) => handleNavigate(next)}
                  onLetterCreated={bumpSkyRefresh}
                />
              </motion.div>
            )}

            {route === 'explore' && (
              <motion.div
                key="explore"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
              >
                <ExploreSkyPage
                  onNavigate={(next) => handleNavigate(next)}
                  refreshToken={skyRefreshToken}
                />
              </motion.div>
            )}

            {route === 'my-letters' && (
              <motion.div
                key="my-letters"
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.32, ease: [0.16, 1, 0.3, 1] }}
              >
                <MyLettersPage
                  onNavigate={(next) => handleNavigate(next)}
                  onOpenPrivacy={() => setPrivacyOpen(true)}
                  onSkyChanged={bumpSkyRefresh}
                />
              </motion.div>
            )}
          </AnimatePresence>
        </main>

        <Footer
          onNavigate={handleNavigate}
          onOpenPrivacy={() => setPrivacyOpen(true)}
          soundEnabled={soundEnabled}
          onToggleSound={handleToggleSound}
          dataMode={repository.mode}
        />

        <AnimatePresence>
          {privacyOpen && (
            <PrivacyModal
              dataMode={repository.mode}
              onClose={() => setPrivacyOpen(false)}
            />
          )}
        </AnimatePresence>
      </div>
    </MotionConfig>
  );
}
