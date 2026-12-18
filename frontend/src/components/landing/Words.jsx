// Text whose words appear one after another. Use it inside Reveal.
// "start" is how many words to wait before the first one.
export default function Words({ text, start = 0 }) {
  return text.split(' ').map((word, index) => (
    <span key={index}>
      <span className="word" style={{ '--i': start + index }}>
        {word}
      </span>{' '}
    </span>
  ));
}
