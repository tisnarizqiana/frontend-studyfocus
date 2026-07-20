import { create } from 'zustand';
import api from '../lib/axios';

const useAIStore = create((set, get) => ({
  isOpen: false,
  isDocked: false,
  messages: [],
  isLoading: false,

  toggleChat: () => set((state) => ({ isOpen: !state.isOpen })),
  toggleDock: () => set((state) => ({ isDocked: !state.isDocked })),
  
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
      const lowerContent = content.toLowerCase().trim();
      
      // Auto-reply untuk menghemat token API
      const greetings = ['halo', 'hai', 'hi', 'hello', 'p', 'ping', 'test', 'tes'];
      
      let localReply = null;
      
      // 1. Sapaan Dasar (Exact match agar tidak mengganggu kalimat panjang)
      if (greetings.includes(lowerContent)) {
        localReply = 'Halo! Ada yang bisa saya bantu hari ini?';
      } 
      // 2. Tanya Kabar
      else if (lowerContent.includes('apa kabar') || lowerContent.includes('gimana kabarnya') || lowerContent.includes('how are you')) {
        localReply = 'Kabar baik! Saya siap membantu kamu belajar. Ada tugas atau materi yang ingin dibahas?';
      }
      // 3. Tanya Identitas
      else if (lowerContent.includes('kamu siapa') || lowerContent.includes('siapa kamu') || lowerContent.includes('nama kamu')) {
        localReply = 'Saya adalah **StudyFocus AI Tutor**, asisten cerdas yang ditenagai oleh teknologi *Google Gemini*. Saya diciptakan untuk menemani dan membantu kamu belajar lebih efektif!';
      }
      // 4. Tanya Fungsi/Tugas
      else if (lowerContent.includes('tugas kamu') || lowerContent.includes('bisa bantu apa') || lowerContent.includes('fungsi kamu') || lowerContent.includes('apa yang bisa kamu lakuin')) {
        localReply = 'Tugas utama saya adalah membantu kamu memecahkan masalah pelajaran, merangkum materi yang panjang, memecah tugas besar menjadi sub-tugas kecil, dan menjawab berbagai pertanyaan akademis. Ada yang ingin dicoba sekarang?';
      }
      // 5. Terima Kasih
      else if (lowerContent === 'terima kasih' || lowerContent === 'makasih' || lowerContent === 'thanks' || lowerContent === 'thank you') {
        localReply = 'Sama-sama! Senang bisa membantu. Jangan ragu untuk bertanya lagi kalau ada kesulitan ya. Semangat belajarnya! 🚀';
      }

      if (localReply) {
        // Simulasi delay seolah-olah AI sedang berpikir
        await new Promise(resolve => setTimeout(resolve, 600));
        
        const aiMessage = { 
          id: Date.now() + 1, 
          role: 'ai', 
          content: localReply 
        };

        set((state) => ({
          messages: [...state.messages, aiMessage],
          isLoading: false
        }));
        return; // Stop eksekusi agar tidak hit API
      }

      // Ambil history untuk dikirim ke backend jika bukan pertanyaan dasar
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
