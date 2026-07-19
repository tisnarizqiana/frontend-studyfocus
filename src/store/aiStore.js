import { create } from 'zustand';
import api from '../lib/axios';

const useAIStore = create((set, get) => ({
  isOpen: false,
  messages: [],
  isLoading: false,

  toggleChat: () => set((state) => ({ isOpen: !state.isOpen })),
  
  openChatWithContext: (contextMessage) => {
    set({ isOpen: true });
    if (contextMessage) {
      get().sendMessage(contextMessage);
    }
  },

  clearChat: () => set({ messages: [] }),

  sendMessage: async (content) => {
    if (!content.trim()) return;

    // Tambahkan pesan user ke state
    const userMessage = { id: Date.now(), role: 'user', content };
    set((state) => ({ 
      messages: [...state.messages, userMessage],
      isLoading: true 
    }));

    try {
      // Ambil history untuk dikirim ke backend
      const history = get().messages.map(m => ({ role: m.role, content: m.content }));
      
      const response = await api.post('/ai/chat', { 
        message: content,
        history 
      });

      const aiMessage = { 
        id: Date.now() + 1, 
        role: 'ai', 
        content: response.data.reply 
      };

      set((state) => ({
        messages: [...state.messages, aiMessage],
        isLoading: false
      }));
    } catch (error) {
      console.error('Gagal mengirim pesan ke AI:', error);
      
      const errorMessage = {
        id: Date.now() + 1,
        role: 'ai',
        content: 'Maaf, saya sedang mengalami gangguan koneksi. Silakan coba lagi.'
      };
      
      set((state) => ({
        messages: [...state.messages, errorMessage],
        isLoading: false
      }));
    }
  }
}));

export default useAIStore;
