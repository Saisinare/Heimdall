import Icon from './Icon.jsx';

// Example bugs for the landing page. They are not real reports.
export const EXAMPLES = [
  { title: 'Payment fails', team: 'Backend', icon: 'card', colours: 'bg-[#e5382b] text-white' },
  { title: 'Login never ends', team: 'Backend', icon: 'lock', colours: 'bg-white text-ink' },
  { title: 'Menu hides the logo', team: 'Frontend', icon: 'window', colours: 'bg-[#ffd21f] text-ink' },
  { title: 'App closes by itself', team: 'Mobile', icon: 'phone', colours: 'bg-[#ffb3c7] text-ink' },
  { title: 'Photo will not load', team: 'Mobile', icon: 'camera', colours: 'bg-ink text-white' },
  { title: 'Search finds nothing', team: 'Frontend', icon: 'search', colours: 'bg-accent text-white' },
  { title: 'Email never came', team: 'Backend', icon: 'mail', colours: 'bg-[#0f7a4b] text-white' },
];

// "number" is the card's place in the pile. landing.css uses it to spread the cards.
export default function ReportCard({ example, number }) {
  const { title, team, icon, colours } = example;
  return (
    <div className={`pile-card ${colours}`} style={{ '--i': number }}>
      <Icon name={icon} className="absolute -right-[8%] bottom-[22%] w-[78%] opacity-90" />
      <span className="relative text-[0.6em] font-medium">{team}</span>
      <span className="relative mt-auto leading-tight font-semibold">{title}</span>
    </div>
  );
}
