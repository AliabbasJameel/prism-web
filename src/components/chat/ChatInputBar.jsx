import { useRef, useCallback, useEffect, useState } from 'react';
import { useAppStore } from '../../stores/appStore';
import { sendChatMessage, extractDeckName } from '../../api/chat';
import { Paperclip, Send, StopCircle, X, FileText } from 'lucide-react';

function formatBytes(bytes) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export default function ChatInputBar() {
  const addMessage = useAppStore(s => s.addMessage);
  const addDeck = useAppStore(s => s.addDeck);
  const isGenerating = useAppStore(s => s.isGenerating);
  const setIsGenerating = useAppStore(s => s.setIsGenerating);
  const setActiveTab = useAppStore(s => s.setActiveTab);
  const textareaRef = useRef(null);
  const fileInputRef = useRef(null);
  const xhrRef = useRef(null);
  const [attachments, setAttachments] = useState([]);

  const autoResize = useCallback(() => {
    const el = textareaRef.current;
    if (el) {
      el.style.height = 'auto';
      el.style.height = Math.min(el.scrollHeight, 160) + 'px';
    }
  }, []);

  const stopGeneration = useCallback(() => {
    if (xhrRef.current) {
      xhrRef.current.abort();
      xhrRef.current = null;
    }
    setIsGenerating(false);
    textareaRef.current?.focus();
  }, [setIsGenerating]);

  const openFilePicker = useCallback(() => {
    if (isGenerating) return;
    fileInputRef.current?.click();
  }, [isGenerating]);

  const handleFilesPicked = useCallback((e) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;
    setAttachments(prev => [
      ...prev,
      ...files.map((file) => ({
        id: `${file.name}-${file.size}-${file.lastModified}-${Math.random().toString(36).slice(2, 7)}`,
        name: file.name,
        size: file.size,
        type: file.type,
        url: file.type.startsWith('image/') ? URL.createObjectURL(file) : null,
      })),
    ]);
    e.target.value = '';
  }, []);

  const removeAttachment = useCallback((id) => {
    setAttachments(prev => {
      const next = prev.filter(a => a.id !== id);
      const removed = prev.find(a => a.id === id);
      if (removed?.url) URL.revokeObjectURL(removed.url);
      return next;
    });
  }, []);

  useEffect(() => {
    return () => {
      attachments.forEach(a => { if (a.url) URL.revokeObjectURL(a.url); });
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const send = useCallback(async () => {
    const input = textareaRef.current;
    if (!input) return;
    const text = input.value.trim();
    const hasAttachments = attachments.length > 0;
    if ((!text && !hasAttachments) || isGenerating) return;

    input.value = '';
    input.style.height = 'auto';
    setIsGenerating(true);

    const outgoingAttachments = attachments.map(a => ({
      id: a.id,
      name: a.name,
      size: a.size,
      type: a.type,
      url: a.url,
    }));
    setAttachments([]);

    const attachmentNote = outgoingAttachments.length
      ? `[Attached ${outgoingAttachments.length} file${outgoingAttachments.length > 1 ? 's' : ''}: ${outgoingAttachments.map(a => a.name).join(', ')}]`
      : '';
    const contentForServer = [attachmentNote, text].filter(Boolean).join('\n\n');

    const userMsg = {
      role: 'user',
      content: text || attachmentNote,
      attachments: outgoingAttachments,
      contentForServer,
    };
    addMessage(userMsg);

    try {
      const messages = useAppStore.getState().messages.map(m => ({
        role: m.role,
        content: m.contentForServer || m.content,
      }));
      const xhr = new XMLHttpRequest();
      xhrRef.current = xhr;

      await new Promise((resolve, reject) => {
        xhr.open('POST', 'http://localhost:3456/chat');
        xhr.setRequestHeader('Content-Type', 'application/json');
        xhr.onload = () => resolve();
        xhr.onerror = () => reject(new Error('Connection failed'));
        xhr.onabort = () => reject(new Error('Aborted'));
        xhr.send(JSON.stringify({ messages }));
      });

      if (xhrRef.current !== xhr) return; // Was stopped

      const resp = JSON.parse(xhr.responseText);
      const content = resp.text || '';
      let deckId = null;

      if (resp.slides && resp.slides.length > 0) {
        const name = extractDeckName(text);
        deckId = Date.now();
        addDeck({
          id: deckId,
          name,
          slides: resp.slides.length,
          updated: 'just now',
          slideHTML: resp.slides,
        });
        setActiveTab('decks');
      }

      setIsGenerating(false);
      addMessage({
        role: 'assistant',
        content,
        deckId,
        slideCount: resp.slides?.length || 0,
      });
    } catch (err) {
      if (err.message === 'Aborted') return;
      setIsGenerating(false);
      addMessage({
        role: 'assistant',
        content: err.message === 'Connection failed'
          ? 'Could not connect to the server. Make sure the server is running on port 3456.'
          : `Error: ${err.message}`,
      });
    } finally {
      if (xhrRef.current === xhr) {
        xhrRef.current = null;
      }
      setIsGenerating(false);
      input.focus();
    }
  }, [isGenerating, attachments, addMessage, addDeck, setIsGenerating, setActiveTab]);

  const handleKeyDown = useCallback((e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      send();
    }
  }, [send]);

  // Listen for chip clicks
  useEffect(() => {
    const handler = () => send();
    window.addEventListener('send-chip', handler);
    return () => window.removeEventListener('send-chip', handler);
  }, [send]);

  return (
    <div className="chat-bar">
      <div className="chat-bar-inner">
        <div className="chat-input-wrap">
          {attachments.length > 0 && (
            <div className="chat-attachments">
              {attachments.map((a) => (
                <div key={a.id} className="chat-attachment" title={`${a.name} — ${formatBytes(a.size)}`}>
                  {a.url ? (
                    <img src={a.url} alt={a.name} className="chat-attachment-thumb" />
                  ) : (
                    <div className="chat-attachment-icon">
                      <FileText size={14} />
                    </div>
                  )}
                  <div className="chat-attachment-meta">
                    <span className="chat-attachment-name">{a.name}</span>
                    <span className="chat-attachment-size">{formatBytes(a.size)}</span>
                  </div>
                  <button
                    type="button"
                    className="chat-attachment-remove"
                    onClick={() => removeAttachment(a.id)}
                    aria-label={`Remove ${a.name}`}
                  >
                    <X size={12} />
                  </button>
                </div>
              ))}
            </div>
          )}
          <textarea
            ref={textareaRef}
            placeholder="Ask Designer anything..."
            rows={1}
            onKeyDown={handleKeyDown}
            onInput={autoResize}
            disabled={isGenerating}
          />
          <input
            ref={fileInputRef}
            type="file"
            multiple
            hidden
            onChange={handleFilesPicked}
          />
          <div className="chat-input-toolbar">
            <div className="chat-agent-badge">
              <div className="agent-dot">D</div>
              Designer
            </div>
            <div className="chat-bar-actions">
              <button
                type="button"
                className="chat-btn"
                onClick={openFilePicker}
                disabled={isGenerating}
                title="Attach files"
              >
                <Paperclip size={16} />
              </button>
              {isGenerating ? (
                <button className="chat-btn stop" onClick={stopGeneration} title="Stop">
                  <StopCircle size={16} fill="currentColor" />
                </button>
              ) : (
                <button className="chat-btn send" onClick={send} title="Send (Enter)">
                  <Send size={16} />
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
