import { useEffect, useRef } from 'react';
import { useAppStore } from '../../stores/appStore';
import ChatMessage from './ChatMessage';
import TypingIndicator from './TypingIndicator';
import SuggestionChips from './SuggestionChips';

export default function ChatArea() {
  const messages = useAppStore(s => s.messages);
  const isGenerating = useAppStore(s => s.isGenerating);
  const areaRef = useRef(null);

  useEffect(() => {
    if (areaRef.current) {
      areaRef.current.scrollTop = areaRef.current.scrollHeight;
    }
  }, [messages, isGenerating]);

  if (messages.length === 0) {
    return (
      <div className="chat-area" ref={areaRef}>
        <div className="conversation-empty">
          <div className="greeting">
            <h2>Designer</h2>
            <p>Use the chips below or type a message to start a conversation with Designer. I can create decks, review copy, and design visual direction.</p>
          </div>
          <SuggestionChips variant="empty" />
        </div>
      </div>
    );
  }

  return (
    <div className="chat-area" ref={areaRef}>
      <div className="conversation">
        {messages.map((msg, i) => (
          <ChatMessage key={i} message={msg} />
        ))}
        {isGenerating && <TypingIndicator />}
      </div>
    </div>
  );
}
