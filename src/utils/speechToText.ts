// Simulated speech-to-text functionality
export interface AudioTranscriptionResult {
  transcript: string;
  confidence: number;
  duration: number;
}

export class SpeechToTextService {
  private recognition: SpeechRecognition | null = null;
  private isListening = false;

  constructor() {
    if ('webkitSpeechRecognition' in window || 'SpeechRecognition' in window) {
      const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
      this.recognition = new SpeechRecognition();
      this.recognition.continuous = true;
      this.recognition.interimResults = true;
      this.recognition.lang = 'en-US';
    }
  }

  async startListening(onTranscript: (transcript: string) => void): Promise<void> {
    if (!this.recognition) {
      throw new Error('Speech recognition not supported');
    }

    this.isListening = true;
    
    this.recognition.onresult = (event) => {
      let finalTranscript = '';
      
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const transcript = event.results[i][0].transcript;
        if (event.results[i].isFinal) {
          finalTranscript += transcript;
        }
      }
      
      if (finalTranscript) {
        onTranscript(finalTranscript);
      }
    };

    this.recognition.onerror = (event) => {
      console.error('Speech recognition error:', event.error);
    };

    this.recognition.start();
  }

  stopListening(): void {
    if (this.recognition && this.isListening) {
      this.recognition.stop();
      this.isListening = false;
    }
  }

  // Simulate processing uploaded audio files
  async processAudioFile(file: File): Promise<AudioTranscriptionResult> {
    // Simulate processing time
    await new Promise(resolve => setTimeout(resolve, 2000));
    
    // Simulate transcript (in real implementation, would use actual STT service)
    const sampleTranscripts = [
      "Hey, how are you doing today?",
      "I'm really frustrated with this situation.",
      "You're being really stupid right now.",
      "I hate you so much, you idiot!",
      "I'm going to kill you if you don't stop."
    ];
    
    const transcript = sampleTranscripts[Math.floor(Math.random() * sampleTranscripts.length)];
    
    return {
      transcript,
      confidence: 0.85 + Math.random() * 0.1,
      duration: 5 + Math.random() * 10
    };
  }

  isSupported(): boolean {
    return this.recognition !== null;
  }
}