import { useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import Hero from '../components/landing/Hero.jsx';
import HowItWorks from '../components/landing/HowItWorks.jsx';
import TeamWave from '../components/landing/TeamWave.jsx';
import Features from '../components/landing/Features.jsx';
import BugBand from '../components/landing/BugBand.jsx';
import Ending from '../components/landing/Ending.jsx';

// Links such as /#how open this page, then scroll to that part.
export default function HomePage() {
  const { hash, key } = useLocation();

  useEffect(() => {
    if (hash) document.getElementById(hash.slice(1))?.scrollIntoView();
  }, [hash, key]);

  return (
    <>
      <Hero />
      <HowItWorks />
      <TeamWave />
      <Features />
      <BugBand />
      <Ending />
    </>
  );
}
