import { useAppStore } from '../../stores/appStore';

const PRESETS = [
  { id: 'beam-default', label: 'Beam Default', desc: 'Dark, crisp, product-led', swatches: ['#5468ff', '#0a0a0f', '#1a1a2e'] },
  { id: 'editorial', label: 'Editorial', desc: 'Magazine-grade hierarchy', swatches: ['#faf9f7', '#1a1a1a', '#c84b31'] },
  { id: 'modern-minimal', label: 'Modern Minimal', desc: 'Calm whitespace, sharp contrast', swatches: ['#ffffff', '#f5f5f5', '#000000'] },
  { id: 'tech-utility', label: 'Tech Utility', desc: 'Dense, diagram-friendly', swatches: ['#0d1117', '#58a6ff', '#238636'] },
];

export default function SettingsPanel() {
  const selectedPreset = useAppStore(s => s.selectedPreset);
  const setSelectedPreset = useAppStore(s => s.setSelectedPreset);
  const selectedExportFormat = useAppStore(s => s.selectedExportFormat);
  const setSelectedExportFormat = useAppStore(s => s.setSelectedExportFormat);
  const autoSaveTemplate = useAppStore(s => s.autoSaveTemplate);
  const toggleAutoSaveTemplate = useAppStore(s => s.toggleAutoSaveTemplate);

  return (
    <div className="settings-panel">
      {/* Default Theme */}
      <div className="settings-section">
        <h3>Default Theme</h3>
        <p className="section-desc">Choose the theme preset applied when creating a new deck. You can always change this per-deck later.</p>
        <div className="preset-grid">
          {PRESETS.map(p => (
            <div
              key={p.id}
              className={`preset-card${selectedPreset === p.id ? ' selected' : ''}`}
              onClick={() => setSelectedPreset(p.id)}
            >
              <div className="preset-preview">
                {p.swatches.map((color, i) => (
                  <div key={i} className="preset-swatch" style={{ background: color }} />
                ))}
              </div>
              <div className="preset-label">{p.label}</div>
              <div className="preset-desc">{p.desc}</div>
            </div>
          ))}
        </div>
        <div
          className={`preset-ask-row${selectedPreset === 'ask' ? ' selected' : ''}`}
          onClick={() => setSelectedPreset('ask')}
        >
          <div className="preset-ask-radio" />
          <span>Ask each time</span>
        </div>
      </div>

      {/* Default Export Format */}
      <div className="settings-section">
        <h3>Default Export Format</h3>
        <p className="section-desc">Format used when exporting a deck unless overridden per-export.</p>
        <div className="format-segmented">
          {['pdf', 'pptx', 'both'].map(f => (
            <button
              key={f}
              className={`format-seg${selectedExportFormat === f ? ' selected' : ''}`}
              onClick={() => setSelectedExportFormat(f)}
            >
              {f === 'both' ? 'Both' : f.toUpperCase()}
            </button>
          ))}
        </div>
      </div>

      {/* Templates */}
      <div className="settings-section">
        <h3>Templates</h3>
        <p className="section-desc">When enabled, any deck you save as a template is automatically available for future decks.</p>
        <div className="toggle-row">
          <div className="toggle-info">
            <h4>Auto-save as template</h4>
          </div>
          <button
            className={`toggle${autoSaveTemplate ? ' on' : ''}`}
            onClick={toggleAutoSaveTemplate}
          />
        </div>
      </div>
    </div>
  );
}
