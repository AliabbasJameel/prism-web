import { useEffect, useRef } from 'react';
import { useAppStore } from '../../stores/appStore';

export default function DeckCard({ deck }) {
  const openSlideViewer = useAppStore(s => s.openSlideViewer);
  const iframeRef = useRef(null);
  const hasPreview = deck.slideHTML && deck.slideHTML.length > 0;

  useEffect(() => {
    if (hasPreview && iframeRef.current) {
      const doc = iframeRef.current.contentDocument || iframeRef.current.contentWindow.document;
      doc.open();
      doc.write(deck.slideHTML[0]);
      doc.close();
    }
  }, [hasPreview, deck.slideHTML]);

  const handleClick = () => {
    if (hasPreview) {
      openSlideViewer(deck.id);
    }
  };

  return (
    <div className={`deck-card${hasPreview ? ' has-preview' : ''}`} onClick={handleClick}>
      <div className="deck-card-thumb">
        {hasPreview ? (
          <iframe ref={iframeRef} className="deck-thumb-iframe" title={deck.name} />
        ) : (
          <div className="preview-slide">
            <div className="preview-content">
              <div className="preview-eyebrow">Deck</div>
              <div className="preview-title">{deck.name}</div>
            </div>
          </div>
        )}
      </div>
      <div className="deck-card-info">
        <span className="deck-card-name">{deck.name}</span>
        <span className="deck-card-meta">{deck.slides} slides &middot; {deck.updated}</span>
      </div>
    </div>
  );
}
