export const playAlarmSound = () => {
  try {
    const context = new (window.AudioContext || window.webkitAudioContext)();
    
    // Fungsi pembantu untuk membuat nada
    const playNote = (frequency, startTime, duration) => {
      const oscillator = context.createOscillator();
      const gainNode = context.createGain();
      
      oscillator.type = 'sine';
      oscillator.frequency.value = frequency;
      
      gainNode.gain.setValueAtTime(0, startTime);
      gainNode.gain.linearRampToValueAtTime(0.3, startTime + 0.05);
      gainNode.gain.exponentialRampToValueAtTime(0.01, startTime + duration);
      
      oscillator.connect(gainNode);
      gainNode.connect(context.destination);
      
      oscillator.start(startTime);
      oscillator.stop(startTime + duration);
    };

    const now = context.currentTime;
    
    // Nada "Ding-Dong-Ding" yang lembut
    playNote(523.25, now, 0.5);       // C5
    playNote(659.25, now + 0.2, 0.5); // E5
    playNote(783.99, now + 0.4, 0.8); // G5

  } catch (err) {
    console.error("AudioContext tidak didukung di browser ini", err);
  }
};

export const playMessageSound = () => {
  try {
    const context = new (window.AudioContext || window.webkitAudioContext)();
    
    // Helper to play a single cute note
    const playCuteNote = (freq, startTime, duration, type = 'sine') => {
      const oscillator = context.createOscillator();
      const gainNode = context.createGain();
      
      oscillator.type = type;
      oscillator.frequency.setValueAtTime(freq, startTime);
      
      // Pluck-like envelope
      gainNode.gain.setValueAtTime(0, startTime);
      gainNode.gain.linearRampToValueAtTime(0.2, startTime + 0.02);
      gainNode.gain.exponentialRampToValueAtTime(0.01, startTime + duration);
      
      oscillator.connect(gainNode);
      gainNode.connect(context.destination);
      
      oscillator.start(startTime);
      oscillator.stop(startTime + duration);
    };

    const now = context.currentTime;
    
    // Suara "Ba-Ding!" yang lucu dan ceria
    playCuteNote(587.33, now, 0.1);         // Nada pertama (D5)
    playCuteNote(880.00, now + 0.1, 0.3);   // Nada kedua (A5) lebih tinggi dan sedikit lebih panjang
    
  } catch (err) {
    console.error("AudioContext error", err);
  }
};

export const playTickSound = (isIntense = false) => {
  try {
    const context = new (window.AudioContext || window.webkitAudioContext)();
    const oscillator = context.createOscillator();
    const gainNode = context.createGain();
    
    oscillator.type = 'square';
    // Higher pitch if intense (last 3 seconds)
    oscillator.frequency.setValueAtTime(isIntense ? 1200 : 800, context.currentTime);
    
    // Very short, sharp pluck envelope
    gainNode.gain.setValueAtTime(0, context.currentTime);
    gainNode.gain.linearRampToValueAtTime(isIntense ? 0.3 : 0.15, context.currentTime + 0.01);
    gainNode.gain.exponentialRampToValueAtTime(0.001, context.currentTime + 0.05);
    
    oscillator.connect(gainNode);
    gainNode.connect(context.destination);
    
    oscillator.start(context.currentTime);
    oscillator.stop(context.currentTime + 0.06);
  } catch (err) {
    console.error("AudioContext error", err);
  }
};
