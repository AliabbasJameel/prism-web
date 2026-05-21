import { Check } from 'lucide-react';

export default function DeckCreatedNotice({ deckId, slideCount, onClick }) {
  return (
    <div className="deck-created-notice" onClick={onClick}>
      <div className="notice-icon">
        <Check size={14} color="white" strokeWidth={2.5} />
      </div>
      <div className="notice-text">
        <strong>Deck created</strong>
        <span>{slideCount} slides — click to preview</span>
      </div>
    </div>
  );
}
