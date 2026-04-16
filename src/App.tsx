import { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  BookOpen, 
  ChevronLeft, 
  ChevronRight, 
  Volume2, 
  VolumeX, 
  Sparkles, 
  Play, 
  Pause,
  Home,
  Calendar,
  Image as ImageIcon,
  Loader2,
  Wind,
  Hand
} from 'lucide-react';
import { GoogleGenAI, Modality } from "@google/genai";
import { storyData, Day, Page } from './storyData';
import { cn } from './lib/utils';

// Initialize Gemini
const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export default function App() {
  const [currentDayIndex, setCurrentDayIndex] = useState<number | null>(null);
  const [currentPageIndex, setCurrentPageIndex] = useState(0);
  const [isNarrating, setIsNarrating] = useState(false);
  const [isAudioLoading, setIsAudioLoading] = useState(false);
  const [audioUrl, setAudioUrl] = useState<string | null>(null);
  const [isGeneratingImage, setIsGeneratingImage] = useState(false);
  const [generatedImages, setGeneratedImages] = useState<Record<string, string>>({});
  const [showDaySelector, setShowDaySelector] = useState(false);
  const [interactionState, setInteractionState] = useState<string | null>(null);
  const [micLevel, setMicLevel] = useState(0);

  const audioContextRef = useRef<AudioContext | null>(null);
  const audioSourceRef = useRef<AudioBufferSourceNode | null>(null);
  const micStreamRef = useRef<MediaStream | null>(null);

  const currentDay = currentDayIndex !== null ? storyData[currentDayIndex] : null;
  const currentPage = currentDay ? currentDay.pages[currentPageIndex] : null;

  // TTS Narration
  const narrateText = async (text: string) => {
    if (isNarrating) {
      if (audioSourceRef.current) {
        audioSourceRef.current.stop();
        audioSourceRef.current = null;
      }
      setIsNarrating(false);
      return;
    }

    try {
      setIsAudioLoading(true);
      setIsNarrating(true);
      const response = await ai.models.generateContent({
        model: "gemini-2.5-flash-preview-tts",
        contents: [{ parts: [{ text: `Read this story page in a warm, gentle, female narrator voice: ${text}` }] }],
        config: {
          responseModalities: [Modality.AUDIO],
          speechConfig: {
            voiceConfig: {
              prebuiltVoiceConfig: { voiceName: 'Kore' },
            },
          },
        },
      });

      const base64Audio = response.candidates?.[0]?.content?.parts?.[0]?.inlineData?.data;
      if (base64Audio) {
        // Decode base64 to PCM (16-bit, 24kHz)
        const binaryString = atob(base64Audio);
        const len = binaryString.length;
        const bytes = new Uint8Array(len);
        for (let i = 0; i < len; i++) {
          bytes[i] = binaryString.charCodeAt(i);
        }
        
        const arrayBuffer = bytes.buffer;
        const dataView = new DataView(arrayBuffer);
        const samples = new Float32Array(len / 2);
        for (let i = 0; i < samples.length; i++) {
          // Int16 to Float32 conversion
          samples[i] = dataView.getInt16(i * 2, true) / 32768;
        }

        if (!audioContextRef.current) {
          audioContextRef.current = new AudioContext({ sampleRate: 24000 });
        }
        
        const audioContext = audioContextRef.current;
        if (audioContext.state === 'suspended') {
          await audioContext.resume();
        }

        const audioBuffer = audioContext.createBuffer(1, samples.length, 24000);
        audioBuffer.getChannelData(0).set(samples);
        
        const source = audioContext.createBufferSource();
        source.buffer = audioBuffer;
        source.connect(audioContext.destination);
        source.onended = () => setIsNarrating(false);
        source.start();
        audioSourceRef.current = source;
      }
    } catch (error) {
      console.error("TTS Error:", error);
      setIsNarrating(false);
    } finally {
      setIsAudioLoading(false);
    }
  };

  // Image Generation
  const generateImage = async (pageId: string, prompt: string) => {
    if (generatedImages[pageId]) return;

    try {
      setIsGeneratingImage(true);
      const response = await ai.models.generateContent({
        model: 'gemini-2.5-flash-image',
        contents: {
          parts: [{ text: prompt }],
        },
        config: {
          imageConfig: {
            aspectRatio: "4:3",
          },
        },
      });

      for (const part of response.candidates[0].content.parts) {
        if (part.inlineData) {
          const imageUrl = `data:image/png;base64,${part.inlineData.data}`;
          setGeneratedImages(prev => ({ ...prev, [pageId]: imageUrl }));
          break;
        }
      }
    } catch (error) {
      console.error("Image Gen Error:", error);
    } finally {
      setIsGeneratingImage(false);
    }
  };

  const handleNextPage = () => {
    if (!currentDay) return;
    if (currentPageIndex < currentDay.pages.length - 1) {
      setCurrentPageIndex(prev => prev + 1);
      setInteractionState(null);
    } else if (currentDayIndex !== null && currentDayIndex < storyData.length - 1) {
      setCurrentDayIndex(currentDayIndex + 1);
      setCurrentPageIndex(0);
      setInteractionState(null);
    }
  };

  const handlePrevPage = () => {
    if (!currentDay) return;
    if (currentPageIndex > 0) {
      setCurrentPageIndex(prev => prev - 1);
      setInteractionState(null);
    } else if (currentDayIndex !== null && currentDayIndex > 0) {
      const prevDay = storyData[currentDayIndex - 1];
      setCurrentDayIndex(currentDayIndex - 1);
      setCurrentPageIndex(prevDay.pages.length - 1);
      setInteractionState(null);
    }
  };

  // Interaction Handlers
  const handleInteraction = () => {
    if (!currentPage?.interaction) return;
    setInteractionState(currentPage.interaction.effect || 'active');
    
    // Reset after some time if it's a one-off animation
    if (currentPage.interaction.type === 'tap' || currentPage.interaction.type === 'action') {
      setTimeout(() => setInteractionState(null), 3000);
    }
  };

  // Microphone level detection for 'blow' interaction
  useEffect(() => {
    if (currentPage?.interaction?.type === 'blow') {
      let rafId: number;
      const startMic = async () => {
        try {
          const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
          const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
          const source = audioContext.createMediaStreamSource(stream);
          const analyzer = audioContext.createAnalyser();
          analyzer.fftSize = 256;
          source.connect(analyzer);
          micStreamRef.current = stream;

          const dataArray = new Uint8Array(analyzer.frequencyBinCount);
          const checkMic = () => {
            if (!micStreamRef.current) return;
            analyzer.getByteFrequencyData(dataArray);
            const sum = dataArray.reduce((acc, val) => acc + val, 0);
            const avg = sum / dataArray.length;
            setMicLevel(avg);
            if (avg > 50) { // Threshold for "blowing"
              setInteractionState('seeds-fly');
              setTimeout(() => setInteractionState(null), 3000);
            }
            rafId = requestAnimationFrame(checkMic);
          };
          checkMic();
        } catch (e) {
          console.error("Mic access denied or error:", e);
        }
      };
      startMic();
      return () => {
        if (micStreamRef.current) {
          micStreamRef.current.getTracks().forEach(t => t.stop());
          micStreamRef.current = null;
        }
        cancelAnimationFrame(rafId);
      };
    }
  }, [currentPage]);

  return (
    <div className="min-h-screen bg-[#fdfcf0] text-[#4a4a4a] font-serif overflow-hidden selection:bg-[#e6f0e6]">
      {/* Background Watercolor Texture */}
      <div className="fixed inset-0 pointer-events-none opacity-20 mix-blend-multiply bg-[url('https://www.transparenttextures.com/patterns/watercolor.png')]" />
      
      <AnimatePresence mode="wait">
        {currentDayIndex === null ? (
          <motion.div 
            key="home"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="relative z-10 flex flex-col items-center justify-center min-h-screen p-6 text-center"
          >
            <motion.div
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              transition={{ duration: 0.8, ease: "easeOut" }}
              className="max-w-2xl"
            >
              <div className="mb-8 relative inline-block">
                <div className="absolute -inset-4 bg-[#e6f0e6] rounded-full blur-2xl opacity-50 animate-pulse" />
                <Sparkles className="w-24 h-24 text-[#7ba67b] relative z-10" />
              </div>
              <h1 className="text-6xl md:text-8xl font-bold mb-4 text-[#5c7a5c] tracking-tight">
                Lumi & The Sparkle Fox
              </h1>
              <p className="text-xl md:text-2xl text-[#8a8a8a] mb-12 italic leading-relaxed">
                A 19-day journey of light, kindness, and gentle magic.
              </p>
              
              <div className="flex flex-col sm:flex-row gap-4 justify-center">
                <button 
                  onClick={() => {
                    setCurrentDayIndex(0);
                    setCurrentPageIndex(0);
                  }}
                  className="px-8 py-4 bg-[#7ba67b] text-white rounded-full text-xl font-medium shadow-lg hover:bg-[#6a916a] transition-all transform hover:scale-105 flex items-center justify-center gap-2"
                >
                  <Play className="w-6 h-6 fill-current" />
                  Start the Journey
                </button>
                <button 
                  onClick={() => setShowDaySelector(true)}
                  className="px-8 py-4 border-2 border-[#7ba67b] text-[#7ba67b] rounded-full text-xl font-medium hover:bg-[#7ba67b]/10 transition-all flex items-center justify-center gap-2"
                >
                  <Calendar className="w-6 h-6" />
                  Choose a Day
                </button>
              </div>
            </motion.div>
          </motion.div>
        ) : (
          <motion.div 
            key="reader"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="relative z-10 flex flex-col h-screen"
          >
            {/* Header */}
            <header className="p-4 flex items-center justify-between border-b border-[#e6f0e6] bg-white/50 backdrop-blur-sm">
              <div className="flex items-center gap-4">
                <button 
                  onClick={() => setCurrentDayIndex(null)}
                  className="p-2 hover:bg-[#e6f0e6] rounded-full transition-colors"
                >
                  <Home className="w-6 h-6" />
                </button>
                <div>
                  <h2 className="text-lg font-bold text-[#5c7a5c]">Day {currentDay?.day}: {currentDay?.title}</h2>
                  <p className="text-xs text-[#8a8a8a] uppercase tracking-widest">Page {currentPageIndex + 1} of {currentDay?.pages.length}</p>
                </div>
              </div>
              
              <div className="flex items-center gap-2">
                <button 
                  onClick={() => setShowDaySelector(true)}
                  className="p-2 hover:bg-[#e6f0e6] rounded-full transition-colors"
                  title="Day Selection"
                >
                  <Calendar className="w-6 h-6" />
                </button>
                <button 
                  onClick={() => narrateText(currentPage?.text || '')}
                  disabled={isAudioLoading}
                  className={cn(
                    "p-2 rounded-full transition-all",
                    isNarrating ? "bg-[#7ba67b] text-white" : "hover:bg-[#e6f0e6]",
                    isAudioLoading && "animate-pulse"
                  )}
                  title="Listen to Narration"
                >
                  {isAudioLoading ? <Loader2 className="w-6 h-6 animate-spin" /> : (isNarrating ? <Volume2 className="w-6 h-6" /> : <VolumeX className="w-6 h-6" />)}
                </button>
              </div>
            </header>

            {/* Main Content */}
            <main className="flex-1 flex flex-col md:flex-row overflow-hidden">
              {/* Illustration Area */}
              <div className="flex-1 relative bg-[#f5f5f0] flex items-center justify-center p-4 md:p-8">
                <AnimatePresence mode="wait">
                  <motion.div 
                    key={currentPage?.id}
                    initial={{ opacity: 0, scale: 0.95 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 1.05 }}
                    className="relative w-full max-w-4xl aspect-[4/3] rounded-2xl overflow-hidden shadow-2xl bg-white group"
                  >
                    {generatedImages[currentPage?.id || ''] ? (
                      <div className="relative w-full h-full">
                        <img 
                          src={generatedImages[currentPage?.id || '']} 
                          alt="Story Illustration" 
                          className="w-full h-full object-cover"
                          referrerPolicy="no-referrer"
                        />
                        
                        {/* Interaction Overlays */}
                        {currentPage?.interaction && (
                          <div 
                            className="absolute inset-0 cursor-pointer flex items-center justify-center"
                            onClick={handleInteraction}
                          >
                            {/* Visual cues for interaction */}
                            {!interactionState && (
                              <motion.div 
                                animate={{ scale: [1, 1.2, 1], opacity: [0.5, 1, 0.5] }}
                                transition={{ repeat: Infinity, duration: 2 }}
                                className="bg-white/30 backdrop-blur-md p-4 rounded-full border border-white/50"
                              >
                                {currentPage.interaction.type === 'tap' && <Hand className="w-8 h-8 text-white" />}
                                {currentPage.interaction.type === 'blow' && <Wind className="w-8 h-8 text-white" />}
                                {currentPage.interaction.type === 'drag' && <Hand className="w-8 h-8 text-white animate-bounce" />}
                              </motion.div>
                            )}

                            {/* Interaction Effects */}
                            <AnimatePresence>
                              {interactionState === 'sigh' && (
                                <motion.div 
                                  initial={{ opacity: 0, y: 0, scale: 0.5 }}
                                  animate={{ opacity: 0.6, y: -100, scale: 1.5 }}
                                  exit={{ opacity: 0 }}
                                  className="absolute top-1/2 left-1/2 -translate-x-1/2 bg-gray-200/50 blur-xl w-32 h-20 rounded-full"
                                />
                              )}
                              {interactionState === 'embers' && (
                                <div className="absolute inset-0 pointer-events-none">
                                  {[...Array(20)].map((_, i) => (
                                    <motion.div
                                      key={i}
                                      initial={{ x: "50%", y: "50%", opacity: 1 }}
                                      animate={{ 
                                        x: `${Math.random() * 100}%`, 
                                        y: `${Math.random() * 100}%`,
                                        opacity: 0,
                                        scale: 0
                                      }}
                                      transition={{ duration: 2, ease: "easeOut" }}
                                      className="absolute w-2 h-2 bg-yellow-400 rounded-full blur-[1px]"
                                    />
                                  ))}
                                </div>
                              )}
                              {interactionState === 'Inhale/Exhale' && (
                                <motion.div 
                                  initial={{ opacity: 0 }}
                                  animate={{ opacity: 1 }}
                                  exit={{ opacity: 0 }}
                                  className="absolute inset-0 flex items-center justify-center bg-white/20 backdrop-blur-sm"
                                >
                                  <motion.div 
                                    animate={{ scale: [1, 1.5, 1] }}
                                    transition={{ duration: 4, repeat: Infinity }}
                                    className="w-48 h-48 border-4 border-[#7ba67b] rounded-full flex items-center justify-center text-[#5c7a5c] font-bold text-2xl"
                                  >
                                    Breathe
                                  </motion.div>
                                </motion.div>
                              )}
                            </AnimatePresence>
                          </div>
                        )}
                      </div>
                    ) : (
                      <div className="w-full h-full flex flex-col items-center justify-center p-12 text-center bg-gradient-to-br from-[#f5f5f0] to-[#e6f0e6]">
                        <ImageIcon className="w-16 h-16 text-[#7ba67b]/30 mb-4" />
                        <p className="text-[#8a8a8a] italic mb-6 max-w-md">
                          "{currentPage?.prompt.split('Baseline] ')[1] || currentPage?.prompt}"
                        </p>
                        <button 
                          onClick={() => generateImage(currentPage?.id || '', currentPage?.prompt || '')}
                          disabled={isGeneratingImage}
                          className="px-6 py-3 bg-[#7ba67b] text-white rounded-full font-medium shadow-md hover:bg-[#6a916a] transition-all flex items-center gap-2 disabled:opacity-50"
                        >
                          {isGeneratingImage ? (
                            <>
                              <Loader2 className="w-5 h-5 animate-spin" />
                              Painting Illustration...
                            </>
                          ) : (
                            <>
                              <Sparkles className="w-5 h-5" />
                              Generate Illustration
                            </>
                          )}
                        </button>
                      </div>
                    )}
                  </motion.div>
                </AnimatePresence>
              </div>

              {/* Text Area */}
              <div className="w-full md:w-[400px] bg-white p-8 md:p-12 flex flex-col justify-center border-l border-[#e6f0e6] shadow-inner">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={currentPage?.id}
                    initial={{ opacity: 0, x: 20 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: -20 }}
                    className="space-y-6"
                  >
                    <p className="text-3xl md:text-4xl leading-relaxed text-[#4a4a4a] font-medium">
                      {currentPage?.text}
                    </p>
                    
                    {currentPage?.interaction && (
                      <div className="pt-8">
                        <p className="text-sm text-[#8a8a8a] uppercase tracking-widest mb-2">Interaction</p>
                        <div className="flex items-center gap-3 text-[#7ba67b] font-medium italic">
                          <Sparkles className="w-5 h-5" />
                          {currentPage.interaction.type === 'tap' && `Tap ${currentPage.interaction.target} to see what happens!`}
                          {currentPage.interaction.type === 'drag' && `Trace the stardust trail with your finger.`}
                          {currentPage.interaction.type === 'blow' && `Blow into the microphone to fly the seeds.`}
                          {currentPage.interaction.type === 'rub' && `Rub the screen to clear the mist.`}
                          {currentPage.interaction.type === 'action' && `Follow the ${currentPage.interaction.actionLabel} guide.`}
                        </div>
                      </div>
                    )}
                  </motion.div>
                </AnimatePresence>

                {/* Navigation Controls */}
                <div className="mt-12 flex items-center justify-between">
                  <button 
                    onClick={handlePrevPage}
                    className="p-4 rounded-full border-2 border-[#e6f0e6] hover:bg-[#e6f0e6] transition-all group"
                  >
                    <ChevronLeft className="w-8 h-8 text-[#7ba67b] group-hover:scale-110 transition-transform" />
                  </button>
                  <button 
                    onClick={handleNextPage}
                    className="p-4 rounded-full bg-[#7ba67b] hover:bg-[#6a916a] shadow-lg transition-all group"
                  >
                    <ChevronRight className="w-8 h-8 text-white group-hover:scale-110 transition-transform" />
                  </button>
                </div>
              </div>
            </main>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Day Selector Modal */}
      <AnimatePresence>
        {showDaySelector && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#000]/20 backdrop-blur-md"
            onClick={() => setShowDaySelector(false)}
          >
            <motion.div 
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              className="bg-white rounded-3xl shadow-2xl w-full max-w-4xl max-h-[80vh] overflow-hidden flex flex-col"
              onClick={e => e.stopPropagation()}
            >
              <div className="p-6 border-b border-[#e6f0e6] flex items-center justify-between bg-[#fdfcf0]">
                <h3 className="text-2xl font-bold text-[#5c7a5c]">Journey Map</h3>
                <button 
                  onClick={() => setShowDaySelector(false)}
                  className="p-2 hover:bg-[#e6f0e6] rounded-full transition-colors"
                >
                  <ChevronLeft className="w-6 h-6 rotate-90" />
                </button>
              </div>
              <div className="flex-1 overflow-y-auto p-6 grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
                {storyData.map((day, idx) => (
                  <button
                    key={day.day}
                    onClick={() => {
                      setCurrentDayIndex(idx);
                      setCurrentPageIndex(0);
                      setShowDaySelector(false);
                    }}
                    className={cn(
                      "aspect-square rounded-2xl flex flex-col items-center justify-center p-4 transition-all border-2",
                      currentDayIndex === idx 
                        ? "bg-[#7ba67b] border-[#7ba67b] text-white shadow-lg scale-105" 
                        : "bg-[#f5f5f0] border-[#e6f0e6] hover:border-[#7ba67b] hover:bg-white"
                    )}
                  >
                    <span className="text-3xl font-bold mb-1">{day.day}</span>
                    <span className="text-[10px] uppercase tracking-widest text-center line-clamp-2 opacity-80">
                      {day.title}
                    </span>
                  </button>
                ))}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
