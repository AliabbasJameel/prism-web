export default function SummaryTab() {
  return (
    <div className="decks-panel">
      <p style={{ fontSize: 12, color: 'var(--muted-foreground)', lineHeight: 1.6 }}>
        Designer creates and reviews visual artifacts, UI direction, deck drafts, and branded layouts with workspace-aware design tools.
      </p>
      <p style={{ fontSize: 12, color: 'var(--muted-foreground)', lineHeight: 1.6, marginTop: 8 }}>
        Use the chat to ask Designer to create a new deck, review existing copy, or design visual direction. Created decks appear in the <strong style={{ color: 'var(--foreground)' }}>Decks</strong> tab.
      </p>
    </div>
  );
}
