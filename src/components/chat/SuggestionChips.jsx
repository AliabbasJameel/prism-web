export default function SuggestionChips({ variant }) {
  const chips = variant === 'empty'
    ? [
        'Create a partnership overview deck',
        'Create a product demo deck',
        'Tighten the copy on my latest deck',
        'Create a quarterly update deck',
      ]
    : [
        'Create a new deck',
        'Make this more visual',
        'Add 2 more slides',
      ];

  const containerClass = variant === 'empty' ? 'chips-empty' : 'chips-inline';

  return (
    <div className={containerClass}>
      {chips.map((text, i) => (
        <button
          key={i}
          className="chip"
          onClick={() => {
            const input = document.querySelector('.chat-input-wrap textarea');
            if (input) {
              input.value = text;
              input.dispatchEvent(new Event('input', { bubbles: true }));
            }
            // Trigger send via custom event
            window.dispatchEvent(new CustomEvent('send-chip', { detail: text }));
          }}
        >
          {text}
        </button>
      ))}
    </div>
  );
}
