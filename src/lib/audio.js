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
