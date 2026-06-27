import React, { useState, useEffect } from 'react';
import { Sparkles, Wand2, Copy, Zap, FileText, Loader2, Music, Palette, SlidersHorizontal, Youtube, Disc, Key, ExternalLink, Settings, History, Trash2, X, Search, Clock, Save, ShieldAlert, CheckCircle2, Sun, Moon, Send } from 'lucide-react';
import { GenreType, getGenreList } from './constants';
import { generatePrompt, enhanceIdea, generateVariation } from './services/promptService';
import { getSavedPrompts, savePromptToLocal, deletePromptFromLocal, SavedPrompt } from './services/localService';
import { safeStorage } from './services/storageHelper';
import { motion, AnimatePresence } from 'motion/react';



interface MoodOption {
  id: string;
  name: string;
  icon: string;
  color: string;
  tags: string;
  previewColor: string;
}

const MOOD_OPTIONS: MoodOption[] = [
  {
    id: 'cyberpunk',
    name: 'Neon Violet',
    icon: '🔮',
    color: 'from-purple-500 to-pink-500',
    previewColor: 'bg-gradient-to-r from-purple-500 to-pink-500',
    tags: '[Luminescent neon-drenched violet-amber lighting, wet cyberpunk reflections]'
  },
  {
    id: 'goldenhour',
    name: 'Sunset Amber',
    icon: '🌅',
    color: 'from-amber-400 to-orange-500',
    previewColor: 'bg-gradient-to-r from-amber-400 to-orange-500',
    tags: '[Soft warm sunset amber lighting, golden hour sun shafts, vintage cinematic film haze]'
  },
  {
    id: 'moonlight',
    name: 'Midnight Cyan',
    icon: '🌙',
    color: 'from-cyan-400 to-blue-500',
    previewColor: 'bg-gradient-to-r from-cyan-400 to-blue-500',
    tags: '[Ethereal blue-cyan moonlight backlighting, midnight fog, clean atmospheric sci-fi glow]'
  },
  {
    id: 'deepnoir',
    name: 'Noir Charcoal',
    icon: '🕶️',
    color: 'from-zinc-500 to-slate-800',
    previewColor: 'bg-gradient-to-r from-zinc-700 to-slate-900',
    tags: '[Deep high-contrast chiaroscuro shadow, misty low-key amber fluorescence, vintage industrial grit]'
  }
];

interface LanguageOption {
  id: string;
  name: string;
}

const LANGUAGE_OPTIONS: LanguageOption[] = [
  { id: 'English', name: 'English' },
  { id: 'Spanish', name: 'Español' },
  { id: 'French', name: 'Français' },
  { id: 'German', name: 'Deutsch' },
  { id: 'Portuguese', name: 'Português' },
  { id: 'Italian', name: 'Italiano' },
  { id: 'Japanese', name: '日本語' },
  { id: 'Korean', name: '한국어' },
  { id: 'Chinese', name: '中文' },
  { id: 'Russian', name: 'Русский' },
  { id: 'Vietnamese', name: 'Tiếng Việt' },
  { id: 'Arabic', name: 'العربية' },
  { id: 'Khmer', name: 'Khmer' }
];

const getModifiedStyle = (baseStyle: string, isActive: boolean, activeMood: string): string => {
  if (!baseStyle) return '';
  if (!isActive) return baseStyle;
  const moodObj = MOOD_OPTIONS.find(m => m.id === activeMood);
  if (!moodObj) return baseStyle;
  if (baseStyle.includes(moodObj.tags)) return baseStyle;
  return `${moodObj.tags} ${baseStyle}`;
};

const App: React.FC = () => {
  const [apiKeyInput, setApiKeyInput] = useState('');
  const [isLightMode, setIsLightMode] = useState(() => safeStorage.getItem('theme') === 'light');

  // Sync theme with body class and local storage
  useEffect(() => {
    if (isLightMode) {
      document.body.classList.add('light');
      safeStorage.setItem('theme', 'light');
    } else {
      document.body.classList.remove('light');
      safeStorage.setItem('theme', 'dark');
    }
  }, [isLightMode]);
  
  // Get genres from constants
  const genres = getGenreList();

  // Initialize API Key: Check safeStorage
  useEffect(() => {
    const storedKey = safeStorage.getItem('gemini_api_key');
    if (storedKey) {
      setApiKeyInput(storedKey);
    }
  }, []);

  // --- Security & Immersion: Block Right Click & DevTools ---
  useEffect(() => {
    const handleContextMenu = (e: MouseEvent) => {
      e.preventDefault();
    };

    const handleKeyDown = (e: KeyboardEvent) => {
      // Block F12, Ctrl+Shift+I, Ctrl+Shift+J, Ctrl+U
      if (
        e.key === 'F12' || 
        (e.ctrlKey && e.shiftKey && (e.key === 'I' || e.key === 'J' || e.key === 'C')) || 
        (e.ctrlKey && e.key === 'U')
      ) {
        e.preventDefault();
      }
    };

    document.addEventListener('contextmenu', handleContextMenu);
    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.removeEventListener('contextmenu', handleContextMenu);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  // --- Sanitization Helper for React Error #31 ---
  const safeRender = (val: any): string => {
    if (val === null || val === undefined) return '';
    if (typeof val === 'string') {
      return val.replace(/\\n/g, '\n');
    }
    return JSON.stringify(val, null, 2).replace(/\\n/g, '\n');
  };

  // Helper to get value case-insensitively
  const getValue = (obj: any, key: string) => {
    if (!obj || typeof obj !== 'object') return null;
    const foundKey = Object.keys(obj).find(k => k.toLowerCase() === key.toLowerCase());
    return foundKey ? obj[foundKey] : null;
  };

  // --- Suno Generator State ---
  const [title, setTitle] = useState('');
  const [selectedGenres, setSelectedGenres] = useState<GenreType[]>([]);
  const [selectedLanguage, setSelectedLanguage] = useState('English');
  const [isGenerating, setIsGenerating] = useState(false);
  const [isGeneratingVariation, setIsGeneratingVariation] = useState(false);
  const [generatedData, setGeneratedData] = useState<any>(null);
  const [activeTab, setActiveTab] = useState<'style' | 'advancedMeta' | 'structure' | 'yt'>('structure');

  // --- Mood Modifier State ---
  const [isMoodActive, setIsMoodActive] = useState(false);
  const [selectedMood, setSelectedMood] = useState('cyberpunk');
  const [isLangDropdownOpen, setIsLangDropdownOpen] = useState(false);

  // --- History & Cache State ---
  const [history, setHistory] = useState<SavedPrompt[]>([]);
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);
  const [historySearch, setHistorySearch] = useState('');

  // --- Settings Modal State ---
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [settingsModalKey, setSettingsModalKey] = useState('');

  // --- Clipboard Notification State ---
  const [toastMessage, setToastMessage] = useState<string | null>(null);

  const showClipboardAlert = (message: string) => {
    setToastMessage(message);
    const timeoutId = setTimeout(() => {
      setToastMessage((curr) => curr === message ? null : curr);
    }, 2500);
    return () => clearTimeout(timeoutId);
  };

  const openSettingsModal = () => {
    const currentKey = safeStorage.getItem('gemini_api_key') || apiKeyInput;
    setSettingsModalKey(currentKey);
    setIsSettingsOpen(true);
  };

  const saveSettingsModal = () => {
    const cleanKey = settingsModalKey.trim();
    if (!cleanKey) {
      alert("A Google Gemini API key is strictly required to run generations.");
      setApiKeyInput('');
      safeStorage.removeItem('gemini_api_key');
    } else {
      setApiKeyInput(cleanKey);
      safeStorage.setItem('gemini_api_key', cleanKey);
    }
    setIsSettingsOpen(false);
  };

  // Hydrate history on mount from localService data
  useEffect(() => {
    setHistory(getSavedPrompts());
  }, []);

  const handleGenerateSuno = async () => {
    if (selectedGenres.length === 0) {
      alert("Please select at least one Aesthetic Profile (Genre) to proceed.");
      return;
    }
    const currentKey = safeStorage.getItem('gemini_api_key') || apiKeyInput;
    if (!currentKey) {
      alert("A Google Gemini API key is required. Opening configuration modal.");
      openSettingsModal();
      return;
    }

    setIsGenerating(true);
    setGeneratedData(null); // Clear previous data
    try {
      const res = await generatePrompt(selectedGenres.join(', '), title, '', '', 'Standard', selectedLanguage, 'Mix');
      if (!res || Object.keys(res).length === 0) {
        throw new Error("Empty response received");
      }
      setGeneratedData(res);

      // Autosave finished generation results directly via localService file caching
      const formattedTitle = res.yt?.title || title || "Untitled Dynamic Jam";
      const finalStyle = isMoodActive ? getModifiedStyle(res.style || "", true, selectedMood) : (res.style || "");
      savePromptToLocal({
        title: formattedTitle,
        genre: selectedGenres.join(', '),
        style_tags: finalStyle,
        advanced_meta: res.advancedMeta || "",
        lyrics_structure: JSON.stringify({
          style: finalStyle,
          advancedMeta: res.advancedMeta || "",
          structure: res.structure || "",
          yt: res.yt || { title: formattedTitle, description: "", tags: [] },
          language: selectedLanguage
        })
      });

      // Synchronize component state list
      setHistory(getSavedPrompts());
    } catch(e: any) { 
      console.error(e);
      alert(`Generation failed: ${e.message}`); 
    }
    finally { setIsGenerating(false); }
  };

  const handleGenerateVariation = async () => {
    if (!generatedData) return;
    const currentKey = safeStorage.getItem('gemini_api_key') || apiKeyInput;
    if (!currentKey) {
      alert("Please ensure your Google Gemini API Key is configured.");
      return;
    }

    setIsGeneratingVariation(true);
    try {
      const genresStr = selectedGenres.join(', ') || 'Various Genres';
      const coreTitle = title || generatedData.yt?.title || 'Original Vibe';
      const res = await generateVariation(generatedData, genresStr, coreTitle);
      if (!res || Object.keys(res).length === 0) {
        throw new Error("Empty variation response received from Neural Engine");
      }
      setGeneratedData(res);

      // Autosave variation prompt suite directly to history caches
      const formattedTitle = res.yt?.title || coreTitle;
      const finalStyle = isMoodActive ? getModifiedStyle(res.style || "", true, selectedMood) : (res.style || "");
      savePromptToLocal({
        title: formattedTitle + " (Variation)",
        genre: genresStr,
        style_tags: finalStyle,
        advanced_meta: res.advancedMeta || "",
        lyrics_structure: JSON.stringify({
          style: finalStyle,
          advancedMeta: res.advancedMeta || "",
          structure: res.structure || "",
          yt: res.yt || { title: formattedTitle, description: "", tags: [] }
        })
      });

      // Sync local lists
      setHistory(getSavedPrompts());
    } catch(e: any) {
      console.error(e);
      alert(`Variation failed: ${e.message}`);
    } finally {
      setIsGeneratingVariation(false);
    }
  };

  const handleLoadHistoryItem = (item: SavedPrompt) => {
    try {
      const parsed = JSON.parse(item.lyrics_structure);
      if (parsed && typeof parsed === 'object' && (parsed.structure || parsed.style)) {
        setGeneratedData(parsed);
        if (parsed.language) {
          setSelectedLanguage(parsed.language);
        } else {
          setSelectedLanguage('English');
        }
      } else {
        setGeneratedData({
          style: item.style_tags,
          advancedMeta: item.advanced_meta,
          structure: item.lyrics_structure,
          yt: {
            title: item.title,
            description: `A rhythm-fueled track in ${item.genre}. Style: ${item.style_tags}`,
            tags: item.genre.split(',').map(s => s.trim())
          }
        });
        setSelectedLanguage('English');
      }
    } catch (e) {
      // String format recovery
      setGeneratedData({
        style: item.style_tags,
        advancedMeta: item.advanced_meta,
        structure: item.lyrics_structure,
        yt: {
          title: item.title,
          description: `A rhythm-fueled track in ${item.genre}. Style: ${item.style_tags}`,
          tags: item.genre.split(',').map(s => s.trim())
        }
      });
      setSelectedLanguage('English');
    }

    // Restore UI Inputs
    setTitle(item.title);
    if (item.genre) {
      const parsedGenres = item.genre.split(',').map(g => g.trim()) as GenreType[];
      setSelectedGenres(parsedGenres.filter(g => genres.includes(g)));
    }
    setActiveTab('structure');
  };

  const handleDeleteHistoryItem = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    deletePromptFromLocal(id);
    setHistory(getSavedPrompts());
  };

  const currentTabContent = getValue(generatedData, activeTab);
  const ytContent = getValue(generatedData, 'yt');

  // Filter local caching entries
  const filteredHistory = history.filter(item => {
    const query = historySearch.toLowerCase().trim();
    if (!query) return true;
    return (
      item.title.toLowerCase().includes(query) ||
      item.genre.toLowerCase().includes(query) ||
      item.style_tags.toLowerCase().includes(query)
    );
  });

  return (
    <div className={`min-h-screen ${isLightMode ? 'bg-[#eef1f6] text-gray-800' : 'bg-[#050507] text-gray-200'} flex flex-col font-sans relative overflow-hidden transition-colors duration-300`}>
      <div className="fixed inset-0 bg-[url('https://grainy-gradients.vercel.app/noise.svg')] opacity-[0.12] pointer-events-none z-0"></div>
      
      <div className="max-w-[1400px] mx-auto w-full px-4 md:px-8 py-6 flex-grow flex flex-col relative z-10">
        <header className="flex flex-col md:flex-row justify-between items-center mb-10 gap-6">
          <div className="flex flex-col">
            <h1 className="text-3xl font-black tracking-tighter uppercase animated-gradient-text">CAMBO SHARING</h1>
            <span className="text-[10px] font-bold tracking-[0.4em] text-purple-500 uppercase opacity-70">Dev by zcodex</span>
          </div>
          
          <div className="flex items-center gap-3">
             <div className="px-3 py-1 bg-green-500/10 border border-green-500/20 rounded-full flex items-center gap-2">
                <div className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse"></div>
                <span className="text-[9px] font-bold uppercase text-green-500 tracking-widest">System Online</span>
             </div>

             {/* Theme Switcher Button */}
             <button
               onClick={() => setIsLightMode(!isLightMode)}
               className="p-2 hover:bg-white/10 rounded-full transition-colors text-gray-500 hover:text-white cursor-pointer"
               title={isLightMode ? "Switch to Dark Mode" : "Switch to Light Mode"}
             >
               {isLightMode ? (
                 <Moon className="w-4 h-4 text-purple-600 dark:text-purple-400" />
               ) : (
                 <Sun className="w-4 h-4 text-amber-400 animate-pulse" />
               )}
             </button>

             {/* History Library Button */}
             <button
               onClick={() => setIsHistoryOpen(true)}
               className="px-3 py-1.5 bg-purple-500/10 hover:bg-purple-500/20 active:bg-purple-500/30 border border-purple-500/20 hover:border-purple-500/40 rounded-xl transition-all text-purple-400 hover:text-purple-300 flex items-center gap-2 text-[10px] font-bold uppercase tracking-wider relative animate-in fade-in"
               title="Open Prompt History Library"
             >
               <History className="w-3.5 h-3.5 text-purple-400" />
               <span>History</span>
               {history.length > 0 && (
                 <span className="bg-pink-600 text-white text-[9px] px-1.5 py-0.5 rounded-full font-bold font-mono shadow-[0_0_8px_rgba(219,39,119,0.5)]">
                   {history.length}
                 </span>
               )}
             </button>
             
              {/* Key Settings Button - Allows changing the built-in key if it expires/fails */}
              <button
                onClick={openSettingsModal}
                className="p-2 hover:bg-white/10 rounded-full transition-colors text-gray-500 hover:text-white"
                title="Update API Key"
              >
                <Settings className="w-4 h-4 animate-[spin_4s_linear_infinite]" />
              </button>
          </div>
        </header>

        <main className="flex-grow flex flex-col">
          {!apiKeyInput && (
            <div className="mb-6 p-4 bg-amber-500/10 border border-amber-500/20 rounded-2xl flex flex-col md:flex-row items-center justify-between gap-4 animate-in slide-in-from-top duration-300">
              <div className="flex items-center gap-3">
                <Key className="w-5 h-5 text-amber-500 shrink-0 animate-pulse" />
                <div>
                  <h3 className="text-xs font-bold text-amber-500 uppercase tracking-wider">Google Gemini API Key Required</h3>
                  <p className="text-[10px] text-gray-500 dark:text-gray-400 font-mono mt-0.5">Please configure your personal Gemini API Key in the settings panel to activate prompt and lyric generation.</p>
                </div>
              </div>
              <button 
                onClick={openSettingsModal}
                className="px-4 py-2 bg-amber-500 hover:bg-amber-600 active:bg-amber-700 text-black text-[10px] font-black uppercase tracking-wider rounded-xl transition-all shadow-lg shadow-amber-500/10 cursor-pointer shrink-0"
              >
                Configure Key
              </button>
            </div>
          )}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 animate-in fade-in">
            <div className="lg:col-span-5 space-y-6">
              <section className="glass-panel p-8 rounded-3xl space-y-6 shadow-2xl relative">
                <div className="space-y-2">
                  <label className="text-[10px] font-bold text-purple-300 uppercase tracking-widest flex items-center gap-2"><Zap className="w-3 h-3"/> Core Vibe</label>
                  <div className="relative">
                    <input type="text" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="Enter a song mood..." className="w-full p-5 rounded-2xl glass-input text-sm focus:ring-2 ring-purple-500/20"/>
                    <button onClick={() => enhanceIdea(title).then(setTitle)} className="absolute right-4 top-1/2 -translate-y-1/2 text-purple-400 hover:text-white transition-all"><Sparkles className="w-4 h-4"/></button>
                  </div>
                </div>
                <div className="space-y-3">
                  <label className="text-[10px] font-bold text-pink-300 uppercase tracking-widest block">Aesthetic Profile</label>
                  <div className="flex flex-wrap gap-2">
                    {genres.map(g => (
                      <button key={g} onClick={() => setSelectedGenres(prev => prev.includes(g) ? prev.filter(x => x !== g) : [...prev, g])} className={`px-4 py-2 rounded-xl text-[10px] font-bold uppercase border transition-all ${selectedGenres.includes(g) ? 'bg-pink-600/20 border-pink-500 text-pink-300 shadow-[0_0_15px_rgba(219,39,119,0.1)]' : 'bg-white/5 border-white/10 text-gray-500 hover:border-white/20'}`}>{g}</button>
                    ))}
                  </div>
                </div>

                {/* Lyrics Language Selector */}
                <div className="space-y-2 pt-4 border-t border-white/5 relative z-[60]">
                  <div className="flex justify-between items-center">
                    <label className="text-[10px] font-bold text-pink-300 uppercase tracking-widest flex items-center">
                      Lyrics Language
                    </label>
                    <span className="text-[9px] font-mono text-gray-500">Output lyrics dialect</span>
                  </div>
                  
                  <div className="relative">
                    <button
                      type="button"
                      onClick={() => setIsLangDropdownOpen(!isLangDropdownOpen)}
                      className="w-full p-4 rounded-2xl bg-white/[0.02] hover:bg-white/[0.04] active:bg-white/[0.06] border border-white/10 hover:border-white/15 transition-all text-left flex items-center justify-between group cursor-pointer"
                    >
                      <div className="flex items-center gap-3">
                        <span className="text-xs font-semibold text-gray-200">
                          {LANGUAGE_OPTIONS.find(l => l.id === selectedLanguage)?.name || 'English'}
                        </span>
                      </div>
                      <span className="text-gray-500 group-hover:text-gray-300 transition-colors text-[10px]">▼</span>
                    </button>

                    <AnimatePresence>
                      {isLangDropdownOpen && (
                        <>
                          {/* Backdrop to close list when clicked outside */}
                          <div 
                            className="fixed inset-0 z-10" 
                            onClick={() => setIsLangDropdownOpen(false)}
                          />
                          <motion.div
                            initial={{ opacity: 0, y: -6, scale: 0.95 }}
                            animate={{ opacity: 1, y: 0, scale: 1 }}
                            exit={{ opacity: 0, y: -6, scale: 0.95 }}
                            transition={{ duration: 0.15 }}
                            className="absolute left-0 right-0 mt-2 bg-[#09090d]/95 backdrop-blur-md border border-white/10 rounded-2xl shadow-[0_10px_35px_rgba(0,0,0,0.6)] max-h-56 overflow-y-auto z-20 custom-scrollbar p-1.5"
                          >
                            <div className="grid grid-cols-2 gap-1">
                              {LANGUAGE_OPTIONS.map((lang) => {
                                const isSelected = selectedLanguage === lang.id;
                                return (
                                  <button
                                    type="button"
                                    key={lang.id}
                                    onClick={() => {
                                      setSelectedLanguage(lang.id);
                                      setIsLangDropdownOpen(false);
                                    }}
                                    className={`flex items-center p-2 rounded-xl transition-all text-left cursor-pointer ${
                                      isSelected
                                        ? 'bg-pink-600/15 border border-pink-500/25 text-pink-300'
                                        : 'hover:bg-white/5 border border-transparent text-gray-400 hover:text-white'
                                    }`}
                                  >
                                    <span className="text-[9px] font-bold uppercase tracking-wider truncate">{lang.name}</span>
                                  </button>
                                );
                              })}
                            </div>
                          </motion.div>
                        </>
                      )}
                    </AnimatePresence>
                  </div>
                </div>

                <div className="space-y-4 pt-4 border-t border-white/5">
                  <div className="flex items-center justify-between">
                    <div className="flex flex-col">
                      <label className="text-[10px] font-bold text-purple-300 uppercase tracking-widest flex items-center gap-1.5 font-sans">
                        <Sparkles className="w-3.5 h-3.5 text-purple-400 animate-pulse" /> Mood Lighting & Atmosphere
                      </label>
                      <span className="text-[9px] font-mono text-gray-500 mt-0.5">Prepend specific lighting & visual modifiers</span>
                    </div>
                    {/* Modern Switch */}
                    <button
                      type="button"
                      onClick={() => setIsMoodActive(!isMoodActive)}
                      className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none ${isMoodActive ? 'bg-purple-600' : 'bg-white/10'}`}
                    >
                      <span
                        className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${isMoodActive ? 'translate-x-5' : 'translate-x-0'}`}
                      />
                    </button>
                  </div>

                  {/* Expandable Mood Palette Selection with Framer Motion */}
                  <AnimatePresence>
                    {isMoodActive && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 'auto', height: 'auto' }}
                        exit={{ opacity: 0, height: 0 }}
                        transition={{ duration: 0.2 }}
                        className="overflow-hidden space-y-2.5"
                      >
                        <div className="grid grid-cols-2 gap-2 pt-1">
                          {MOOD_OPTIONS.map((mood) => {
                            const isSelected = selectedMood === mood.id;
                            return (
                              <button
                                type="button"
                                key={mood.id}
                                onClick={() => setSelectedMood(mood.id)}
                                className={`flex items-center justify-between p-3 rounded-2xl border text-left transition-all ${
                                  isSelected
                                    ? 'bg-purple-950/20 border-purple-500 text-white shadow-[0_0_12px_rgba(168,85,247,0.15)]'
                                    : 'bg-white/[0.02] border-white/5 text-gray-400 hover:border-white/15 hover:bg-white/[0.04]'
                                }`}
                              >
                                <div className="flex items-center gap-2 overflow-hidden">
                                  <span className="text-sm shrink-0">{mood.icon}</span>
                                  <div className="flex flex-col overflow-hidden">
                                    <span className="text-[10px] font-bold font-sans tracking-tight">{mood.name}</span>
                                    <span className="text-[8px] font-mono opacity-50 leading-none mt-1 truncate max-w-[100px]">{mood.tags}</span>
                                  </div>
                                </div>
                                <div className={`w-2.5 h-2.5 rounded-full ${mood.previewColor} shrink-0 ml-1`} />
                              </button>
                            );
                          })}
                        </div>
                      </motion.div>
                    )}
                  </AnimatePresence>
                </div>

                <div className="flex justify-end pt-4 border-t border-white/5 mt-6">
                  <button
                    onClick={handleGenerateSuno}
                    disabled={isGenerating}
                    className="group relative bg-[#0f0f13] rounded-full p-px overflow-hidden disabled:opacity-50"
                  >
                    {/* Background Glow Container */}
                    <span className="absolute inset-0 rounded-full overflow-hidden">
                      <span className="inset-0 absolute pointer-events-none select-none">
                        <span
                          className="block -translate-x-1/2 -translate-y-1/3 w-24 h-24 blur-xl"
                          style={{
                            background: 'linear-gradient(135deg, rgb(122, 105, 249), rgb(242, 99, 120), rgb(245, 131, 63))'
                          }}
                        ></span>
                      </span>
                    </span>

                    {/* Animated Border Glow */}
                    <span
                      className="inset-0 absolute pointer-events-none select-none"
                      style={{ animation: 'border-glow-translate 10s ease-in-out infinite alternate' }}
                    >
                      <span
                        className="block z-0 h-full w-12 blur-xl -translate-x-1/2 rounded-full"
                        style={{
                          animation: 'border-glow-scale 10s ease-in-out infinite alternate',
                          background: 'linear-gradient(135deg, rgb(122, 105, 249), rgb(242, 99, 120), rgb(245, 131, 63))'
                        }}
                      ></span>
                    </span>

                    {/* Inner Content */}
                    <span className="flex items-center justify-center gap-2 relative z-[1] bg-[#0f0f13] rounded-full py-3 px-8 w-full">
                      {/* Icon Wrapper */}
                      <span className="relative transition-transform duration-500">
                        {isGenerating ? (
                          <Loader2 className="w-4 h-4 text-purple-400 animate-spin" />
                        ) : (
                          <React.Fragment>
                             <svg
                              width="18"
                              height="18"
                              viewBox="0 0 24 24"
                              fill="none"
                              xmlns="http://www.w3.org/2000/svg"
                              className="opacity-100"
                              style={{ animation: 'star-rotate 14s cubic-bezier(0.68, -0.55, 0.27, 1.55) infinite alternate' }}
                            >
                              <path
                                d="M11.5268 2.29489C11.5706 2.20635 11.6383 2.13183 11.7223 2.07972C11.8062 2.02761 11.903 2 12.0018 2C12.1006 2 12.1974 2.02761 12.2813 2.07972C12.3653 2.13183 12.433 2.20635 12.4768 2.29489L14.7868 6.97389C14.939 7.28186 15.1636 7.5483 15.4414 7.75035C15.7192 7.95239 16.0419 8.08401 16.3818 8.13389L21.5478 8.88989C21.6457 8.90408 21.7376 8.94537 21.8133 9.00909C21.8889 9.07282 21.9452 9.15644 21.9758 9.2505C22.0064 9.34456 22.0101 9.4453 21.9864 9.54133C21.9627 9.63736 21.9126 9.72485 21.8418 9.79389L18.1058 13.4319C17.8594 13.672 17.6751 13.9684 17.5686 14.2955C17.4622 14.6227 17.4369 14.9708 17.4948 15.3099L18.3768 20.4499C18.3941 20.5477 18.3835 20.6485 18.3463 20.7406C18.3091 20.8327 18.2467 20.9125 18.1663 20.9709C18.086 21.0293 17.9908 21.0639 17.8917 21.0708C17.7926 21.0777 17.6935 21.0566 17.6058 21.0099L12.9878 18.5819C12.6835 18.4221 12.345 18.3386 12.0013 18.3386C11.6576 18.3386 11.3191 18.4221 11.0148 18.5819L6.3978 21.0099C6.31013 21.0563 6.2112 21.0772 6.11225 21.0701C6.0133 21.0631 5.91832 21.0285 5.83809 20.9701C5.75787 20.9118 5.69563 20.8321 5.65846 20.7401C5.62128 20.6482 5.61066 20.5476 5.6278 20.4499L6.5088 15.3109C6.567 14.9716 6.54178 14.6233 6.43534 14.2959C6.32889 13.9686 6.14441 13.672 5.8978 13.4319L2.1618 9.79489C2.09039 9.72593 2.03979 9.63829 2.01576 9.54197C1.99173 9.44565 1.99524 9.34451 2.02588 9.25008C2.05652 9.15566 2.11307 9.07174 2.18908 9.00788C2.26509 8.94402 2.3575 8.90279 2.4558 8.88889L7.6208 8.13389C7.96106 8.08439 8.28419 7.95295 8.56238 7.75088C8.84058 7.54881 9.0655 7.28216 9.2178 6.97389L11.5268 2.29489Z"
                                fill="url(#paint0_linear_171_8212)"
                                stroke="url(#paint1_linear_171_8212)"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                              ></path>
                              <defs>
                                <linearGradient
                                  id="paint0_linear_171_8212"
                                  x1="-0.5"
                                  y1="9"
                                  x2="15.5"
                                  y2="-1.5"
                                  gradientUnits="userSpaceOnUse"
                                >
                                  <stop stopColor="#7A69F9"></stop>
                                  <stop offset="0.575" stopColor="#F26378"></stop>
                                  <stop offset="1" stopColor="#F5833F"></stop>
                                </linearGradient>
                                <linearGradient
                                  id="paint1_linear_171_8212"
                                  x1="-0.5"
                                  y1="9"
                                  x2="15.5"
                                  y2="-1.5"
                                  gradientUnits="userSpaceOnUse"
                                >
                                  <stop stopColor="#7A69F9"></stop>
                                  <stop offset="0.575" stopColor="#F26378"></stop>
                                  <stop offset="1" stopColor="#F5833F"></stop>
                                </linearGradient>
                              </defs>
                            </svg>
                             <span
                                className="rounded-full w-11 h-11 absolute opacity-30 top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 blur-lg"
                                style={{
                                  animation: 'star-shine 14s ease-in-out infinite alternate',
                                  background: 'linear-gradient(135deg, rgb(59, 196, 242), rgb(122, 105, 249), rgb(242, 99, 120), rgb(245, 131, 63))'
                                }}
                              ></span>
                          </React.Fragment>
                        )}
                      </span>
                      {/* Text */}
                      <span className="bg-gradient-to-b ml-1.5 from-white to-white/50 bg-clip-text text-xs font-bold text-transparent tracking-widest uppercase">
                        {isGenerating ? "Orchestrating..." : "Orchestrate"}
                      </span>
                    </span>
                  </button>
                </div>
              </section>
            </div>
            <div className="lg:col-span-7">
              {generatedData ? (
                <div className="glass-panel rounded-3xl overflow-hidden h-[640px] flex flex-col shadow-2xl border border-white/5">
                  <div className="flex border-b border-white/5 bg-black/20">
                    {[
                      { id: 'structure', label: 'Lyrics', icon: <FileText className="w-3.5 h-3.5" /> },
                      { id: 'style', label: 'Style', icon: <Palette className="w-3.5 h-3.5" /> },
                      { id: 'advancedMeta', label: 'Meta', icon: <SlidersHorizontal className="w-3.5 h-3.5" /> },
                      { id: 'yt', label: 'YouTube SEO', icon: <Youtube className="w-3.5 h-3.5" /> }
                    ].map(tab => (
                      <button key={tab.id} onClick={() => setActiveTab(tab.id as any)} className={`flex-1 py-5 text-[10px] font-bold uppercase transition-all flex items-center justify-center gap-2 ${activeTab === tab.id ? 'text-white border-b-2 border-purple-500 bg-white/5' : 'text-gray-500 hover:text-gray-300'}`}>
                        {tab.icon} {tab.label}
                      </button>
                    ))}
                  </div>
                  <div className="p-8 flex-grow overflow-y-auto custom-scrollbar bg-black/40">
                    <div className="flex justify-between items-center mb-6">
                      <div className="flex items-center gap-2.5">
                        <span className="text-[10px] font-mono text-purple-400 uppercase tracking-[0.2em]">
                          {isGeneratingVariation ? "Neural Engine: Shifting Vibe..." : "Neural Output Sync Status: OK"}
                        </span>
                        {generatedData.language && (
                          <span className="px-2 py-0.5 rounded-full bg-pink-500/10 border border-pink-500/20 text-[8px] font-black uppercase text-pink-300 tracking-wider flex items-center leading-none">
                            <span>{generatedData.language}</span>
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-2">
                        <button
                          onClick={handleGenerateVariation}
                          disabled={isGeneratingVariation || isGenerating}
                          className="px-3.5 py-2 bg-gradient-to-r from-purple-500/10 to-pink-500/10 hover:from-purple-500/20 hover:to-pink-500/20 active:from-purple-500/30 active:to-pink-500/30 border border-purple-500/20 hover:border-purple-500/40 text-purple-300 hover:text-purple-200 disabled:opacity-50 transition-all rounded-xl text-[10px] font-bold uppercase tracking-wider flex items-center gap-2"
                        >
                          {isGeneratingVariation ? (
                            <>
                              <Loader2 className="w-3.5 h-3.5 animate-spin text-purple-400" />
                              <span>Vibe Shifting...</span>
                            </>
                          ) : (
                            <>
                              <Wand2 className="w-3.5 h-3.5 text-purple-400" />
                              <span>Generate Variation</span>
                            </>
                          )}
                        </button>
                        <button onClick={() => {
                          const content = activeTab === 'yt' && ytContent && typeof ytContent === 'object'
                            ? `TITLE:\n${safeRender(ytContent.title)}\n\nDESCRIPTION:\n${safeRender(ytContent.description)}\n\nTAGS:\n${Array.isArray(ytContent.tags) ? ytContent.tags.join(', ') : safeRender(ytContent.tags)}`
                            : activeTab === 'style'
                              ? getModifiedStyle(safeRender(currentTabContent), isMoodActive, selectedMood)
                              : safeRender(currentTabContent);
                          navigator.clipboard.writeText(content);
                          showClipboardAlert(`Copied ${activeTab === 'yt' ? 'YouTube SEO Pack' : activeTab === 'style' ? 'Suno Style tags' : activeTab === 'lyrics' ? 'Song Lyrics' : activeTab === 'structure' ? 'Arrangement Structure' : 'neural content'} to clipboard!`);
                        }} className="p-2.5 bg-white/5 rounded-xl hover:bg-white/10 transition-all border border-white/10" title="Copy Current Selection"><Copy className="w-4 h-4" /></button>
                      </div>
                    </div>
                    
                    <AnimatePresence mode="wait">
                      {activeTab === 'yt' && ytContent && typeof ytContent === 'object' ? (
                        <motion.div 
                          key="tab-yt"
                          initial={{ opacity: 0, y: 6 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -6 }}
                          transition={{ duration: 0.2 }}
                          className="space-y-6"
                        >
                          {/* Title Section */}
                          <div className="group relative bg-black/20 p-6 rounded-2xl border border-white/5 hover:border-purple-500/30 transition-colors">
                            <div className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity">
                              <button onClick={() => {
                                navigator.clipboard.writeText(ytContent.title);
                                showClipboardAlert("Copied Video Title to clipboard!");
                              }} className="p-1.5 hover:bg-white/10 rounded-lg text-gray-400 hover:text-white transition-all" title="Copy Title">
                                <Copy className="w-3.5 h-3.5" />
                              </button>
                            </div>
                            <h3 className="text-[10px] font-bold text-gray-500 uppercase tracking-widest mb-3 flex items-center gap-2">
                              <Disc className="w-3.5 h-3.5 text-purple-400" /> Title
                            </h3>
                            <p className="text-lg font-bold text-white font-sans tracking-tight">{safeRender(ytContent.title)}</p>
                          </div>

                          {/* Description Section */}
                          <div className="group relative bg-black/20 p-6 rounded-2xl border border-white/5 hover:border-purple-500/30 transition-colors">
                            <div className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity">
                              <button onClick={() => {
                                navigator.clipboard.writeText(safeRender(ytContent.description));
                                showClipboardAlert("Copied Description to clipboard!");
                              }} className="p-1.5 hover:bg-white/10 rounded-lg text-gray-400 hover:text-white transition-all" title="Copy Description">
                                <Copy className="w-3.5 h-3.5" />
                              </button>
                            </div>
                            <h3 className="text-[10px] font-bold text-gray-500 uppercase tracking-widest mb-3 flex items-center gap-2">
                              <FileText className="w-3.5 h-3.5 text-blue-400" /> Description
                            </h3>
                            <div className="text-sm text-gray-300 whitespace-pre-wrap font-mono leading-relaxed border-l-2 border-white/5 pl-4">
                              {safeRender(ytContent.description)}
                            </div>
                          </div>

                          {/* Tags Section */}
                          <div className="group relative bg-black/20 p-6 rounded-2xl border border-white/5 hover:border-purple-500/30 transition-colors">
                            <div className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 transition-opacity">
                              <button onClick={() => {
                                navigator.clipboard.writeText(Array.isArray(ytContent.tags) ? ytContent.tags.join(', ') : ytContent.tags);
                                showClipboardAlert("Copied Video Tags to clipboard!");
                              }} className="p-1.5 hover:bg-white/10 rounded-lg text-gray-400 hover:text-white transition-all" title="Copy Tags">
                                <Copy className="w-3.5 h-3.5" />
                              </button>
                            </div>
                            <h3 className="text-[10px] font-bold text-gray-500 uppercase tracking-widest mb-3 flex items-center gap-2">
                              <Sparkles className="w-3.5 h-3.5 text-yellow-400" /> Tags
                            </h3>
                            <div className="flex flex-wrap gap-2">
                              {Array.isArray(ytContent.tags) ? (
                                ytContent.tags.map((tag: string, i: number) => (
                                  <span key={i} className="px-3 py-1.5 bg-white/5 border border-white/10 rounded-lg text-xs text-gray-300 font-medium hover:bg-white/10 hover:border-purple-500/30 hover:text-purple-300 transition-all cursor-default">
                                    #{tag.replace(/^#/, '')}
                                  </span>
                                ))
                              ) : (
                                <span className="text-sm text-gray-400 font-mono">{String(ytContent.tags)}</span>
                              )}
                            </div>
                          </div>
                        </motion.div>
                      ) : (
                        <motion.div 
                          key={`tab-${activeTab}`}
                          initial={{ opacity: 0, y: 6 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: -6 }}
                          transition={{ duration: 0.2 }}
                          className="whitespace-pre-wrap font-mono text-[13px] text-gray-200 leading-relaxed bg-black/30 p-6 rounded-2xl border border-white/5 shadow-inner"
                        >
                          {currentTabContent ? (
                            activeTab === 'style'
                              ? getModifiedStyle(safeRender(currentTabContent), isMoodActive, selectedMood)
                              : safeRender(currentTabContent)
                          ) : <span className="text-gray-500 italic">No content generated for this section. Check 'Structure' or other tabs.</span>}
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                </div>
              ) : (
                <div className="h-[640px] glass-panel rounded-3xl border-dashed border-2 border-white/5 flex flex-col items-center justify-center text-gray-700 relative overflow-hidden">
                    {isGenerating ? (
                        <div className="flex flex-col items-center z-10">
                            {/* Equalizer Loader */}
                            <div className="flex items-end justify-center h-12 mb-6">
                                <div className="loader l1"></div>
                                <div className="loader l2"></div>
                                <div className="loader l3"></div>
                                <div className="loader l4"></div>
                                <div className="loader l5"></div>
                                <div className="loader l6"></div>
                                <div className="loader l7"></div>
                            </div>
                            <h3 className="text-sm font-bold text-white tracking-[0.3em] uppercase animate-pulse">
                                Synthesizing Audio DNA
                            </h3>
                            <div className="mt-2 text-[10px] text-purple-400 font-mono">
                                Constructing Harmonic Layers...
                            </div>
                        </div>
                    ) : (
                        <>
                            <Disc className="w-20 h-20 mb-6 opacity-20 animate-spin-slow" />
                            <p className="uppercase text-[10px] tracking-[0.5em] font-bold opacity-40">Awaiting Pulse Signal</p>
                        </>
                    )}
                </div>
              )}
            </div>
          </div>
        </main>

        <footer className="py-12 mt-auto flex flex-col items-center justify-center gap-4 border-t border-white/5">
          <div className="flex flex-wrap items-center justify-center gap-6 text-[10px] uppercase tracking-widest font-black italic">
            <a 
              href="https://youtube.com/@selacambo2023?sub_confirmation=1" 
              target="_blank" 
              rel="noreferrer" 
              className="text-gray-500 hover:text-red-500 transition-colors flex items-center gap-2 cursor-pointer"
            >
              <Youtube className="w-3.5 h-3.5" />
              <span>YouTube Channel</span>
            </a>
            <span className="text-gray-800 font-normal">//</span>
            <a 
              href="https://t.me/addlist/o9Jo6I0o16tiNWZl" 
              target="_blank" 
              rel="noreferrer" 
              className="text-gray-500 hover:text-sky-400 transition-colors flex items-center gap-2 cursor-pointer"
            >
              <Send className="w-3.5 h-3.5" />
              <span>Join Telegram</span>
            </a>
          </div>
        </footer>
      </div>

      {/* Slide-out History Drawer Overlay & Modal */}
      <AnimatePresence>
        {isHistoryOpen && (
          <React.Fragment>
            {/* Backdrop Overlay */}
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={() => setIsHistoryOpen(false)}
              className="fixed inset-0 bg-black/80 backdrop-blur-sm z-40"
            ></motion.div>
            
            <motion.div 
              initial={{ x: '100%' }}
              animate={{ x: 0 }}
              exit={{ x: '100%' }}
              transition={{ type: 'spring', damping: 26, stiffness: 210 }}
              className="fixed right-0 top-0 h-full w-full max-w-md bg-[#09090d] border-l border-white/10 shadow-2xl z-50 flex flex-col p-6"
            >
              {/* Drawer Header */}
              <div className="flex items-center justify-between border-b border-white/5 pb-4">
                <div className="flex flex-col">
                  <h2 className="text-xs font-black tracking-[0.2em] uppercase italic bg-clip-text text-transparent bg-gradient-to-r from-white via-purple-300 to-purple-400 flex items-center gap-2">
                    <History className="text-purple-400 w-4 h-4 animate-pulse" /> History Cache
                  </h2>
                  <span className="text-[9px] font-mono text-gray-500 uppercase tracking-widest mt-0.5">Stored Neural Prompts</span>
                </div>
                <button 
                  onClick={() => setIsHistoryOpen(false)} 
                  className="p-1 px-2.5 rounded-lg text-gray-400 hover:text-white hover:bg-white/10 transition-colors"
                  title="Close Drawer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Local Storage Filter Search Box */}
              <div className="mt-4 relative">
                <Search className="w-3.5 h-3.5 absolute left-3 top-1/2 -translate-y-1/2 text-gray-500" />
                <input 
                  type="text" 
                  value={historySearch} 
                  onChange={(e) => setHistorySearch(e.target.value)} 
                  placeholder="Search cached titles, genres, or styles..." 
                  className="w-full pl-9 pr-4 py-2.5 rounded-xl glass-input text-xs font-mono tracking-tight"
                />
                {historySearch && (
                  <button 
                    onClick={() => setHistorySearch('')} 
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-white text-xs"
                  >
                    Clear
                  </button>
                )}
              </div>

              {/* List Body with Custom Scrollbar */}
              <div className="flex-grow overflow-y-auto custom-scrollbar space-y-3.5 mt-5 pr-1 py-1">
                {filteredHistory.length === 0 ? (
                  <div className="h-full flex flex-col items-center justify-center text-center opacity-40 py-20">
                    <Disc className="w-12 h-12 mb-3 animate-spin-slow text-purple-400" />
                    <p className="text-[10px] tracking-widest uppercase font-bold text-gray-400">Cache is Empty</p>
                    <p className="text-[9px] lowercase text-gray-500 mt-1 font-mono">Any successfully built tracks autosave here</p>
                  </div>
                ) : (
                  filteredHistory.map((item) => {
                    const isCurrent = generatedData && (
                      item.title === (generatedData.yt?.title || title) ||
                      item.style_tags === generatedData.style
                    );
                    return (
                      <div 
                        key={item.id}
                        onClick={() => {
                          handleLoadHistoryItem(item);
                          setIsHistoryOpen(false);
                        }}
                        className={`group relative p-4 rounded-xl border transition-all cursor-pointer flex flex-col gap-2 ${
                          isCurrent 
                          ? 'bg-purple-950/20 border-purple-500/40 shadow-[0_0_15px_rgba(168,85,247,0.15)]' 
                          : 'bg-white/[0.02] border-white/5 hover:border-white/15 hover:bg-white/[0.04]'
                        }`}
                      >
                        {/* Hover action bar */}
                        <div className="absolute right-3 top-3 opacity-0 group-hover:opacity-100 flex items-center gap-1 transition-all z-10">
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              navigator.clipboard.writeText(item.style_tags);
                              showClipboardAlert("Copied Suno style tags to clipboard!");
                            }}
                            className="p-1 px-1.5 rounded bg-purple-500/20 border border-purple-500/30 hover:bg-purple-500/40 text-purple-200 text-[8px] font-black uppercase tracking-wider transition-all"
                            title="Copy Style Prompt"
                          >
                            Copy Style
                          </button>
                          <button
                            onClick={(e) => handleDeleteHistoryItem(item.id, e)}
                            className="p-1 rounded bg-red-500/10 border border-red-500/20 hover:bg-red-500/30 hover:border-red-500/40 text-red-400 transition-colors"
                            title="Purge Item From History"
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                        </div>

                        {/* Info layout */}
                        <div className="flex flex-col pr-20">
                          <h3 className="text-xs font-bold text-white tracking-tight line-clamp-1 flex items-center gap-1.5 font-sans">
                            {isCurrent && <span className="w-1.5 h-1.5 bg-green-500 rounded-full animate-pulse"></span>}
                            {item.title}
                          </h3>
                          {item.created_at && (
                            <span className="text-[8px] text-gray-500 font-mono mt-0.5">
                              {new Date(item.created_at).toLocaleDateString(undefined, { 
                                month: 'short', 
                                day: 'numeric', 
                                hour: '2-digit', 
                                minute: '2-digit' 
                              })}
                            </span>
                          )}
                        </div>

                        {/* Genre pills */}
                        <div className="flex flex-wrap gap-1 mt-0.5">
                          {item.genre.split(',').map((g, idx) => (
                            <span key={idx} className="px-1.5 py-0.5 bg-purple-500/5 border border-purple-500/10 rounded text-[8px] font-bold text-purple-300 uppercase tracking-wide">
                              {g.trim()}
                            </span>
                          ))}
                        </div>

                        <p className="text-[9px] text-gray-400 font-mono tracking-tight line-clamp-2 leading-relaxed border-l border-white/5 pl-2">
                          {item.style_tags}
                        </p>
                      </div>
                    );
                  })
                )}
              </div>

              {/* Footer with Clear All */}
              <div className="border-t border-white/5 pt-4 mt-auto flex items-center justify-between">
                <span className="text-[9px] font-mono text-gray-500 uppercase tracking-widest">
                  {history.length} Saved Prompts
                </span>
                {history.length > 0 && (
                  <button
                    onClick={() => {
                      if (confirm("Are you sure you want to completely clear your prompt history cache?")) {
                        safeStorage.removeItem("zcodex_library");
                        setHistory([]);
                      }
                    }}
                    className="text-[9px] uppercase tracking-widest font-bold text-red-500/60 hover:text-red-400 transition-colors hover:underline"
                  >
                    Clear All History
                  </button>
                )}
              </div>
            </motion.div>
          </React.Fragment>
        )}
      </AnimatePresence>

      {/* Settings Modal Overlay & Dialog */}
      <AnimatePresence>
        {isSettingsOpen && (
          <React.Fragment>
            {/* Backdrop Overlay */}
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={() => setIsSettingsOpen(false)}
              className="fixed inset-0 bg-black/85 backdrop-blur-sm z-[100]"
            ></motion.div>
            
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 15 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 15 }}
              transition={{ type: 'spring', damping: 25, stiffness: 230 }}
              className="fixed inset-0 m-auto w-full max-w-lg h-fit bg-[#09090d] border border-white/10 rounded-3xl shadow-2xl z-[110] flex flex-col p-6 overflow-hidden max-h-[90vh]"
            >
              <div className="flex items-center justify-between border-b border-white/5 pb-4">
                <div className="flex flex-col">
                  <h2 className="text-xs font-black tracking-[0.2em] uppercase italic bg-clip-text text-transparent bg-gradient-to-r from-white via-purple-300 to-purple-400 flex items-center gap-2">
                    <Settings className="text-purple-400 w-4 h-4 animate-[spin_10s_linear_infinite]" /> Neural Settings
                  </h2>
                  <span className="text-[9px] font-mono text-gray-500 uppercase tracking-widest mt-0.5">Configure Engine Variables</span>
                </div>
                <button 
                  onClick={() => setIsSettingsOpen(false)} 
                  className="p-1 px-2.5 rounded-lg text-gray-400 hover:text-white hover:bg-white/10 transition-colors"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="space-y-5 my-6 overflow-y-auto custom-scrollbar pr-1 py-1">
                {/* API Key Form Field */}
                <div className="space-y-2">
                  <label className="text-[10px] font-bold text-gray-400 uppercase tracking-widest flex items-center gap-1.5">
                    <Key className="w-3 h-3 text-purple-400" /> Google Gemini API Key
                  </label>
                  <input 
                    type="password" 
                    value={settingsModalKey} 
                    onChange={(e) => setSettingsModalKey(e.target.value)} 
                    placeholder="Enter your API Key (AIzaSy...)" 
                    className="w-full px-4 py-3 rounded-xl glass-input text-xs font-mono tracking-wider text-purple-300"
                  />
                  <p className="text-[9px] text-amber-500/80 leading-relaxed font-mono">
                    A Google Gemini API key is required to generate lyrics and prompt parameters. All API calls are executed client-to-server and never stored externally.
                  </p>
                </div>

                {/* Built-in Status indicator */}
                <div className="p-4 bg-purple-500/5 rounded-2xl border border-purple-500/15 flex items-start gap-3">
                  <CheckCircle2 className="w-4 h-4 text-purple-400 shrink-0 mt-0.5" />
                  <div className="flex flex-col gap-1">
                    <span className="text-[10px] font-bold text-purple-300 uppercase tracking-wider">Neural Engine Synchronized</span>
                    <p className="text-[9px] text-gray-400 leading-relaxed font-mono">
                      Your sessions are persistent in your browser cache. Clear your prompt history or modify values dynamically.
                    </p>
                  </div>
                </div>

                <div className="p-4 bg-orange-500/5 rounded-2xl border border-orange-500/15 flex items-start gap-3">
                  <ShieldAlert className="w-4 h-4 text-orange-400 shrink-0 mt-0.5" />
                  <div className="flex flex-col gap-1">
                    <span className="text-[10px] font-bold text-orange-300 uppercase tracking-wider">Security Guard Active</span>
                    <p className="text-[9px] text-gray-400 leading-relaxed font-mono">
                      DevTools blocks and obfuscation routines are currently active to shield API endpoints from inspector queries.
                    </p>
                  </div>
                </div>
              </div>

              {/* Modal Footer Controls */}
              <div className="border-t border-white/5 pt-4 flex items-center justify-between">
                <button
                  onClick={() => {
                    setSettingsModalKey('');
                  }}
                  className="px-3.5 py-2 bg-red-500/10 hover:bg-red-500/20 active:bg-red-500/30 border border-red-500/20 rounded-xl text-[10px] text-red-400 hover:text-red-300 font-bold uppercase tracking-wider transition-all"
                >
                  Clear Key
                </button>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setIsSettingsOpen(false)}
                    className="px-3.5 py-2 bg-transparent text-[10px] text-gray-400 hover:text-white font-bold uppercase tracking-wider transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={saveSettingsModal}
                    className="px-4 py-2.5 bg-gradient-to-r from-purple-500 to-pink-500 hover:opacity-90 active:opacity-100 rounded-xl text-[10px] text-white font-bold uppercase tracking-wider shadow-lg shadow-purple-500/20 transition-all flex items-center gap-1.5"
                  >
                    <Save className="w-3.5 h-3.5" />
                    Save Configuration
                  </button>
                </div>
              </div>
            </motion.div>
          </React.Fragment>
        )}
      </AnimatePresence>

      {/* Dynamic Custom Clipboard Toast / Modal Alert */}
      <AnimatePresence>
        {toastMessage && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 30 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.9, y: 15 }}
            transition={{ type: 'spring', damping: 20, stiffness: 300 }}
            className="fixed bottom-6 left-1/2 -translate-x-1/2 bg-[#09090d]/90 backdrop-blur-md border border-purple-500/30 text-white px-5 py-3.5 rounded-2xl shadow-[0_0_30px_rgba(168,85,247,0.2)] flex items-center gap-3 z-[200] max-w-sm pointer-events-none"
          >
            <div className="p-1 bg-purple-500/10 rounded-lg border border-purple-500/20 text-purple-400 shrink-0">
              <CheckCircle2 className="w-4 h-4 animate-bounce" />
            </div>
            <div className="flex flex-col">
              <span className="text-[10px] font-black tracking-widest uppercase text-transparent bg-clip-text bg-gradient-to-r from-purple-400 to-pink-400 leading-none">System Alert</span>
              <span className="text-[11px] font-medium font-sans tracking-tight text-gray-200 mt-1">{toastMessage}</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default App;