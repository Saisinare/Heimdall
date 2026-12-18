import Hero from '../components/landing/Hero.jsx';
import HowItWorks from '../components/landing/HowItWorks.jsx';
import TeamWave from '../components/landing/TeamWave.jsx';
import Features from '../components/landing/Features.jsx';
import BugBand from '../components/landing/BugBand.jsx';
import Ending from '../components/landing/Ending.jsx';

export default function HomePage() {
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
