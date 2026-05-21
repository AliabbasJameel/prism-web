import { formatMarkdown } from '../../api/chat';
import InlineSlidePreview from './InlineSlidePreview';
import { FileText } from 'lucide-react';

function formatBytes(bytes) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export default function ChatMessage({ message }) {
  const isUser = message.role === 'user';
  const avatar = isUser ? 'AJ' : 'D';

  const contentHtml = isUser
    ? escapeHtml(message.content)
    : formatMarkdown(message.content);

  const hasAttachments = isUser && Array.isArray(message.attachments) && message.attachments.length > 0;

  return (
    <div className={`message ${isUser ? 'user' : 'assistant'}`}>
      <div className="message-avatar">{avatar}</div>
      <div className="message-bubble">
        {hasAttachments && (
          <div className="message-attachments">
            {message.attachments.map((a) => (
              <div key={a.id} className="message-attachment" title={`${a.name} — ${formatBytes(a.size)}`}>
                {a.url ? (
                  <img src={a.url} alt={a.name} className="message-attachment-thumb" />
                ) : (
                  <div className="message-attachment-icon">
                    <FileText size={14} />
                  </div>
                )}
                <div className="message-attachment-meta">
                  <span className="message-attachment-name">{a.name}</span>
                  <span className="message-attachment-size">{formatBytes(a.size)}</span>
                </div>
              </div>
            ))}
          </div>
        )}
        {message.content && <span dangerouslySetInnerHTML={{ __html: contentHtml }} />}
        {!isUser && message.deckId && (
          <InlineSlidePreview deckId={message.deckId} />
        )}
      </div>
    </div>
  );
}

function escapeHtml(text) {
  return text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}
