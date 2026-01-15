
import React, { useState, useEffect, useRef } from 'react';
import { AppStep, AnalysisResult } from './types';
import { analyzeFace, askAiQuestion } from './services/geminiService';
import { 
  Camera, 
  Image as ImageIcon, 
  ArrowLeft, 
  Menu, 
  Check, 
  Search, 
  Cpu, 
  ShieldCheck, 
  Share2, 
  X,
  Send,
  MessageCircle
} from 'lucide-react';

const App: React.FC = () => {
  const [step, setStep] = useState<AppStep>('landing');
  const [image, setImage] = useState<string | null>(null);
  const [analysis, setAnalysis] = useState<AnalysisResult | null>(null);
  const [progress, setProgress] = useState(0);
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [chatMessages, setChatMessages] = useState<{role: 'user' | 'ai', text: string}[]>([]);
  const [chatInput, setChatInput] = useState('');

  // Handle image upload
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImage(reader.result as string);
        setStep('upload');
      };
      reader.readAsDataURL(file);
    }
  };

  const triggerAnalysis = async () => {
    if (!image) return;
    setStep('processing');
    setProgress(0);
    
    // Fake progress simulation
    const interval = setInterval(() => {
      setProgress(prev => {
        if (prev >= 95) {
          clearInterval(interval);
          return 95;
        }
        return prev + Math.floor(Math.random() * 5);
      });
    }, 200);

    try {
      const result = await analyzeFace(image);
      clearInterval(interval);
      setProgress(100);
      setAnalysis(result);
      setTimeout(() => setStep('preview'), 800);
    } catch (err) {
      clearInterval(interval);
      alert("Analysis failed. Please try again.");
      setStep('upload');
    }
  };

  const handleSendMessage = async () => {
    if (!chatInput.trim()) return;
    const msg = chatInput;
    setChatInput('');
    setChatMessages(prev => [...prev, {role: 'user', text: msg}]);
    
    try {
      const response = await askAiQuestion(msg, analysis);
      setChatMessages(prev => [...prev, {role: 'ai', text: response || 'Sorry, I could not answer that.'}]);
    } catch (error) {
      setChatMessages(prev => [...prev, {role: 'ai', text: 'Error connecting to AI service.'}]);
    }
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center p-4 bg-white overflow-hidden relative">
      <main className="w-full max-w-4xl bg-white border-4 border-black p-4 md:p-8 flex flex-col gap-8 relative z-10">
        
        {/* Landing Screen */}
        {step === 'landing' && (
          <div className="flex flex-col gap-8 animate-in fade-in duration-500">
            <header className="border-4 border-black bg-white p-4 text-center">
              <h1 className="text-4xl md:text-7xl font-black tracking-tighter uppercase italic glitch-text">Face Scan</h1>
            </header>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="border-4 border-black p-4 relative aspect-square flex items-center justify-center bg-gray-50 overflow-hidden">
                <img src="https://picsum.photos/seed/face1/600/600" alt="Scanning Face" className="w-full h-full object-cover opacity-80 grayscale" />
                <div className="absolute inset-0 border-[20px] border-white/20"></div>
                <div className="scanline"></div>
                <div className="absolute inset-0 flex items-center justify-center">
                   <div className="bg-black text-white px-4 py-2 font-black text-xl md:text-2xl uppercase border-2 border-white">Image Placeholder</div>
                </div>
              </div>
              
              <div className="flex flex-col gap-4">
                <button 
                  onClick={() => setStep('upload')}
                  className="neo-brutalism bg-[#FF00FF] p-8 text-2xl md:text-4xl font-black uppercase tracking-widest text-black hover:brightness-110 active:scale-95 transition-all"
                >
                  Start Face Scan
                </button>
                
                <div className="grid grid-cols-2 gap-4">
                  {[
                    {icon: <Search className="w-8 h-8"/>, title: "Instant Analysis", color: "border-black"},
                    {icon: <Cpu className="w-8 h-8"/>, title: "AI-Powered Insights", color: "border-[#00FFFF]"},
                    {icon: <ShieldCheck className="w-8 h-8"/>, title: "Private & Secure", color: "border-[#00FF00]"},
                    {icon: <Share2 className="w-8 h-8"/>, title: "Easy Sharing", color: "border-[#FFFF00]"}
                  ].map((item, i) => (
                    <div key={i} className={`border-4 ${item.color} p-4 flex flex-col items-center justify-center text-center gap-2 font-bold uppercase text-xs md:text-sm`}>
                      {item.icon}
                      {item.title}
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Upload Screen */}
        {step === 'upload' && (
          <div className="flex flex-col gap-6 animate-in slide-in-from-right duration-500">
            <div className="flex items-center justify-between border-b-4 border-black pb-4">
              <button onClick={() => setStep('landing')} className="p-2 border-2 border-black hover:bg-black hover:text-white transition-colors">
                <ArrowLeft />
              </button>
              <h2 className="text-3xl md:text-5xl font-black uppercase tracking-tighter">Upload Photo</h2>
              <button className="px-4 py-2 border-2 border-black font-black uppercase text-sm">Menu</button>
            </div>

            <div 
              className="border-4 border-black border-dashed p-8 md:p-16 flex flex-col items-center justify-center gap-4 bg-gray-50 cursor-pointer hover:bg-gray-100 transition-colors relative"
              onClick={() => document.getElementById('fileInput')?.click()}
            >
              {image ? (
                <img src={image} className="max-h-64 border-4 border-black" alt="Preview" />
              ) : (
                <>
                  <Camera className="w-20 h-20" />
                  <div className="text-center">
                    <p className="text-2xl font-black uppercase">Drag & Drop Photo Here</p>
                    <p className="text-sm font-bold uppercase opacity-60 italic">or click to browse files</p>
                  </div>
                </>
              )}
              <input type="file" id="fileInput" hidden accept="image/*" onChange={handleFileUpload} />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
               <button 
                onClick={() => document.getElementById('fileInput')?.click()}
                className="neo-brutalism bg-[#00FF00] p-4 flex items-center justify-center gap-4 text-xl font-black uppercase"
               >
                 <Camera /> Use Camera
               </button>
               <button 
                onClick={() => document.getElementById('fileInput')?.click()}
                className="neo-brutalism bg-[#00FFFF] p-4 flex items-center justify-center gap-4 text-xl font-black uppercase"
               >
                 <ImageIcon /> Select From Album
               </button>
            </div>

            <div className="bg-[#FFFF00] border-4 border-black p-4 text-center">
               <h3 className="font-black uppercase mb-2 underline">Important Guidelines:</h3>
               <ul className="text-sm font-bold uppercase space-y-1">
                 <li>• Ensure face is clearly visible</li>
                 <li>• No sunglasses or hats</li>
                 <li>• Neutral expression preferred</li>
                 <li>• Good lighting is critical</li>
                 <li>• One person only</li>
               </ul>
            </div>

            <button 
              disabled={!image}
              onClick={triggerAnalysis}
              className={`neo-brutalism p-6 text-3xl font-black uppercase tracking-widest ${image ? 'bg-[#FF00FF]' : 'bg-gray-300 cursor-not-allowed opacity-50'}`}
            >
              Analyze Photo
            </button>
          </div>
        )}

        {/* Processing Screen */}
        {step === 'processing' && (
          <div className="flex flex-col items-center justify-center gap-8 py-12 animate-in fade-in duration-500">
            <h2 className="text-4xl md:text-6xl font-black uppercase italic tracking-tighter glitch-text">Analysis In Progress</h2>
            
            <div className="w-32 h-32 relative">
               <div className="absolute inset-0 bg-[#00FF00]/20 animate-pulse rounded-full"></div>
               <svg viewBox="0 0 24 24" className="w-full h-full text-[#00FF00] drop-shadow-[0_0_10px_#00FF00]">
                 <path fill="currentColor" d="M12,2A10,10,0,0,0,2,12a10,10,0,0,0,10,10a10,10,0,0,0,10-10A10,10,0,0,0,12,2Zm0,18a8,8,0,1,1,8-8A8,8,0,0,1,12,20ZM7,10a1,1,0,1,0,1,1A1,1,0,0,0,7,10Zm10,0a1,1,0,1,0,1,1A1,1,0,0,0,17,10ZM12,17a5,5,0,0,1-4-2H16A5,5,0,0,1,12,17Z" />
               </svg>
            </div>

            <div className="w-full max-w-lg border-4 border-black h-12 relative overflow-hidden bg-white">
               <div 
                className="absolute inset-0 bg-[#00FF00] border-r-4 border-black transition-all duration-300"
                style={{ width: `${progress}%` }}
               ></div>
               <div className="absolute inset-0 flex items-center justify-center mix-blend-difference text-white font-black text-xl">
                 {progress}% COMPLETE
               </div>
            </div>

            <div className="flex flex-col gap-2 w-full max-w-md">
               {[
                 { label: "Detecting Face", min: 10 },
                 { label: "Measuring Proportions", min: 30 },
                 { label: "Analyzing Symmetry", min: 50 },
                 { label: "Identifying Features", min: 70 },
                 { label: "Finalizing Results", min: 90 }
               ].map((item, i) => (
                 <div key={i} className={`flex items-center gap-4 font-black uppercase text-lg ${progress >= item.min ? 'text-black opacity-100' : 'text-gray-400 opacity-50'}`}>
                    <div className={`w-8 h-8 border-4 border-black flex items-center justify-center ${progress >= item.min ? 'bg-[#00FF00]' : 'bg-white'}`}>
                      {progress >= item.min && <Check size={20} />}
                    </div>
                    <span className={progress >= item.min && progress < item.min + 20 ? 'animate-pulse bg-[#00FF00]/20 px-2 border-2 border-[#00FF00]' : ''}>
                      {item.label}
                    </span>
                 </div>
               ))}
            </div>

            <div className="border-4 border-black p-1">
               <img src={image!} className="w-16 h-16 object-cover grayscale brightness-125" alt="Preview" />
               <p className="text-[10px] font-black uppercase text-center">Preview</p>
            </div>
          </div>
        )}

        {/* Preview Summary (Upsell) Screen */}
        {step === 'preview' && (
          <div className="flex flex-col gap-6 animate-in slide-in-from-bottom duration-700 h-full">
            <header className="flex items-center justify-between border-b-4 border-black pb-2">
              <h2 className="text-2xl font-black uppercase italic tracking-tighter">Face Break</h2>
              <nav className="flex gap-4 font-black text-xs uppercase hidden md:flex">
                 <a href="#" className="hover:underline">Home</a>
                 <a href="#" className="hover:underline">Analysis</a>
                 <a href="#" className="hover:underline">About</a>
                 <a href="#" className="hover:underline">Contact</a>
              </nav>
            </header>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 flex-grow">
               <div className="border-4 border-black relative bg-black overflow-hidden flex items-center justify-center">
                  <img src={image!} alt="Final Analysis" className="w-full h-auto opacity-70" />
                  {/* Decorative Mesh SVG */}
                  <svg className="absolute inset-0 w-full h-full text-[#00FF00] opacity-80" viewBox="0 0 100 100" preserveAspectRatio="none">
                     <path d="M50 20 L30 40 L40 60 L60 60 L70 40 Z" fill="none" stroke="currentColor" strokeWidth="0.5" />
                     <path d="M30 40 L20 60 L40 80 L60 80 L80 60 L70 40" fill="none" stroke="currentColor" strokeWidth="0.5" />
                     <circle cx="35" cy="45" r="3" fill="none" stroke="currentColor" strokeWidth="0.5" />
                     <circle cx="65" cy="45" r="3" fill="none" stroke="currentColor" strokeWidth="0.5" />
                     <path d="M50 55 L45 70 L55 70 Z" fill="none" stroke="currentColor" strokeWidth="0.5" />
                     {/* Random dots for data effect */}
                     {[...Array(20)].map((_, i) => (
                       <circle key={i} cx={Math.random()*100} cy={Math.random()*100} r="0.5" fill="currentColor" />
                     ))}
                  </svg>
               </div>

               <div className="flex flex-col gap-4">
                  <div className="border-4 border-black p-6 bg-white relative">
                    <div className="absolute top-0 right-0 bg-black text-white px-2 py-1 text-[10px] font-black uppercase">Free Preview</div>
                    <h3 className="text-2xl font-black uppercase mb-4">Free Preview Summary</h3>
                    <p className="font-bold uppercase space-y-2 text-sm md:text-base">
                      Symmetry Score: <span className="text-[#FF00FF] font-black">{(analysis?.symmetry.score || 0) / 10}/10</span><br/>
                      Key Features Identified.<br/>
                      Basic Ratios Calculated.<br/>
                      Free Access Limited.
                    </p>
                  </div>

                  <div className="border-4 border-black p-6 bg-[#FFFF00] relative">
                    <h3 className="text-xl font-black uppercase mb-2">Premium Report Features</h3>
                    <ul className="text-sm font-bold uppercase space-y-1">
                      <li>• Deep Personality Insights</li>
                      <li>• Health & Wellness Markers</li>
                      <li>• Historical Comparisons</li>
                      <li>• Exclusive Filter Packs</li>
                      <li>• Ad-Free Experience</li>
                    </ul>
                  </div>

                  <button 
                    onClick={() => setStep('report')}
                    className="neo-brutalism bg-[#FF00FF] p-6 text-2xl font-black uppercase tracking-widest text-black flex flex-col items-center gap-1"
                  >
                    Unlock Premium Report - $9.99
                    <span className="text-xs font-bold tracking-normal opacity-80 uppercase italic">Secure Payment. Instant Access.</span>
                  </button>
               </div>
            </div>
          </div>
        )}

        {/* Detailed Report Screen */}
        {step === 'report' && analysis && (
          <div className="flex flex-col gap-4 animate-in zoom-in-95 duration-500 max-h-[85vh] overflow-y-auto pr-2 grid-bg">
            <div className="sticky top-0 z-20 bg-white p-2 flex gap-2 overflow-x-auto pb-4 border-b-4 border-black no-scrollbar">
              {['Symmetry', 'Shape', 'Skin', 'Eyes', 'Nose', 'Mouth'].map((tab) => (
                <button 
                  key={tab} 
                  className="neo-brutalism bg-[#00FFFF] px-6 py-2 font-black uppercase text-sm whitespace-nowrap active:bg-[#FF00FF]"
                >
                  {tab}
                </button>
              ))}
            </div>

            <div className="flex flex-col gap-6 p-4">
              {/* Symmetry */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="md:col-span-2 border-4 border-black p-4 bg-white">
                   <h3 className="text-xl font-black uppercase border-b-4 border-black pb-2 mb-4">Symmetry Analysis</h3>
                   <p className="font-bold uppercase">Overall Symmetry Score: <span className="text-[#00FFFF]">{analysis.symmetry.score}%</span></p>
                   <p className="font-bold uppercase">Left/Right Balance: <span className="text-[#00FFFF]">{analysis.symmetry.balance}</span></p>
                   <p className="text-xs mt-2 italic font-medium">{analysis.symmetry.description}</p>
                </div>
                <div className="bg-[#FFFF00] border-4 border-black p-4 flex flex-col justify-center">
                   <p className="text-xs font-black uppercase">Tip:</p>
                   <p className="text-sm font-bold uppercase italic">Excellent symmetry is often linked to genetic health. Maintain current lifestyle.</p>
                </div>
              </div>

              {/* Shape */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="md:col-span-2 border-4 border-black p-4 bg-white">
                   <h3 className="text-xl font-black uppercase border-b-4 border-black pb-2 mb-4">Face Shape Insights</h3>
                   <p className="font-bold uppercase">Face Shape: <span className="text-[#00FFFF]">{analysis.shape.type}</span></p>
                   <p className="font-bold uppercase">Jawline Definition: <span className="text-[#00FFFF]">{analysis.shape.jawline}</span></p>
                   <p className="font-bold uppercase">Cheek Bone Prominence: <span className="text-[#00FFFF]">{analysis.shape.prominence}</span></p>
                </div>
                <div className="bg-[#FFFF00] border-4 border-black p-4 flex flex-col justify-center">
                   <p className="text-xs font-black uppercase">Tip:</p>
                   <p className="text-sm font-bold uppercase italic">Your {analysis.shape.type} face shape is versatile for many hairstyles. Consider high-volume cuts.</p>
                </div>
              </div>

              {/* Skin */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="md:col-span-2 border-4 border-black p-4 bg-white">
                   <h3 className="text-xl font-black uppercase border-b-4 border-black pb-2 mb-4">Skin Condition Snapshot</h3>
                   <p className="font-bold uppercase">Skin Type: <span className="text-[#00FF00]">{analysis.skin.type}</span></p>
                   <p className="font-bold uppercase">Blemish Count: <span className="text-[#00FF00]">{analysis.skin.blemishCount}</span></p>
                   <p className="font-bold uppercase">Elasticity: <span className="text-[#00FF00]">{analysis.skin.elasticity}</span></p>
                </div>
                <div className="bg-[#FFFF00] border-4 border-black p-4 flex flex-col justify-center">
                   <p className="text-xs font-black uppercase">Tip:</p>
                   <p className="text-sm font-bold uppercase italic">{analysis.skin.tip}</p>
                </div>
              </div>

              {/* Detail Items */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                 <div className="border-4 border-black p-4 bg-white">
                    <h3 className="text-xl font-black uppercase border-b-4 border-black pb-2 mb-4">Eyes & Nose</h3>
                    <p className="font-bold uppercase">Eye Color: <span className="text-[#00FFFF]">{analysis.eyes.color}</span></p>
                    <p className="font-bold uppercase">Nose Shape: <span className="text-[#00FFFF]">{analysis.nose.shape}</span></p>
                 </div>
                 <div className="border-4 border-black p-4 bg-white">
                    <h3 className="text-xl font-black uppercase border-b-4 border-black pb-2 mb-4">Mouth & Lips</h3>
                    <p className="font-bold uppercase">Fullness: <span className="text-[#00FFFF]">{analysis.mouth.fullness}</span></p>
                    <p className="font-bold uppercase">Detail: <span className="text-[#00FFFF]">{analysis.mouth.details}</span></p>
                 </div>
              </div>
            </div>

            <button 
              className="neo-brutalism bg-[#00FF00] p-6 text-2xl font-black uppercase tracking-widest text-black flex items-center justify-center gap-4 mt-8 sticky bottom-0 z-20"
              onClick={() => window.print()}
            >
              <Share2 /> Share Report
            </button>
          </div>
        )}
      </main>

      {/* Floating Chat Widget */}
      <div className="fixed bottom-4 right-4 z-50 flex flex-col items-end gap-2">
        {isChatOpen && (
          <div className="w-80 h-96 bg-white border-4 border-black neo-brutalism flex flex-col overflow-hidden animate-in slide-in-from-bottom-4 duration-300">
            <header className="bg-black text-white p-3 flex justify-between items-center">
              <span className="font-black uppercase text-sm tracking-tighter">AI Assistant</span>
              <button onClick={() => setIsChatOpen(false)}><X size={18} /></button>
            </header>
            <div className="flex-grow p-4 overflow-y-auto flex flex-col gap-4 bg-gray-50 text-xs">
              {chatMessages.length === 0 && (
                <div className="bg-white border-2 border-black p-2 font-bold italic">
                  Hi! I'm your FaceScan AI assistant. Ask me anything about your analysis or skin care tips!
                </div>
              )}
              {chatMessages.map((m, i) => (
                <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                  <div className={`max-w-[80%] p-2 font-bold border-2 border-black ${m.role === 'user' ? 'bg-[#00FFFF]' : 'bg-white'}`}>
                    {m.text}
                  </div>
                </div>
              ))}
            </div>
            <div className="p-2 border-t-4 border-black flex gap-2">
              <input 
                type="text" 
                className="flex-grow p-1 border-2 border-black font-bold outline-none text-sm" 
                placeholder="Type question..."
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleSendMessage()}
              />
              <button onClick={handleSendMessage} className="bg-black text-white p-2 border-2 border-black">
                <Send size={16} />
              </button>
            </div>
          </div>
        )}
        <button 
          onClick={() => setIsChatOpen(!isChatOpen)}
          className="w-16 h-16 bg-[#FF00FF] border-4 border-black neo-brutalism flex items-center justify-center text-black hover:rotate-12 transition-transform"
        >
          {isChatOpen ? <X size={32} /> : <MessageCircle size={32} />}
        </button>
      </div>

      {/* Background Decor */}
      <div className="fixed inset-0 pointer-events-none opacity-5 z-0 grid-bg"></div>
    </div>
  );
};

export default App;
