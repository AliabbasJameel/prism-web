import { createServer } from 'node:http';
import { spawn } from 'node:child_process';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { dirname, join } from 'node:path';

const __dirname = dirname(fileURLToPath(import.meta.url));

const PORT = 3456;
const CLAUDE_BIN = process.env.CLAUDE_CODE_EXECPATH;
const EXT_DIR = join(__dirname, 'slide-deck-extension');
const INSTRUCTIONS_PATH = join(EXT_DIR, 'agents/slide-generator/instructions.md');
const SKILL_PATH = join(EXT_DIR, 'skills/design-deck-skill/SKILL.md');
const DEFAULT_PROFILE_PATH = join(EXT_DIR, 'presets/beam-default.json');
const MODEL = process.env.CLAUDE_MODEL || 'sonnet';

if (!CLAUDE_BIN) {
  console.error('CLAUDE_CODE_EXECPATH is not set. Start this server from a shell that has the Claude Code CLI available.');
  process.exit(1);
}

const [instructions, skill, profileJson] = await Promise.all([
  readFile(INSTRUCTIONS_PATH, 'utf8'),
  readFile(SKILL_PATH, 'utf8'),
  readFile(DEFAULT_PROFILE_PATH, 'utf8'),
]);

const profile = JSON.parse(profileJson);

const SYSTEM_PROMPT = `${instructions}

---

# Reusable procedure (design-deck-skill)

${skill}

---

# Backend overrides for the Prism web app

You are running as the chat backend for the Prism web app's Designer chat. Tools that the host extension would normally give you (read_file, ext_beam-slide-deck_write_data, search_knowledge_base) are NOT available here — so adapt as follows:

- The active DeckDesignProfile is already resolved. Use it as-is. Do not try to read it from disk.

\`\`\`json
${JSON.stringify(profile, null, 2)}
\`\`\`

- Skip the deck-record write step. There is no datastore to write to.
- Skip saving the deck file. You will emit the HTML inline using the protocol below; the backend will hand it to the frontend.

## Reply protocol — read carefully

Every reply has two possible shapes:

**Shape A — conversational turn (clarifying question, outline, follow-up).**
Just plain markdown. No code fences. No HTML. Keep it short — one question at a time, no preamble. This is your default.

**Shape B — deck generation.**
Use this when the user has given enough to generate (or has explicitly said "skip the outline" / "just generate it" / "go ahead"). Reply with:

1. One short line confirming what you're generating. Example: \`Generating a 6-slide deck on coffee subscriptions for angel investors.\`
2. Then the full deck HTML, fenced exactly between these two markers on their own lines:

\`\`\`
<<<DECK_HTML>>>
<!DOCTYPE html>
<html lang="en" data-theme="light">
  ...full deck following the skill's "Output structure"...
</html>
<<<END_DECK_HTML>>>
\`\`\`

Do not output anything after \`<<<END_DECK_HTML>>>\`. Do not wrap the HTML in markdown code fences — the markers alone are the delimiter.

## When to switch from Shape A to Shape B

- After the user has answered at most 2 clarifying questions, generate (Shape B). Do not keep asking.
- If the user says any of: "just generate", "skip the outline", "go ahead", "do it", "generate it now", "make it" — generate immediately (Shape B), filling any missing details from the profile defaults (audience = "general business", slide count = 8 unless they hinted otherwise, tone = "professional").
- If they explicitly approve an outline you proposed, generate (Shape B).
- If they ask for a deck with enough specifics in a single message and you've already asked them at least once before, generate (Shape B). Do not loop on questions.

When in doubt, prefer Shape B. The user can always say "redo it" — getting stuck in a question loop is worse than a first-draft deck.

## Deck HTML requirements

- Follow the skill's "Output structure" exactly: one \`<section class="slide">\` per slide, inline \`<style>\` in \`<head>\` using the profile's brand variables, speaker notes as \`<aside class="notes">\`.
- Honor profile.defaults.includeAboutSlide and includeLiveDemoSlide.
- Omit \`<img>\` for the logo entirely (the profile's logoPath points to a workspace asset the backend can't serve).
- Default to 8 slides if the user hasn't said a number. Hard cap at 20.
- One topic per slide. Real content informed by the conversation — no Lorem Ipsum.`;

function serializeConversation(messages) {
  return messages
    .map((m) => `${m.role === 'assistant' ? 'Assistant' : 'User'}: ${m.content}`)
    .join('\n\n');
}

function callClaude(prompt) {
  return new Promise((resolve, reject) => {
    const child = spawn(
      CLAUDE_BIN,
      [
        '-p',
        '--model', MODEL,
        '--output-format', 'json',
        '--system-prompt', SYSTEM_PROMPT,
      ],
      { cwd: __dirname, stdio: ['pipe', 'pipe', 'pipe'] },
    );

    let stdout = '';
    let stderr = '';
    child.stdout.on('data', (d) => { stdout += d.toString(); });
    child.stderr.on('data', (d) => { stderr += d.toString(); });
    child.on('error', reject);
    child.on('close', (code) => {
      if (code !== 0) {
        return reject(new Error(`claude exited ${code}: ${stderr.trim() || stdout.trim()}`));
      }
      try {
        const parsed = JSON.parse(stdout);
        if (parsed.is_error) return reject(new Error(parsed.result || 'claude returned an error'));
        resolve(parsed.result || '');
      } catch {
        resolve(stdout.trim());
      }
    });

    child.stdin.write(prompt);
    child.stdin.end();
  });
}

const DECK_RE = /<<<DECK_HTML>>>([\s\S]*?)<<<END_DECK_HTML>>>/;

function extractStyleBlock(html) {
  const m = html.match(/<style[^>]*>[\s\S]*?<\/style>/i);
  return m ? m[0] : '';
}

function extractSlideSections(html) {
  const re = /<section\b[^>]*\bclass="[^"]*\bslide\b[^"]*"[^>]*>[\s\S]*?<\/section>/gi;
  return html.match(re) || [];
}

function wrapSlide(styleBlock, sectionHtml, title) {
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<title>${title}</title>
${styleBlock}
<style>
  html, body { margin: 0; padding: 0; height: 100%; background: var(--bg, #fff); }
  body { display: flex; align-items: stretch; }
  .slide { min-height: 100vh !important; width: 100%; box-sizing: border-box; }
  .slide aside.notes { display: none !important; }
</style>
</head>
<body>${sectionHtml}</body>
</html>`;
}

function splitReply(reply) {
  const m = reply.match(DECK_RE);
  if (!m) return { text: reply.trim(), slides: [] };

  const fullHtml = m[1].trim();
  const before = reply.slice(0, m.index).trim();
  const styleBlock = extractStyleBlock(fullHtml);
  const sections = extractSlideSections(fullHtml);

  if (sections.length === 0) {
    // Agent emitted markers but no <section class="slide"> — fall back to plain text.
    return { text: reply.trim(), slides: [] };
  }

  const titleMatch = fullHtml.match(/<title>([^<]*)<\/title>/i);
  const deckTitle = titleMatch ? titleMatch[1].trim() : 'Deck';

  const slides = sections.map((section) => wrapSlide(styleBlock, section, deckTitle));
  const text = before || `Generated a ${slides.length}-slide deck — opening it in the right panel.`;

  return { text, slides };
}

function cors(res) {
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');
}

function json(res, status, body) {
  cors(res);
  res.statusCode = status;
  res.setHeader('Content-Type', 'application/json');
  res.end(JSON.stringify(body));
}

const server = createServer(async (req, res) => {
  if (req.method === 'OPTIONS') { cors(res); res.statusCode = 204; return res.end(); }

  if (req.method === 'POST' && req.url === '/chat') {
    let raw = '';
    req.on('data', (c) => { raw += c; });
    req.on('end', async () => {
      try {
        const { messages = [] } = JSON.parse(raw || '{}');
        if (!Array.isArray(messages) || messages.length === 0) {
          return json(res, 400, { error: 'messages[] is required' });
        }
        const prompt = serializeConversation(messages);
        const reply = await callClaude(prompt);
        const { text, slides } = splitReply(reply);
        console.log(`[chat] reply ${slides.length ? `deck:${slides.length} slides` : 'text-only'} (${text.length} chars text)`);
        return json(res, 200, { text, slides });
      } catch (err) {
        console.error('[chat error]', err);
        return json(res, 500, { error: err.message || 'Server error' });
      }
    });
    return;
  }

  if (req.method === 'GET' && req.url === '/health') {
    return json(res, 200, { ok: true, model: MODEL });
  }

  json(res, 404, { error: 'Not found' });
});

server.listen(PORT, () => {
  console.log(`Designer chat backend listening on http://localhost:${PORT}`);
  console.log(`Model: ${MODEL}`);
  console.log(`Profile: ${profile.preset}`);
});
