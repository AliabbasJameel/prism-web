export default function TypingIndicator() {
  return (
    <div className="message assistant">
      <div className="message-avatar">D</div>
      <div className="message-bubble">
        <div className="typing-indicator">
          <span className="typing-dot" />
          <span className="typing-dot" />
          <span className="typing-dot" />
        </div>
      </div>
    </div>
  );
}
