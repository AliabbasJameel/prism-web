import { useEffect, useRef, useCallback } from 'react';
import { useAppStore } from '../../stores/appStore';
import { ChevronLeft, ChevronRight, X } from 'lucide-react';

export default function SlideViewer() {
  const deck = useAppStore(s => s.slideViewerDeck);
  const index = useAppStore(s => s.slideViewerIndex);
  const close = useAppStore(s => s.closeSlideViewer);
  const setIndex = useAppStore(s => s.setSlideViewerIndex);
  const slideIframes = useRef({});
  const thumbIframes = useRef({});

  const goTo = useCallback((idx) => {
    if (!deck) return;
    const total = deck.slideHTML.length;
    if (idx < 0) idx = total - 1;
    if (idx >= total) idx = 0;
    setIndex(idx);
  }, [deck, setIndex]);

  // Keyboard
  useEffect(() => {
    if (!deck) return;
    const handler = (e) => {
      if (e.key === 'Escape') close();
      if (e.key === 'ArrowLeft') goTo(index - 1);
      if (e.key === 'ArrowRight') goTo(index + 1);
    };
    document.addEventListener('keydown', handler);
    return () => document.removeEventListener('keydown', handler);
  }, [deck, index, close, goTo]);

  // Load iframe content
  useEffect(() => {
    if (!deck) return;
    deck.slideHTML.forEach((html, i) => {
      const slideFrame = slideIframes.current[i];
      const thumbFrame = thumbIframes.current[i];
      [slideFrame, thumbFrame].forEach(frame => {
        if (frame) {
          const doc = frame.contentDocument || frame.contentWindow.document;
          doc.open();
          doc.write(html);
          doc.close();
        }
      });
    });
  }, [deck]);

  if (!deck) return null;

  return (
    <div className="slide-viewer-overlay open">
      <div className="slide-viewer-header">
        <span className="viewer-title">{deck.name}</span>
        <button className="viewer-close" onClick={close}><X size={18} /></button>
      </div>

      <div className="viewer-slides-container">
        <button className="viewer-nav prev" onClick={() => goTo(index - 1)}>
          <ChevronLeft size={18} />
        </button>

        {deck.slideHTML.map((_, i) => (
          <div
            key={i}
            className="viewer-slide"
            style={{ display: i === index ? 'flex' : 'none' }}
          >
            <div className="viewer-slide-num">{i + 1} / {deck.slideHTML.length}</div>
            <iframe
              ref={el => slideIframes.current[i] = el}
              style={{
                width: 960, height: 540,
                border: 'none', borderRadius: 8,
                boxShadow: '0 4px 24px rgba(0,0,0,0.4)',
                transform: 'scale(0.85)',
                transformOrigin: 'center center',
              }}
              title={`Slide ${i + 1}`}
            />
          </div>
        ))}

        <button className="viewer-nav next" onClick={() => goTo(index + 1)}>
          <ChevronRight size={18} />
        </button>
      </div>

      <div className="viewer-thumbs-strip">
        {deck.slideHTML.map((_, i) => (
          <div
            key={i}
            className={`viewer-thumb${i === index ? ' active' : ''}`}
            onClick={() => goTo(i)}
          >
            <iframe
              ref={el => thumbIframes.current[i] = el}
              style={{
                width: 160, height: 90,
                border: 'none', pointerEvents: 'none', borderRadius: 4,
                transform: 'scale(0.7)', transformOrigin: 'top left',
              }}
              title={`Thumb ${i + 1}`}
            />
          </div>
        ))}
      </div>
    </div>
  );
}
