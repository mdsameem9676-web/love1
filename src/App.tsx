import React from 'react';
import { AnimatePresence, motion, MotionConfig } from 'motion/react';
import { BrowserRouter, Route, Routes } from 'react-router-dom';
import { UniverseProvider, useUniverse } from './context/UniverseContext';
import { AdminDashboard } from './components/admin/AdminDashboard';
import { NavigationShell } from './components/layout/NavigationShell';
import { FinalLoveLetter } from './components/sections/FinalLoveLetter';
import { HomeHub } from './components/sections/HomeHub';
import { JealousBoyfriendZone } from './components/sections/JealousBoyfriendZone';
import { LoveQuestionGame } from './components/sections/LoveQuestionGame';
import { MemoryLane } from './components/sections/MemoryLane';
import { PasswordGate } from './components/sections/PasswordGate';
import { ReasonsILoveYou } from './components/sections/ReasonsILoveYou';
import { SecretLoveLocker } from './components/sections/SecretLoveLocker';
import { WelcomeScreen } from './components/sections/WelcomeScreen';

const SectionContent: React.FC = () => {
  const { activeSection } = useUniverse();

  const renderSection = () => {
    switch (activeSection) {
      case 'home':
        return <HomeHub />;
      case 'memories':
        return <MemoryLane />;
      case 'reasons':
        return <ReasonsILoveYou />;
      case 'jealousy':
        return <JealousBoyfriendZone />;
      case 'locker':
        return <SecretLoveLocker />;
      case 'final-letter':
        return <FinalLoveLetter />;
      default:
        return <HomeHub />;
    }
  };

  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={activeSection}
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        exit={{ opacity: 0, y: -10 }}
        transition={{ duration: 0.3, ease: 'easeOut' }}
      >
        {renderSection()}
      </motion.div>
    </AnimatePresence>
  );
};

const UniverseRouter: React.FC = () => {
  const { stage, loadingConfig } = useUniverse();

  if (stage === 'checking' || loadingConfig) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center gap-4 bg-gradient-to-br from-rose-100 via-pink-100 to-purple-100 text-rose-800">
        <motion.div
          animate={{ scale: [1, 1.2, 1] }}
          transition={{ duration: 1.1, repeat: Infinity }}
          className="text-5xl"
        >
          ❤️
        </motion.div>
        <p className="font-display text-xl font-bold">
          Preparing Your Little Universe...
        </p>
      </div>
    );
  }

  return (
    <AnimatePresence mode="wait">
      {stage === 'locked' && (
        <motion.div
          key="stage-locked"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <PasswordGate />
        </motion.div>
      )}

      {stage === 'welcome' && (
        <motion.div
          key="stage-welcome"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <WelcomeScreen />
        </motion.div>
      )}

      {stage === 'love-question' && (
        <motion.div
          key="stage-question"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <LoveQuestionGame />
        </motion.div>
      )}

      {stage === 'universe' && (
        <motion.div
          key="stage-universe"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          <NavigationShell>
            <SectionContent />
          </NavigationShell>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export function App() {
  return (
    <MotionConfig reducedMotion="user">
      <BrowserRouter>
        <Routes>
          <Route path="/admin/*" element={<AdminDashboard />} />
          <Route
            path="*"
            element={
              <UniverseProvider>
                <UniverseRouter />
              </UniverseProvider>
            }
          />
        </Routes>
      </BrowserRouter>
    </MotionConfig>
  );
}

export default App;
