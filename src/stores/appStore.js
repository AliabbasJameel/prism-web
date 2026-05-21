import { create } from 'zustand';

export const useAppStore = create((set, get) => ({
  // Layout
  leftSidebarOpen: true,
  rightPanelOpen: true,
  rightPanelWidth: 420,
  activeTab: 'summary',

  // Chat
  messages: [],
  isGenerating: false,

  // Decks
  decks: [
    { id: 1, name: 'Untitled Deck', slides: 8, updated: '2h ago' },
    { id: 2, name: 'Briefing — seeded from workspace', slides: 12, updated: 'yesterday' },
    { id: 3, name: 'Untitled Deck', slides: 5, updated: '3d ago' },
  ],

  // Settings
  selectedPreset: 'beam-default',
  selectedExportFormat: 'pdf',
  autoSaveTemplate: true,

  // Slide viewer
  slideViewerDeck: null,
  slideViewerIndex: 0,

  // Actions — layout
  toggleLeftSidebar: () => set(s => ({ leftSidebarOpen: !s.leftSidebarOpen })),
  toggleRightPanel: () => set(s => ({ rightPanelOpen: !s.rightPanelOpen })),
  setRightPanelWidth: (w) => set({ rightPanelWidth: Math.max(280, Math.min(700, w)) }),
  setActiveTab: (tab) => set({ activeTab: tab }),

  // Actions — chat
  addMessage: (msg) => set(s => ({
    messages: [...s.messages, msg]
  })),
  setIsGenerating: (v) => set({ isGenerating: v }),

  // Actions — decks
  addDeck: (deck) => set(s => ({
    decks: [deck, ...s.decks]
  })),
  addSampleDecks: (newDecks) => set(s => ({
    decks: [...newDecks, ...s.decks]
  })),

  // Actions — settings
  setSelectedPreset: (p) => set({ selectedPreset: p }),
  setSelectedExportFormat: (f) => set({ selectedExportFormat: f }),
  toggleAutoSaveTemplate: () => set(s => ({ autoSaveTemplate: !s.autoSaveTemplate })),

  // Actions — slide viewer
  openSlideViewer: (deckId) => {
    const deck = get().decks.find(d => d.id === deckId);
    if (deck?.slideHTML) {
      set({ slideViewerDeck: deck, slideViewerIndex: 0 });
    }
  },
  closeSlideViewer: () => set({ slideViewerDeck: null, slideViewerIndex: 0 }),
  setSlideViewerIndex: (idx) => set({ slideViewerIndex: idx }),
}));
