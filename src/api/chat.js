const SERVER_URL = 'http://localhost:3456';

export async function sendChatMessage(messages) {
  const response = await fetch(`${SERVER_URL}/chat`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ messages }),
  });

  if (!response.ok) {
    const err = await response.json().catch(() => ({}));
    throw new Error(err.error || 'Something went wrong');
  }

  return response.json();
}

export function extractDeckName(prompt) {
  const cleaned = prompt.replace(/^(create|make|generate|build)\s+(a|an|me)\s+/i, '');
  const words = cleaned.split(/\s+/).slice(0, 5);
  return words.map(w => w.charAt(0).toUpperCase() + w.slice(1)).join(' ') || 'Untitled Deck';
}

export function formatMarkdown(text) {
  const lines = text.split('\n');
  let html = '';
  let inList = false;
  let inCodeBlock = false;

  for (let i = 0; i < lines.length; i++) {
    const line = lines[i];

    if (line.trim().startsWith('```')) {
      if (inCodeBlock) {
        html += '</code></pre>';
        inCodeBlock = false;
      } else {
        html += '<pre><code>';
        inCodeBlock = true;
      }
      continue;
    }

    if (inCodeBlock) {
      html += escapeHtml(line) + '\n';
      continue;
    }

    let processed = escapeHtml(line);
    processed = processed.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>');
    processed = processed.replace(/`([^`]+)`/g, '<code>$1</code>');

    if (/^### (.+)/.test(processed)) {
      html += '<h3 style="font-size:15px;font-weight:600;margin:12px 0 4px;">' + processed.replace(/^### /, '') + '</h3>';
      continue;
    }
    if (/^## (.+)/.test(processed)) {
      html += '<h2 style="font-size:17px;font-weight:600;margin:14px 0 4px;">' + processed.replace(/^## /, '') + '</h2>';
      continue;
    }

    if (/^- (.+)/.test(processed)) {
      if (!inList) { html += '<ul>'; inList = true; }
      html += '<li>' + processed.replace(/^- /, '') + '</li>';
      continue;
    } else if (inList) {
      html += '</ul>'; inList = false;
    }

    if (processed.trim() === '') {
      html += '<br>';
      continue;
    }

    html += processed + '<br>';
  }

  if (inList) html += '</ul>';
  if (inCodeBlock) html += '</code></pre>';

  return html;
}

function escapeHtml(text) {
  return text.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}
