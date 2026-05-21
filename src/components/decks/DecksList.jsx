import { useState } from 'react';
import { useAppStore } from '../../stores/appStore';
import DeckCard from './DeckCard';
import { Plus } from 'lucide-react';

export default function DecksList() {
  const decks = useAppStore(s => s.decks);
  const addDeck = useAppStore(s => s.addDeck);
  const setActiveTab = useAppStore(s => s.setActiveTab);
  const [showModal, setShowModal] = useState(false);
  const [deckName, setDeckName] = useState('');

  const handleCreate = () => {
    const name = deckName.trim() || 'Untitled Deck';
    addDeck({
      id: Date.now(),
      name,
      slides: 1,
      updated: 'just now',
    });
    setDeckName('');
    setShowModal(false);
  };

  if (decks.length === 0) {
    return (
      <div className="decks-panel">
        <div className="empty-decks">
          <div className="empty-icon">&#9783;</div>
          <div className="empty-title">No decks yet</div>
          <div className="empty-desc">Ask Designer to create a deck, or start one yourself.</div>
          <button className="btn btn-primary" onClick={() => setShowModal(true)}>
            <Plus size={14} /> New deck
          </button>
        </div>
        {showModal && (
          <div className="modal-overlay open" onClick={(e) => e.target === e.currentTarget && setShowModal(false)}>
            <div className="modal">
              <h3>New deck</h3>
              <p className="modal-desc">Create a new deck in your workspace.</p>
              <div className="field">
                <label>Deck name</label>
                <input
                  type="text"
                  placeholder="Untitled Deck"
                  value={deckName}
                  onChange={e => setDeckName(e.target.value)}
                  onKeyDown={e => e.key === 'Enter' && handleCreate()}
                  autoFocus
                />
              </div>
              <div className="modal-actions">
                <button className="btn btn-ghost" onClick={() => setShowModal(false)}>Cancel</button>
                <button className="btn btn-primary" onClick={handleCreate}>Create deck</button>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="decks-panel">
      <div className="section-header">
        <span className="section-title">All decks</span>
        <button className="btn btn-primary" onClick={() => setShowModal(true)}>
          <Plus size={14} /> New
        </button>
      </div>
      <div className="deck-grid">
        {decks.map(deck => (
          <DeckCard key={deck.id} deck={deck} />
        ))}
      </div>
      {showModal && (
        <div className="modal-overlay open" onClick={(e) => e.target === e.currentTarget && setShowModal(false)}>
          <div className="modal">
            <h3>New deck</h3>
            <p className="modal-desc">Create a new deck in your workspace.</p>
            <div className="field">
              <label>Deck name</label>
              <input
                type="text"
                placeholder="Untitled Deck"
                value={deckName}
                onChange={e => setDeckName(e.target.value)}
                onKeyDown={e => e.key === 'Enter' && handleCreate()}
                autoFocus
              />
            </div>
            <div className="modal-actions">
              <button className="btn btn-ghost" onClick={() => setShowModal(false)}>Cancel</button>
              <button className="btn btn-primary" onClick={handleCreate}>Create deck</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
