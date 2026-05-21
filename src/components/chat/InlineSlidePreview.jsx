import { useEffect, useRef, useState } from 'react';
import { useAppStore } from '../../stores/appStore';
import { ChevronLeft, ChevronRight, Maximize2 } from 'lucide-react';

const SLIDE_DESIGN_WIDTH = 960;

export default function InlineSlidePreview({ deckId }) {
  const deck = useAppStore(s => s.decks.find(d => d.id === deckId));
  const openSlideViewer = useAppStore(s => s.openSlideViewer);
  const [index, setIndex] = useState(0);
  const stageRef = useRef(null);
  const iframeRef = useRef(null);

  const slides = deck?.slideHTML || [];
  const total = slides.length;

  useEffect(() => {
    if (!iframeRef.current || !slides[index]) return;
    const doc = iframeRef.current.contentDocument || iframeRef.current.contentWindow.document;
    doc.open();
    doc.write(slides[index]);
    doc.close();
  }, [index, slides]);

  useEffect(() => {
    if (!stageRef.current || !iframeRef.current) return;
    const stage = stageRef.current;
    const iframe = iframeRef.current;
    const applyScale = () => {
      const w = stage.clientWidth;
      if (w > 0) iframe.style.transform = `scale(${w / SLIDE_DESIGN_WIDTH})`;
    };
    applyScale();
    const ro = new ResizeObserver(applyScale);
    ro.observe(stage);
    return () => ro.disconnect();
  }, [deckId]);

  if (!deck || total === 0) {
    return (
      <div className="inline-slide-preview empty">
        <span>Deck unavailable.</span>
      </div>
    );
  }

  const goPrev = () => setIndex(i => (i - 1 + total) % total);
  const goNext = () => setIndex(i => (i + 1) % total);

  return (
    <div className="inline-slide-preview">
      <div className="inline-preview-header">
        <span className="inline-preview-title">{deck.name}</span>
        <span className="inline-preview-meta">{index + 1} / {total}</span>
        <button
          type="button"
          className="inline-preview-btn"
          onClick={() => openSlideViewer(deckId)}
          title="Open in fullscreen viewer"
        >
          <Maximize2 size={12} /> Fullscreen
        </button>
      </div>
      <div className="inline-preview-stage">
        <iframe
          ref={iframeRef}
          className="inline-preview-iframe"
          title={`${deck.name} slide ${index + 1}`}
        />
        {total > 1 && (
          <>
            <button
              type="button"
              className="inline-preview-nav prev"
              onClick={goPrev}
              aria-label="Previous slide"
            >
              <ChevronLeft size={16} />
            </button>
            <button
              type="button"
              className="inline-preview-nav next"
              onClick={goNext}
              aria-label="Next slide"
            >
              <ChevronRight size={16} />
            </button>
          </>
        )}
      </div>
      {total > 1 && (
        <div className="inline-preview-dots">
          {slides.map((_, i) => (
            <button
              key={i}
              type="button"
              className={`inline-preview-dot${i === index ? ' active' : ''}`}
              onClick={() => setIndex(i)}
              aria-label={`Go to slide ${i + 1}`}
            />
          ))}
        </div>
      )}
    </div>
  );
}
