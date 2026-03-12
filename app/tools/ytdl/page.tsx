"use client";

import React, { useState, useMemo } from "react";
import { 
  Download, 
  Search, 
  Youtube, 
  Music, 
  Video, 
  CheckCircle2, 
  AlertCircle,
  Zap,
  Loader2,
  ChevronRight,
  Monitor,
  ShieldCheck,
  Cpu,
  FileDown
} from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";

// --- Types & Utilities ---
interface YtFormat {
  id: string;
  ext: string;
  resolution: string;
  fps: string;
  filesize: string;
  vcodec: string;
  acodec: string;
  info: string;
  type: "video" | "audio" | "both" | "storyboard";
}

export default function YtdlPage() {
  const [url, setUrl] = useState("");
  const [loading, setLoading] = useState(false);
  const [processing, setProcessing] = useState(false);
  const [formats, setFormats] = useState<YtFormat[]>([]);
  const [videoTitle, setVideoTitle] = useState<string | null>(null);
  const [selectedVideoId, setSelectedVideoId] = useState<string | null>(null);
  const [selectedAudioId, setSelectedAudioId] = useState<string | null>(null);
  const [jobId, setJobId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const selectedVideo = useMemo(() => formats.find(f => f.id === selectedVideoId), [selectedVideoId, formats]);
  const selectedAudio = useMemo(() => formats.find(f => f.id === selectedAudioId), [selectedAudioId, formats]);

  const isCompatible = (v: YtFormat | undefined, a: YtFormat) => {
    if (!v) return true;
    const vFamily = v.ext === 'mp4' ? 'mp4' : 'webm';
    const aFamily = (a.ext === 'm4a' || a.ext === 'mp4') ? 'mp4' : 'webm';
    return vFamily === aFamily;
  };

  const handleInitialize = async () => {
    if (!url) return;
    setLoading(true);
    setError(null);
    setFormats([]);
    setJobId(null);
    setSelectedVideoId(null);
    setSelectedAudioId(null);

    try {
      const response = await fetch("/api/ytdl", {
        method: "POST",
        body: JSON.stringify({ url, action: "formats" }),
      });
      const result = await response.json();
      if (result.success) {
        setFormats(result.formats);
        setVideoTitle(result.title);
        const bestAudio = result.formats.find((f: YtFormat) => f.type === "audio" && (f.ext === "m4a" || f.ext === "mp4"));
        if (bestAudio) setSelectedAudioId(bestAudio.id);
      } else {
        setError(result.error);
      }
    } catch (e) {
      setError("System connection failure.");
    }
    setLoading(false);
  };

  const handleCommitTask = async () => {
    setProcessing(true);
    setError(null);
    setJobId(null);

    const formatString = (selectedVideoId && selectedAudioId ? `${selectedVideoId}+${selectedAudioId}` : selectedVideoId || selectedAudioId);

    try {
      const response = await fetch("/api/ytdl", {
        method: "POST",
        body: JSON.stringify({ url, action: "download", format: formatString }),
      });
      const result = await response.json();
      if (result.success) {
        setJobId(result.jobId);
      } else {
        setError(result.error);
      }
    } catch (e) {
      setError("Task execution failed.");
    }
    setProcessing(false);
  };

  const triggerRetrieval = () => {
    if (!jobId) return;
    const downloadUrl = `/api/ytdl?jobId=${jobId}&name=${encodeURIComponent(videoTitle || "download")}`;
    window.location.href = downloadUrl;
    // Clear jobId after a delay to reset UI
    setTimeout(() => setJobId(null), 5000);
  };

  return (
    <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-100 p-4 md:p-8 font-sans transition-all">
      <div className="max-w-7xl mx-auto space-y-8">
        
        {/* Professional Header */}
        <header className="flex flex-col md:flex-row justify-between items-center gap-4 border-b border-zinc-200 dark:border-zinc-800 pb-8">
          <div className="flex items-center gap-4">
            <div className="p-3 bg-red-600 rounded-2xl shadow-xl shadow-red-600/20">
              <Youtube className="text-white w-8 h-8" />
            </div>
            <div>
              <h1 className="text-2xl font-black uppercase tracking-tighter italic leading-none">Media<span className="text-red-600">Engine</span></h1>
              <p className="text-zinc-500 text-[9px] font-black uppercase tracking-[0.3em] mt-2 opacity-60">High-Performance Retrieval Matrix</p>
            </div>
          </div>
          <div className="flex items-center gap-2 px-4 py-2 bg-white dark:bg-zinc-900 rounded-full border border-zinc-200 dark:border-zinc-800 shadow-sm">
            <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
            <span className="text-[10px] font-black uppercase text-zinc-400">System Link Verified</span>
          </div>
        </header>

        {/* Source Initialization */}
        <div className="bg-white dark:bg-zinc-900 p-2 rounded-[2rem] border border-zinc-200 dark:border-zinc-800 shadow-2xl overflow-hidden">
          <div className="flex flex-col md:flex-row gap-2">
            <div className="relative flex-grow">
              <Search className="absolute left-6 top-1/2 -translate-y-1/2 text-zinc-400" size={18} />
              <input
                type="text"
                placeholder="Synchronize Remote URL..."
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                className="w-full pl-16 pr-6 py-5 bg-zinc-50 dark:bg-zinc-800/50 border-none rounded-[1.5rem] focus:ring-2 focus:ring-cyan-500 transition-all text-sm font-bold"
              />
            </div>
            <button 
              onClick={handleInitialize}
              disabled={loading || !url}
              className="bg-zinc-900 dark:bg-cyan-600 hover:scale-[1.02] disabled:bg-zinc-200 text-white font-black px-12 py-5 rounded-[1.5rem] transition-all active:scale-95 flex items-center justify-center gap-3 uppercase text-xs tracking-widest"
            >
              {loading ? <Loader2 className="animate-spin w-4 h-4" /> : "Initialize"}
            </button>
          </div>
        </div>

        <AnimatePresence mode="wait">
          {formats.length > 0 ? (
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="grid grid-cols-1 lg:grid-cols-4 gap-8">
              
              {/* Asset Matrix */}
              <div className="lg:col-span-3 bg-white dark:bg-zinc-900 rounded-[2.5rem] shadow-xl border border-zinc-200 dark:border-zinc-800 overflow-hidden">
                <div className="px-8 py-6 border-b border-zinc-100 dark:border-zinc-800 bg-zinc-50/50 dark:bg-zinc-900/50">
                  <h3 className="text-xs font-black uppercase text-zinc-400 tracking-widest italic line-clamp-1">{videoTitle}</h3>
                </div>
                
                <div className="grid grid-cols-1 md:grid-cols-2 divide-x divide-zinc-100 dark:divide-zinc-800">
                  {/* VIDEO ASSETS */}
                  <div className="flex flex-col">
                    <div className="px-6 py-4 bg-blue-500/5 border-b border-zinc-100 dark:border-zinc-800 flex justify-between items-center">
                      <span className="text-[10px] font-black uppercase tracking-widest text-blue-600 flex items-center gap-2"><Video size={14}/> Video Layers</span>
                      {selectedVideo && <span className="text-[9px] font-black bg-blue-600 text-white px-2 py-1 rounded">{selectedVideo.ext}</span>}
                    </div>
                    <div className="max-h-[500px] overflow-y-auto scrollbar-hide">
                      {formats.filter(f => f.type !== "audio" && f.type !== "storyboard").map(f => {
                        const active = selectedVideoId === f.id;
                        return (
                          <div key={f.id} onClick={() => { setSelectedVideoId(f.id); if (selectedAudio && !isCompatible(f, selectedAudio)) setSelectedAudioId(null); }}
                            className={`p-6 cursor-pointer flex justify-between border-b border-zinc-50 dark:border-zinc-800 transition-all ${active ? 'bg-blue-600/5' : 'hover:bg-zinc-50 dark:hover:bg-zinc-800/40'}`}>
                            <div className="flex items-center gap-4">
                              <div className={`p-2.5 rounded-xl ${active ? 'bg-blue-600' : 'bg-blue-500/80'} text-white shadow-lg`}><Video size={16}/></div>
                              <div className="flex flex-col">
                                <span className={`text-sm font-black ${active ? 'text-blue-600' : ''}`}>{f.resolution}</span>
                                <span className="text-[10px] font-mono text-zinc-400 uppercase tracking-tighter">{f.id} • {f.vcodec.split('.')[0]}</span>
                              </div>
                            </div>
                            <span className="text-[10px] font-bold text-zinc-400">{f.filesize}</span>
                          </div>
                        );
                      })}
                    </div>
                  </div>

                  {/* AUDIO ASSETS */}
                  <div className="flex flex-col">
                    <div className="px-6 py-4 bg-purple-500/5 border-b border-zinc-100 dark:border-zinc-800 flex justify-between items-center">
                      <span className="text-[10px] font-black uppercase tracking-widest text-purple-600 flex items-center gap-2"><Music size={14}/> Audio Tracks</span>
                      {selectedAudio && <span className="text-[9px] font-black bg-purple-600 text-white px-2 py-1 rounded">{selectedAudio.ext}</span>}
                    </div>
                    <div className="max-h-[500px] overflow-y-auto scrollbar-hide">
                      {formats.filter(f => f.type === "audio").map(f => {
                        const active = selectedAudioId === f.id;
                        const compatible = isCompatible(selectedVideo, f);
                        return (
                          <div key={f.id} onClick={() => compatible && setSelectedAudioId(f.id)}
                            className={`p-6 border-b border-zinc-50 dark:border-zinc-800 transition-all ${active ? 'bg-purple-600/5' : !compatible ? 'opacity-20 grayscale cursor-not-allowed bg-zinc-100/30' : 'hover:bg-zinc-50 dark:hover:bg-zinc-800/40 cursor-pointer'}`}>
                            <div className="flex justify-between items-center">
                              <div className="flex items-center gap-4">
                                <div className={`p-2.5 rounded-xl ${active ? 'bg-purple-600' : 'bg-purple-500/80'} text-white shadow-lg`}><Music size={16}/></div>
                                <div className="flex flex-col">
                                  <span className={`text-sm font-black ${active ? 'text-purple-600' : ''}`}>{f.acodec.split('.')[0]}</span>
                                  <span className="text-[10px] font-mono text-zinc-400 uppercase tracking-tighter">{f.ext} • {f.info}</span>
                                </div>
                              </div>
                              <span className="text-[10px] font-bold text-zinc-400">{f.filesize}</span>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  </div>
                </div>
              </div>

              {/* Control Center */}
              <div className="space-y-6">
                <div className="bg-zinc-900 text-white rounded-[2.5rem] p-8 shadow-2xl flex flex-col gap-8 relative overflow-hidden">
                  <div className="absolute top-0 right-0 w-32 h-32 bg-cyan-500/10 rounded-full -mr-16 -mt-16 blur-3xl" />
                  
                  <h3 className="font-black text-xl italic uppercase tracking-tighter">Process<br/><span className="text-cyan-500">Parameters</span></h3>

                  <div className="space-y-4">
                    <div className="bg-white/5 border border-white/10 p-4 rounded-2xl flex items-center justify-between">
                      <div className="flex items-center gap-3"><Video size={14} className="text-blue-500"/><span className="text-[10px] font-black text-zinc-500 uppercase tracking-widest">Video</span></div>
                      <span className="font-mono text-lg font-black text-cyan-400">{selectedVideoId || "—"}</span>
                    </div>
                    <div className="bg-white/5 border border-white/10 p-4 rounded-2xl flex items-center justify-between">
                      <div className="flex items-center gap-3"><Music size={14} className="text-purple-500"/><span className="text-[10px] font-black text-zinc-500 uppercase tracking-widest">Audio</span></div>
                      <span className="font-mono text-lg font-black text-cyan-400">{selectedAudioId || "—"}</span>
                    </div>
                  </div>

                  <AnimatePresence>
                    {jobId ? (
                      <motion.button key="ready" initial={{ scale: 0.9 }} animate={{ scale: 1 }} onClick={triggerRetrieval}
                        className="w-full py-6 bg-green-600 hover:bg-green-500 text-white font-black text-lg rounded-2xl shadow-xl flex items-center justify-center gap-3 animate-bounce">
                        <FileDown size={22} /> DOWNLOAD NOW
                      </motion.button>
                    ) : (
                      <button key="execute" onClick={handleCommitTask} disabled={processing || (!selectedVideoId && !selectedAudioId)}
                        className="w-full py-6 bg-cyan-600 hover:bg-cyan-500 disabled:bg-zinc-800 disabled:text-zinc-600 text-white font-black text-lg rounded-2xl shadow-xl transition-all active:scale-95 flex items-center justify-center gap-3 group">
                        {processing ? <Loader2 className="animate-spin" /> : <Cpu size={22} />}
                        COMMIT TASK
                      </button>
                    )}
                  </AnimatePresence>
                  
                  <p className="text-[9px] text-center text-zinc-500 uppercase font-bold tracking-widest leading-relaxed">
                    Merged in MP4 container via local FFMPEG binary
                  </p>
                </div>

                <div className="bg-white dark:bg-zinc-900 rounded-[2rem] p-6 border border-zinc-200 dark:border-zinc-800 text-[11px] text-zinc-500 leading-relaxed italic">
                  <div className="flex items-center gap-2 mb-3 text-cyan-500 not-italic font-black uppercase text-[10px] tracking-widest">
                    <ShieldCheck size={14}/> Security Protocol
                  </div>
                  Assets are stored in a temporary buffer and purged immediately after retrieval completes. No persistent data is held on the endpoint.
                </div>
              </div>

            </motion.div>
          ) : loading ? (
            <div className="flex flex-col items-center justify-center py-40 space-y-8 text-center">
              <div className="relative">
                <div className="w-24 h-24 border-[12px] border-cyan-500/10 border-t-cyan-500 rounded-full animate-spin" />
                <Youtube className="absolute inset-0 m-auto text-red-500 animate-pulse" size={32} />
              </div>
              <div>
                <p className="font-black text-xl uppercase tracking-tighter">Initializing System</p>
                <p className="text-[10px] font-bold text-zinc-400 uppercase tracking-[0.4em] animate-pulse mt-1">Uplink sequence active</p>
              </div>
            </div>
          ) : (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="flex flex-col items-center justify-center py-48 border-2 border-dashed border-zinc-200 dark:border-zinc-800 rounded-[4rem] bg-zinc-50/50 dark:bg-zinc-900/5">
              <div className="p-10 bg-white dark:bg-zinc-900 rounded-full shadow-2xl mb-8 border border-zinc-100 dark:border-zinc-800"><Monitor size={64} className="text-zinc-200" /></div>
              <h2 className="text-3xl font-black text-zinc-300 dark:text-zinc-700 uppercase tracking-tighter italic">System Idle</h2>
            </motion.div>
          )}
        </AnimatePresence>

      </div>
    </div>
  );
}