import logo from '../assets/logo.png';
import smallLogo from '../assets/logo-small.png';

// Heimdall blowing his horn. This is a close crop, so it stays clear at small sizes.
// The name is always written next to it, so screen readers can skip the image.
export default function Logo({ className = 'size-7' }) {
  return <img src={smallLogo} alt="" className={`max-w-none shrink-0 ${className}`} />;
}

// The whole figure, for places with more room.
export function LogoTile() {
  return <img src={logo} alt="" className="mx-auto size-20" />;
}
