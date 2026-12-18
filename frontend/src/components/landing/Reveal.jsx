import { useEffect, useRef, useState } from 'react';

// Adds the class "seen" when its content scrolls into view. landing.css does the moving.
export default function Reveal({ className = '', children }) {
  const ref = useRef(null);
  const [seen, setSeen] = useState(false);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        setSeen(true);
        observer.disconnect(); // play only once
      },
      { threshold: 0.25 },
    );
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={ref} className={`reveal ${seen ? 'seen' : ''} ${className}`}>
      {children}
    </div>
  );
}
