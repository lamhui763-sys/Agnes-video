import React, { useState, useEffect, useRef } from "react";
import { 
  Video, 
  Terminal, 
  CheckCircle, 
  AlertCircle, 
  Download, 
  RefreshCw, 
  Sparkles, 
  Clapperboard, 
  Flame, 
  HelpCircle,
  Play,
  Volume2,
  Settings,
  ChevronLeft,
  Plus,
  Trash2,
  Save,
  BookOpen,
  Users,
  Layers,
  Film,
  Sliders,
  X,
  Eye,
  User,
  Info,
  ChevronRight, MessageSquare,
  Copy,
  Wand2,
  Clock,
  GripVertical,
  StopCircle,
  Bookmark,
  Search,
  Upload,
  FileText,
  Printer
} from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { Scene, Character, Project, TaskState } from "./types";
import VideoGallery from "./components/VideoGallery";

export default function App() {
  // Navigation & Project selection states
  const [projects, setProjects] = useState<Project[]>([]);
  const [activeProjectId, setActiveProjectId] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<"novel" | "characters" | "scenes" | "scenes_ext" | "gallery">("scenes");
  
  // Settings & Custom API Keys
  const [customApiKey, setCustomApiKey] = useState<string>("cpk-CJxrCSyiu9BWsE1yzwrPX2REloaU8cgoPeGH4daMV6NcVSm8");
  const [isSettingsOpen, setIsSettingsOpen] = useState<boolean>(false);
  const [isPrintModalOpen, setIsPrintModalOpen] = useState<boolean>(false);
  
  // Generation & AI progress states
  const [isDisassembling, setIsDisassembling] = useState<boolean>(false);
  const [isExtractingCharacters, setIsExtractingCharacters] = useState<boolean>(false);
  const [isGeneratingNovel, setIsGeneratingNovel] = useState<boolean>(false);
  const [novelIdea, setNovelIdea] = useState<string>("");
  const [showIdeaInput, setShowIdeaInput] = useState<boolean>(false);
  const [isGeneratingAllSequentially, setIsGeneratingAllSequentially] = useState<boolean>(false);
  const [isGeneratingAllKeyframesSequentially, setIsGeneratingAllKeyframesSequentially] = useState<boolean>(false);
  
  // Custom states for selectable Agents
  const [selectedNovelAgents, setSelectedNovelAgents] = useState<('gemini' | 'agnes' | 'mistral')[]>(['gemini', 'agnes', 'mistral']);
  const [selectedChatAgents, setSelectedChatAgents] = useState<('gemini' | 'agnes' | 'mistral')[]>(['gemini', 'agnes', 'mistral']);
  
  // Chatbot states
  const [chatMessages, setChatMessages] = useState<{role: 'user' | 'ai', content: string, agent?: 'gemini' | 'agnes' | 'mistral' | 'all'}[]>([]);
  const [chatInput, setChatInput] = useState<string>("");
  const [isChatting, setIsChatting] = useState<boolean>(false);
  
  const [globalTask, setGlobalTask] = useState<TaskState>({
    status: "idle",
    progress: "0%",
    logs: [],
  });

  // Simulation playback state (本地 100% 免費影片製作大師)
  const [selectedSceneForSimulation, setSelectedSceneForSimulation] = useState<Scene | null>(null);
  const [isPlayingSimulation, setIsPlayingSimulation] = useState<boolean>(false);
  const [projectToDelete, setProjectToDelete] = useState<string | null>(null);

  // Global Character Library & Toast States
  const [characterLibrary, setCharacterLibrary] = useState<Character[]>([]);
  const [librarySearchQuery, setLibrarySearchQuery] = useState<string>("");
  const [toast, setToast] = useState<{ message: string; type: "success" | "info" | "error" } | null>(null);

  const showToast = (message: string, type: "success" | "info" | "error" = "success") => {
    setToast({ message, type });
    setTimeout(() => setToast(null), 3500);
  };

  // References
  const logsEndRef = useRef<HTMLDivElement>(null);
  const abortControllersRef = useRef<Record<string, AbortController>>({});
  const [newProjectName, setNewProjectName] = useState<string>("");

  // Drag and drop sorting states
  const [draggedIndex, setDraggedIndex] = useState<number | null>(null);
  const [draggedOverIndex, setDraggedOverIndex] = useState<number | null>(null);

  // Load projects and settings on mount
  useEffect(() => {
    const savedProjects = localStorage.getItem("toonflow_projects");
    const savedKey = localStorage.getItem("agnes_custom_api_key");
    const savedLib = localStorage.getItem("toonflow_character_library");
    
    if (savedLib) {
      try {
        setCharacterLibrary(JSON.parse(savedLib));
      } catch (e) {
        console.error("Failed to parse character library", e);
      }
    }

    if (savedKey) {
      setCustomApiKey(savedKey);
    } else {
      setCustomApiKey("cpk-CJxrCSyiu9BWsE1yzwrPX2REloaU8cgoPeGH4daMV6NcVSm8");
    }

    if (savedProjects) {
      try {
        const parsed = JSON.parse(savedProjects);
        if (parsed && Array.isArray(parsed) && parsed.length > 0) {
          // Robustly migrate and normalize project entries
          const normalized = parsed.map(p => ({
            id: p.id || `project_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`,
            name: p.name || "Untitled Project",
            createdAt: p.createdAt || new Date().toLocaleString(),
            novelText: p.novelText || "",
            characters: Array.isArray(p.characters) ? p.characters.map((c: any) => ({
              id: c.id || `char_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`,
              name: c.name || "Unnamed Character",
              description: c.description || "",
              role: c.role || "",
              avatarUrl: c.avatarUrl || "",
              avatarUrls: Array.isArray(c.avatarUrls) ? c.avatarUrls : (c.avatarUrl ? [c.avatarUrl] : []),
              uploadedAvatarUrl: c.uploadedAvatarUrl || "",
              uploadedAvatarUrls: Array.isArray(c.uploadedAvatarUrls) ? c.uploadedAvatarUrls : (c.uploadedAvatarUrl ? [c.uploadedAvatarUrl] : []),
              isGeneratingAvatar: !!c.isGeneratingAvatar,
              artStyle: c.artStyle || "",
              age: c.age || "",
              clothing: c.clothing || "",
              personality: c.personality || ""
            })) : [],
            scenes: Array.isArray(p.scenes) ? p.scenes.map((s: any) => ({
              id: s.id || `scene_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`,
              title: s.title || "Scene",
              dialogue: s.dialogue || "",
              narration: s.narration || "",
              character: s.character || "Narrator",
              visualPrompt: s.visualPrompt || "",
              durationSeconds: typeof s.durationSeconds === 'number' ? s.durationSeconds : (parseInt(s.durationSeconds) || 5),
              imageUrl: s.imageUrl || "",
              videoUrl: s.videoUrl || "",
              isGeneratingImage: !!s.isGeneratingImage,
              isGeneratingVideo: !!s.isGeneratingVideo,
              videoProgress: s.videoProgress || "0%",
              videoLogs: Array.isArray(s.videoLogs) ? s.videoLogs : [],
              videoError: s.videoError || "",
              audioCue: s.audioCue || "",
              directorNotes: s.directorNotes || ""
            })) : [],
            disassemblyEngine: p.disassemblyEngine || "mistral",
            selectedModel: p.selectedModel || "Mistral Large 3 (高智能旗艦)",
            drawingChannel: p.drawingChannel || "flux",
            artStyle: p.artStyle || "動漫卡通動感 (Anime key visual)",
            cameraMotion: p.cameraMotion || "經典推拉運鏡 (Classic Ken Burns Zoom & Pan)",
            agnesVideoMode: p.agnesVideoMode || "quality",
            agnesImageMode: p.agnesImageMode || "quality"
          }));
          setProjects(normalized);
        } else {
          seedDefaultProject();
        }
      } catch (e) {
        seedDefaultProject();
      }
    } else {
      seedDefaultProject();
    }
  }, []);

  // Save projects to localStorage whenever they change
  const saveProjects = (updatedProjects: Project[]) => {
    setProjects(updatedProjects);
    try {
      localStorage.setItem("toonflow_projects", JSON.stringify(updatedProjects));
    } catch (e) {
      if (e instanceof DOMException && e.name === 'QuotaExceededError') {
        showToast("瀏覽器儲存空間已滿，請清理不必要的專案或減小圖片大小", "error");
        console.error("Storage quota exceeded:", e);
      }
    }
  };

  // Seed default "月" (Moon) project
  const seedDefaultProject = () => {
    const defaultProject: Project = {
      id: "project_moon",
      name: "月 (Moon Project)",
      createdAt: new Date().toLocaleString(),
      novelText: "深夜，凌風獨自坐在冷清的辦公室裡，面前放著一份帶有血跡的秘密文件。窗外暴雨如注，城市的霓虹燈在雨幕中扭曲。他深吸了一口氣，撥通了那個塵封已久的號碼：「一切都開始了。」",
      characters: [
        {
          id: "char_1",
          name: "凌風",
          description: "年約28歲，身穿黑色西裝的冷酷年輕總裁，神色陰沈凝重，眼神犀利透徹。"
        }
      ],
      scenes: [
        {
          id: "scene_1",
          title: "凌風的辦公室 - 深夜",
          character: "凌風",
          dialogue: "",
          narration: "凌風獨自坐在冷清的辦公室裡，桌面上放著帶有血跡的秘密文件。窗外正下著暴雨。",
          visualPrompt: "A high-quality cinematic shot of a young handsome male executive in a sleek dark modern office at midnight, rainy window in the background with glowing city neon lights reflections, looking tense and holding a suspicious folder, anime key visual style, dramatic shadows, 8k resolution.",
          imageUrl: "https://images.unsplash.com/photo-1579783900882-c0d3dad7b119?auto=format&fit=crop&w=800&q=80",
          audioCue: "窗外暴雨如注的下雨聲與隆隆雷鳴聲",
          directorNotes: "開場氣氛建立，色調偏冷藍，加強孤獨與懸疑感。需要強調文件上的血跡細節。"
        },
        {
          id: "scene_2",
          title: "深遂的雨夜通話",
          character: "凌風",
          dialogue: "「一切都開始了。」",
          narration: "他深吸了一口氣，撥通了那個塵封已久的號碼。",
          visualPrompt: "Close-up shot of a young man with sharp eyes, holding a modern smartphone to his ear in a dimly lit office, wet neon window reflections, intense cinematic atmosphere, anime key visual style, high details, premium lighting.",
          imageUrl: "https://images.unsplash.com/photo-1541701494587-cb58502866ab?auto=format&fit=crop&w=800&q=80",
          audioCue: "室內拉近特寫，窗外雨聲弱化消失，背景為靜謐微弱的風聲與單音鋼琴旋律",
          directorNotes: "特寫鏡頭聚焦在打電話時緊張的眼神，手部有些微顫抖。背景燈光呈現淺紫色調。"
        }
      ],
      disassemblyEngine: "mistral",
      selectedModel: "Mistral Large 3 (高智能旗艦)",
      drawingChannel: "flux",
      artStyle: "動漫卡通動感 (Anime key visual)",
      cameraMotion: "經典推拉運鏡 (Classic Ken Burns Zoom & Pan)",
      agnesVideoMode: "quality",
      agnesImageMode: "quality"
    };

    saveProjects([defaultProject]);
  };

  // Sync saved key to localStorage
  const handleSaveApiKey = (key: string) => {
    setCustomApiKey(key);
    localStorage.setItem("agnes_custom_api_key", key);
  };

  const [copiedSceneId, setCopiedSceneId] = useState<string | null>(null);

  const copyTextToClipboard = (text: string, sceneId: string) => {
    const doCopy = () => {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        return navigator.clipboard.writeText(text);
      } else {
        const textArea = document.createElement("textarea");
        textArea.value = text;
        textArea.style.top = "0";
        textArea.style.left = "0";
        textArea.style.position = "fixed";
        document.body.appendChild(textArea);
        textArea.focus();
        textArea.select();
        let success = false;
        try {
          success = document.execCommand("copy");
        } catch (err) {
          console.error("Fallback copy failed", err);
        }
        document.body.removeChild(textArea);
        if (success) return Promise.resolve();
        return Promise.reject("execCommand failed");
      }
    };

    doCopy()
      .then(() => {
        setCopiedSceneId(sceneId);
        setTimeout(() => setCopiedSceneId(null), 2000);
      })
      .catch((err) => {
        console.error("Copy failed", err);
      });
  };

  // Get active project helper
  const activeProject = projects.find(p => p.id === activeProjectId) || null;

  // Update active project details helper
  const updateActiveProject = (
    updated: Partial<Project> | ((prev: Project) => Partial<Project>)
  ) => {
    if (!activeProjectId) return;
    setProjects((prevProjects) => {
      const updatedList = prevProjects.map((p) => {
        if (p.id === activeProjectId) {
          const resolvedUpdate = typeof updated === "function" ? updated(p) : updated;
          const newProject = { ...p, ...resolvedUpdate };
          if (resolvedUpdate.artStyle && resolvedUpdate.artStyle !== p.artStyle) {
            // Cascade art style to all characters
            newProject.characters = newProject.characters.map((c) => ({
              ...c,
              artStyle: resolvedUpdate.artStyle as string,
            }));
          }
          return newProject;
        }
        return p;
      });
      // Save projects to localStorage whenever they change
      try {
        localStorage.setItem("toonflow_projects", JSON.stringify(updatedList));
      } catch (e) {
        if (e instanceof DOMException && e.name === 'QuotaExceededError') {
          showToast("瀏覽器儲存空間已滿，請清理不必要的專案或減小圖片大小", "error");
          console.error("Storage quota exceeded:", e);
        }
      }
      return updatedList;
    });
  };

  // Project Actions
  const handleCreateProject = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newProjectName.trim()) return;

    const newProj: Project = {
      id: `project_${Date.now()}`,
      name: newProjectName.trim(),
      createdAt: new Date().toLocaleString(),
      novelText: "",
      characters: [],
      scenes: [],
      disassemblyEngine: "mistral",
      selectedModel: "Mistral Large 3 (高智能旗艦)",
      drawingChannel: "flux",
      artStyle: "動漫卡通動感 (Anime key visual)",
      cameraMotion: "經典推拉運鏡 (Classic Ken Burns Zoom & Pan)",
      agnesVideoMode: "quality",
      agnesImageMode: "quality"
    };

    const list = [...projects, newProj];
    saveProjects(list);
    setActiveProjectId(newProj.id);
    setActiveTab("novel");
    setNewProjectName("");
  };

  const handleDeleteProject = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    setProjectToDelete(id);
  };

  const confirmDeleteProject = () => {
    if (!projectToDelete) return;
    const list = projects.filter(p => p.id !== projectToDelete);
    saveProjects(list);
    if (activeProjectId === projectToDelete) {
      setActiveProjectId(null);
    }
    setProjectToDelete(null);
  };

  const handleGenerateNovel = async (isRandom: boolean, engines?: ('gemini' | 'agnes' | 'mistral')[]) => {
    if (!activeProject) return;
    
    const activeEngines = engines || selectedNovelAgents;
    if (activeEngines.length === 0) {
      alert("請至少選擇一個 Agent 參加創作！");
      return;
    }
    
    setIsGeneratingNovel(true);
    try {
      const res = await fetch("/api/generate-novel", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          idea: isRandom ? null : novelIdea,
          isRandom,
          engines: activeEngines,
          customApiKey: customApiKey || undefined
        })
      });

      if (!res.ok) {
        throw new Error("Failed to generate novel");
      }

      const data = await res.json();
      if (data.text) {
        updateActiveProject({ novelText: data.text });
        setShowIdeaInput(false);
        setNovelIdea("");
      }
    } catch (err) {
      console.error(err);
      alert("生成失敗，請稍後再試。");
    } finally {
      setIsGeneratingNovel(false);
    }
  };

  const handleChatNovel = async (selectedEngines: ('gemini' | 'agnes' | 'mistral')[]) => {
    if (!activeProject || !chatInput.trim()) return;

    const userMessage = { role: 'user' as const, content: chatInput.trim() };
    const newMessages = [...chatMessages, userMessage];
    setChatMessages(newMessages);
    setChatInput("");
    setIsChatting(true);

    try {
      // Assuming primary engine is the first in selection
      const engine = selectedEngines[0];
      const res = await fetch("/api/chat-novel", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          messages: newMessages,
          novelText: activeProject.novelText,
          engines: selectedEngines,
          customApiKey: customApiKey || undefined
        })
      });

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.error || "Chat request failed");
      }

      const data = await res.json();
      if (data.text) {
        let replyContent = data.text;
        
        // Extract updated novel text if present
        const updateRegex = /<novel_update>([\s\S]*?)<\/novel_update>/;
        const match = replyContent.match(updateRegex);
        
        if (match && match[1]) {
          const updatedNovelText = match[1].trim();
          updateActiveProject({ novelText: updatedNovelText });
          replyContent = replyContent.replace(updateRegex, "*(劇本已更新)*").trim();
        }

        const agentLabel = selectedEngines.length > 1 ? 'all' : selectedEngines[0];
        setChatMessages([...newMessages, { role: 'ai', content: replyContent, agent: agentLabel }]);
      }
    } catch (err: any) {
      console.error(err);
      alert(`對話失敗：${err.message}`);
      // Remove the last user message on failure
      setChatMessages(chatMessages);
    } finally {
      setIsChatting(false);
    }
  };

  // Helper to estimate reading duration for a specific text block
  const estimateTextDuration = (text: string): number => {
    const trimmed = (text || "").trim();
    if (!trimmed) return 0;

    // Count Chinese characters
    const chineseChars = (trimmed.match(/[\u4e00-\u9fa5]/g) || []).length;
    
    // Count punctuation representing natural breathing/speaking pauses
    const pauseMarks = (trimmed.match(/[，。！？；：、\,\.\!\?\:;]/g) || []).length;

    // Remove Chinese characters and punctuation to estimate English words / numbers remaining
    const remainingText = trimmed
      .replace(/[\u4e00-\u9fa5]/g, "")
      .replace(/[，。！？；：、\,\.\!\?\:;]/g, " ")
      .trim();
    const englishWords = remainingText ? remainingText.split(/\s+/).filter(w => w.length > 0).length : 0;

    // Calculation:
    // 1. Chinese reading speed: ~3.5 characters per second
    // 2. English reading speed: ~2.5 words per second
    // 3. Pause marks: 0.5 seconds each
    // 4. Baseline overhead (breath in/out, natural acting pacing/reaction): 1.5 seconds
    const readingTime = (chineseChars / 3.5) + (englishWords / 2.5);
    const pauseTime = pauseMarks * 0.5;
    const basePacing = 1.5;

    return Math.round(readingTime + pauseTime + basePacing);
  };

  // Helper to precisely estimate the spoken duration in seconds based on Traditional/Simplified Chinese characters and pauses in BOTH dialogue and narration
  const estimateDialogueDuration = (dialogue: string, narration: string = ""): number => {
    const diagDur = estimateTextDuration(dialogue);
    const narrDur = estimateTextDuration(narration);
    
    const maxDur = Math.max(diagDur, narrDur);
    if (maxDur === 0) {
      // For pure scenic scenes, suggest a default of 4 seconds
      return 4;
    }
    
    // Cap strictly between 3 and 15 seconds as required by Agnes video rendering engine specifications
    return Math.max(3, Math.min(15, maxDur));
  };

  // Storyboard Breakdown via server endpoint (Gemini/Agnes model)
  const handleAISplitNovel = async () => {
    if (!activeProject || !activeProject.novelText.trim()) return;
    
    setIsDisassembling(true);
    try {
      let currentCharacters = [...activeProject.characters];
      
      // Auto extract characters if none exist
      if (currentCharacters.length === 0) {
        const charRes = await fetch("/api/extract-characters", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            novelText: activeProject.novelText,
            artStyle: activeProject.artStyle,
            engine: 'agnes', // Prefer Agnes as default since Gemini is prone to quota issues
            customApiKey: customApiKey || undefined
          })
        });
        if (charRes.ok) {
          const charData = await charRes.json();
          if (charData.characters && charData.characters.length > 0) {
            currentCharacters = charData.characters.map((c: any, idx: number) => ({
              id: `char_${Date.now()}_${idx}`,
              name: c.name,
              role: c.role || "",
              age: c.age || "",
              clothing: c.clothing || "",
              personality: c.personality || "",
              description: c.description || "",
              avatarUrl: ""
            }));
          }
        }
      }

      const res = await fetch("/api/split-novel", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          novelText: activeProject.novelText,
          artStyle: activeProject.artStyle,
          characters: currentCharacters,
          engine: 'agnes', // Prefer Agnes for fast, consistent storyboard splitting
          customApiKey: customApiKey || undefined
        })
      });

      if (!res.ok) {
        throw new Error("拆解小說失敗，請稍後再試。");
      }

      const data = await res.json();
      if (data.scenes && data.scenes.length > 0) {
        // Map to internal scene structures
        const formattedScenes: Scene[] = data.scenes.map((s: any, idx: number) => {
          // Automatically estimate speaking/pacing duration based on dialogue and narration character counts more precisely
          const dialogueText = s.dialogue || "";
          const estimatedDuration = estimateDialogueDuration(dialogueText, s.narration || "");

          // Use server-provided duration only if valid, otherwise fallback to our estimated duration
          const finalDuration = s.durationSeconds && typeof s.durationSeconds === 'number'
            ? s.durationSeconds
            : estimatedDuration;

          return {
            id: `scene_${Date.now()}_${idx}`,
            title: s.title || `分鏡場景 ${idx + 1}`,
            dialogue: dialogueText,
            narration: s.narration || "",
            character: s.character || "旁白",
            visualPrompt: s.visualPrompt || "",
            durationSeconds: finalDuration,
          };
        });

        updateActiveProject({
          scenes: formattedScenes,
          characters: currentCharacters
        });
      }
    } catch (e: any) {
      alert(e.message || "Gemini AI 連線異常");
    } finally {
      setIsDisassembling(false);
    }
  };

  // AI Character Extractor
  const handleAIExtractCharacters = async () => {
    if (!activeProject || !activeProject.novelText.trim()) {
      alert("請先在『原著小說』頁面輸入小說內容，以便提取角色。");
      return;
    }
    
    setIsExtractingCharacters(true);
    try {
      const res = await fetch("/api/extract-characters", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          novelText: activeProject.novelText,
          artStyle: activeProject.artStyle,
          engine: 'agnes', // Prefer Agnes as default since Gemini is prone to quota issues
          customApiKey: customApiKey || undefined
        })
      });

      if (!res.ok) {
        throw new Error("提取角色失敗，請稍後再試。");
      }

      const data = await res.json();
      if (data.characters && data.characters.length > 0) {
        const formattedCharacters: Character[] = data.characters.map((c: any, idx: number) => ({
          id: `char_${Date.now()}_${idx}`,
          name: c.name,
          role: c.role || "",
          age: c.age || "",
          clothing: c.clothing || "",
          personality: c.personality || "",
          description: c.description || "",
          avatarUrl: ""
        }));

        updateActiveProject({
          characters: formattedCharacters
        });
        setActiveTab("characters");
      }
    } catch (e: any) {
      alert(e.message || "Gemini AI 連線異常");
    } finally {
      setIsExtractingCharacters(false);
    }
  };

  // AI Prompt Optimizer / Translator
  const handleTranslatePrompt = async (sceneId: string) => {
    if (!activeProject) return;

    const scene = activeProject.scenes.find(s => s.id === sceneId);
    if (!scene) return;

    // Use dialogue/narration/title as raw input if visualPrompt is empty or in Chinese
    const rawInput = scene.visualPrompt.trim() || `${scene.title}: ${scene.dialogue} ${scene.narration}`;
    if (!rawInput.trim()) {
      alert("請先輸入場景名稱、台詞、旁白或部分描述！");
      return;
    }

    try {
      const charObj = activeProject.characters.find(c => c.name === scene.character);
      const res = await fetch("/api/optimize-prompt", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt: rawInput,
          artStyle: charObj?.artStyle || activeProject.artStyle,
          character: scene.character,
          characterDescription: charObj?.description || "",
          customApiKey: customApiKey || undefined
        })
      });

      if (!res.ok) {
        throw new Error("優化 Prompt 失敗");
      }

      const data = await res.json();
      if (data.optimizedPrompt) {
        handleUpdateSceneField(sceneId, "visualPrompt", data.optimizedPrompt);
      }
    } catch (e: any) {
      console.error(e);
      alert("AI 智慧優化 / 翻譯 Prompt 發生錯誤，請稍後再試。");
    }
  };

  // Storyboard Image Generation (calls Gemini-3.1-flash-image)
  const handleGenerateImage = async (sceneId: string, engine: 'agnes' | 'gemini' | 'nanobanana' = 'gemini') => {
    if (!activeProject) return;
    
    // Update loading state
    const updatedScenes = activeProject.scenes.map(s => {
      if (s.id === sceneId) return { ...s, isGeneratingImage: true };
      return s;
    });
    updateActiveProject({ scenes: updatedScenes });

    const sceneToGen = activeProject.scenes.find(s => s.id === sceneId);
    if (!sceneToGen) return;

    const controller = new AbortController();
    abortControllersRef.current[sceneId] = controller;
    const timeoutId = setTimeout(() => controller.abort(new Error("請求處理超時，請重試")), 180000); // 180s timeout

    try {
      const charDesc = activeProject.characters.find(c => c.name === sceneToGen.character)?.description || "";
      const characterObj = activeProject.characters.find(c => c.name === sceneToGen.character);
      const characterImages = characterObj?.uploadedAvatarUrls && characterObj.uploadedAvatarUrls.length > 0
        ? characterObj.uploadedAvatarUrls
        : (characterObj?.uploadedAvatarUrl
          ? [characterObj.uploadedAvatarUrl]
          : (characterObj?.avatarUrls || (characterObj?.avatarUrl ? [characterObj.avatarUrl] : [])));
      const charSeed = characterObj?.seed;
      const res = await fetch("/api/generate-image", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: controller.signal,
        body: JSON.stringify({
          prompt: sceneToGen.visualPrompt,
          artStyle: characterObj?.artStyle || activeProject.artStyle,
          character: sceneToGen.character,
          characterDescription: charDesc,
          characterImages: characterImages,
          seed: charSeed,
          engine: engine,
          agnesImageMode: activeProject.agnesImageMode || "quality",
          customApiKey: customApiKey || undefined
        })
      });
      clearTimeout(timeoutId);

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.error || "繪圖 API 連接錯誤");
      }

      const data = await res.json();
      if (data.message) {
        showToast(data.message, data.isAgnesImage ? "success" : "info");
      }
      const updatedList = activeProject.scenes.map(s => {
        if (s.id === sceneId) {
          return { 
            ...s, 
            imageUrl: data.imageUrl, 
            isGeneratingImage: false 
          };
        }
        return s;
      });
      updateActiveProject({ scenes: updatedList });

    } catch (e: any) {
      const isAbort = e.name === 'AbortError' || 
                      e.message === 'USER_ABORTED' || 
                      e.message?.toLowerCase().includes('abort') || 
                      controller.signal.aborted;
      if (isAbort) {
        console.log(`[Toonflow] Scene image generation ${sceneId} aborted by user.`);
        const updatedList = activeProject.scenes.map(s => {
          if (s.id === sceneId) {
            return { 
              ...s, 
              isGeneratingImage: false 
            };
          }
          return s;
        });
        updateActiveProject({ scenes: updatedList });
        return;
      }
      // fallback if error
      showToast(`分鏡繪圖生成失敗：${e.message || "與繪圖伺服器連接時發生錯誤"}`, "error");
      const updatedList = activeProject.scenes.map(s => {
        if (s.id === sceneId) {
          return { 
            ...s, 
            imageUrl: "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?auto=format&fit=crop&w=800&q=80", 
            isGeneratingImage: false 
          };
        }
        return s;
      });
      updateActiveProject({ scenes: updatedList });
    } finally {
      if (abortControllersRef.current[sceneId] === controller) {
        delete abortControllersRef.current[sceneId];
      }
    }
  };

  const handleStopGenerateImage = (sceneId: string) => {
    if (abortControllersRef.current[sceneId]) {
      console.log(`[Toonflow] Stopping scene image generation ${sceneId}...`);
      abortControllersRef.current[sceneId].abort(new Error("USER_ABORTED"));
      delete abortControllersRef.current[sceneId];
    }
    // ensure state is updated
    if (activeProject) {
      const updatedScenes = activeProject.scenes.map(s => {
        if (s.id === sceneId) return { ...s, isGeneratingImage: false };
        return s;
      });
      updateActiveProject({ scenes: updatedScenes });
    }
  };

  // Agnes Video Generation for a specific scene card!
  const handleGenerateVideo = async (sceneId: string) => {
    if (!activeProject) return;

    // Update specific scene video state to generating
    const targetScene = activeProject.scenes.find(s => s.id === sceneId);
    if (!targetScene) return;

    const updatedScenes = activeProject.scenes.map(s => {
      if (s.id === sceneId) {
        return { 
          ...s, 
          isGeneratingVideo: true, 
          videoProgress: "0%",
          videoLogs: ["[SYSTEM] Initiating Agnes Video V2.0 call..."] 
        };
      }
      return s;
    });
    updateActiveProject({ scenes: updatedScenes });

    try {
      const charDesc = activeProject.characters.find(c => c.name === targetScene.character)?.description || "";
      const characterObj = activeProject.characters.find(c => c.name === targetScene.character);
      const dialogueAddon = targetScene.dialogue ? ` (lips speaking and mouth moving to speak the dialogue: "${targetScene.dialogue}". The video must be completely clean with ABSOLUTELY NO SUBTITLES, no burned-in text, no on-screen text, no words, no captions, no letters).` : " No speaking.";
      const narrationAddon = targetScene.narration ? ` (Narrator voiceover atmospheric ambiance, character is not speaking, lips closed, completely clean video, absolutely no subtitles, no on-screen text, no captions, no words, no letters).` : "";
      const actionAddon = targetScene.actionPrompt ? ` [SCENE ACTION: ${targetScene.actionPrompt}] ` : " ";
      const transitionAddon = targetScene.transitionPrompt ? ` [TRANSITION ACTION: ${targetScene.transitionPrompt}] ` : " ";
      const enhancedPrompt = `${targetScene.visualPrompt}.${actionAddon}${transitionAddon}${dialogueAddon}${narrationAddon} ABSOLUTELY NO SUBTITLES, NO TEXT, NO WATERMARKS, CLEAN VIDEO, PURE CINEMATIC VISUALS. Style: ${characterObj?.artStyle || activeProject.artStyle}. Character: ${targetScene.character}, Description: ${charDesc}.`;

      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt: enhancedPrompt,
          imageUrl: targetScene.imageUrl || undefined,
          customApiKey: customApiKey || undefined,
          durationSeconds: targetScene.durationSeconds || 5,
          agnesVideoMode: activeProject.agnesVideoMode || "quality"
        })
      });

      if (!res.ok) {
        const errData = await res.json();
        throw new Error(errData.error || "Failed to call Agnes server API");
      }

      // Start polling specifically for this scene
      let count = 0;
      const intervalId = setInterval(async () => {
        try {
          const statusRes = await fetch("/api/status");
          if (!statusRes.ok) return;
          const statusData = await statusRes.json();

          setProjects(prevProjects => {
            const updatedList = prevProjects.map(p => {
              if (p.id === activeProjectId) {
                const updatedScenes = p.scenes.map(s => {
                  if (s.id === sceneId) {
                    const logs = statusData.logs || [];
                    const progress = statusData.progress || "0%";
                    const status = statusData.status;

                    if (status === "completed" && statusData.outputPath) {
                      clearInterval(intervalId);
                      console.log("[DEBUG] Video URL generated:", statusData.outputPath);
                      return { 
                        ...s, 
                        videoUrl: statusData.outputPath, 
                        isGeneratingVideo: false, 
                        videoProgress: "100%",
                        videoLogs: [...logs, "[SYSTEM] Video generated and mapped successfully!"],
                        videoError: statusData.error,
                        videoErrorCode: statusData.errorCode
                      };
                    } else if (status === "failed") {
                      clearInterval(intervalId);
                      return {
                        ...s,
                        isGeneratingVideo: false,
                        videoError: statusData.error || "Generation process failed",
                        videoErrorCode: statusData.errorCode,
                        videoLogs: logs
                      };
                    }

                    return {
                      ...s,
                      videoProgress: progress,
                      videoLogs: logs
                    };
                  }
                  return s;
                });
                return { ...p, scenes: updatedScenes };
              }
              return p;
            });
            try { localStorage.setItem("toonflow_projects", JSON.stringify(updatedList)); } catch (e) { console.error("Quota exceeded", e); }
            return updatedList;
          });

        } catch (pollErr) {
          console.warn("Polling error for scene video", pollErr);
        }

        // Failsafe timeout after 5 minutes of polling
        count++;
        if (count > 150) {
          clearInterval(intervalId);
          setProjects(prevProjects => {
            const updatedList = prevProjects.map(p => {
              if (p.id === activeProjectId) {
                const updatedScenes = p.scenes.map(s => {
                  if (s.id === sceneId) {
                    return {
                      ...s,
                      isGeneratingVideo: false,
                      videoError: "Generation timed out"
                    };
                  }
                  return s;
                });
                return { ...p, scenes: updatedScenes };
              }
              return p;
            });
            try { localStorage.setItem("toonflow_projects", JSON.stringify(updatedList)); } catch (e) { console.error("Quota exceeded", e); }
            return updatedList;
          });
        }
      }, 3000);

    } catch (err: any) {
      const updatedList = activeProject.scenes.map(s => {
        if (s.id === sceneId) {
          return {
            ...s,
            isGeneratingVideo: false,
            videoError: err.message || "Connection failure to video microservice."
          };
        }
        return s;
      });
      updateActiveProject({ scenes: updatedList });
    }
  };

  // Agnes Video Generation with frame continuity (extend from previous scene's last frame)
  const handleGenerateVideoExtended = async (sceneId: string, index: number) => {
    if (!activeProject) return;

    // If index > 0, check if previous scene has generated video
    if (index > 0) {
      const prevScene = activeProject.scenes[index - 1];
      if (!prevScene.videoUrl) {
        alert(`為確保分鏡首尾影格連續，請先為前一場景「${prevScene.title}」生成影片！`);
        return;
      }
    }

    // Update specific scene video state to generating
    const targetScene = activeProject.scenes.find(s => s.id === sceneId);
    if (!targetScene) return;

    const updatedScenes = activeProject.scenes.map(s => {
      if (s.id === sceneId) {
        return { 
          ...s, 
          isGeneratingVideo: true, 
          videoProgress: "0%",
          videoLogs: ["[SYSTEM] Initiating Agnes Video V2.0 Extended call..."] 
        };
      }
      return s;
    });
    updateActiveProject({ scenes: updatedScenes });

    try {
      const charDesc = activeProject.characters.find(c => c.name === targetScene.character)?.description || "";
      const characterObj = activeProject.characters.find(c => c.name === targetScene.character);
      const dialogueAddon = targetScene.dialogue ? ` (lips speaking and mouth moving to speak the dialogue: "${targetScene.dialogue}". The video must be completely clean with ABSOLUTELY NO SUBTITLES, no burned-in text, no on-screen text, no words, no captions, no letters).` : " No speaking.";
      const narrationAddon = targetScene.narration ? ` (Narrator voiceover atmospheric ambiance, character is not speaking, lips closed, completely clean video, absolutely no subtitles, no on-screen text, no captions, no words, no letters).` : "";
      const actionAddon = targetScene.actionPrompt ? ` [SCENE ACTION: ${targetScene.actionPrompt}] ` : " ";
      const transitionAddon = targetScene.transitionPrompt ? ` [TRANSITION ACTION: ${targetScene.transitionPrompt}] ` : " ";
      const enhancedPrompt = `${targetScene.visualPrompt}.${actionAddon}${transitionAddon}${dialogueAddon}${narrationAddon} ABSOLUTELY NO SUBTITLES, NO TEXT, NO WATERMARKS, CLEAN VIDEO, PURE CINEMATIC VISUALS. Style: ${characterObj?.artStyle || activeProject.artStyle}. Character: ${targetScene.character}, Description: ${charDesc}.`;

      // If index > 0, we pass the previous scene's videoUrl as extendFromVideoUrl
      const prevVideoUrl = index > 0 ? activeProject.scenes[index - 1].videoUrl : undefined;

      const res = await fetch("/api/generate", {
         method: "POST",
         headers: { "Content-Type": "application/json" },
         body: JSON.stringify({
           prompt: enhancedPrompt,
           imageUrl: targetScene.imageUrl || undefined,
           extendFromVideoUrl: prevVideoUrl,
           customApiKey: customApiKey || undefined,
           durationSeconds: targetScene.durationSeconds || 5,
           agnesVideoMode: activeProject.agnesVideoMode || "quality"
         })
      });

      if (!res.ok) {
        const errData = await res.json();
        throw new Error(errData.error || "Failed to call Agnes server API");
      }

      // Start polling specifically for this scene
      let count = 0;
      const intervalId = setInterval(async () => {
        try {
          const statusRes = await fetch("/api/status");
          if (!statusRes.ok) return;
          const statusData = await statusRes.json();

          setProjects(prevProjects => {
            const updatedList = prevProjects.map(p => {
              if (p.id === activeProjectId) {
                const updatedScenes = p.scenes.map(s => {
                  if (s.id === sceneId) {
                     const logs = statusData.logs || [];
                     const progress = statusData.progress || "0%";
                     const status = statusData.status;

                     if (status === "completed" && statusData.outputPath) {
                       clearInterval(intervalId);
                       console.log("[DEBUG] Extended Video URL generated:", statusData.outputPath);
                       return { 
                         ...s, 
                         videoUrl: statusData.outputPath, 
                         isGeneratingVideo: false, 
                         videoProgress: "100%",
                         videoLogs: [...logs, "[SYSTEM] Video generated and mapped successfully!"],
                         videoError: statusData.error,
                         videoErrorCode: statusData.errorCode
                       };
                     } else if (status === "failed") {
                       clearInterval(intervalId);
                       return {
                         ...s,
                         isGeneratingVideo: false,
                         videoError: statusData.error || "Generation process failed",
                         videoErrorCode: statusData.errorCode,
                         videoLogs: logs
                       };
                     }

                     return {
                       ...s,
                       videoProgress: progress,
                       videoLogs: logs
                     };
                  }
                  return s;
                });
                return { ...p, scenes: updatedScenes };
              }
              return p;
            });
            try { localStorage.setItem("toonflow_projects", JSON.stringify(updatedList)); } catch (e) { console.error("Quota exceeded", e); }
            return updatedList;
          });

        } catch (pollErr) {
          console.warn("Polling error for scene video", pollErr);
        }

        // Failsafe timeout after 5 minutes of polling
        count++;
        if (count > 150) {
          clearInterval(intervalId);
          setProjects(prevProjects => {
            const updatedList = prevProjects.map(p => {
              if (p.id === activeProjectId) {
                const updatedScenes = p.scenes.map(s => {
                  if (s.id === sceneId) {
                    return {
                      ...s,
                      isGeneratingVideo: false,
                      videoError: "Generation timed out"
                    };
                  }
                  return s;
                });
                return { ...p, scenes: updatedScenes };
              }
              return p;
            });
            try { localStorage.setItem("toonflow_projects", JSON.stringify(updatedList)); } catch (e) { console.error("Quota exceeded", e); }
            return updatedList;
          });
        }
      }, 3000);

    } catch (err: any) {
      const updatedList = activeProject.scenes.map(s => {
        if (s.id === sceneId) {
          return {
            ...s,
            isGeneratingVideo: false,
            videoError: err.message || "Connection failure to video microservice."
          };
        }
        return s;
      });
      updateActiveProject({ scenes: updatedList });
    }
  };

  // One-click sequential automatic generation of all storyboards
  const handleGenerateAllSequentially = async () => {
    if (!activeProject || isGeneratingAllSequentially) return;
    setIsGeneratingAllSequentially(true);
    try {
      for (let i = 0; i < activeProject.scenes.length; i++) {
        const scene = activeProject.scenes[i];
        if (scene.videoUrl) {
          // If already generated, skip it
          continue;
        }

        // Generate the image first if missing
        if (!scene.imageUrl) {
          await handleGenerateImage(scene.id, 'gemini');
        }

        // Wait for video generation to complete
        await new Promise<void>((resolve, reject) => {
          handleGenerateVideoExtended(scene.id, i);

          const checkInterval = setInterval(() => {
            const curProjects = JSON.parse(localStorage.getItem("toonflow_projects") || "[]") as Project[];
            const curProj = curProjects.find(p => p.id === activeProjectId);
            const curScene = curProj?.scenes.find(s => s.id === scene.id);
            if (curScene && !curScene.isGeneratingVideo) {
              clearInterval(checkInterval);
              if (curScene.videoUrl) {
                resolve();
              } else {
                reject(new Error(`分鏡 ${i + 1} 「${scene.title}」影片生成失敗：${curScene?.videoError || "未知錯誤"}`));
              }
            }
          }, 3000);
        });
      }
      alert("🎉 恭喜！所有分鏡已成功依序完成首尾影格無縫延伸生成！");
    } catch (err: any) {
      alert(`順序自動生成中斷：${err.message || err}`);
    } finally {
      setIsGeneratingAllSequentially(false);
    }
  };


  const handleInsertTransitionScene = async (index: number) => {
    if (!activeProject || index >= activeProject.scenes.length - 1) return;
    const sceneA = activeProject.scenes[index];
    const sceneB = activeProject.scenes[index + 1];

    try {
      const res = await fetch("/api/generate-transition-scene", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sceneA,
          sceneB,
          novelText: activeProject.novelText,
          artStyle: activeProject.artStyle,
          characters: activeProject.characters,
          customApiKey
        })
      });

      if (!res.ok) {
        const errData = await res.json();
        throw new Error(errData.error || "Failed to generate transition scene");
      }

      const { scene: generatedData } = await res.json();
      
      const newScene: Scene = {
        id: `scene_transition_${Date.now()}`,
        ...generatedData,
        isGeneratingImage: false,
        isGeneratingVideo: false
      };

      const newScenes = [...activeProject.scenes];
      newScenes.splice(index + 1, 0, newScene);
      
      updateActiveProject({ scenes: newScenes });
      alert("✅ 已成功插入自動銜接場景！");
    } catch (err: any) {
      alert(`插入銜接場景失敗：${err.message || err}`);
    }
  };

  // Agnes Video Generation with keyframes (start frame is this scene's image, end frame is next scene's image)
  const handleGenerateVideoKeyframes = async (sceneId: string, index: number) => {
    if (!activeProject) return;

    const targetScene = activeProject.scenes.find(s => s.id === sceneId);
    if (!targetScene) return;

    if (!targetScene.imageUrl) {
      alert("請先完成本分鏡的繪圖！");
      return;
    }

    let endImageUrl: string | undefined = undefined;
    if (index < activeProject.scenes.length - 1) {
      const nextScene = activeProject.scenes[index + 1];
      if (!nextScene.imageUrl) {
        alert(`請先完成下一分鏡「${nextScene.title}」的繪圖，以作為本分鏡影片的結尾影格！`);
        return;
      }
      endImageUrl = nextScene.imageUrl;
    }

    // Calculate transition duration
    let finalDurationSeconds = targetScene.durationSeconds || 5;
    if (endImageUrl && index < activeProject.scenes.length - 1) {
      const nextScene = activeProject.scenes[index + 1];
      // compute duration: sum of both scenes, max 15s to keep it within Agnes reasonable limits.
      finalDurationSeconds = Math.min(15, Math.max(8, (targetScene.durationSeconds || 5) + Math.floor((nextScene.durationSeconds || 5) * 0.75)));
    }

    // Update specific scene video state to generating
    const updatedScenes = activeProject.scenes.map(s => {
      if (s.id === sceneId) {
        return { 
          ...s, 
          durationSeconds: finalDurationSeconds,
          isGeneratingVideo: true, 
          videoProgress: "0%",
          videoLogs: ["[SYSTEM] Initiating Agnes Start-End Keyframes Video call..."] 
        };
      }
      return s;
    });
    updateActiveProject({ scenes: updatedScenes });

    try {
      const charDesc = activeProject.characters.find(c => c.name === targetScene.character)?.description || "";
      const characterObj = activeProject.characters.find(c => c.name === targetScene.character);
      const dialogueAddon = targetScene.dialogue ? ` (lips speaking and mouth moving to speak the dialogue: "${targetScene.dialogue}". The video must be completely clean with ABSOLUTELY NO SUBTITLES, no burned-in text, no on-screen text, no words, no captions, no letters).` : " No speaking.";
      const narrationAddon = targetScene.narration ? ` (Narrator voiceover atmospheric ambiance, character is not speaking, lips closed, completely clean video, absolutely no subtitles, no on-screen text, no captions, no words, no letters).` : "";
      const actionAddon = targetScene.actionPrompt ? ` [SCENE ACTION: ${targetScene.actionPrompt}] ` : " ";
      let transitionAddon = targetScene.transitionPrompt ? ` [TRANSITION ACTION: ${targetScene.transitionPrompt}] ` : "";
      if (endImageUrl && index < activeProject.scenes.length - 1) {
        const nextScene = activeProject.scenes[index + 1];
        transitionAddon += ` The character smoothly moves and transitions from the current state into the end frame's state: [${nextScene.visualPrompt}]. Make sure to animate the logical physical action connecting these two states (e.g., standing up, walking, turning around, changing pose).`;
      }
      const enhancedPrompt = `${targetScene.visualPrompt}.${actionAddon}${dialogueAddon}${narrationAddon}${transitionAddon} ABSOLUTELY NO SUBTITLES, NO TEXT, NO WATERMARKS, CLEAN VIDEO, PURE CINEMATIC VISUALS. Style: ${characterObj?.artStyle || activeProject.artStyle}. Character: ${targetScene.character}, Description: ${charDesc}.`;

      const res = await fetch("/api/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          prompt: enhancedPrompt,
          imageUrl: targetScene.imageUrl || undefined,
          endImageUrl: endImageUrl,
          customApiKey: customApiKey || undefined,
          durationSeconds: finalDurationSeconds,
          agnesVideoMode: activeProject.agnesVideoMode || "quality"
        })
      });

      if (!res.ok) {
        const errData = await res.json();
        throw new Error(errData.error || "Failed to call Agnes server API");
      }

      // Start polling specifically for this scene
      let count = 0;
      const intervalId = setInterval(async () => {
        try {
          const statusRes = await fetch("/api/status");
          if (!statusRes.ok) return;
          const statusData = await statusRes.json();

          setProjects(prevProjects => {
            const updatedList = prevProjects.map(p => {
              if (p.id === activeProjectId) {
                const updatedScenes = p.scenes.map(s => {
                  if (s.id === sceneId) {
                    const logs = statusData.logs || [];
                    const progress = statusData.progress || "0%";
                    const status = statusData.status;

                    if (status === "completed" && statusData.outputPath) {
                      clearInterval(intervalId);
                      console.log("[DEBUG] Video URL generated:", statusData.outputPath);
                      return { 
                        ...s, 
                        videoUrl: statusData.outputPath, 
                        isGeneratingVideo: false, 
                        videoProgress: "100%",
                        videoLogs: [...logs, "[SYSTEM] Keyframes Video generated and mapped successfully!"],
                        videoError: statusData.error,
                        videoErrorCode: statusData.errorCode
                      };
                    } else if (status === "failed") {
                      clearInterval(intervalId);
                      return {
                        ...s,
                        isGeneratingVideo: false,
                        videoError: statusData.error || "Generation process failed",
                        videoErrorCode: statusData.errorCode,
                        videoLogs: logs
                      };
                    }

                    return {
                      ...s,
                      videoProgress: progress,
                      videoLogs: logs
                    };
                  }
                  return s;
                });
                return { ...p, scenes: updatedScenes };
              }
              return p;
            });
            try { localStorage.setItem("toonflow_projects", JSON.stringify(updatedList)); } catch (e) { console.error("Quota exceeded", e); }
            return updatedList;
          });

        } catch (pollErr) {
          console.warn("Polling error for scene video", pollErr);
        }

        // Failsafe timeout after 5 minutes of polling
        count++;
        if (count > 150) {
          clearInterval(intervalId);
          setProjects(prevProjects => {
            const updatedList = prevProjects.map(p => {
              if (p.id === activeProjectId) {
                const updatedScenes = p.scenes.map(s => {
                  if (s.id === sceneId) {
                    return {
                      ...s,
                      isGeneratingVideo: false,
                      videoError: "Generation timed out"
                    };
                  }
                  return s;
                });
                return { ...p, scenes: updatedScenes };
              }
              return p;
            });
            try { localStorage.setItem("toonflow_projects", JSON.stringify(updatedList)); } catch (e) { console.error("Quota exceeded", e); }
            return updatedList;
          });
        }
      }, 3000);

    } catch (err: any) {
      const updatedList = activeProject.scenes.map(s => {
        if (s.id === sceneId) {
          return {
            ...s,
            isGeneratingVideo: false,
            videoError: err.message || "Connection failure to video microservice."
          };
        }
        return s;
      });
      updateActiveProject({ scenes: updatedList });
    }
  };

  // One-click sequential automatic generation of all storyboards with keyframe start-end
  const handleGenerateAllKeyframesSequentially = async () => {
    if (!activeProject || isGeneratingAllKeyframesSequentially) return;
    setIsGeneratingAllKeyframesSequentially(true);
    try {
      // Forcibly clear any server-side video generation locks before starting a batch job
      await fetch("/api/reset-task", { method: "POST" }).catch(() => {});

      // First, ensure all scenes have their storyboard images generated
      for (let i = 0; i < activeProject.scenes.length; i++) {
        const scene = activeProject.scenes[i];
        if (!scene.imageUrl) {
          await handleGenerateImage(scene.id, 'gemini');
        }
      }

      // Now, sequentially generate keyframe videos
      for (let i = 0; i < activeProject.scenes.length; i++) {
        const scene = activeProject.scenes[i];
        if (scene.videoUrl) {
          // If already generated, skip it
          continue;
        }

        // Wait for video generation to complete
        await new Promise<void>((resolve, reject) => {
          handleGenerateVideoKeyframes(scene.id, i);

          const checkInterval = setInterval(() => {
            const curProjects = JSON.parse(localStorage.getItem("toonflow_projects") || "[]") as Project[];
            const curProj = curProjects.find(p => p.id === activeProjectId);
            const curScene = curProj?.scenes.find(s => s.id === scene.id);
            if (curScene && !curScene.isGeneratingVideo) {
              clearInterval(checkInterval);
              if (curScene.videoUrl) {
                resolve();
              } else {
                reject(new Error(`分鏡 ${i + 1} 「${scene.title}」影片生成失敗：${curScene?.videoError || "未知錯誤"}`));
              }
            }
          }, 3000);
        });
      }
      alert("🎉 恭喜！所有分鏡已成功依序完成首尾影格連續過渡生成！");
    } catch (err: any) {
      alert(`順序自動生成中斷：${err.message || err}`);
    } finally {
      setIsGeneratingAllKeyframesSequentially(false);
    }
  };

  // Reset the global video task lock in the backend
  const handleResetVideoTask = async () => {
    try {
      const res = await fetch("/api/reset-task", { method: "POST" });
      if (res.ok) {
        if (activeProject) {
          const updatedScenes = activeProject.scenes.map(s => ({
            ...s,
            isGeneratingVideo: false,
            videoError: undefined
          }));
          updateActiveProject({ scenes: updatedScenes });
        }
      }
    } catch (err: any) {
      console.error("Failed to reset task lock:", err);
    }
  };

  // Add a new empty custom storyboard scene
  const handleAddCustomScene = () => {
    if (!activeProject) return;

    const newScene: Scene = {
      id: `scene_custom_${Date.now()}`,
      title: `自定義分鏡場景 ${activeProject.scenes.length + 1}`,
      dialogue: "輸入劇白與旁白字幕...",
      character: "凌風",
      visualPrompt: "Close-up of a handsome character in anime style, atmospheric lighting."
    };

    updateActiveProject({
      scenes: [...activeProject.scenes, newScene]
    });
  };

  // Delete a scene card
  const handleDeleteScene = (sceneId: string) => {
    if (!activeProject) return;
    const filtered = activeProject.scenes.filter(s => s.id !== sceneId);
    updateActiveProject({ scenes: filtered });
  };

  // Edit fields inline in scenes list
  const handleUpdateSceneField = (sceneId: string, field: keyof Scene, value: any) => {
    if (!activeProject) return;
    const updated = activeProject.scenes.map(s => {
      if (s.id === sceneId) {
        return { ...s, [field]: value };
      }
      return s;
    });
    updateActiveProject({ scenes: updated });
  };

  // Export active project scenes to CSV
  const handleExportCSV = () => {
    if (!activeProject || activeProject.scenes.length === 0) {
      showToast("目前沒有可匯出的分鏡場景！", "error");
      return;
    }

    // Prepare CSV header and rows
    const headers = [
      "分鏡順序 (Scene No.)",
      "分鏡場景標題 (Scene Title)",
      "主要角色 (Character)",
      "台詞對白 (Dialogue)",
      "場景旁白 (Narration)",
      "時長(秒) (Duration)",
      "音訊氛圍與背景音樂 (Audio Cue)",
      "英文畫面提示詞 (Visual Prompt)",
      "導演註記/個人拍攝筆記 (Director's Notes)",
      "參考圖網址 (Image URL)"
    ];

    const rows = activeProject.scenes.map((scene, index) => [
      `分鏡 ${index + 1}`,
      scene.title || "",
      scene.character || "",
      scene.dialogue || "",
      scene.narration || "",
      scene.durationSeconds ? `${scene.durationSeconds}秒` : "5秒",
      scene.audioCue || "",
      scene.visualPrompt || "",
      scene.directorNotes || "",
      scene.imageUrl || ""
    ]);

    // Helper to format values for CSV, escape quotes and handle commas
    const formatCSVCell = (val: string) => {
      const cleanVal = val.replace(/"/g, '""');
      if (cleanVal.includes(",") || cleanVal.includes("\n") || cleanVal.includes('"')) {
        return `"${cleanVal}"`;
      }
      return cleanVal;
    };

    const csvContent = [
      headers.map(formatCSVCell).join(","),
      ...rows.map(row => row.map(formatCSVCell).join(","))
    ].join("\n");

    // Add UTF-8 BOM so Excel opens it with correct Chinese encoding
    const blob = new Blob(["\uFEFF" + csvContent], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    const safeProjectName = activeProject.name.replace(/[/\\?%*:|"<>]/g, '-');
    link.setAttribute("href", url);
    link.setAttribute("download", `ToonFlow_劇本匯出_${safeProjectName}_${new Date().toISOString().slice(0,10)}.csv`);
    link.style.visibility = "hidden";
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    showToast(`成功匯出 ${activeProject.scenes.length} 個分鏡劇本為 CSV 檔案！`, "success");
  };

  // Drag and drop event handlers
  const handleDragStart = (e: React.DragEvent, index: number) => {
    setDraggedIndex(index);
    e.dataTransfer.effectAllowed = "move";
    e.dataTransfer.setData("text/plain", index.toString());
  };

  const handleDragOver = (e: React.DragEvent, index: number) => {
    e.preventDefault();
    if (draggedIndex === index) return;
    setDraggedOverIndex(index);
  };

  const handleDragEnd = () => {
    setDraggedIndex(null);
    setDraggedOverIndex(null);
  };

  const handleDrop = (e: React.DragEvent, targetIndex: number) => {
    e.preventDefault();
    if (draggedIndex === null || draggedIndex === targetIndex) {
      handleDragEnd();
      return;
    }

    if (!activeProject) return;

    const updatedScenes = [...activeProject.scenes];
    const [removed] = updatedScenes.splice(draggedIndex, 1);
    updatedScenes.splice(targetIndex, 0, removed);

    updateActiveProject({ scenes: updatedScenes });
    handleDragEnd();
  };

  // Character management handlers
  const handleAddCharacter = () => {
    if (!activeProject) return;
    const newChar: Character = {
      id: `char_custom_${Date.now()}`,
      name: "新角色",
      description: "描述該角色的外貌特徵以保持AI繪圖一致性。"
    };
    updateActiveProject({
      characters: [...activeProject.characters, newChar]
    });
  };

  const handleUpdateChar = (charId: string, field: keyof Character, value: string) => {
    if (!activeProject) return;
    const updated = activeProject.characters.map(c => {
      if (c.id === charId) {
        return { ...c, [field]: value };
      }
      return c;
    });
    updateActiveProject({ characters: updated });
  };

  const handleDeleteChar = (charId: string) => {
    if (!activeProject) return;
    const filtered = activeProject.characters.filter(c => c.id !== charId);
    updateActiveProject({ characters: filtered });
  };

  // Global Character Library management handlers
  const handleSaveToLibrary = (char: Character) => {
    const cleanChar: Character = {
      id: `lib_char_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`,
      name: char.name || "未命名角色",
      description: char.description || "",
      role: char.role || "",
      avatarUrl: char.avatarUrl || "",
      avatarUrls: Array.isArray(char.avatarUrls) ? [...char.avatarUrls] : (char.avatarUrl ? [char.avatarUrl] : []),
      artStyle: char.artStyle || "",
      age: char.age || "",
      clothing: char.clothing || "",
      personality: char.personality || "",
      seed: char.seed
    };

    const existsIndex = characterLibrary.findIndex(
      c => c.name.trim().toLowerCase() === cleanChar.name.trim().toLowerCase()
    );
    let newLib = [...characterLibrary];

    if (existsIndex > -1) {
      newLib[existsIndex] = { ...cleanChar, id: newLib[existsIndex].id };
      showToast(`已更新角色庫中的「${cleanChar.name}」角色資料！`, "success");
    } else {
      newLib.push(cleanChar);
      showToast(`成功將「${cleanChar.name}」儲存至角色庫！`, "success");
    }

    setCharacterLibrary(newLib);
    localStorage.setItem("toonflow_character_library", JSON.stringify(newLib));
  };

  const handleImportFromLibrary = (libChar: Character) => {
    if (!activeProject) {
      showToast("請先選擇或建立一個專案！", "error");
      return;
    }

    const exists = activeProject.characters.some(
      c => c.name.trim().toLowerCase() === libChar.name.trim().toLowerCase()
    );
    if (exists) {
      showToast(`提示：此專案中已有名為「${libChar.name}」的角色。`, "info");
    }

    const newProjectChar: Character = {
      ...libChar,
      id: `char_custom_${Date.now()}_${Math.random().toString(36).substr(2, 4)}`,
      isGeneratingAvatar: false
    };

    updateActiveProject({
      characters: [...activeProject.characters, newProjectChar]
    });
    
    showToast(`已成功將「${libChar.name}」導入本專案！`, "success");
  };

  const handleRemoveFromLibrary = (libCharId: string, name: string) => {
    const updated = characterLibrary.filter(c => c.id !== libCharId);
    setCharacterLibrary(updated);
    localStorage.setItem("toonflow_character_library", JSON.stringify(updated));
    showToast(`已將「${name}」自角色庫中移除`, "info");
  };

  const handleUploadAvatar = async (e: React.ChangeEvent<HTMLInputElement>, charId: string) => {
    if (!activeProject) return;
    const files = e.target.files;
    if (!files || files.length === 0) return;

    const validFiles: File[] = [];
    for (let i = 0; i < files.length; i++) {
      const f = files[i];
      if (f && f.type.startsWith('image/')) {
        validFiles.push(f);
      }
    }

    if (validFiles.length === 0) {
      showToast('請上傳有效的圖片檔案', 'error');
      return;
    }

    showToast(`正在處理上傳的 ${validFiles.length} 張圖片...`, 'info');

    // Helper to read and compress image
    const compressImage = (file: File): Promise<string> => {
      return new Promise((resolve, reject) => {
        const reader = new FileReader();
        reader.onload = (event) => {
          const result = event.target?.result as string;
          if (!result) {
            reject(new Error("File read error"));
            return;
          }
          const img = new Image();
          img.onload = () => {
            const canvas = document.createElement('canvas');
            const MAX_WIDTH = 512;
            const MAX_HEIGHT = 512;
            let width = img.width;
            let height = img.height;

            if (width > height) {
              if (width > MAX_WIDTH) {
                height *= MAX_WIDTH / width;
                width = MAX_WIDTH;
              }
            } else {
              if (height > MAX_HEIGHT) {
                width *= MAX_HEIGHT / height;
                height = MAX_HEIGHT;
              }
            }
            canvas.width = width;
            canvas.height = height;
            const ctx = canvas.getContext('2d');
            ctx?.drawImage(img, 0, 0, width, height);
            const compressedDataUrl = canvas.toDataURL('image/jpeg', 0.8);
            resolve(compressedDataUrl);
          };
          img.onerror = () => reject(new Error("Image load error"));
          img.src = result;
        };
        reader.onerror = () => reject(new Error("File reader error"));
        reader.readAsDataURL(file);
      });
    };

    try {
      const compressedImages: string[] = [];
      for (const file of validFiles) {
        try {
          const compressed = await compressImage(file);
          compressedImages.push(compressed);
        } catch (err) {
          console.error("Compression failed for file:", file.name, err);
        }
      }

      if (compressedImages.length === 0) {
        showToast('圖片處理失敗，請重試', 'error');
        return;
      }

      // Add to characters
      updateActiveProject(prev => {
        const list = prev.characters.map(c => {
          if (c.id === charId) {
            const currentUrls = Array.isArray(c.uploadedAvatarUrls) ? c.uploadedAvatarUrls : (c.uploadedAvatarUrl ? [c.uploadedAvatarUrl] : []);
            const updatedUrls = [...currentUrls, ...compressedImages];
            return { 
              ...c, 
              uploadedAvatarUrl: updatedUrls[0],
              uploadedAvatarUrls: updatedUrls,
              avatarUrl: c.avatarUrl || updatedUrls[0],
              avatarUrls: c.avatarUrls && c.avatarUrls.length > 0 ? c.avatarUrls : [updatedUrls[0]],
              isGeneratingAvatar: true
            };
          }
          return c;
        });
        return { characters: list };
      });

      showToast(`已成功上傳 ${compressedImages.length} 張參考相片！正在分析特徵...`, 'info');

      // Call endpoint to analyze the first uploaded face avatar
      const primaryImage = compressedImages[0];
      fetch("/api/analyze-avatar", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          avatarUrl: primaryImage,
          customApiKey: customApiKey || undefined
        })
      })
      .then(async (res) => {
        if (!res.ok) {
          const errData = await res.json().catch(() => ({}));
          throw new Error(errData.error || "Analysis failed");
        }
        return res.json();
      })
      .then(data => {
        if (data.description) {
          updateActiveProject(prev => {
            const updatedList = prev.characters.map(c => {
              if (c.id === charId) {
                return {
                  ...c,
                  description: data.description,
                  isGeneratingAvatar: false
                };
              }
              return c;
            });
            return { characters: updatedList };
          });
          showToast('✨ 角色五官特徵分析完成！已自動儲存為特徵描述，將完美應用於後續繪圖與影片生成！', 'success');
        } else {
          throw new Error("No description returned");
        }
      })
      .catch(err => {
        console.error("Avatar analysis error:", err);
        updateActiveProject(prev => {
          const updatedList = prev.characters.map(c => {
            if (c.id === charId) {
              return { ...c, isGeneratingAvatar: false };
            }
            return c;
          });
          return { characters: updatedList };
        });
        showToast('相片已成功設定，但特徵自動分析未完成。您可以在下方手動調整特徵描述。', 'info');
      });

    } catch (err) {
      console.error("Upload process error:", err);
      showToast('圖片上傳處理失敗，請重試', 'error');
    } finally {
      e.target.value = '';
    }
  };

  const handleDeleteUploadedPhoto = (charId: string, photoUrl: string) => {
    if (!activeProject) return;
    updateActiveProject(prev => {
      const updatedChars = prev.characters.map(c => {
        if (c.id === charId) {
          const currentUrls = Array.isArray(c.uploadedAvatarUrls) ? c.uploadedAvatarUrls : [];
          const updatedUrls = currentUrls.filter(url => url !== photoUrl);
          const newPrimary = updatedUrls[0] || "";
          
          return {
            ...c,
            uploadedAvatarUrl: newPrimary,
            uploadedAvatarUrls: updatedUrls,
            avatarUrl: c.avatarUrl === photoUrl ? newPrimary : c.avatarUrl,
            avatarUrls: Array.isArray(c.avatarUrls) ? c.avatarUrls.filter(url => url !== photoUrl) : []
          };
        }
        return c;
      });
      return { characters: updatedChars };
    });
    showToast('已移除該張參考相片', 'info');
  };

  // Trigger simulated character avatar drawing (generates a multi-angle character sheet)
  const handleGenerateAvatar = async (charId: string, engine: 'agnes' | 'gemini' | 'nanobanana' = 'gemini') => {
    if (!activeProject) return;

    const charToGen = activeProject.characters.find(c => c.id === charId);
    if (!charToGen) return;

    updateActiveProject(prev => {
      const updatedChars = prev.characters.map(c => {
        if (c.id === charId) return { ...c, isGeneratingAvatar: true };
        return c;
      });
      return { characters: updatedChars };
    });

    const charSeed = charToGen.seed || Math.floor(Math.random() * 1000000) + 1;

    // Construct a rich combined prompt if the description is empty
    const combinedPrompt = charToGen.description.trim() || 
      `${charToGen.name || "主角"}${charToGen.role ? `, 身份/職業: ${charToGen.role}` : ""}${charToGen.age ? `, 年齡: ${charToGen.age}` : ""}${charToGen.clothing ? `, 服裝風格: ${charToGen.clothing}` : ""}${charToGen.personality ? `, 性格特質: ${charToGen.personality}` : ""}`;

    const controller = new AbortController();
    abortControllersRef.current[charId] = controller;
    const timeoutId = setTimeout(() => controller.abort(new Error("請求處理超時，請重試")), 180000); // 180s timeout

    try {
      const res = await fetch("/api/generate-image", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: controller.signal,
        body: JSON.stringify({
          prompt: combinedPrompt,
          artStyle: charToGen.artStyle || activeProject.artStyle,
          character: charToGen.name,
          isAvatar: true,
          characterImages: charToGen.uploadedAvatarUrls && charToGen.uploadedAvatarUrls.length > 0
            ? charToGen.uploadedAvatarUrls
            : (charToGen.uploadedAvatarUrl ? [charToGen.uploadedAvatarUrl] : (charToGen.avatarUrls || (charToGen.avatarUrl ? [charToGen.avatarUrl] : []))),
          seed: charSeed,
          engine: engine,
          agnesImageMode: activeProject.agnesImageMode || "quality",
          customApiKey: customApiKey || undefined
        })
      });
      clearTimeout(timeoutId);

      if (!res.ok) {
        const errData = await res.json().catch(() => ({}));
        throw new Error(errData.error || "設計圖生成失敗");
      }
      const data = await res.json();
      
      if (data.message) {
        showToast(data.message, data.isAgnesImage ? "success" : "info");
      }
      
      updateActiveProject(prev => {
        const list = prev.characters.map(c => {
          if (c.id === charId) {
            return { 
              ...c, 
              avatarUrl: data.imageUrl, // This is the single multi-angle sheet
              avatarUrls: [data.imageUrl],
              seed: charSeed,
              isGeneratingAvatar: false 
            };
          }
          return c;
        });
        return { characters: list };
      });
    } catch (e: any) {
      const isAbort = e.name === 'AbortError' || 
                      e.message === 'USER_ABORTED' || 
                      e.message?.toLowerCase().includes('abort') || 
                      controller.signal.aborted;
      if (isAbort) {
        updateActiveProject(prev => {
          const list = prev.characters.map(c => {
            if (c.id === charId) {
              return { 
                ...c, 
                isGeneratingAvatar: false 
              };
            }
            return c;
          });
          return { characters: list };
        });
        return;
      }
      showToast(`角色設計圖生成失敗：${e.message || "與繪圖伺服器連接時發生錯誤"}`, "error");
      const fallbackUrl = "https://images.unsplash.com/photo-1535713875002-d1d0cf377fde?auto=format&fit=crop&w=600&q=80";
      updateActiveProject(prev => {
        const list = prev.characters.map(c => {
          if (c.id === charId) {
            return { 
              ...c, 
              avatarUrl: fallbackUrl,
              avatarUrls: [fallbackUrl],
              isGeneratingAvatar: false 
            };
          }
          return c;
        });
        return { characters: list };
      });
    } finally {
      if (abortControllersRef.current[charId] === controller) {
        delete abortControllersRef.current[charId];
      }
    }
  };

  const handleStopGenerateAvatar = (charId: string) => {
    if (abortControllersRef.current[charId]) {
      console.log(`[Toonflow] Stopping character generation ${charId}...`);
      abortControllersRef.current[charId].abort(new Error("USER_ABORTED"));
      delete abortControllersRef.current[charId];
    }
    if (activeProject) {
      const updatedChars = activeProject.characters.map(c => {
        if (c.id === charId) return { ...c, isGeneratingAvatar: false };
        return c;
      });
      updateActiveProject({ characters: updatedChars });
    }
  };

  // Simulated 3D Camera / Pan playback loop trigger
  const triggerSimulation = (scene: Scene) => {
    setSelectedSceneForSimulation(scene);
    setIsPlayingSimulation(true);
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-sans flex flex-col selection:bg-pink-500 selection:text-white overflow-x-hidden">
      {/* Toast Notification Banner */}
      <AnimatePresence>
        {toast && (
          <motion.div
            initial={{ opacity: 0, y: -20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -20, scale: 0.95 }}
            className={`fixed top-4 right-4 z-[9999] p-4 rounded-xl shadow-2xl border flex items-center space-x-3 backdrop-blur-md max-w-sm ${
              toast.type === "success" 
                ? "bg-emerald-950/95 border-emerald-500/30 text-emerald-200" 
                : toast.type === "error"
                  ? "bg-red-950/95 border-red-500/30 text-red-200"
                  : "bg-indigo-950/95 border-indigo-500/30 text-indigo-200"
            }`}
          >
            {toast.type === "success" ? (
              <CheckCircle className="w-5 h-5 text-emerald-400 shrink-0" />
            ) : toast.type === "error" ? (
              <AlertCircle className="w-5 h-5 text-red-400 shrink-0" />
            ) : (
              <Info className="w-5 h-5 text-indigo-400 shrink-0" />
            )}
            <div className="flex-1 text-xs font-medium leading-relaxed">
              {toast.message}
            </div>
            <button 
              onClick={() => setToast(null)}
              className="text-slate-400 hover:text-slate-200 cursor-pointer p-0.5"
            >
              <X className="w-4 h-4" />
            </button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Immersive background glow orbs */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden opacity-30 z-0">
        <div className="absolute -top-40 -left-40 w-[500px] h-[500px] rounded-full bg-indigo-600 blur-3xl animate-pulse" style={{ animationDuration: "12s" }} />
        <div className="absolute top-1/2 right-10 w-[450px] h-[450px] rounded-full bg-pink-600 blur-3xl animate-pulse" style={{ animationDuration: "18s" }} />
        <div className="absolute bottom-10 left-1/3 w-[400px] h-[400px] rounded-full bg-cyan-600 blur-3xl animate-pulse" style={{ animationDuration: "15s" }} />
      </div>

      {/* Main Header */}
      <header className="relative z-10 border-b border-slate-800 bg-slate-950/80 backdrop-blur-md px-6 py-4 flex items-center justify-between">
        <div className="flex items-center space-x-3">
          <div 
            onClick={() => setActiveProjectId(null)}
            className="bg-gradient-to-tr from-pink-600 to-indigo-600 p-2.5 rounded-xl shadow-lg shadow-pink-600/20 cursor-pointer hover:opacity-90 active:scale-95 transition"
          >
            <Film className="w-5 h-5 text-white animate-pulse" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h1 className="font-display text-xl font-bold tracking-tight text-white">
                Toonflow Platform
              </h1>
              <span className="text-[10px] bg-gradient-to-r from-pink-500/20 to-indigo-500/20 text-pink-400 font-mono px-2 py-0.5 rounded-full border border-pink-500/30">
                Remix V2.1
              </span>
            </div>
            <p className="text-xs text-slate-400">Multi-Scene Cinematic Script & Video Production Lab</p>
          </div>
        </div>

        {/* Global actions and Settings */}
        <div className="flex items-center space-x-3">
          {activeProjectId && (
            <button
              onClick={() => setActiveProjectId(null)}
              className="text-xs text-slate-400 hover:text-slate-200 bg-slate-900 hover:bg-slate-850 px-3 py-1.5 rounded-lg border border-slate-800 transition flex items-center gap-1"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
              <span>返回大廳</span>
            </button>
          )}

          <div className="flex items-center space-x-1.5 bg-slate-900/90 border border-slate-800 px-3 py-1.5 rounded-lg text-xs">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
            <span className="text-slate-300 font-medium font-mono text-[11px]">guest_local_user</span>
            <span className="bg-pink-500/10 text-pink-400 text-[9px] px-1.5 py-0.5 rounded border border-pink-500/20 font-bold uppercase">Local Mode</span>
          </div>

          <button
            onClick={() => setIsSettingsOpen(true)}
            className="p-2 bg-slate-900 hover:bg-slate-800 border border-slate-800 rounded-lg text-slate-300 hover:text-white transition shadow-sm cursor-pointer"
            title="Open Config Settings"
          >
            <Settings className="w-4 h-4" />
          </button>
        </div>
      </header>

      {/* Primary views container */}
      <main className="relative z-10 flex-1 max-w-7xl w-full mx-auto p-6 flex flex-col">
        
        {/* ================= VIEW 1: DASHBOARD ================= */}
        {activeProjectId === null || !activeProject ? (
          <motion.div 
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-8 flex-1 flex flex-col justify-center max-w-4xl w-full mx-auto py-12"
          >
            {/* Beautiful branding hero section */}
            <div className="text-center space-y-3 max-w-2xl mx-auto mb-4">
              <div className="inline-flex p-3 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 text-indigo-400 mb-2">
                <Sparkles className="w-8 h-8" />
              </div>
              <h2 className="font-display font-extrabold text-3xl md:text-4xl text-white tracking-tight bg-gradient-to-r from-white via-slate-200 to-slate-400 bg-clip-text text-transparent">
                Toonflow Dashboard
              </h2>
              <p className="text-slate-400 text-sm leading-relaxed">
                Welcome back. Ready to bring your ideas to life? Manage multiple narrative projects, split stories with Gemini AI, configure video engines, and export cinematic masterpieces.
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 items-start">
              {/* Left Column: Recent project list */}
              <div className="bg-slate-900/60 border border-slate-800/80 rounded-2xl p-6 shadow-xl backdrop-blur-md space-y-4">
                <h3 className="text-sm font-semibold text-slate-300 uppercase tracking-wider flex items-center justify-between">
                  <span>Recent Projects (專案管理)</span>
                  <span className="text-xs text-slate-500 font-mono">Count: {projects.length}</span>
                </h3>

                <div className="space-y-3 max-h-[300px] overflow-y-auto pr-1">
                  {projects.map(proj => (
                    <div
                      key={proj.id}
                      onClick={() => {
                        setActiveProjectId(proj.id);
                        setActiveTab("scenes");
                      }}
                      className="group bg-slate-950/80 hover:bg-slate-900 border border-slate-800/80 hover:border-indigo-500/50 p-4 rounded-xl flex items-center justify-between transition-all duration-300 cursor-pointer hover:-translate-y-0.5"
                    >
                      <div className="space-y-1">
                        <h4 className="font-bold text-slate-200 group-hover:text-indigo-400 transition text-sm">
                          {proj.name}
                        </h4>
                        <p className="text-[11px] text-slate-500 flex items-center gap-2">
                          <span>Created: {proj.createdAt}</span>
                          <span>•</span>
                          <span className="text-indigo-400">{proj.scenes.length} Scenes</span>
                        </p>
                      </div>

                      <div className="flex items-center space-x-2">
                        <button
                          onClick={(e) => handleDeleteProject(proj.id, e)}
                          className="p-1.5 bg-slate-900 hover:bg-red-950 text-slate-500 hover:text-red-400 border border-slate-850 rounded-lg transition"
                          title="Delete Project"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  ))}
                  {projects.length === 0 && (
                    <div className="text-center p-8 border border-dashed border-slate-800 rounded-xl text-slate-600 text-xs">
                      No projects available. Create a new animation project to begin.
                    </div>
                  )}
                </div>
              </div>

              {/* Right Column: Create new project */}
              <div className="bg-slate-900/60 border border-slate-800/80 rounded-2xl p-6 shadow-xl backdrop-blur-md space-y-5">
                <div className="space-y-1">
                  <h3 className="font-display font-bold text-lg text-white">Create New</h3>
                  <p className="text-xs text-slate-400">Start a fresh animations storyboard project from scratch.</p>
                </div>

                <form onSubmit={handleCreateProject} className="space-y-4">
                  <div className="space-y-2">
                    <label className="text-xs text-slate-400 font-medium">Project Name (專案名稱)</label>
                    <input
                      type="text"
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-sm text-slate-200 focus:outline-none focus:border-indigo-500 transition placeholder:text-slate-600"
                      placeholder="輸入新專案名稱..."
                      value={newProjectName}
                      onChange={(e) => setNewProjectName(e.target.value)}
                    />
                  </div>
                  <button
                    type="submit"
                    className="w-full py-3 bg-indigo-600 hover:bg-indigo-500 text-white font-bold rounded-xl text-xs transition shadow-lg shadow-indigo-600/10 flex items-center justify-center gap-1 cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                    <span>創建新專案 (Create Project)</span>
                  </button>
                </form>
              </div>
            </div>
          </motion.div>
        ) : (
          // ================= VIEW 2: ACTIVE WORKSPACE =================
          <div className="flex-1 grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
            
            {/* Left Sidebar: Workspace Info & Vertical Tabs Stack */}
            <div className="lg:col-span-3 space-y-6">
              <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-6 shadow-xl backdrop-blur-md space-y-6">
                <div className="space-y-2">
                  <p className="text-[10px] text-pink-500 font-mono tracking-wider uppercase font-extrabold">Active Workspace</p>
                  <h2 className="font-display font-black text-2xl text-white tracking-tight leading-none">
                    {activeProject.name}
                  </h2>
                  <p className="text-[10px] text-slate-500 font-mono">
                    Created: {activeProject.createdAt}
                  </p>
                </div>

                {/* Stacked Vertical Tab Switcher */}
                <div className="flex flex-col gap-2.5 pt-2">
                  <button
                    onClick={() => setActiveTab("novel")}
                    className={`w-full py-3.5 px-4 rounded-xl text-xs font-bold transition flex items-center justify-between gap-1.5 cursor-pointer border ${
                      activeTab === "novel"
                        ? "bg-gradient-to-r from-indigo-600 to-indigo-800 text-white border-indigo-500 shadow-lg shadow-indigo-600/20"
                        : "bg-slate-950/60 text-slate-400 hover:text-slate-200 border-slate-850 hover:border-slate-800"
                    }`}
                  >
                    <span className="flex items-center gap-2">
                      <BookOpen className="w-4 h-4" />
                      <span>原著小說 📖</span>
                    </span>
                  </button>

                  <button
                    onClick={() => setActiveTab("characters")}
                    className={`w-full py-3.5 px-4 rounded-xl text-xs font-bold transition flex items-center justify-between gap-1.5 cursor-pointer border ${
                      activeTab === "characters"
                        ? "bg-gradient-to-r from-pink-600 to-indigo-600 text-white border-pink-500 shadow-lg shadow-pink-600/20"
                        : "bg-slate-950/60 text-slate-400 hover:text-slate-200 border-slate-850 hover:border-slate-800"
                    }`}
                  >
                    <span className="flex items-center gap-2">
                      <Users className="w-4 h-4 text-pink-400" />
                      <span>角色一致性 👥</span>
                    </span>
                  </button>

                  <button
                    onClick={() => setActiveTab("scenes")}
                    className={`w-full py-3.5 px-4 rounded-xl text-xs font-bold transition flex items-center justify-between gap-1.5 cursor-pointer border ${
                      activeTab === "scenes"
                        ? "bg-gradient-to-r from-cyan-600 to-blue-600 text-white border-cyan-500 shadow-lg shadow-cyan-600/20"
                        : "bg-slate-950/60 text-slate-400 hover:text-slate-200 border-slate-850 hover:border-slate-800"
                    }`}
                  >
                    <span className="flex items-center gap-2">
                      <Layers className="w-4 h-4 text-indigo-400" />
                      <span>AI 分鏡劇本 ⚡</span>
                    </span>
                  </button>

                  <button
                    onClick={() => setActiveTab("scenes_ext")}
                    className={`w-full py-3.5 px-4 rounded-xl text-xs font-bold transition flex items-center justify-between gap-1.5 cursor-pointer border ${
                      activeTab === "scenes_ext"
                        ? "bg-gradient-to-r from-emerald-600 to-teal-600 text-white border-emerald-500 shadow-lg shadow-emerald-600/20"
                        : "bg-slate-950/60 text-slate-400 hover:text-slate-200 border-slate-850 hover:border-slate-800"
                    }`}
                  >
                    <span className="flex items-center gap-2">
                      <Film className="w-4 h-4 text-emerald-400" />
                      <span>AI 分鏡劇本延長 🧩</span>
                    </span>
                  </button>

                  <button
                    onClick={() => setActiveTab("scenes_keyframes")}
                    className={`w-full py-3.5 px-4 rounded-xl text-xs font-bold transition flex items-center justify-between gap-1.5 cursor-pointer border ${
                      activeTab === "scenes_keyframes"
                        ? "bg-gradient-to-r from-purple-600 to-indigo-600 text-white border-purple-500 shadow-lg shadow-purple-600/20"
                        : "bg-slate-950/60 text-slate-400 hover:text-slate-200 border-slate-850 hover:border-slate-800"
                    }`}
                  >
                    <span className="flex items-center gap-2">
                      <Video className="w-4 h-4 text-purple-400" />
                      <span>AI 分鏡劇本首尾幀 🎬</span>
                    </span>
                  </button>
                </div>

                {/* Export Project Script Section */}
                <div className="pt-5 border-t border-slate-800/80 space-y-3">
                  <div className="flex items-center justify-between">
                    <p className="text-[10px] text-indigo-400 font-mono tracking-wider uppercase font-bold">劇本匯出與離線備份</p>
                    <span className="text-[9px] text-slate-500 font-mono">Export v1.1</span>
                  </div>
                  <div className="grid grid-cols-1 gap-2">
                    <button
                      onClick={handleExportCSV}
                      className="w-full py-2.5 px-3 bg-slate-950/80 hover:bg-slate-900 border border-slate-850 hover:border-indigo-500/50 text-slate-300 hover:text-white text-xs font-bold rounded-xl transition-all flex items-center justify-center gap-2 cursor-pointer shadow-lg hover:shadow-indigo-500/5"
                      title="匯出為標準 CSV 逗號分隔值檔案，適用於 Excel / 試算表軟體"
                    >
                      <Download className="w-4 h-4 text-indigo-400" />
                      <span>匯出 CSV 劇本資料</span>
                    </button>
                    <button
                      onClick={() => setIsPrintModalOpen(true)}
                      className="w-full py-2.5 px-3 bg-slate-950/80 hover:bg-slate-900 border border-slate-850 hover:border-pink-500/50 text-slate-300 hover:text-white text-xs font-bold rounded-xl transition-all flex items-center justify-center gap-2 cursor-pointer shadow-lg hover:shadow-pink-500/5"
                      title="開啟導演劇本列印預覽，可直接另存為 PDF 檔案"
                    >
                      <Printer className="w-4 h-4 text-pink-400 animate-pulse" />
                      <span>列印劇本與匯出 PDF</span>
                    </button>
                  </div>
                </div>

              </div>
            </div>

            {/* Right Column: Tab Content */}
            <div className="lg:col-span-9 space-y-6">
              
              {/* ============ TAB: ORIGINAL NOVEL ============ */}
              {activeTab === "novel" && (
                <div className="w-full space-y-6">
                  <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-6 shadow-xl backdrop-blur-md space-y-4">
                    <h3 className="font-display font-bold text-lg text-white flex items-center gap-2">
                      <BookOpen className="w-5 h-5 text-indigo-400" />
                      原著小說劇本輸入 (Original Novel Novel text area)
                    </h3>
                    <p className="text-xs text-slate-400">
                      貼上您要進行分鏡的小說段落。接下來，一條龍 AI 拆解引擎將會自動為您分析段落，識別出場角色，提取精彩台詞對白，並智慧翻譯生成精美的 3D English Storyboard 繪圖提示詞！
                    </p>

                    {/* Agent Selector for Novel Generation */}
                    <div className="bg-slate-950/40 border border-slate-800 rounded-xl p-4 space-y-3">
                      <div className="flex items-center justify-between">
                        <label className="text-xs font-semibold text-slate-300 flex items-center gap-1.5">
                          <Users className="w-4 h-4 text-indigo-400" />
                          選擇參與創作的 Agent (多選時將自動進行組內協調討論)：
                        </label>
                        <button
                          onClick={() => {
                            if (selectedNovelAgents.length === 3) {
                              setSelectedNovelAgents([]);
                            } else {
                              setSelectedNovelAgents(['gemini', 'agnes', 'mistral']);
                            }
                          }}
                          className="text-[10px] bg-slate-800 hover:bg-slate-700 text-slate-300 px-2 py-0.5 rounded transition cursor-pointer"
                        >
                          {selectedNovelAgents.length === 3 ? "全部取消" : "全選"}
                        </button>
                      </div>
                      <div className="grid grid-cols-3 gap-2">
                        {[
                          { id: 'gemini' as const, name: 'Gemini', color: 'border-indigo-500/30 text-indigo-200 bg-indigo-950/20', activeColor: 'border-indigo-500 bg-indigo-950/50 text-indigo-100 ring-1 ring-indigo-500/30' },
                          { id: 'agnes' as const, name: 'Agnes', color: 'border-pink-500/30 text-pink-200 bg-pink-950/20', activeColor: 'border-pink-500 bg-pink-950/50 text-pink-100 ring-1 ring-pink-500/30' },
                          { id: 'mistral' as const, name: 'Agent3 (Mistral)', color: 'border-blue-500/30 text-blue-200 bg-blue-950/20', activeColor: 'border-blue-500 bg-blue-950/50 text-blue-100 ring-1 ring-blue-500/30' }
                        ].map((agent) => {
                          const isSelected = selectedNovelAgents.includes(agent.id);
                          return (
                            <button
                              key={agent.id}
                              onClick={() => {
                                if (isSelected) {
                                  setSelectedNovelAgents(selectedNovelAgents.filter(a => a !== agent.id));
                                } else {
                                  setSelectedNovelAgents([...selectedNovelAgents, agent.id]);
                                }
                              }}
                              className={`py-2 px-3 border rounded-lg text-xs font-medium transition flex items-center justify-center gap-2 cursor-pointer ${
                                isSelected ? agent.activeColor : `${agent.color} hover:bg-slate-800/40`
                              }`}
                            >
                              <div className={`w-2 h-2 rounded-full ${isSelected ? 'bg-current animate-pulse' : 'bg-slate-600'}`} />
                              {agent.name}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-2 mb-4">
                      <button
                        onClick={() => setShowIdeaInput(!showIdeaInput)}
                        className="py-2 px-4 bg-indigo-900/40 hover:bg-indigo-800/60 text-indigo-300 font-medium rounded-lg text-[11px] transition border border-indigo-700/50 flex items-center gap-2 cursor-pointer"
                      >
                        <Wand2 className="w-3.5 h-3.5" />
                        <span>我有想法，AI 幫我寫</span>
                      </button>
                      <button
                        onClick={() => handleGenerateNovel(true)}
                        disabled={isGeneratingNovel || selectedNovelAgents.length === 0}
                        className="py-2 px-4 bg-slate-800 hover:bg-slate-700 text-slate-300 font-medium rounded-lg text-[11px] transition border border-slate-700 flex items-center gap-2 cursor-pointer disabled:opacity-50"
                      >
                        {isGeneratingNovel && !showIdeaInput ? (
                          <RefreshCw className="w-3.5 h-3.5 animate-spin text-indigo-400" />
                        ) : (
                          <RefreshCw className="w-3.5 h-3.5 text-indigo-400" />
                        )}
                        <span>
                          {isGeneratingNovel && !showIdeaInput
                            ? (selectedNovelAgents.length > 1 ? "AI 討論與隨機創作中..." : "隨機故事生成中...")
                            : (selectedNovelAgents.length > 1 ? "全部 Agent 共同創作隨機故事" : "隨機故事生成")}
                        </span>
                      </button>
                    </div>

                    <AnimatePresence>
                      {showIdeaInput && (
                        <motion.div
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: "auto" }}
                          exit={{ opacity: 0, height: 0 }}
                          className="overflow-hidden mb-4"
                        >
                          <div className="bg-indigo-950/30 border border-indigo-900/50 rounded-xl p-4 space-y-3">
                            <label className="text-[11px] font-bold text-indigo-300 block">請輸入您的靈感或想法：</label>
                            <textarea
                              className="w-full min-h-[80px] bg-slate-950/80 border border-indigo-900/50 rounded-lg p-3 text-sm text-slate-200 placeholder-slate-600 focus:outline-none focus:ring-1 focus:ring-indigo-500 leading-relaxed font-sans"
                              placeholder="例如：一個賽步龐克城市的偵探，發現了一隻會說話的流浪貓..."
                              value={novelIdea}
                              onChange={(e) => setNovelIdea(e.target.value)}
                            />
                            <div className="flex justify-end gap-2">
                              <button
                                onClick={() => handleGenerateNovel(false)}
                                disabled={isGeneratingNovel || !novelIdea.trim() || selectedNovelAgents.length === 0}
                                className="py-2 px-5 bg-gradient-to-r from-indigo-600 to-pink-600 hover:from-indigo-500 hover:to-pink-500 text-white font-medium rounded-lg text-xs transition shadow shadow-indigo-600/20 flex items-center gap-2 cursor-pointer disabled:opacity-50"
                              >
                                {isGeneratingNovel ? (
                                  <RefreshCw className="w-4 h-4 animate-spin" />
                                ) : (
                                  <Sparkles className="w-4 h-4" />
                                )}
                                <span>
                                  {isGeneratingNovel 
                                    ? (selectedNovelAgents.length > 1 ? "AI 群腦激盪創作中..." : "故事生成中...") 
                                    : (selectedNovelAgents.length > 1 ? "全部 Agent 激盪創作" : "開始 AI 生成")}
                                </span>
                              </button>
                            </div>
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>

                    <textarea
                      className="w-full min-h-[250px] bg-slate-950/80 border border-slate-800 rounded-xl p-4 text-sm text-slate-100 placeholder-slate-600 focus:outline-none focus:ring-2 focus:ring-pink-500/50 leading-relaxed font-sans"
                      placeholder="在此貼上您的小說或劇本文字..."
                      value={activeProject.novelText}
                      onChange={(e) => updateActiveProject({ novelText: e.target.value })}
                    />

                    {/* Chatbot Interface */}
                    <div className="bg-slate-950/50 border border-slate-800 rounded-xl p-4 flex flex-col gap-4">
                      <div className="flex items-center gap-2 mb-2">
                        <MessageSquare className="w-4 h-4 text-indigo-400" />
                        <h4 className="text-sm font-medium text-slate-200">AI 劇本助理</h4>
                      </div>
                      
                      <div className="flex flex-col gap-3 max-h-[300px] overflow-y-auto pr-2 custom-scrollbar">
                        {chatMessages.length === 0 ? (
                          <div className="text-center text-slate-500 text-xs py-4">
                            需要修改劇本嗎？告訴 AI 你的想法，它可以幫你擴寫、精簡或改寫內容。
                          </div>
                        ) : (
                          chatMessages.map((msg, idx) => (
                            <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                              <div className={`max-w-[85%] rounded-2xl p-3 text-sm ${
                                msg.role === 'user' 
                                  ? 'bg-indigo-600 text-white rounded-tr-none' 
                                  : msg.agent === 'agnes' 
                                    ? 'bg-pink-900/40 border border-pink-800/50 text-pink-100 rounded-tl-none'
                                    : msg.agent === 'mistral'
                                      ? 'bg-blue-900/40 border border-blue-800/50 text-blue-100 rounded-tl-none'
                                      : msg.agent === 'all'
                                        ? 'bg-purple-900/40 border border-purple-800/50 text-purple-100 rounded-tl-none'
                                        : 'bg-slate-800 text-slate-200 rounded-tl-none'
                              }`}>
                                {msg.role === 'ai' && (
                                  <div className="text-[10px] font-bold mb-1 opacity-80 uppercase flex items-center gap-1">
                                    <span className={`w-1.5 h-1.5 rounded-full ${
                                      msg.agent === 'agnes' 
                                        ? 'bg-pink-400' 
                                        : msg.agent === 'mistral'
                                          ? 'bg-blue-400'
                                          : msg.agent === 'all'
                                            ? 'bg-purple-400 animate-pulse'
                                            : 'bg-indigo-400'
                                    }`} />
                                    {msg.agent === 'agnes' ? 'Agnes' : msg.agent === 'mistral' ? 'Agent3 (Mistral)' : msg.agent === 'all' ? '全部 Agent 討論整合' : 'Gemini'}
                                  </div>
                                )}
                                <div className="whitespace-pre-wrap leading-relaxed">{msg.content}</div>
                              </div>
                            </div>
                          ))
                        )}
                        {isChatting && (
                          <div className="flex justify-start">
                            <div className="bg-slate-800 rounded-2xl rounded-tl-none p-3 text-sm text-slate-400 flex items-center gap-2">
                              <RefreshCw className="w-4 h-4 animate-spin" /> AI 思考中...
                            </div>
                          </div>
                        )}
                      </div>

                      <div className="flex flex-col gap-3 mt-2">
                        {/* Selector for Chatbot Agents */}
                        <div className="bg-slate-900/60 border border-slate-800/80 rounded-lg p-3 space-y-2">
                          <div className="flex items-center justify-between text-[11px] font-semibold text-slate-400">
                            <span className="flex items-center gap-1">
                              <MessageSquare className="w-3.5 h-3.5 text-pink-400" />
                              參與本次討論修改的 Agent (多選將啟動協調與合意機制)：
                            </span>
                            <button
                              onClick={() => {
                                if (selectedChatAgents.length === 3) {
                                  setSelectedChatAgents([]);
                                } else {
                                  setSelectedChatAgents(['gemini', 'agnes', 'mistral']);
                                }
                              }}
                              className="text-[10px] bg-slate-800 hover:bg-slate-700 text-slate-400 px-1.5 py-0.5 rounded cursor-pointer"
                            >
                              {selectedChatAgents.length === 3 ? "全部取消" : "全選"}
                            </button>
                          </div>
                          <div className="flex flex-wrap gap-1.5">
                            {[
                              { id: 'gemini' as const, name: 'Gemini', color: 'border-indigo-500/20 text-indigo-300 bg-indigo-950/10', activeColor: 'border-indigo-500 bg-indigo-950/30 text-indigo-200 ring-1 ring-indigo-500/20' },
                              { id: 'agnes' as const, name: 'Agnes', color: 'border-pink-500/20 text-pink-300 bg-pink-950/10', activeColor: 'border-pink-500 bg-pink-950/30 text-pink-200 ring-1 ring-pink-500/20' },
                              { id: 'mistral' as const, name: 'Agent3 (Mistral)', color: 'border-blue-500/20 text-blue-300 bg-blue-950/10', activeColor: 'border-blue-500 bg-blue-950/30 text-blue-200 ring-1 ring-blue-500/20' }
                            ].map((agent) => {
                              const isSelected = selectedChatAgents.includes(agent.id);
                              return (
                                <button
                                  key={agent.id}
                                  onClick={() => {
                                    if (isSelected) {
                                      setSelectedChatAgents(selectedChatAgents.filter(a => a !== agent.id));
                                    } else {
                                      setSelectedChatAgents([...selectedChatAgents, agent.id]);
                                    }
                                  }}
                                  className={`py-1 px-2.5 border rounded-md text-[10px] font-medium transition flex items-center gap-1.5 cursor-pointer ${
                                    isSelected ? agent.activeColor : `${agent.color} hover:bg-slate-800/40`
                                  }`}
                                >
                                  <div className={`w-1.5 h-1.5 rounded-full ${isSelected ? 'bg-current animate-pulse' : 'bg-slate-600'}`} />
                                  {agent.name}
                                </button>
                              );
                            })}
                          </div>
                        </div>

                        <textarea
                          id="chat-input"
                          className="w-full min-h-[60px] bg-slate-900 border border-slate-700 rounded-lg p-3 text-sm text-slate-200 placeholder-slate-500 focus:outline-none focus:ring-1 focus:ring-indigo-500 resize-none font-sans"
                          placeholder="輸入你的修改需求（例如：請幫我把結局改得更溫馨，或加入一段精采對話）..."
                          value={chatInput}
                          onChange={(e) => setChatInput(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === 'Enter' && !e.shiftKey) {
                              e.preventDefault();
                              if (chatInput.trim() && !isChatting && selectedChatAgents.length > 0) {
                                handleChatNovel(selectedChatAgents);
                              }
                            }
                          }}
                        />
                        <div className="flex justify-end">
                          <button
                            onClick={() => handleChatNovel(selectedChatAgents)}
                            disabled={isChatting || !chatInput.trim() || selectedChatAgents.length === 0}
                            className="py-2 px-5 bg-gradient-to-r from-indigo-600 to-pink-600 hover:from-indigo-500 hover:to-pink-500 text-white font-medium rounded-lg text-xs transition shadow flex items-center gap-2 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
                          >
                            {isChatting ? (
                              <>
                                <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                                <span>AI 討論修改中...</span>
                              </>
                            ) : (
                              <>
                                <Sparkles className="w-3.5 h-3.5" />
                                <span>
                                  {selectedChatAgents.length === 3
                                    ? "與全部 Agent 共同討論修改"
                                    : selectedChatAgents.length > 1
                                      ? "啟動選定 Agent 群腦協調討論"
                                      : selectedChatAgents.length === 1
                                        ? `與 ${selectedChatAgents[0] === 'gemini' ? 'Gemini' : selectedChatAgents[0] === 'agnes' ? 'Agnes' : 'Agent3'} 進行討論修改`
                                        : "請選擇 Agent"}
                                </span>
                              </>
                            )}
                          </button>
                        </div>
                      </div>
                    </div>

                    <div className="flex justify-end gap-2">
                      <button
                        onClick={() => setActiveTab("characters")}
                        className="py-3.5 px-6 bg-slate-800 hover:bg-slate-700 text-white font-medium rounded-xl text-xs transition border border-slate-700 flex items-center gap-2 cursor-pointer"
                      >
                        <Users className="w-4 h-4" />
                        <span>前往角色設定</span>
                      </button>
                      <button
                        onClick={handleAISplitNovel}
                        disabled={isDisassembling || !activeProject.novelText.trim()}
                        className="py-3.5 px-6 bg-gradient-to-r from-pink-600 to-indigo-600 hover:from-pink-500 hover:to-indigo-500 text-white font-medium rounded-xl text-xs transition shadow-lg shadow-pink-600/10 flex items-center gap-2 cursor-pointer disabled:opacity-55"
                      >
                        {isDisassembling ? (
                          <>
                            <RefreshCw className="w-4 h-4 animate-spin" />
                            <span>AI 智能劇本拆解分析中...</span>
                          </>
                        ) : (
                          <>
                            <Sparkles className="w-4 h-4 text-pink-200" />
                            <span>+ 一鍵 AI 拆解分鏡</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                </div>
              )}

              {/* ============ TAB: CHARACTERS ============ */}
              {activeTab === "characters" && (
                <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-6 shadow-xl backdrop-blur-md space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="space-y-1">
                      <h3 className="font-display font-black text-xl text-white flex items-center gap-2">
                        <Users className="w-5 h-5 text-pink-500 animate-pulse" />
                        故事角色與一致性設定 (Character Consistency)
                      </h3>
                      <p className="text-xs text-slate-400">
                        在此設定您的故事主角，產生專屬的主角相片，並在後續的分鏡繪圖中獲得高度一致性的主角臉部與外表特徵。
                      </p>
                    </div>
                    <button
                      onClick={handleAddCharacter}
                      className="py-2.5 px-4 bg-gradient-to-r from-pink-600 to-indigo-600 hover:from-pink-500 hover:to-indigo-500 text-white text-xs font-semibold rounded-xl transition shadow flex items-center gap-1.5 cursor-pointer relative z-50 pointer-events-auto shrink-0"
                    >
                      <Plus className="w-4 h-4" />
                      <span>新增自定義角色</span>
                    </button>
                  </div>
                  
                  <div className="grid grid-cols-1 xl:grid-cols-12 gap-6 pt-2 items-start">
                    {/* Left side: Project characters */}
                    <div className="xl:col-span-8 space-y-6">
                      {activeProject.characters.length === 0 ? (
                        <div className="text-center p-12 border border-dashed border-slate-800 rounded-2xl text-slate-500 text-xs bg-slate-950/20">
                          暫無角色。請在左側「原著小說」點擊「一鍵 AI 拆解分鏡」自動提取，或點擊上方「新增自定義角色」手動建立！
                        </div>
                      ) : (
                        <div className="grid grid-cols-1 gap-6">
                          {activeProject.characters.map(char => (
                            <div 
                              key={char.id}
                              className="bg-slate-950/70 border border-slate-850 rounded-2xl p-6 flex flex-col space-y-4 shadow-xl backdrop-blur-md relative group hover:border-slate-800 transition-colors"
                            >
                              <button
                                onClick={() => handleDeleteChar(char.id)}
                                className="absolute top-4 right-4 p-2 bg-slate-900 hover:bg-red-950/60 border border-slate-800 rounded-xl text-slate-500 hover:text-red-400 opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer z-20"
                                title="Delete Character"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>

                              <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
                                {/* Avatar Display & Generator on the Left */}
                                <div className="md:col-span-4 flex flex-col items-center space-y-4">
                                  <div className="text-[10px] font-mono text-indigo-400 font-bold tracking-wider uppercase block bg-slate-950/80 px-2.5 py-1 border border-slate-850 rounded-full text-center w-full">
                                    🎨 一致性三視角設計圖 (Gemini Image AI)
                                  </div>
                                  
                                  {/* Single Multi-angle Canvas Sheet */}
                                  <div className="relative w-full aspect-[4/3] rounded-xl overflow-hidden bg-slate-900 border border-slate-800 flex items-center justify-center shadow shadow-indigo-950/50 group-avatar group">
                                    {char.avatarUrl ? (
                                      <img src={char.avatarUrl} alt={`${char.name} Character Sheet`} className="w-full h-full object-cover transition duration-300 group-hover:scale-105" referrerPolicy="no-referrer" />
                                    ) : char.isGeneratingAvatar ? (
                                      <div className="flex flex-col items-center space-y-3 text-indigo-400">
                                        <RefreshCw className="w-8 h-8 animate-spin" />
                                        <span className="text-[10px] font-mono">正在調用 AI 繪製三視角插圖...</span>
                                        <button
                                          onClick={() => handleStopGenerateAvatar(char.id)}
                                          className="px-4 py-1.5 bg-red-600/95 hover:bg-red-500 text-white text-[10px] font-bold rounded-lg transition shadow flex items-center gap-1 cursor-pointer z-30"
                                        >
                                          <StopCircle className="w-3.5 h-3.5" />
                                          <span>停止繪圖</span>
                                        </button>
                                      </div>
                                    ) : (
                                      <div className="flex flex-col items-center space-y-1.5 text-slate-600">
                                        <User className="w-10 h-10" />
                                        <span className="text-[10px]">無主角相片 (採用 Gemini AI)</span>
                                      </div>
                                    )}
                                  </div>

                                  <div className="grid grid-cols-2 gap-2 w-full mt-2">
                                    <button
                                      onClick={() => handleGenerateAvatar(char.id, 'nanobanana')}
                                      className="w-full py-1.5 bg-slate-900 hover:bg-slate-800 text-slate-300 text-[9px] font-bold rounded-lg border border-slate-800 hover:border-slate-600 transition-all flex flex-col items-center justify-center gap-1 cursor-pointer relative z-20"
                                      title="Nano Banana 高速免金鑰，完美生成"
                                    >
                                      {char.isGeneratingAvatar ? <RefreshCw className="w-3 h-3 animate-spin" /> : <Sparkles className="w-3 h-3 text-yellow-400" />}
                                      <span>Nano Banana</span>
                                    </button>
                                    <button
                                      onClick={() => handleGenerateAvatar(char.id, 'gemini')}
                                      className="w-full py-1.5 bg-indigo-950 hover:bg-indigo-900 text-indigo-200 text-[9px] font-bold rounded-lg border border-indigo-900 hover:border-indigo-700 transition-all flex flex-col items-center justify-center gap-1 cursor-pointer relative z-20"
                                    >
                                      {char.isGeneratingAvatar ? <RefreshCw className="w-3 h-3 animate-spin" /> : <Sparkles className="w-3 h-3 text-indigo-400" />}
                                      <span>Gemini AI</span>
                                    </button>
                                    <button
                                      onClick={() => handleGenerateAvatar(char.id, 'agnes')}
                                      className="w-full py-1.5 bg-pink-950 hover:bg-pink-900 text-pink-200 text-[9px] font-bold rounded-lg border border-pink-900 hover:border-pink-700 transition-all flex flex-col items-center justify-center gap-1 cursor-pointer relative z-20"
                                    >
                                      {char.isGeneratingAvatar ? <RefreshCw className="w-3 h-3 animate-spin" /> : <Sparkles className="w-3 h-3 text-pink-400" />}
                                      <span>Agnes AI</span>
                                    </button>
                                    <label className="w-full py-1.5 bg-emerald-950/60 hover:bg-emerald-900 text-emerald-300 text-[9px] font-bold rounded-lg border border-emerald-900/50 hover:border-emerald-700 transition-all flex flex-col items-center justify-center gap-1 cursor-pointer relative z-20" title="可選擇上傳多張相片作為角色一致性特徵參考">
                                      <Upload className="w-3 h-3 text-emerald-400" />
                                      <span>上傳多張相片</span>
                                      <input type="file" accept="image/*" multiple className="hidden" onChange={(e) => handleUploadAvatar(e, char.id)} />
                                    </label>
                                  </div>

                                  {/* Uploaded Reference Photos Grid */}
                                  {char.uploadedAvatarUrls && char.uploadedAvatarUrls.length > 0 && (
                                    <div className="w-full bg-slate-900/50 border border-slate-800 rounded-xl p-2.5 space-y-1.5 mt-2 relative z-30">
                                      <div className="flex justify-between items-center px-0.5">
                                        <span className="text-[10px] font-mono font-bold text-indigo-400">
                                          📸 參考相片庫 ({char.uploadedAvatarUrls.length} 張)
                                        </span>
                                      </div>
                                      <div className="grid grid-cols-4 gap-1.5 max-h-[140px] overflow-y-auto pr-1">
                                        {char.uploadedAvatarUrls.map((url, idx) => {
                                          const isPrimary = char.uploadedAvatarUrl === url;
                                          return (
                                            <div 
                                              key={idx} 
                                              className={`relative group/ref aspect-square rounded-lg overflow-hidden border cursor-pointer transition-all ${
                                                isPrimary ? 'border-emerald-500 ring-2 ring-emerald-950 scale-[0.98]' : 'border-slate-800 hover:border-slate-600 hover:scale-105'
                                              }`}
                                              onClick={() => {
                                                updateActiveProject(prev => {
                                                  const list = prev.characters.map(c => {
                                                    if (c.id === char.id) {
                                                      return { 
                                                        ...c, 
                                                        uploadedAvatarUrl: url,
                                                        avatarUrl: url
                                                      };
                                                    }
                                                    return c;
                                                  });
                                                  return { characters: list };
                                                });
                                                showToast('已切換主參考相片', 'success');
                                              }}
                                              title={isPrimary ? "目前主要參考相片 (面部特徵核心)" : "點擊設為主要參考"}
                                            >
                                              <img src={url} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                                              
                                              {isPrimary && (
                                                <div className="absolute top-0.5 left-0.5 bg-emerald-600 text-white rounded-full p-0.5 scale-75 z-10" title="主要參考">
                                                  <svg className="w-2.5 h-2.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M5 13l4 4L19 7" />
                                                  </svg>
                                                </div>
                                              )}

                                              <button
                                                type="button"
                                                onClick={(e) => {
                                                  e.stopPropagation();
                                                  handleDeleteUploadedPhoto(char.id, url);
                                                }}
                                                className="absolute top-0.5 right-0.5 bg-red-600 hover:bg-red-500 text-white rounded-full p-0.5 opacity-0 group-hover/ref:opacity-100 transition-opacity cursor-pointer z-25 scale-75"
                                                title="刪除此參考"
                                              >
                                                <svg className="w-2.5 h-2.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                                                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={3} d="M6 18L18 6M6 6l12 12" />
                                                </svg>
                                              </button>
                                            </div>
                                          );
                                        })}
                                      </div>
                                    </div>
                                  )}

                                  {char.isGeneratingAvatar && (
                                    <div className="flex flex-col gap-1.5 items-center justify-center p-2 bg-slate-900/80 rounded-lg border border-red-500/30 animate-pulse mt-2 w-full">
                                      <div className="text-[10px] text-slate-400 font-medium">
                                        主角相片繪製中...
                                      </div>
                                      <div className="flex gap-2 w-full">
                                        <button
                                          onClick={() => handleStopGenerateAvatar(char.id)}
                                          className="flex-1 py-1 bg-red-600/90 hover:bg-red-500 text-white text-[10px] font-bold rounded-md flex items-center justify-center gap-1 transition cursor-pointer z-30"
                                        >
                                          <StopCircle className="w-3 h-3" />
                                          <span>停止</span>
                                        </button>
                                        <button
                                          onClick={() => handleGenerateAvatar(char.id, 'agnes')}
                                          className="flex-1 py-1 bg-pink-700/90 hover:bg-pink-600 text-white text-[10px] font-bold rounded-md flex items-center justify-center gap-1 transition cursor-pointer z-30"
                                        >
                                          <RefreshCw className="w-3 h-3 animate-spin" style={{ animationDuration: '4s' }} />
                                          <span>重繪 (Agnes)</span>
                                        </button>
                                      </div>
                                    </div>
                                  )}
                                </div>

                                {/* Character Details Inputs */}
                                <div className="md:col-span-8 flex flex-col space-y-4 justify-center relative z-20">
                                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                    <div className="space-y-1">
                                      <label className="text-[10px] font-mono text-slate-500 font-bold uppercase block">角色名稱</label>
                                      <input
                                        type="text"
                                        className="w-full bg-slate-900 border border-slate-850 rounded-lg p-2.5 text-xs text-white font-bold focus:outline-none focus:border-indigo-500 transition relative z-20"
                                        value={char.name}
                                        onChange={(e) => handleUpdateChar(char.id, "name", e.target.value)}
                                      />
                                    </div>
                                    <div className="space-y-1">
                                      <label className="text-[10px] font-mono text-slate-500 font-bold uppercase block">身份/職業</label>
                                      <input
                                        type="text"
                                        className="w-full bg-slate-900 border border-slate-850 rounded-lg p-2.5 text-xs text-slate-200 focus:outline-none focus:border-indigo-500 transition relative z-20"
                                        value={char.role || ""}
                                        onChange={(e) => handleUpdateChar(char.id, "role", e.target.value)}
                                        placeholder="例如：高冷總裁"
                                      />
                                    </div>
                                  </div>

                                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                    <div className="space-y-1">
                                      <label className="text-[10px] font-mono text-slate-500 font-bold uppercase block">年齡</label>
                                      <input
                                        type="text"
                                        className="w-full bg-slate-900 border border-slate-850 rounded-lg p-2.5 text-xs text-slate-200 focus:outline-none focus:border-indigo-500 transition relative z-20"
                                        value={char.age || ""}
                                        onChange={(e) => handleUpdateChar(char.id, "age", e.target.value)}
                                        placeholder="例如：25歲"
                                      />
                                    </div>
                                    <div className="space-y-1">
                                      <label className="text-[10px] font-mono text-slate-500 font-bold uppercase block">服裝風格</label>
                                      <input
                                        type="text"
                                        className="w-full bg-slate-900 border border-slate-850 rounded-lg p-2.5 text-xs text-slate-200 focus:outline-none focus:border-indigo-500 transition relative z-20"
                                        value={char.clothing || ""}
                                        onChange={(e) => handleUpdateChar(char.id, "clothing", e.target.value)}
                                        placeholder="例如：黑色西裝"
                                      />
                                    </div>
                                    <div className="space-y-1">
                                      <label className="text-[10px] font-mono text-slate-500 font-bold uppercase block">性格特質</label>
                                      <input
                                        type="text"
                                        className="w-full bg-slate-900 border border-slate-850 rounded-lg p-2.5 text-xs text-slate-200 focus:outline-none focus:border-indigo-500 transition relative z-20"
                                        value={char.personality || ""}
                                        onChange={(e) => handleUpdateChar(char.id, "personality", e.target.value)}
                                        placeholder="例如：冷酷堅毅"
                                      />
                                    </div>
                                  </div>

                                  <div className="space-y-1">
                                    <label className="text-[10px] font-mono text-slate-500 font-bold uppercase block">AI 繪圖英文特徵描述 (Visual Prompt)</label>
                                    <textarea
                                      className="w-full bg-slate-900 border border-slate-850 rounded-lg p-2.5 text-xs text-slate-200 focus:outline-none focus:border-indigo-500 transition min-h-[70px] relative z-20"
                                      value={char.description}
                                      onChange={(e) => handleUpdateChar(char.id, "description", e.target.value)}
                                      placeholder="例如：A handsome young male executive..."
                                    />
                                  </div>

                                  <div className="flex justify-between items-center pt-3 border-t border-slate-850 mt-2">
                                    <div className="text-[9px] text-slate-500 font-mono">
                                      一致性基礎：{char.uploadedAvatarUrls && char.uploadedAvatarUrls.length > 0 ? `✨ 已載入 ${char.uploadedAvatarUrls.length} 張參考相片鎖定核心面部特徵` : (char.uploadedAvatarUrl ? "✨ 已鎖定您上傳的相片作為核心面部特徵" : (char.avatarUrl ? "已生成三視角設計圖" : "尚未生成設計圖"))}
                                    </div>
                                    <button
                                      type="button"
                                      onClick={() => handleSaveToLibrary(char)}
                                      className="py-1.5 px-3 bg-indigo-950/60 hover:bg-indigo-900 border border-indigo-900/50 hover:border-indigo-700 text-indigo-300 hover:text-indigo-100 text-[10px] font-bold rounded-lg transition-all flex items-center gap-1.5 cursor-pointer z-30"
                                      title="將此角色設定儲存至全局角色庫，以便在其他專案中重複使用"
                                    >
                                      <Bookmark className="w-3.5 h-3.5 text-pink-500 fill-pink-500/10" />
                                      <span>儲存至全局角色庫</span>
                                    </button>
                                  </div>
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    {/* Right side: Global Character Library */}
                    <div className="xl:col-span-4 bg-slate-950/70 border border-slate-850 rounded-2xl p-5 shadow-xl backdrop-blur-md space-y-4">
                      <div className="flex items-center justify-between border-b border-slate-900 pb-3">
                        <div className="flex items-center gap-2">
                          <Bookmark className="w-4 h-4 text-pink-500" />
                          <span className="font-display font-bold text-sm text-white">跨專案全局角色庫</span>
                          <span className="text-[10px] bg-slate-900 px-2 py-0.5 rounded-full border border-slate-800 text-slate-400">
                            {characterLibrary.length}
                          </span>
                        </div>
                      </div>

                      <p className="text-[11px] text-slate-400 leading-relaxed">
                        儲存您喜愛的角色屬性與一致性設計圖，在 Toonflow 的任何專案中隨時一鍵導入與重複利用。
                      </p>

                      <div className="relative">
                        <Search className="absolute left-3 top-2.5 w-3.5 h-3.5 text-slate-500 animate-pulse" />
                        <input
                          type="text"
                          placeholder="搜尋角色名稱/特徵..."
                          value={librarySearchQuery}
                          onChange={(e) => setLibrarySearchQuery(e.target.value)}
                          className="w-full bg-slate-900 border border-slate-850 rounded-lg pl-9 pr-8 py-2 text-[11px] text-white placeholder-slate-500 focus:outline-none focus:border-indigo-500 transition"
                        />
                        {librarySearchQuery && (
                          <button 
                            onClick={() => setLibrarySearchQuery("")}
                            className="absolute right-3 top-2.5 w-4 h-4 text-slate-400 hover:text-slate-200 text-xs flex items-center justify-center cursor-pointer"
                          >
                            ✕
                          </button>
                        )}
                      </div>

                      {characterLibrary.filter(c => {
                        const q = librarySearchQuery.trim().toLowerCase();
                        if (!q) return true;
                        return (
                          c.name.toLowerCase().includes(q) ||
                          (c.role && c.role.toLowerCase().includes(q)) ||
                          (c.description && c.description.toLowerCase().includes(q)) ||
                          (c.personality && c.personality.toLowerCase().includes(q))
                        );
                      }).length === 0 ? (
                        <div className="text-center p-8 border border-dashed border-slate-900 rounded-xl text-slate-600 text-[11px] space-y-2">
                          <Users className="w-6 h-6 mx-auto mb-1 opacity-30 text-slate-500" />
                          <p className="font-medium text-slate-500">
                            {librarySearchQuery 
                              ? "找不到符合搜尋條件的角色" 
                              : "角色庫目前為空"}
                          </p>
                          {!librarySearchQuery && (
                            <p className="text-[10px] text-slate-500 leading-relaxed">
                              在左側角色卡底端點擊「儲存至全局角色庫」即可將心儀的主角收藏至此。
                            </p>
                          )}
                        </div>
                      ) : (
                        <div className="space-y-3 max-h-[500px] overflow-y-auto pr-1">
                          {characterLibrary.filter(c => {
                            const q = librarySearchQuery.trim().toLowerCase();
                            if (!q) return true;
                            return (
                              c.name.toLowerCase().includes(q) ||
                              (c.role && c.role.toLowerCase().includes(q)) ||
                              (c.description && c.description.toLowerCase().includes(q)) ||
                              (c.personality && c.personality.toLowerCase().includes(q))
                            );
                          }).map(libChar => (
                            <div 
                              key={libChar.id}
                              className="bg-slate-900/40 hover:bg-slate-900 border border-slate-850/50 hover:border-slate-800 rounded-xl p-3 transition flex gap-3 group/lib relative"
                            >
                              {/* Avatar (left) */}
                              <div className="w-11 h-11 rounded-lg bg-slate-950 border border-slate-850 overflow-hidden flex items-center justify-center shrink-0">
                                {libChar.avatarUrl ? (
                                  <img src={libChar.avatarUrl} alt={libChar.name} className="w-full h-full object-cover" referrerPolicy="no-referrer" />
                                ) : (
                                  <User className="w-5 h-5 text-slate-700" />
                                )}
                              </div>

                              {/* Details */}
                              <div className="flex-1 min-w-0 space-y-0.5">
                                <div className="flex items-center justify-between gap-1">
                                  <span className="font-bold text-xs text-white truncate">{libChar.name}</span>
                                  {libChar.role && (
                                    <span className="text-[9px] bg-slate-950 px-1.5 py-0.5 rounded border border-slate-850 text-slate-400 shrink-0 truncate max-w-[80px]">
                                      {libChar.role}
                                    </span>
                                  )}
                                </div>
                                {libChar.description && (
                                  <p className="text-[10px] text-slate-400 line-clamp-1 truncate" title={libChar.description}>
                                    {libChar.description}
                                  </p>
                                )}
                                
                                {/* Action Buttons */}
                                <div className="flex items-center gap-2 pt-1">
                                  <button
                                    onClick={() => handleImportFromLibrary(libChar)}
                                    className="py-0.5 px-2 bg-pink-950 hover:bg-pink-900 hover:text-pink-100 text-pink-300 border border-pink-900 rounded text-[9px] font-bold flex items-center gap-0.5 cursor-pointer transition"
                                  >
                                    <Plus className="w-2.5 h-2.5" />
                                    <span>導入此專案</span>
                                  </button>
                                  <button
                                    onClick={() => handleRemoveFromLibrary(libChar.id, libChar.name)}
                                    className="p-1 text-slate-500 hover:text-red-400 hover:bg-slate-950 rounded transition cursor-pointer"
                                    title="自角色庫中移除"
                                  >
                                    <Trash2 className="w-3 h-3" />
                                  </button>
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="flex justify-end pt-4">
                    <button
                      onClick={() => setActiveTab("scenes")}
                      className="py-3 px-6 bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white font-bold rounded-xl text-xs shadow-lg hover:shadow-cyan-600/15 transition-all flex items-center gap-2 cursor-pointer"
                    >
                      <span>前往 AI 分鏡劇本</span>
                      <ChevronLeft className="w-4 h-4 rotate-180" />
                    </button>
                  </div>
                </div>
              )}

              {/* ============ TAB: STORYBOARD SCENES & AI HUB ============ */}
              {activeTab === "scenes" && (
                <div className="grid grid-cols-1 xl:grid-cols-12 gap-8 items-start">
                  <div className="lg:col-span-4 xl:col-span-4 space-y-6">
                    {/* Settings Panel 1: Script breakdown config */}
                    <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-6 shadow-xl backdrop-blur-md space-y-4">
                      <h3 className="font-display font-bold text-sm text-white flex items-center gap-2 border-b border-slate-800 pb-3">
                        <Sliders className="w-4 h-4 text-indigo-400" />
                        AI 劇本拆解引擎設定
                      </h3>

                      <div className="space-y-3">
                        {/* Selector Tabs: Mistral vs Zhipu */}
                        <div className="grid grid-cols-2 gap-2 bg-slate-950 p-1 rounded-xl border border-slate-850">
                          <button
                            onClick={() => updateActiveProject({ disassemblyEngine: "mistral" })}
                            className={`py-2 px-3 rounded-lg text-[11px] font-bold transition flex items-center justify-center gap-1 cursor-pointer ${
                              activeProject.disassemblyEngine === "mistral"
                                ? "bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 shadow"
                                : "text-slate-500 hover:text-slate-300"
                            }`}
                          >
                            <span>🔮 Mistral AI</span>
                            <span className="text-[8px] bg-indigo-500/10 px-1 py-0.2 rounded text-indigo-400">免費</span>
                          </button>
                          <button
                            onClick={() => updateActiveProject({ disassemblyEngine: "zhipu" })}
                            className={`py-2 px-3 rounded-lg text-[11px] font-bold transition flex items-center justify-center gap-1 cursor-pointer ${
                              activeProject.disassemblyEngine === "zhipu"
                                ? "bg-pink-500/20 text-pink-300 border border-pink-500/30 shadow"
                                : "text-slate-500 hover:text-slate-300"
                            }`}
                          >
                            <span>🇨🇳 智譜 AI</span>
                            <span className="text-[8px] bg-pink-500/10 px-1 py-0.2 rounded text-pink-400">免費</span>
                          </button>
                        </div>

                        {/* Model Dropdown */}
                        <div className="space-y-1.5 pt-1">
                          <label className="text-[10px] font-mono text-slate-500 font-bold uppercase">選擇 MISTRAL 模型</label>
                          <select
                            className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-xs text-slate-300 focus:outline-none focus:border-indigo-500 transition"
                            value={activeProject.selectedModel}
                            onChange={(e) => updateActiveProject({ selectedModel: e.target.value })}
                          >
                            <option>Mistral Large 3 (高智能旗艦)</option>
                            <option>Mistral Medium 3.5 (中型效率)</option>
                            <option>Codestral 2 (專精邏輯代碼)</option>
                          </select>
                          <span className="text-[9px] text-slate-500 leading-relaxed block italic">
                            ✨ Mistral 模型免費用量開放：Large 3、Medium 3.5，零門檻供應，不需信用卡。
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Settings Panel 2: Drawing & Camera Pan config */}
                    <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-6 shadow-xl backdrop-blur-md space-y-4">
                      <h3 className="font-display font-bold text-sm text-white flex items-center gap-2 border-b border-slate-800 pb-3">
                        <Clapperboard className="w-4 h-4 text-pink-400" />
                        分鏡繪圖 & 運鏡設定
                      </h3>

                      <div className="space-y-4">
                        {/* API Channel */}
                        <div className="space-y-1.5">
                          <label className="text-[10px] font-mono text-slate-500 font-bold uppercase block">繪圖 API 渠道 (手機適用)</label>
                          <div className="grid grid-cols-2 gap-2">
                            <button
                              onClick={() => updateActiveProject({ drawingChannel: "flux" })}
                              className={`p-2.5 rounded-xl border text-[11px] font-bold text-center transition flex flex-col items-center justify-center gap-0.5 cursor-pointer ${
                                activeProject.drawingChannel === "flux"
                                  ? "bg-slate-950 border-pink-500/50 text-pink-400 shadow-lg shadow-pink-500/5"
                                  : "bg-slate-950/60 border-slate-850 text-slate-500 hover:text-slate-400 hover:border-slate-800"
                              }`}
                            >
                              <span className="text-white">✨ Gemini AI 繪圖</span>
                              <span className="text-[8px] text-slate-400">(高速免金鑰，完美生成)</span>
                            </button>
                            <button
                              onClick={() => updateActiveProject({ drawingChannel: "sd" })}
                              className={`p-2.5 rounded-xl border text-[11px] font-bold text-center transition flex flex-col items-center justify-center gap-0.5 cursor-pointer ${
                                activeProject.drawingChannel === "sd"
                                  ? "bg-slate-950 border-pink-500/50 text-pink-400 shadow-lg shadow-pink-500/5"
                                  : "bg-slate-950/60 border-slate-850 text-slate-500 hover:text-slate-400 hover:border-slate-800"
                              }`}
                            >
                              <span className="text-white">📱 本地 SD 接口</span>
                              <span className="text-[8px] text-slate-400">(127.0.0.1:7860)</span>
                            </button>
                          </div>
                        </div>

                        {/* Art Style Dropdown */}
                        <div className="space-y-1.5">
                          <label className="text-[10px] font-mono text-slate-500 font-bold uppercase block">分鏡美術風格</label>
                          <select
                            className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-xs text-slate-300 focus:outline-none focus:border-indigo-500 transition"
                            value={activeProject.artStyle}
                            onChange={(e) => updateActiveProject({ artStyle: e.target.value })}
                          >
                            <option value="動漫卡通動感 (Anime key visual)">動漫卡通動感 (Anime key visual)</option>
                            <option value="寫實電影感 (Cinematic Realistic)">寫實電影感 (Cinematic Realistic)</option>
                            <option value="高擬真電影質感 (Photorealistic Cinema)">高擬真電影質感 (Photorealistic Cinema)</option>
                            <option value="賽博朋克霓虹 (Cyberpunk Neon)">賽博朋克霓虹 (Cyberpunk Neon)</option>
                            <option value="美式寫實漫畫 (Cyberpunk Comic)">美式寫實漫畫 (Cyberpunk Comic)</option>
                            <option value="水彩插畫風 (Watercolor Illustration)">水彩插畫風 (Watercolor Illustration)</option>
                            <option value="中國古風水墨 (Traditional Chinese Ink)">中國古風水墨 (Traditional Chinese Ink)</option>
                            <option value="黑白鉛筆速寫 (Pencil Sketch)">黑白鉛筆速寫 (Pencil Sketch)</option>
                            <option value="可愛3D黏土風 (Claymation 3D)">可愛3D黏土風 (Claymation 3D)</option>
                          </select>
                        </div>

                        {/* Camera Motion Dropdown */}
                        <div className="space-y-1.5">
                          <label className="text-[10px] font-mono text-slate-500 font-bold uppercase block">模擬 3D 影片運鏡模式</label>
                          <select
                            className="w-full bg-slate-950 border border-slate-800 rounded-xl px-3 py-2.5 text-xs text-slate-300 focus:outline-none focus:border-indigo-500 transition"
                            value={activeProject.cameraMotion}
                            onChange={(e) => updateActiveProject({ cameraMotion: e.target.value })}
                          >
                            <option>經典推拉運鏡 (Classic Ken Burns Zoom & Pan)</option>
                            <option>向左慢速橫移 (Slow Pan Left)</option>
                            <option>向右慢速橫移 (Slow Pan Right)</option>
                            <option>俯視慢速拉高 (Slow Tilt Up)</option>
                            <option>仰視慢速拉低 (Slow Tilt Down)</option>
                          </select>
                        </div>

                        {/* Agnes Image Mode Select Button/Toggle */}
                        <div className="space-y-2">
                          <label className="text-[10px] font-mono text-slate-500 font-bold uppercase block">Agnes AI 繪圖 (生成相片) 效能 / 畫質設定</label>
                          <div className="grid grid-cols-3 gap-1.5">
                            <button
                              type="button"
                              onClick={() => updateActiveProject({ agnesImageMode: "fast" })}
                              className={`p-2 rounded-xl border text-[11px] font-bold text-center transition flex flex-col items-center justify-center gap-0.5 cursor-pointer ${
                                (activeProject.agnesImageMode || "quality") === "fast"
                                  ? "bg-emerald-950/40 border-emerald-500/50 text-emerald-400 shadow-lg shadow-emerald-500/5"
                                  : "bg-slate-950/60 border-slate-850 text-slate-500 hover:text-slate-400 hover:border-slate-800"
                              }`}
                            >
                              <span>⚡ 極速生成</span>
                              <span className="text-[8px] text-slate-400 opacity-80">(極速預覽)</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => updateActiveProject({ agnesImageMode: "balanced" })}
                              className={`p-2 rounded-xl border text-[11px] font-bold text-center transition flex flex-col items-center justify-center gap-0.5 cursor-pointer ${
                                (activeProject.agnesImageMode || "quality") === "balanced"
                                  ? "bg-indigo-950/40 border-indigo-500/50 text-indigo-400 shadow-lg shadow-indigo-500/5"
                                  : "bg-slate-950/60 border-slate-850 text-slate-500 hover:text-slate-400 hover:border-slate-800"
                              }`}
                            >
                              <span>⚖️ 平衡標準</span>
                              <span className="text-[8px] text-slate-400 opacity-80">(標準解析)</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => updateActiveProject({ agnesImageMode: "quality" })}
                              className={`p-2 rounded-xl border text-[11px] font-bold text-center transition flex flex-col items-center justify-center gap-0.5 cursor-pointer ${
                                (activeProject.agnesImageMode || "quality") === "quality"
                                  ? "bg-pink-950/40 border-pink-500/50 text-pink-400 shadow-lg shadow-pink-500/5"
                                  : "bg-slate-950/60 border-slate-850 text-slate-500 hover:text-slate-400 hover:border-slate-800"
                              }`}
                            >
                              <span>🎨 極致畫質</span>
                              <span className="text-[8px] text-slate-400 opacity-80">(高清精細)</span>
                            </button>
                          </div>
                          <p className="text-[9px] text-slate-400 leading-normal">
                            💡 <strong>極速生成模式</strong>將圖片解析度優化調整為 768x432，大幅減少伺服器算力資源與傳輸延遲，約可提高 2 倍以上生成速度！適合創作初期快速預覽。
                          </p>
                        </div>

                        {/* Agnes Video Mode Select Button/Toggle */}
                        <div className="space-y-2">
                          <label className="text-[10px] font-mono text-slate-500 font-bold uppercase block">Agnes AI 影片生成效能 / 畫質設定</label>
                          <div className="grid grid-cols-3 gap-1.5">
                            <button
                              type="button"
                              onClick={() => updateActiveProject({ agnesVideoMode: "fast" })}
                              className={`p-2 rounded-xl border text-[11px] font-bold text-center transition flex flex-col items-center justify-center gap-0.5 cursor-pointer ${
                                (activeProject.agnesVideoMode || "quality") === "fast"
                                  ? "bg-emerald-950/40 border-emerald-500/50 text-emerald-400 shadow-lg shadow-emerald-500/5"
                                  : "bg-slate-950/60 border-slate-850 text-slate-500 hover:text-slate-400 hover:border-slate-800"
                              }`}
                            >
                              <span>⚡ 極速預覽</span>
                              <span className="text-[8px] text-slate-400 opacity-80">(提速 ~300%)</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => updateActiveProject({ agnesVideoMode: "balanced" })}
                              className={`p-2 rounded-xl border text-[11px] font-bold text-center transition flex flex-col items-center justify-center gap-0.5 cursor-pointer ${
                                (activeProject.agnesVideoMode || "quality") === "balanced"
                                  ? "bg-indigo-950/40 border-indigo-500/50 text-indigo-400 shadow-lg shadow-indigo-500/5"
                                  : "bg-slate-950/60 border-slate-850 text-slate-500 hover:text-slate-400 hover:border-slate-800"
                              }`}
                            >
                              <span>⚖️ 平衡標準</span>
                              <span className="text-[8px] text-slate-400 opacity-80">(提速 ~150%)</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => updateActiveProject({ agnesVideoMode: "quality" })}
                              className={`p-2 rounded-xl border text-[11px] font-bold text-center transition flex flex-col items-center justify-center gap-0.5 cursor-pointer ${
                                (activeProject.agnesVideoMode || "quality") === "quality"
                                  ? "bg-pink-950/40 border-pink-500/50 text-pink-400 shadow-lg shadow-pink-500/5"
                                  : "bg-slate-950/60 border-slate-850 text-slate-500 hover:text-slate-400 hover:border-slate-800"
                              }`}
                            >
                              <span>🎨 極致畫質</span>
                              <span className="text-[8px] text-slate-400 opacity-80">(完整渲染)</span>
                            </button>
                          </div>
                          <p className="text-[9px] text-slate-400 leading-normal">
                            💡 <strong>極速預覽模式</strong>將影片解析度調整為 768x512，並優化為 16 FPS 與 15 步推理，大幅減少伺服器算力時間，約可提速 3 倍！適合創作初期极速看對白口型與鏡頭效果。
                          </p>
                        </div>

                        {/* Widescreen simulation disclaimer */}
                        <div className="bg-slate-950 p-4 border border-slate-850 rounded-xl space-y-2">
                          <p className="text-[11px] font-bold text-pink-400 flex items-center gap-1">
                            <Info className="w-3.5 h-3.5 text-pink-400" />
                            關於免費 AI 影片生成 API 說明
                          </p>
                          <p className="text-[10px] text-slate-400 leading-relaxed">
                            市面上的火山 Seedance 2, Google Veo 3, Luma Dream Machine 由於硬體算力消耗極高，皆不提供公開的免費調用 API Key。
                          </p>
                          <p className="text-[10px] text-indigo-300 leading-relaxed">
                            為了讓您實現完全免費，Toonflow 獨家研發了<strong>「本地 100% 免費影片製作大師」</strong>：利用您瀏覽器端的 HTML5 Canvas 高清渲染器 + 網頁音訊合成，一鍵將分鏡圖錄製為動態 WebM 影片！完美融合您選擇的 3D 運鏡、男女角色配音、經典電影寬畫幅 與 自動燒錄字幕，完全免費 API Key、不收費！
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Right Column: Workflow Trigger & Scenes List */}
                  <div className="xl:col-span-8 space-y-6 relative z-10">
                    <VideoGallery />
                  {/* Disassemble Workflow banner */}
                    <div className="bg-gradient-to-r from-pink-900/30 via-indigo-900/20 to-slate-900/60 border border-pink-500/20 rounded-2xl p-5 shadow-xl flex items-center justify-between gap-6 relative z-20">
                      <div className="space-y-1">
                        <h4 className="text-sm font-bold text-white flex items-center gap-1.5">
                          <Sparkles className="w-4 h-4 text-pink-400" />
                          一條龍短劇工作流 (One-Stop Workflow)
                        </h4>
                        <p className="text-xs text-slate-300 max-w-xl leading-relaxed">
                          AI 會自動分析小說段落、識別出場人物、提取精彩對白，並為每一幕生成適合 AI 繪圖的英文視覺描述提示詞！
                        </p>
                      </div>

                      <button
                        onClick={handleAISplitNovel}
                        disabled={isDisassembling || !activeProject.novelText.trim()}
                        className="py-2.5 px-4 bg-gradient-to-r from-pink-600 to-indigo-600 hover:from-pink-500 hover:to-indigo-500 text-white font-medium rounded-xl text-xs transition flex items-center gap-1.5 cursor-pointer disabled:opacity-55 shrink-0 hover:scale-[1.02] relative z-20"
                      >
                        {isDisassembling ? (
                          <>
                            <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                            <span>拆解中...</span>
                          </>
                        ) : (
                          <>
                            <Sparkles className="w-3.5 h-3.5 text-pink-200" />
                            <span>一鍵 AI 拆解分鏡</span>
                          </>
                        )}
                      </button>
                    </div>

                    {/* Characters Overview Link */}
                    <div className="flex items-center justify-between p-4 bg-slate-950/60 border border-slate-850 rounded-xl relative z-20">
                      <div className="flex items-center space-x-3">
                        <Users className="w-5 h-5 text-pink-500 animate-pulse" />
                        <div>
                          <h4 className="text-xs font-bold text-white">故事角色一致性設定 ({activeProject.characters.length} 個角色)</h4>
                          <p className="text-[10px] text-slate-500">角色相片特徵、職業與外貌描述，會自動應用於分鏡繪圖中。</p>
                        </div>
                      </div>
                      <button
                        onClick={() => setActiveTab("characters")}
                        className="py-1.5 px-3 bg-slate-900 hover:bg-slate-800 text-slate-300 hover:text-white text-xs font-semibold rounded-lg border border-slate-800 transition flex items-center gap-1 cursor-pointer"
                      >
                        <span>管理角色設定</span>
                        <ChevronLeft className="w-3 h-3 rotate-180" />
                      </button>
                    </div>

                    {/* Scenes List Container */}
                    <div className="space-y-4 pt-6 border-t border-slate-800">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-3">
                          <h3 className="font-display font-extrabold text-lg text-white">
                            分鏡腳本卡片 ({activeProject.scenes.length} 場)
                          </h3>
                          <span className="inline-flex items-center space-x-1.5 bg-slate-900 border border-slate-800 px-2.5 py-1 rounded-full text-[10px]">
                            <span className="w-2 h-2 rounded-full bg-emerald-500" />
                            <span className="text-slate-300 font-medium capitalize">手機一鍵渲染已就緒</span>
                          </span>
                        </div>

                        <div className="flex items-center space-x-2">
                          <button
                            onClick={handleAddCustomScene}
                            className="py-1.5 px-3 bg-slate-900 hover:bg-slate-800 text-slate-300 hover:text-white text-xs font-semibold rounded-lg border border-slate-800 transition flex items-center gap-1 cursor-pointer relative z-50 pointer-events-auto"
                          >
                            <Plus className="w-3.5 h-3.5" />
                            <span>新增自定義場景</span>
                          </button>
                        </div>
                      </div>

                      {/* Scene Cards Loop */}
                      <div className="space-y-6">
                        {activeProject.scenes.map((scene, index) => (
                          <div 
                            key={scene.id}
                            draggable
                            onDragStart={(e) => handleDragStart(e, index)}
                            onDragOver={(e) => handleDragOver(e, index)}
                            onDragEnd={handleDragEnd}
                            onDrop={(e) => handleDrop(e, index)}
                            className={`bg-slate-900/60 border rounded-2xl p-6 shadow-xl backdrop-blur-md grid grid-cols-1 md:grid-cols-12 gap-6 relative group transition-all duration-200 ${
                              draggedIndex === index 
                                ? "opacity-35 border-indigo-500/50 scale-[0.98] shadow-inner" 
                                : draggedOverIndex === index 
                                ? "border-indigo-400 bg-slate-900/90 shadow-indigo-500/10 shadow-2xl scale-[1.01] ring-2 ring-indigo-500/20" 
                                : "border-slate-800"
                            }`}
                          >
                            {/* Delete specific scene */}
                            <button
                              onClick={() => handleDeleteScene(scene.id)}
                              className="absolute top-4 right-4 p-1.5 bg-slate-950 hover:bg-red-950/80 border border-slate-800 rounded-lg text-slate-500 hover:text-red-400 transition"
                              title="刪除此分鏡"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>

                            {/* Left Col: Scene Text Configurations (Inputs) */}
                            <div className="md:col-span-7 flex flex-col space-y-4">
                              <div className="flex items-center space-x-2">
                                <div 
                                  className="p-1 text-slate-500 hover:text-slate-300 hover:bg-slate-800/40 rounded cursor-grab active:cursor-grabbing transition"
                                  title="拖曳調整場景順序"
                                >
                                  <GripVertical className="w-4 h-4" />
                                </div>
                                <span className="bg-cyan-500/10 border border-cyan-500/30 text-cyan-400 font-mono text-[10px] font-bold px-2 py-0.5 rounded-full">
                                  場景 {index + 1}
                                </span>
                                {scene.durationSeconds && (
                                  <span className="bg-purple-500/10 border border-purple-500/30 text-purple-400 font-mono text-[10px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1">
                                    <Clock className="w-3 h-3" />
                                    {scene.durationSeconds}s
                                  </span>
                                )}
                                <input
                                  type="text"
                                  className="bg-transparent text-sm font-bold text-white border-b border-transparent hover:border-slate-850 focus:border-indigo-500 focus:outline-none w-full pb-0.5 transition"
                                  value={scene.title}
                                  onChange={(e) => handleUpdateSceneField(scene.id, "title", e.target.value)}
                                />
                              </div>

                              {/* Character select and Duration */}
                              <div className="grid grid-cols-2 gap-4">
                                <div className="space-y-1">
                                  <label className="text-[10px] font-mono text-slate-500 font-bold uppercase block">出場角色</label>
                                  <input
                                    type="text"
                                    className="w-full bg-slate-950 border border-slate-850 rounded-lg px-3 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-indigo-500 transition"
                                    value={scene.character}
                                    onChange={(e) => handleUpdateSceneField(scene.id, "character", e.target.value)}
                                  />
                                </div>
                                <div className="space-y-1">
                                  <div className="flex justify-between items-center mb-0.5">
                                    <label className="text-[10px] font-mono text-slate-500 font-bold uppercase block">視頻時長 (秒)</label>
                                    {scene.durationSeconds !== estimateDialogueDuration(scene.dialogue, scene.narration) && (
                                      <button
                                        onClick={() => handleUpdateSceneField(scene.id, "durationSeconds", estimateDialogueDuration(scene.dialogue, scene.narration))}
                                        className="text-[9px] text-pink-400 hover:text-pink-300 font-bold underline cursor-pointer bg-pink-500/10 px-1.5 py-0.5 rounded transition flex items-center gap-0.5"
                                        title={`依台詞與旁白自動計算最合適時長: ${estimateDialogueDuration(scene.dialogue, scene.narration)} 秒`}
                                      >
                                        <span>💡 建議 {estimateDialogueDuration(scene.dialogue, scene.narration)}s</span>
                                      </button>
                                    )}
                                  </div>
                                  <input
                                    type="number"
                                    className="w-full bg-slate-950 border border-slate-850 rounded-lg px-3 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-indigo-500 transition"
                                    value={scene.durationSeconds || 5}
                                    onChange={(e) => handleUpdateSceneField(scene.id, "durationSeconds", parseInt(e.target.value) || 5)}
                                  />
                                </div>
                              </div>

                              {/* Subtitle / Dialogue / Audio Cue Split */}
                              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                <div className="space-y-1">
                                  <label className="text-[10px] font-mono text-indigo-400 font-bold uppercase flex items-center gap-1">
                                    <span>🗣️ 角色說的話 (台詞對白)</span>
                                  </label>
                                  <textarea
                                    className="w-full bg-slate-950 border border-slate-850 rounded-lg p-3 text-xs text-slate-200 focus:outline-none focus:border-indigo-500 transition min-h-[60px]"
                                    value={scene.dialogue}
                                    onChange={(e) => handleUpdateSceneField(scene.id, "dialogue", e.target.value)}
                                    placeholder='例如：「我有個秘密要告訴你。」（嘴唇會對應說話，無對話請留空）'
                                  />
                                </div>
                                <div className="space-y-1">
                                  <label className="text-[10px] font-mono text-emerald-400 font-bold uppercase flex items-center gap-1">
                                    <span>📖 背景場景旁白 (旁白字幕)</span>
                                  </label>
                                  <textarea
                                    className="w-full bg-slate-950 border border-slate-850 rounded-lg p-3 text-xs text-slate-200 focus:outline-none focus:border-emerald-500 transition min-h-[60px]"
                                    value={scene.narration || ""}
                                    onChange={(e) => handleUpdateSceneField(scene.id, "narration", e.target.value)}
                                    placeholder="例如：夜色漸深，窗外的雨滴答作響，他心中滿是焦慮...（嘴唇不會說話）"
                                  />
                                </div>
                                <div className="space-y-1">
                                  <label className="text-[10px] font-mono text-pink-400 font-bold uppercase flex items-center gap-1">
                                    <span>🎵 氛圍音效與背景音樂 (鏡頭音訊)</span>
                                  </label>
                                  <textarea
                                    className="w-full bg-slate-950 border border-slate-850 rounded-lg p-3 text-xs text-slate-200 focus:outline-none focus:border-pink-500 transition min-h-[60px]"
                                    value={scene.audioCue || ""}
                                    onChange={(e) => handleUpdateSceneField(scene.id, "audioCue", e.target.value)}
                                    placeholder="例如：窗外淅淅瀝瀝的下雨聲，或者是雨停後的寂靜無雨聲。"
                                  />
                                </div>
                              </div>

                              {/* English Visual Prompt */}
                              <div className="space-y-1">
                                <label className="text-[10px] font-mono text-slate-500 font-bold uppercase block">
                                  繪圖/影片視覺描述提示詞 (English Prompt)
                                </label>
                                <textarea
                                  className="w-full bg-slate-950 border border-slate-850 rounded-lg p-3 text-xs text-slate-200 focus:outline-none focus:border-indigo-500 transition min-h-[80px]"
                                  value={scene.visualPrompt}
                                  onChange={(e) => handleUpdateSceneField(scene.id, "visualPrompt", e.target.value)}
                                />
                              </div>

                              {/* Action Prompt */}
                              <div className="space-y-1">
                                <label className="text-[10px] font-mono text-slate-500 font-bold uppercase block">
                                  影片動作描述提示詞 (Action Prompt)
                                </label>
                                <textarea
                                  className="w-full bg-slate-950 border border-slate-850 rounded-lg p-3 text-xs text-slate-200 focus:outline-none focus:border-indigo-500 transition min-h-[50px]"
                                  value={scene.actionPrompt || ""}
                                  onChange={(e) => handleUpdateSceneField(scene.id, "actionPrompt", e.target.value)}
                                />
                              </div>

                              {/* Transition Prompt */}
                              <div className="space-y-1">
                                <label className="text-[10px] font-mono text-slate-500 font-bold uppercase block">
                                  過渡到下個場景提示詞 (Transition Prompt)
                                </label>
                                <textarea
                                  className="w-full bg-slate-950 border border-slate-850 rounded-lg p-3 text-xs text-slate-200 focus:outline-none focus:border-indigo-500 transition min-h-[40px]"
                                  value={scene.transitionPrompt || ""}
                                  onChange={(e) => handleUpdateSceneField(scene.id, "transitionPrompt", e.target.value)}
                                />
                              </div>

                              {/* Director's Personal Notes */}
                              <div className="space-y-1">
                                <label className="text-[10px] font-mono text-amber-500 font-bold uppercase flex items-center gap-1">
                                  <span>🎬 導演註記 / 個人拍攝筆記 (Director's & Personal Notes)</span>
                                </label>
                                <textarea
                                  className="w-full bg-slate-950 border border-slate-850 rounded-lg p-3 text-xs text-slate-200 focus:outline-none focus:border-amber-500 transition min-h-[60px]"
                                  value={scene.directorNotes || ""}
                                  onChange={(e) => handleUpdateSceneField(scene.id, "directorNotes", e.target.value)}
                                  placeholder="在此撰寫該分鏡的導演註記、燈光配置、運鏡細節或個人備忘筆記..."
                                />
                              </div>
                            </div>

                            {/* Right Col: Storyboard Image / Agnes Video Generation Frame */}
                            <div className="md:col-span-5 flex flex-col justify-between space-y-4">
                              <div className="relative aspect-video w-full bg-black rounded-xl overflow-hidden border border-slate-800 shadow-inner flex flex-col items-center justify-center">
                                {scene.imageUrl ? (
                                  <div className="relative w-full h-full">
                                    <img 
                                      src={scene.imageUrl} 
                                      alt={scene.title} 
                                      className="w-full h-full object-cover transition-transform duration-[6000ms] ease-out transform scale-100 hover:scale-110" 
                                    />
                                  </div>
                                ) : scene.isGeneratingImage ? (
                                  <div className="flex flex-col items-center space-y-3">
                                    <RefreshCw className="w-6 h-6 text-pink-500 animate-spin" />
                                    <span className="text-[10px] text-slate-400 font-medium">AI 繪圖中...</span>
                                    <button
                                      onClick={() => handleStopGenerateImage(scene.id)}
                                      className="px-4 py-1.5 bg-red-600/95 hover:bg-red-500 text-white text-[10px] font-bold rounded-lg transition shadow flex items-center gap-1 cursor-pointer z-30"
                                    >
                                      <StopCircle className="w-3.5 h-3.5" />
                                      <span>停止繪圖</span>
                                    </button>
                                  </div>
                                ) : (
                                  <div className="flex flex-col items-center space-y-2 p-4 text-center">
                                    <Sparkles className="w-5 h-5 text-slate-600" />
                                    <span className="text-[10px] text-slate-500">尚無分鏡插圖 (採用 Gemini AI)</span>
                                  </div>
                                )}

                                {/* Floating indicators / Play button */}
                                {scene.imageUrl && (
                                  <button
                                    onClick={() => triggerSimulation(scene)}
                                    className="absolute bottom-2 left-2 bg-slate-950/80 hover:bg-pink-600 text-white p-2 rounded-lg text-[10px] font-bold flex items-center gap-1.5 transition shadow"
                                  >
                                    <Eye className="w-3.5 h-3.5" />
                                    <span>本地 3D 運鏡播放</span>
                                  </button>
                                )}
                              </div>

                              {/* Real Agnes Video player container if generated */}
                              {scene.videoUrl && (
                                <div className="space-y-1.5">
                                  <div className="flex items-center justify-between">
                                    <label className="text-[10px] font-mono text-emerald-400 font-bold uppercase block flex items-center gap-1">
                                      <CheckCircle className="w-3 h-3" /> Agnes AI Video Generated
                                    </label>
                                    <a
                                      href={`/api/download?url=${encodeURIComponent(scene.videoUrl)}`}
                                      download={`scene-${index + 1}.mp4`}
                                      className="text-[10px] font-mono text-indigo-400 hover:text-indigo-300 font-bold flex items-center gap-1 bg-indigo-500/10 px-2 py-0.5 rounded-full"
                                    >
                                      Download .mp4
                                    </a>
                                  </div>
                                  <div className="relative group overflow-hidden rounded-lg border border-slate-800 aspect-video bg-black">
                                    <video 
                                      src={scene.videoUrl} 
                                      controls 
                                      loop 
                                      className="w-full h-full object-cover" 
                                    />
                                  </div>
                                </div>
                              )}

                              {scene.isGeneratingVideo && (
                                <div className="space-y-4">
                                  {/* Render Output Section */}
                                  <div className="space-y-2">
                                    <h4 className="text-sm font-bold text-white flex items-center gap-2">
                                      <Video className="w-4 h-4 text-indigo-400" /> Render Output
                                    </h4>
                                    <div className="bg-black/50 border border-slate-800 rounded-xl p-6 text-center space-y-4">
                                      <div className="inline-flex items-center justify-center w-12 h-12 rounded-full border-4 border-indigo-500/30 border-t-indigo-500 animate-spin">
                                        <Film className="w-5 h-5 text-indigo-400" />
                                      </div>
                                      <div className="space-y-3">
                                        <div>
                                          <h5 className="text-white font-bold mb-1">Rendering Cinematic Frames...</h5>
                                          <p className="text-slate-400 text-xs">Agnes AI is compiling {scene.videoProgress || "0%"} of the video stream.</p>
                                        </div>
                                        <div className="pt-2 flex justify-center">
                                          <button
                                            onClick={() => handleResetVideoTask()}
                                            className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-red-950/60 hover:bg-red-900/80 border border-red-900/40 hover:border-red-600 text-red-200 hover:text-white text-xs font-semibold rounded-lg transition-all cursor-pointer shadow-lg hover:shadow-red-900/20 active:scale-95"
                                            title="取消並解除當前卡住的影片生成鎖"
                                          >
                                            <RefreshCw className="w-3.5 h-3.5" />
                                            <span>取消/重置當前影片生成</span>
                                          </button>
                                        </div>
                                      </div>
                                    </div>
                                  </div>

                                  {/* Console Logs Section */}
                                  <div className="bg-slate-950/80 border border-slate-800 rounded-xl overflow-hidden">
                                    <div className="flex items-center justify-between bg-slate-900/50 px-3 py-2 border-b border-slate-800">
                                      <div className="flex items-center gap-2">
                                        <ChevronRight className="w-4 h-4 text-slate-500" />
                                        <span className="text-xs font-mono text-slate-400 leading-tight">agnes_video.py<br/>console logs</span>
                                      </div>
                                      <div className="flex items-center gap-3">
                                        <button 
                                          onClick={() => {
                                            const logsText = (scene.videoLogs || []).join('\n') + (scene.videoError ? `\n[SYSTEM] Error: ${scene.videoError} ${scene.videoErrorCode ? `(Code: ${scene.videoErrorCode})` : ""}` : '');
                                            copyTextToClipboard(logsText, scene.id + "_active");
                                          }}
                                          className={`flex items-center gap-1 text-[10px] transition cursor-pointer ${copiedSceneId === (scene.id + "_active") ? "text-emerald-400 font-semibold" : "text-slate-500 hover:text-slate-300"}`}
                                        >
                                          <Copy className="w-3 h-3" />
                                          <span>{copiedSceneId === (scene.id + "_active") ? "已複製！" : "Copy"}</span>
                                        </button>
                                        <span className="text-[10px] font-mono text-emerald-400 animate-pulse">streaming...</span>
                                      </div>
                                    </div>
                                    <div className="p-3 bg-black/60 font-mono text-[10px] text-slate-300 h-40 overflow-y-auto space-y-2 whitespace-pre-wrap break-all">
                                      {(scene.videoLogs || []).map((l, i) => (
                                        <div key={i} className={l.includes("[ERROR]") || l.includes("failed") ? "text-red-400" : ""}>{l}</div>
                                      ))}
                                      {scene.videoError && (
                                        <div className="text-red-400 mt-2">
                                          [SYSTEM] Error: {scene.videoError} {scene.videoErrorCode ? `(Code: ${scene.videoErrorCode})` : ""}
                                        </div>
                                      )}
                                    </div>
                                  </div>
                                </div>
                              )}

                              {scene.videoError && !scene.isGeneratingVideo && (
                                <div className="space-y-4 mt-2">
                                  {/* Failed Logs */}
                                  <div className="bg-slate-950/80 border border-slate-800 rounded-xl overflow-hidden">
                                    <div className="flex items-center justify-between bg-slate-900/50 px-3 py-2 border-b border-slate-800">
                                      <div className="flex items-center gap-2">
                                        <ChevronRight className="w-4 h-4 text-slate-500" />
                                        <span className="text-xs font-mono text-slate-400 leading-tight">agnes_video.py<br/>console logs</span>
                                      </div>
                                      <button 
                                        onClick={() => {
                                          const logsText = (scene.videoLogs || []).join('\n') + `\n[SYSTEM] Agnes video task failed: ${scene.videoError}` + (scene.videoErrorCode ? `\n[SYSTEM] Failed with exit code ${scene.videoErrorCode}` : '');
                                          copyTextToClipboard(logsText, scene.id + "_failed");
                                        }}
                                        className={`flex items-center gap-1 text-[10px] transition cursor-pointer ${copiedSceneId === (scene.id + "_failed") ? "text-emerald-400 font-semibold" : "text-slate-500 hover:text-slate-300"}`}
                                      >
                                        <Copy className="w-3 h-3" />
                                        <span>{copiedSceneId === (scene.id + "_failed") ? "已複製！" : "Copy"}</span>
                                      </button>
                                    </div>
                                    <div className="p-3 bg-black/60 font-mono text-[10px] text-slate-300 h-40 overflow-y-auto space-y-2 whitespace-pre-wrap break-all">
                                      {(scene.videoLogs || []).map((l, i) => (
                                        <div key={i} className={l.includes("[ERROR]") || l.includes("failed") ? "text-red-400" : ""}>{l}</div>
                                      ))}
                                      <div className="text-red-400 mt-2">
                                        [SYSTEM] Agnes video task failed: {scene.videoError}
                                        {scene.videoErrorCode && `\n[SYSTEM] Failed with exit code ${scene.videoErrorCode}`}
                                      </div>
                                    </div>
                                  </div>
                                  
                                  <div className="bg-red-950/40 border border-red-900/30 rounded-xl p-3 text-left space-y-2">
                                    <p className="text-[10px] font-bold text-red-300 flex items-center gap-1">
                                      <AlertCircle className="w-3.5 h-3.5 text-red-400" />
                                      Agnes Video Render Failed {scene.videoErrorCode ? `(Code: ${scene.videoErrorCode})` : ""}
                                    </p>
                                    <button
                                      onClick={() => handleResetVideoTask()}
                                      className="px-2.5 py-1 bg-red-900 hover:bg-red-800 text-[10px] font-bold text-white rounded-lg transition flex items-center gap-1 cursor-pointer shadow"
                                      title="清除卡住的生成鎖，重新開始生成"
                                    >
                                      <RefreshCw className="w-3 h-3" />
                                      <span>重置影片生成鎖 (Reset Lock)</span>
                                    </button>
                                  </div>
                                </div>
                              )}

                              {/* Multi Action buttons */}
                              <div className="flex flex-col gap-2">
                                <div className="grid grid-cols-3 gap-2">
                                  <button
                                    onClick={() => handleGenerateImage(scene.id, 'nanobanana')}
                                    className="w-full py-2 bg-slate-900 hover:bg-slate-800 text-slate-300 text-[9px] font-bold rounded-lg border border-slate-800 hover:border-slate-700 transition flex flex-col items-center justify-center gap-1 cursor-pointer"
                                  >
                                    {scene.isGeneratingImage ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5 text-yellow-400" />}
                                    <span>Nano 繪圖</span>
                                  </button>
                                  <button
                                    onClick={() => handleGenerateImage(scene.id, 'gemini')}
                                    className="w-full py-2 bg-indigo-950 hover:bg-indigo-900 text-indigo-300 text-[9px] font-bold rounded-lg border border-indigo-900 hover:border-indigo-700 transition flex flex-col items-center justify-center gap-1 cursor-pointer"
                                  >
                                    {scene.isGeneratingImage ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5 text-indigo-400" />}
                                    <span>Gemini 繪圖</span>
                                  </button>
                                  <button
                                    onClick={() => handleGenerateImage(scene.id, 'agnes')}
                                    className="w-full py-2 bg-pink-950 hover:bg-pink-900 text-pink-300 text-[9px] font-bold rounded-lg border border-pink-900 hover:border-pink-700 transition flex flex-col items-center justify-center gap-1 cursor-pointer"
                                  >
                                    {scene.isGeneratingImage ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5 text-pink-400" />}
                                    <span>Agnes 繪圖</span>
                                  </button>
                                </div>
                                {scene.isGeneratingImage && (
                                  <div className="flex flex-col gap-1.5 items-center justify-center p-2 bg-slate-900/80 rounded-lg border border-red-500/30 animate-pulse">
                                    <div className="text-[10px] text-slate-400 font-medium">
                                      AI 正在生成插圖中...
                                    </div>
                                    <div className="flex gap-2 w-full">
                                      <button
                                        onClick={() => handleStopGenerateImage(scene.id)}
                                        className="flex-1 py-1.5 bg-red-600/90 hover:bg-red-500 text-white text-[10px] font-bold rounded-md flex items-center justify-center gap-1 transition cursor-pointer z-30"
                                      >
                                        <StopCircle className="w-3.5 h-3.5" />
                                        <span>停止</span>
                                      </button>
                                      <button
                                        onClick={() => handleGenerateImage(scene.id, 'agnes')}
                                        className="flex-1 py-1.5 bg-pink-700/90 hover:bg-pink-600 text-white text-[10px] font-bold rounded-md flex items-center justify-center gap-1 transition cursor-pointer z-30"
                                      >
                                        <RefreshCw className="w-3.5 h-3.5 animate-spin" style={{ animationDuration: '4s' }} />
                                        <span>重繪 (Agnes)</span>
                                      </button>
                                    </div>
                                  </div>
                                )}
                                <button
                                  onClick={() => handleGenerateVideo(scene.id)}
                                  disabled={scene.isGeneratingVideo || !scene.imageUrl}
                                  className={`w-full py-2.5 text-xs font-semibold rounded-lg border transition flex items-center justify-center gap-1.5 cursor-pointer ${
                                    !scene.imageUrl 
                                      ? "bg-slate-950 text-slate-600 border-slate-900 cursor-not-allowed opacity-55" 
                                      : "bg-gradient-to-tr from-pink-600 to-indigo-600 text-white hover:opacity-95 border-transparent shadow"
                                  }`}
                                  title={!scene.imageUrl ? "請先完成分鏡繪圖再生成影片" : "調用影片模型生成 5秒 影片"}
                                >
                                  <Video className="w-4 h-4" />
                                  <span>🎬 一鍵 AI 影片</span>
                                </button>
                              </div>
                            </div>
                          </div>
                        ))}

                        {activeProject.scenes.length === 0 && (
                          <div className="text-center p-12 border border-dashed border-slate-800 rounded-2xl text-slate-500 text-xs">
                            此專案尚未拆解分鏡。請在上方原著小說頁面輸入劇本文字，並按下「一鍵 AI 拆解分鏡」生成豐富的故事劇本！
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* ============ TAB: STORYBOARD SCENES EXTENSION & AI HUB ============ */}
              {activeTab === "scenes_ext" && (
                <div className="grid grid-cols-1 xl:grid-cols-12 gap-8 items-start">
                  <div className="lg:col-span-4 xl:col-span-4 space-y-6">
                    {/* Settings Panel 1: Script breakdown config */}
                    <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-6 shadow-xl backdrop-blur-md space-y-4">
                      <h3 className="font-display font-bold text-sm text-white flex items-center gap-2 border-b border-slate-800 pb-3">
                        <Sliders className="w-4 h-4 text-emerald-400" />
                        AI 劇本拆解引擎設定
                      </h3>

                      <div className="space-y-3">
                        {/* Selector Tabs: Mistral vs Zhipu */}
                        <div className="grid grid-cols-2 gap-2 bg-slate-950 p-1 rounded-xl border border-slate-850">
                          <button
                            onClick={() => updateActiveProject({ disassemblyEngine: "mistral" })}
                            className={`py-2 px-3 rounded-lg text-[11px] font-bold transition flex items-center justify-center gap-1 cursor-pointer ${
                              activeProject.disassemblyEngine === "mistral"
                                ? "bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 shadow"
                                : "text-slate-500 hover:text-slate-300"
                            }`}
                          >
                            <span>🔮 Mistral AI</span>
                            <span className="text-[8px] bg-emerald-500/10 px-1 py-0.2 rounded text-emerald-400">免費</span>
                          </button>
                          <button
                            onClick={() => updateActiveProject({ disassemblyEngine: "zhipu" })}
                            className={`py-2 px-3 rounded-lg text-[11px] font-bold transition flex items-center justify-center gap-1 cursor-pointer ${
                              activeProject.disassemblyEngine === "zhipu"
                                ? "bg-pink-500/20 text-pink-300 border border-pink-500/30 shadow"
                                : "text-slate-500 hover:text-slate-300"
                            }`}
                          >
                            <span>⚡ 智譜 AI</span>
                            <span className="text-[8px] bg-pink-500/10 px-1 py-0.2 rounded text-pink-400">自備</span>
                          </button>
                        </div>
                        <p className="text-[10px] text-slate-500 leading-relaxed pl-1">
                          {activeProject.disassemblyEngine === "mistral" 
                            ? "系統已預置免費 Mistral-Nemo-Instruct 模型，無需設定 API Key，適合快速上手。" 
                            : "智譜 GLM 模型需要到設定面板配置您的 ZHIPU_API_KEY。"}
                        </p>
                      </div>
                    </div>

                    {/* Settings Panel 2: Drawing channels & style */}
                    <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-6 shadow-xl backdrop-blur-md space-y-4">
                      <h3 className="font-display font-bold text-sm text-white flex items-center gap-2 border-b border-slate-800 pb-3">
                        <Sparkles className="w-4 h-4 text-pink-400 animate-pulse" />
                        分鏡繪圖 & 運鏡設定
                      </h3>

                      <div className="space-y-4">
                        {/* Drawing channel select */}
                        <div className="space-y-1.5">
                          <label className="text-[10px] font-mono text-slate-500 font-bold uppercase tracking-wider block">繪圖算圖通道 (Image Channel)</label>
                          <div className="grid grid-cols-2 gap-2 bg-slate-950 p-1 rounded-xl border border-slate-850">
                            <button
                              onClick={() => updateActiveProject({ drawingChannel: "flux" })}
                              className={`py-2 px-3 rounded-lg text-xs font-bold transition flex items-center justify-center gap-1 cursor-pointer ${
                                activeProject.drawingChannel === "flux"
                                  ? "bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 shadow"
                                  : "text-slate-500 hover:text-slate-300"
                              }`}
                            >
                              <span>⚡ FLUX-Sch</span>
                            </button>
                            <button
                              onClick={() => updateActiveProject({ drawingChannel: "sd" })}
                              className={`py-2 px-3 rounded-lg text-xs font-bold transition flex items-center justify-center gap-1 cursor-pointer ${
                                activeProject.drawingChannel === "sd"
                                  ? "bg-purple-500/20 text-purple-300 border border-purple-500/30 shadow"
                                  : "text-slate-500 hover:text-slate-300"
                              }`}
                            >
                              <span>🌀 SD 3.5</span>
                            </button>
                          </div>
                        </div>

                        {/* Visual style selector input */}
                        <div className="space-y-1.5">
                          <label className="text-[10px] font-mono text-slate-500 font-bold uppercase tracking-wider block">視覺美術風格 (Art Style)</label>
                          <select
                            className="w-full bg-slate-950 border border-slate-850 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-indigo-500 transition cursor-pointer"
                            value={activeProject.artStyle}
                            onChange={(e) => updateActiveProject({ artStyle: e.target.value })}
                          >
                            <option value="動漫卡通動感 (Anime key visual)">動漫卡通動感 (Anime key visual)</option>
                            <option value="寫實電影感 (Cinematic Realistic)">寫實電影感 (Cinematic Realistic)</option>
                            <option value="高擬真電影質感 (Photorealistic Cinema)">高擬真電影質感 (Photorealistic Cinema)</option>
                            <option value="賽博朋克霓虹 (Cyberpunk Neon)">賽博朋克霓虹 (Cyberpunk Neon)</option>
                            <option value="美式寫實漫畫 (Cyberpunk Comic)">美式寫實漫畫 (Cyberpunk Comic)</option>
                            <option value="水彩插畫風 (Watercolor Illustration)">水彩插畫風 (Watercolor Illustration)</option>
                            <option value="中國古風水墨 (Traditional Chinese Ink)">中國古風水墨 (Traditional Chinese Ink)</option>
                            <option value="黑白鉛筆速寫 (Pencil Sketch)">黑白鉛筆速寫 (Pencil Sketch)</option>
                            <option value="可愛3D黏土風 (Claymation 3D)">可愛3D黏土風 (Claymation 3D)</option>
                          </select>
                        </div>

                        {/* Camera motion template */}
                        <div className="space-y-1.5">
                          <label className="text-[10px] font-mono text-slate-500 font-bold uppercase tracking-wider block">默認鏡頭移動 (Camera Motion)</label>
                          <select
                            className="w-full bg-slate-950 border border-slate-850 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-indigo-500 transition cursor-pointer"
                            value={activeProject.cameraMotion || "經典推拉運鏡"}
                            onChange={(e) => updateActiveProject({ cameraMotion: e.target.value })}
                          >
                            <option value="經典推拉運鏡">經典推拉運鏡 (Zoom In / Out)</option>
                            <option value="左右平移掃視鏡頭">左右平移掃視鏡頭 (Pan Left / Right)</option>
                            <option value="環繞3D透視移動鏡頭">環繞3D透視移動鏡頭 (Orbit 3D)</option>
                            <option value="由下往上仰角推鏡">由下往上仰角推鏡 (Crane Shot Up)</option>
                            <option value="靜態定鏡無相機移動">靜態定鏡無相機移動 (Static Lock)</option>
                          </select>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Right Column: Workflow Trigger & Scenes List */}
                  <div className="xl:col-span-8 space-y-6 relative z-10">
                    {/* Storyboard Extension Banner */}
                    <div className="bg-gradient-to-r from-emerald-950/40 via-teal-900/20 to-slate-900/60 border border-emerald-500/20 rounded-2xl p-5 shadow-xl flex items-center justify-between gap-6 relative z-20">
                      <div className="space-y-1">
                        <h4 className="text-sm font-bold text-white flex items-center gap-1.5">
                          <Film className="w-4 h-4 text-emerald-400" />
                          AI 分鏡劇本延長 (影格無縫連貫模式)
                        </h4>
                        <p className="text-xs text-slate-300 max-w-xl leading-relaxed">
                          在此模式下，後續分鏡的生成會<strong>自動繼承前一幕影片的最後一影格 (Last Frame)</strong> 作為首影格，確保故事人物的動作與場景無縫過渡、畫面完全連貫不跳頓！
                        </p>
                      </div>

                      <button
                        onClick={handleGenerateAllSequentially}
                        disabled={isGeneratingAllSequentially || activeProject.scenes.length === 0}
                        className="py-2.5 px-4 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-medium rounded-xl text-xs transition flex items-center gap-1.5 cursor-pointer disabled:opacity-55 shrink-0 hover:scale-[1.02] relative z-20 animate-pulse"
                      >
                        {isGeneratingAllSequentially ? (
                          <>
                            <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                            <span>自動依序延長生成中...</span>
                          </>
                        ) : (
                          <>
                            <Sparkles className="w-3.5 h-3.5 text-emerald-200" />
                            <span>一鍵自動依序延長生成所有分鏡</span>
                          </>
                        )}
                      </button>
                    </div>

                    {/* Scenes List Container */}
                    <div className="space-y-4 pt-6 border-t border-slate-800">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-3">
                          <h3 className="font-display font-extrabold text-lg text-white">
                            分鏡卡片列表 ({activeProject.scenes.length} 場)
                          </h3>
                          <span className="inline-flex items-center space-x-1.5 bg-slate-900 border border-slate-800 px-2.5 py-1 rounded-full text-[10px]">
                            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                            <span className="text-emerald-400 font-medium capitalize">首尾影格連續自動化已就緒</span>
                          </span>
                        </div>

                        <div className="flex items-center space-x-2">
                          <button
                            onClick={handleAddCustomScene}
                            className="py-1.5 px-3 bg-slate-900 hover:bg-slate-800 text-slate-300 hover:text-white text-xs font-semibold rounded-lg border border-slate-800 transition flex items-center gap-1 cursor-pointer relative z-50 pointer-events-auto"
                          >
                            <Plus className="w-3.5 h-3.5" />
                            <span>新增自定義場景</span>
                          </button>
                        </div>
                      </div>

                      {/* Scene Cards Loop */}
                      <div className="space-y-6">
                        {activeProject.scenes.map((scene, index) => (
                          <div key={scene.id} className="space-y-4">
                            {index > 0 && (
                              <div className="flex items-center space-x-2 pl-6 text-emerald-400 text-[10px] font-bold font-mono">
                                <div className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                                <span>🧬 首影格將由「分鏡 {index}」的結尾最後一影格自動延續 (無縫過渡啟用)</span>
                              </div>
                            )}

                            <div 
                              draggable
                              onDragStart={(e) => handleDragStart(e, index)}
                              onDragOver={(e) => handleDragOver(e, index)}
                              onDragEnd={handleDragEnd}
                              onDrop={(e) => handleDrop(e, index)}
                              className={`bg-slate-900/60 border rounded-2xl p-6 shadow-xl backdrop-blur-md grid grid-cols-1 md:grid-cols-12 gap-6 relative group transition-all duration-200 ${
                                draggedIndex === index 
                                  ? "opacity-35 border-emerald-500/50 scale-[0.98] shadow-inner" 
                                  : draggedOverIndex === index 
                                  ? "border-emerald-400 bg-slate-900/90 shadow-emerald-500/10 shadow-2xl scale-[1.01] ring-2 ring-emerald-500/20" 
                                  : "border-slate-800 hover:border-slate-750"
                              }`}
                            >
                              {/* Delete specific scene */}
                              <button
                                onClick={() => handleDeleteScene(scene.id)}
                                className="absolute top-4 right-4 p-1.5 bg-slate-950 hover:bg-red-950/80 border border-slate-800 rounded-lg text-slate-500 hover:text-red-400 transition"
                                title="刪除此分鏡"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>

                              {/* Left Col: Scene Text Configurations (Inputs) */}
                              <div className="md:col-span-7 flex flex-col space-y-4">
                                <div className="flex items-center space-x-2">
                                  <div 
                                    className="p-1 text-slate-500 hover:text-slate-300 hover:bg-slate-800/40 rounded cursor-grab active:cursor-grabbing transition"
                                    title="拖曳調整場景順序"
                                  >
                                    <GripVertical className="w-4 h-4" />
                                  </div>
                                  <span className="bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 font-mono text-[10px] font-bold px-2 py-0.5 rounded-full">
                                    分鏡延長 {index + 1}
                                  </span>
                                  {scene.durationSeconds && (
                                    <span className="bg-purple-500/10 border border-purple-500/30 text-purple-400 font-mono text-[10px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1">
                                      <Clock className="w-3 h-3" />
                                      {scene.durationSeconds}s
                                    </span>
                                  )}
                                  <input
                                    type="text"
                                    className="bg-transparent text-sm font-bold text-white border-b border-transparent hover:border-slate-850 focus:border-emerald-500 focus:outline-none w-full pb-0.5 transition"
                                    value={scene.title}
                                    onChange={(e) => handleUpdateSceneField(scene.id, "title", e.target.value)}
                                  />
                                </div>

                                {/* Character select and Duration */}
                                <div className="grid grid-cols-2 gap-4">
                                  <div className="space-y-1">
                                    <label className="text-[10px] font-mono text-slate-500 font-bold uppercase block">出場角色</label>
                                    <input
                                      type="text"
                                      className="w-full bg-slate-950 border border-slate-850 rounded-lg px-3 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-indigo-500 transition"
                                      value={scene.character}
                                      onChange={(e) => handleUpdateSceneField(scene.id, "character", e.target.value)}
                                    />
                                  </div>
                                  <div className="space-y-1">
                                    <div className="flex justify-between items-center mb-0.5">
                                      <label className="text-[10px] font-mono text-slate-500 font-bold uppercase block">視頻時長 (秒)</label>
                                      {scene.durationSeconds !== estimateDialogueDuration(scene.dialogue, scene.narration) && (
                                        <button
                                          onClick={() => handleUpdateSceneField(scene.id, "durationSeconds", estimateDialogueDuration(scene.dialogue, scene.narration))}
                                          className="text-[9px] text-pink-400 hover:text-pink-300 font-bold underline cursor-pointer bg-pink-500/10 px-1.5 py-0.5 rounded transition flex items-center gap-0.5"
                                          title={`依台詞與旁白自動計算最合適時長: ${estimateDialogueDuration(scene.dialogue, scene.narration)} 秒`}
                                        >
                                          <span>💡 建議 {estimateDialogueDuration(scene.dialogue, scene.narration)}s</span>
                                        </button>
                                      )}
                                    </div>
                                    <input
                                      type="number"
                                      className="w-full bg-slate-950 border border-slate-850 rounded-lg px-3 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-indigo-500 transition"
                                      value={scene.durationSeconds || 5}
                                      onChange={(e) => handleUpdateSceneField(scene.id, "durationSeconds", parseInt(e.target.value) || 5)}
                                    />
                                  </div>
                                </div>

                                {/* Subtitle / Dialogue / Audio Cue Split */}
                                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                  <div className="space-y-1">
                                    <label className="text-[10px] font-mono text-slate-500 font-bold uppercase block">台詞對白 (Dialogue)</label>
                                    <textarea
                                      className="w-full bg-slate-950 border border-slate-850 rounded-lg p-2.5 text-xs text-yellow-300 focus:outline-none focus:border-indigo-500 transition min-h-[60px]"
                                      value={scene.dialogue}
                                      onChange={(e) => handleUpdateSceneField(scene.id, "dialogue", e.target.value)}
                                      placeholder="角色在此場景說的對白"
                                    />
                                  </div>
                                  <div className="space-y-1">
                                    <label className="text-[10px] font-mono text-slate-500 font-bold uppercase block">場景旁白 (Narration)</label>
                                    <textarea
                                      className="w-full bg-slate-950 border border-slate-850 rounded-lg p-2.5 text-xs text-slate-300 focus:outline-none focus:border-indigo-500 transition min-h-[60px]"
                                      value={scene.narration || ""}
                                      onChange={(e) => handleUpdateSceneField(scene.id, "narration", e.target.value)}
                                      placeholder="此場景的背景氛圍旁白"
                                    />
                                  </div>
                                  <div className="space-y-1">
                                    <label className="text-[10px] font-mono text-slate-500 font-bold uppercase block">🎵 氛圍音效與背景音樂 (鏡頭音訊)</label>
                                    <textarea
                                      className="w-full bg-slate-950 border border-slate-850 rounded-lg p-2.5 text-xs text-slate-200 focus:outline-none focus:border-pink-500 transition min-h-[60px]"
                                      value={scene.audioCue || ""}
                                      onChange={(e) => handleUpdateSceneField(scene.id, "audioCue", e.target.value)}
                                      placeholder="例如：窗外淅淅瀝瀝的下雨聲，或者是雨停後的寂靜無雨聲。"
                                    />
                                  </div>
                                </div>

                                <div className="space-y-1">
                                  <div className="flex justify-between items-center">
                                    <label className="text-[10px] font-mono text-slate-500 font-bold uppercase block">AI 繪圖英文描述提示詞 (Prompt)</label>
                                    <button
                                      onClick={() => handleTranslatePrompt(scene.id)}
                                      className="text-[9px] text-indigo-400 hover:text-indigo-300 font-bold underline cursor-pointer"
                                      title="根據標題、台詞與旁白，調用 Gemini 翻譯為高品質英文繪圖提示詞"
                                    >
                                      ✨ AI 智慧優化 / 翻譯 Prompt
                                    </button>
                                  </div>
                                  <textarea
                                    className="w-full bg-slate-950 border border-slate-850 rounded-lg p-2.5 text-xs text-slate-200 focus:outline-none focus:border-indigo-500 transition min-h-[70px]"
                                    value={scene.visualPrompt}
                                    onChange={(e) => handleUpdateSceneField(scene.id, "visualPrompt", e.target.value)}
                                    placeholder="英文提示詞，例如：A young Asian male standing on a balcony..."
                                  />
                                </div>

                                {/* Action Prompt */}
                                <div className="space-y-1">
                                  <label className="text-[9px] font-mono text-slate-500 font-bold uppercase block">影片動作描述提示詞 (Action Prompt)</label>
                                  <textarea
                                    className="w-full bg-slate-950 border border-slate-850 rounded-lg p-2.5 text-xs text-slate-200 focus:outline-none focus:border-indigo-500 transition min-h-[50px]"
                                    value={scene.actionPrompt || ""}
                                    onChange={(e) => handleUpdateSceneField(scene.id, "actionPrompt", e.target.value)}
                                    placeholder="英文動作描述，例如：The girl hugs the cat tightly."
                                  />
                                </div>

                                {/* Transition Prompt */}
                                <div className="space-y-1">
                                  <label className="text-[9px] font-mono text-slate-500 font-bold uppercase block">過渡到下個場景提示詞 (Transition Prompt)</label>
                                  <textarea
                                    className="w-full bg-slate-950 border border-slate-850 rounded-lg p-2.5 text-xs text-slate-200 focus:outline-none focus:border-indigo-500 transition min-h-[40px]"
                                    value={scene.transitionPrompt || ""}
                                    onChange={(e) => handleUpdateSceneField(scene.id, "transitionPrompt", e.target.value)}
                                    placeholder="英文過渡描述，例如：stands up and walks away."
                                  />
                                </div>

                                {/* Director's Personal Notes */}
                                <div className="space-y-1">
                                  <label className="text-[10px] font-mono text-amber-500 font-bold uppercase flex items-center gap-1">
                                    <span>🎬 導演註記 / 個人拍攝筆記 (Director's Notes)</span>
                                  </label>
                                  <textarea
                                    className="w-full bg-slate-950 border border-slate-850 rounded-lg p-2.5 text-xs text-slate-200 focus:outline-none focus:border-amber-500 transition min-h-[60px]"
                                    value={scene.directorNotes || ""}
                                    onChange={(e) => handleUpdateSceneField(scene.id, "directorNotes", e.target.value)}
                                    placeholder="在此撰寫該分鏡的導演註記、燈光配置、運鏡細節或個人備忘筆記..."
                                  />
                                </div>
                              </div>

                              {/* Right Col: Video Production & Rendering */}
                              <div className="md:col-span-5 flex flex-col space-y-4 justify-between bg-slate-950/40 p-4 rounded-xl border border-slate-850">
                                <div className="space-y-3">
                                  <span className="text-[10px] font-mono text-slate-500 font-bold tracking-wider uppercase block">
                                    🎥 本地/雲端延伸渲染中心
                                  </span>
                                  
                                  {/* Canvas preview */}
                                  <div className="relative w-full aspect-video bg-slate-900 border border-slate-800 rounded-xl overflow-hidden shadow-inner flex items-center justify-center group-video">
                                    {scene.videoUrl ? (
                                      <div className="relative w-full h-full">
                                        <video
                                          src={scene.videoUrl}
                                          className="w-full h-full object-cover"
                                          controls
                                          preload="metadata"
                                        />
                                        <div className="absolute top-2 left-2 bg-black/80 backdrop-blur text-emerald-400 text-[9px] px-2 py-0.5 rounded-md border border-emerald-500/20 font-bold font-mono z-20">
                                          已延長渲染
                                        </div>
                                      </div>
                                    ) : scene.imageUrl ? (
                                      <div className="relative w-full h-full">
                                        <img
                                          src={scene.imageUrl}
                                          alt="Storyboard preview"
                                          className="w-full h-full object-cover"
                                          referrerPolicy="no-referrer"
                                        />
                                        <div className="absolute top-2 left-2 bg-black/80 backdrop-blur text-yellow-400 text-[9px] px-2 py-0.5 rounded-md border border-yellow-500/20 font-bold font-mono z-20">
                                          首幀就緒 (靜態圖)
                                        </div>
                                      </div>
                                    ) : (
                                      <div className="flex flex-col items-center space-y-1 text-slate-600">
                                        <Clapperboard className="w-8 h-8" />
                                        <span className="text-[10px]">無渲染畫布 (請先點選下方算圖)</span>
                                      </div>
                                    )}

                                    {scene.isGeneratingVideo && (
                                      <div className="absolute inset-0 bg-black/85 backdrop-blur-sm flex flex-col items-center justify-center p-4 text-center">
                                        <RefreshCw className="w-7 h-7 text-emerald-400 animate-spin mb-2" />
                                        <span className="text-xs font-bold text-white mb-1">正在進行影格延長渲染...</span>
                                        <div className="w-3/4 bg-slate-800 h-1.5 rounded-full overflow-hidden mb-2">
                                          <div 
                                            className="bg-gradient-to-r from-emerald-500 to-teal-500 h-full transition-all duration-300"
                                            style={{ width: scene.videoProgress || "0%" }}
                                          />
                                        </div>
                                        <span className="text-[10px] text-slate-400 font-mono">進度: {scene.videoProgress || "0%"}</span>
                                        {scene.videoLogs && scene.videoLogs.length > 0 && (
                                          <div className="w-full mt-2 bg-black/90 p-2 rounded-lg text-[8px] font-mono text-emerald-400 text-left h-24 overflow-y-auto border border-emerald-500/20 select-text leading-relaxed">
                                            {scene.videoLogs.map((logLine, logIdx) => (
                                              <div key={logIdx}>{logLine}</div>
                                            ))}
                                          </div>
                                        )}
                                      </div>
                                    )}
                                  </div>

                                  {/* Error message */}
                                  {scene.videoError && (
                                    <div className="p-3 bg-red-950/40 border border-red-900/30 rounded-xl text-red-400 text-[10px] space-y-1 font-mono leading-relaxed select-text">
                                      <div className="font-bold flex items-center gap-1">
                                        <AlertCircle className="w-3.5 h-3.5" />
                                        <span>延伸渲染出錯 (代碼 {scene.videoErrorCode || "N/A"})</span>
                                      </div>
                                      <p>{scene.videoError}</p>
                                      {scene.videoLogs && scene.videoLogs.length > 0 && (
                                        <details className="mt-1">
                                          <summary className="cursor-pointer font-bold text-[9px] text-slate-400">查看完整渲染日誌</summary>
                                          <div className="mt-1 bg-black/80 p-2 rounded text-[8px] max-h-28 overflow-y-auto text-left leading-normal text-red-300">
                                            {scene.videoLogs.map((ll, idx) => <div key={idx}>{ll}</div>)}
                                          </div>
                                        </details>
                                      )}
                                    </div>
                                  )}

                                  {/* Playback & Download triggers */}
                                  <div className="space-y-2">
                                    {scene.videoUrl && (
                                      <a
                                        href={`/api/download?url=${encodeURIComponent(scene.videoUrl)}`}
                                        className="w-full py-2 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white text-xs font-bold rounded-lg transition shadow-md shadow-emerald-900/20 flex items-center justify-center gap-1.5 cursor-pointer border border-emerald-500/30"
                                        download={`toonflow-scene-${index + 1}-extended.mp4`}
                                      >
                                        <Download className="w-3.5 h-3.5" />
                                        <span>📥 下載已延長之 MP4 影片</span>
                                      </a>
                                    )}
                                    {scene.imageUrl && (
                                      <button
                                        onClick={() => {
                                          setSelectedSceneForSimulation(scene);
                                          setIsPlayingSimulation(true);
                                        }}
                                        className="w-full py-1.5 bg-slate-900 hover:bg-slate-800 text-slate-300 hover:text-white text-[10px] font-bold rounded-lg border border-slate-800 transition flex items-center justify-center gap-1 cursor-pointer"
                                      >
                                        <Eye className="w-3.5 h-3.5 text-pink-400" />
                                        <span>🎥 實時 3D 運鏡與台詞預覽 (免費)</span>
                                      </button>
                                    )}
                                  </div>
                                </div>

                                {/* Multi Action buttons */}
                                <div className="flex flex-col gap-2">
                                  <div className="grid grid-cols-3 gap-2">
                                    <button
                                      onClick={() => handleGenerateImage(scene.id, 'nanobanana')}
                                      className="w-full py-2 bg-slate-900 hover:bg-slate-800 text-slate-300 text-[9px] font-bold rounded-lg border border-slate-800 hover:border-slate-700 transition flex flex-col items-center justify-center gap-1 cursor-pointer"
                                    >
                                      {scene.isGeneratingImage ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5 text-yellow-400" />}
                                      <span>Nano 繪圖</span>
                                    </button>
                                    <button
                                      onClick={() => handleGenerateImage(scene.id, 'gemini')}
                                      className="w-full py-2 bg-indigo-950 hover:bg-indigo-900 text-indigo-300 text-[9px] font-bold rounded-lg border border-indigo-900 hover:border-indigo-700 transition flex flex-col items-center justify-center gap-1 cursor-pointer"
                                    >
                                      {scene.isGeneratingImage ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5 text-indigo-400" />}
                                      <span>Gemini 繪圖</span>
                                    </button>
                                    <button
                                      onClick={() => handleGenerateImage(scene.id, 'agnes')}
                                      className="w-full py-2 bg-pink-950 hover:bg-pink-900 text-pink-300 text-[9px] font-bold rounded-lg border border-pink-900 hover:border-pink-700 transition flex flex-col items-center justify-center gap-1 cursor-pointer"
                                    >
                                      {scene.isGeneratingImage ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5 text-pink-400" />}
                                      <span>Agnes 繪圖</span>
                                    </button>
                                  </div>
                                  {scene.isGeneratingImage && (
                                    <div className="flex flex-col gap-1.5 items-center justify-center p-2 bg-slate-900/80 rounded-lg border border-red-500/30 animate-pulse">
                                      <div className="text-[10px] text-slate-400 font-medium">
                                        AI 正在生成插圖中...
                                      </div>
                                      <div className="flex gap-2 w-full">
                                        <button
                                          onClick={() => handleStopGenerateImage(scene.id)}
                                          className="flex-1 py-1.5 bg-red-600/90 hover:bg-red-500 text-white text-[10px] font-bold rounded-md flex items-center justify-center gap-1 transition cursor-pointer z-30"
                                        >
                                          <StopCircle className="w-3.5 h-3.5" />
                                          <span>停止</span>
                                        </button>
                                        <button
                                          onClick={() => handleGenerateImage(scene.id, 'agnes')}
                                          className="flex-1 py-1.5 bg-pink-700/90 hover:bg-pink-600 text-white text-[10px] font-bold rounded-md flex items-center justify-center gap-1 transition cursor-pointer z-30"
                                        >
                                          <RefreshCw className="w-3.5 h-3.5 animate-spin" style={{ animationDuration: '4s' }} />
                                          <span>重繪 (Agnes)</span>
                                        </button>
                                      </div>
                                    </div>
                                  )}
                                  <button
                                    onClick={() => handleGenerateVideoExtended(scene.id, index)}
                                    disabled={scene.isGeneratingVideo || !scene.imageUrl}
                                    className={`w-full py-2.5 text-xs font-semibold rounded-lg border transition flex items-center justify-center gap-1.5 cursor-pointer ${
                                      !scene.imageUrl 
                                        ? "bg-slate-950 text-slate-600 border-slate-900 cursor-not-allowed opacity-55" 
                                        : "bg-gradient-to-tr from-emerald-600 to-teal-600 text-white hover:opacity-95 border-transparent shadow"
                                    }`}
                                    title={!scene.imageUrl ? "請先完成分鏡繪圖再生成影片" : "與上一幕最後一影格無縫連貫生成 5秒 影片"}
                                  >
                                    <Video className="w-4 h-4" />
                                    <span>🎬 一鍵 AI 延伸影片</span>
                                  </button>
                                </div>
                              </div>
                            </div>
                          </div>
                        ))}

                        {activeProject.scenes.length === 0 && (
                          <div className="text-center p-12 border border-dashed border-slate-800 rounded-2xl text-slate-500 text-xs">
                            此專案尚未拆解分鏡。請在上方原著小說頁面輸入劇本文字，並按下「一鍵 AI 拆解分鏡」生成豐富的故事劇本！
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* ============ TAB: STORYBOARD SCENES KEYFRAMES & AI HUB ============ */}
              {activeTab === "scenes_keyframes" && (
                <div className="grid grid-cols-1 xl:grid-cols-12 gap-8 items-start">
                  <div className="lg:col-span-4 xl:col-span-4 space-y-6">
                    {/* Settings Panel 1: Script breakdown config */}
                    <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-6 shadow-xl backdrop-blur-md space-y-4">
                      <h3 className="font-display font-bold text-sm text-white flex items-center gap-2 border-b border-slate-800 pb-3">
                        <Sliders className="w-4 h-4 text-purple-400" />
                        AI 劇本拆解引擎設定
                      </h3>

                      <div className="space-y-3">
                        {/* Selector Tabs: Mistral vs Zhipu */}
                        <div className="grid grid-cols-2 gap-2 bg-slate-950 p-1 rounded-xl border border-slate-850">
                          <button
                            onClick={() => updateActiveProject({ disassemblyEngine: "mistral" })}
                            className={`py-2 px-3 rounded-lg text-[11px] font-bold transition flex items-center justify-center gap-1 cursor-pointer ${
                              activeProject.disassemblyEngine === "mistral"
                                ? "bg-purple-500/20 text-purple-300 border border-purple-500/30 shadow"
                                : "text-slate-500 hover:text-slate-300"
                            }`}
                          >
                            <span>🔮 Mistral AI</span>
                            <span className="text-[8px] bg-purple-500/10 px-1 py-0.2 rounded text-purple-400">免費</span>
                          </button>
                          <button
                            onClick={() => updateActiveProject({ disassemblyEngine: "zhipu" })}
                            className={`py-2 px-3 rounded-lg text-[11px] font-bold transition flex items-center justify-center gap-1 cursor-pointer ${
                              activeProject.disassemblyEngine === "zhipu"
                                ? "bg-pink-500/20 text-pink-300 border border-pink-500/30 shadow"
                                : "text-slate-500 hover:text-slate-300"
                            }`}
                          >
                            <span>⚡ 智譜 AI</span>
                            <span className="text-[8px] bg-pink-500/10 px-1 py-0.2 rounded text-pink-400">自備</span>
                          </button>
                        </div>
                        <p className="text-[10px] text-slate-500 leading-relaxed pl-1">
                          {activeProject.disassemblyEngine === "mistral" 
                            ? "系統已預置免費 Mistral-Nemo-Instruct 模型，無需設定 API Key，適合快速上手。" 
                            : "智譜 GLM 模型需要到設定面板配置您的 ZHIPU_API_KEY。"}
                        </p>
                      </div>
                    </div>

                    {/* Settings Panel 2: Drawing channels & style */}
                    <div className="bg-slate-900/60 border border-slate-800 rounded-2xl p-6 shadow-xl backdrop-blur-md space-y-4">
                      <h3 className="font-display font-bold text-sm text-white flex items-center gap-2 border-b border-slate-800 pb-3">
                        <Sparkles className="w-4 h-4 text-pink-400 animate-pulse" />
                        分鏡繪圖 & 運鏡設定
                      </h3>

                      <div className="space-y-4">
                        {/* Drawing channel select */}
                        <div className="space-y-1.5">
                          <label className="text-[10px] font-mono text-slate-500 font-bold uppercase tracking-wider block">繪圖算圖通道 (Image Channel)</label>
                          <div className="grid grid-cols-2 gap-2 bg-slate-950 p-1 rounded-xl border border-slate-850">
                            <button
                              onClick={() => updateActiveProject({ drawingChannel: "flux" })}
                              className={`py-2 px-3 rounded-lg text-xs font-bold transition flex items-center justify-center gap-1 cursor-pointer ${
                                activeProject.drawingChannel === "flux"
                                  ? "bg-indigo-500/20 text-indigo-300 border border-indigo-500/30 shadow"
                                  : "text-slate-500 hover:text-slate-300"
                              }`}
                            >
                              <span>⚡ FLUX-Sch</span>
                            </button>
                            <button
                              onClick={() => updateActiveProject({ drawingChannel: "sd" })}
                              className={`py-2 px-3 rounded-lg text-xs font-bold transition flex items-center justify-center gap-1 cursor-pointer ${
                                activeProject.drawingChannel === "sd"
                                  ? "bg-purple-500/20 text-purple-300 border border-purple-500/30 shadow"
                                  : "text-slate-500 hover:text-slate-300"
                              }`}
                            >
                              <span>🌀 SD 3.5</span>
                            </button>
                          </div>
                        </div>

                        {/* Visual style selector input */}
                        <div className="space-y-1.5">
                          <label className="text-[10px] font-mono text-slate-500 font-bold uppercase tracking-wider block">視覺美術風格 (Art Style)</label>
                          <select
                            className="w-full bg-slate-950 border border-slate-850 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-indigo-500 transition cursor-pointer"
                            value={activeProject.artStyle}
                            onChange={(e) => updateActiveProject({ artStyle: e.target.value })}
                          >
                            <option value="動漫卡通動感 (Anime key visual)">動漫卡通動感 (Anime key visual)</option>
                            <option value="寫實電影感 (Cinematic Realistic)">寫實電影感 (Cinematic Realistic)</option>
                            <option value="高擬真電影質感 (Photorealistic Cinema)">高擬真電影質感 (Photorealistic Cinema)</option>
                            <option value="賽博朋克霓虹 (Cyberpunk Neon)">賽博朋克霓虹 (Cyberpunk Neon)</option>
                            <option value="美式寫實漫畫 (Cyberpunk Comic)">美式寫實漫畫 (Cyberpunk Comic)</option>
                            <option value="水彩插畫風 (Watercolor Illustration)">水彩插畫風 (Watercolor Illustration)</option>
                            <option value="中國古風水墨 (Traditional Chinese Ink)">中國古風水墨 (Traditional Chinese Ink)</option>
                            <option value="黑白鉛筆速寫 (Pencil Sketch)">黑白鉛筆速寫 (Pencil Sketch)</option>
                            <option value="可愛3D黏土風 (Claymation 3D)">可愛3D黏土風 (Claymation 3D)</option>
                          </select>
                        </div>

                        {/* Camera motion template */}
                        <div className="space-y-1.5">
                          <label className="text-[10px] font-mono text-slate-500 font-bold uppercase tracking-wider block">默認鏡頭移動 (Camera Motion)</label>
                          <select
                            className="w-full bg-slate-950 border border-slate-850 rounded-xl px-3 py-2 text-xs text-slate-200 focus:outline-none focus:border-indigo-500 transition cursor-pointer"
                            value={activeProject.cameraMotion || "經典推拉運鏡"}
                            onChange={(e) => updateActiveProject({ cameraMotion: e.target.value })}
                          >
                            <option value="經典推拉運鏡">經典推拉運鏡 (Zoom In / Out)</option>
                            <option value="左右平移掃視鏡頭">左右平移掃視鏡頭 (Pan Left / Right)</option>
                            <option value="環繞3D透視移動鏡頭">環繞3D透視移動鏡頭 (Orbit 3D)</option>
                            <option value="由下往上仰角推鏡">由下往上仰角推鏡 (Crane Shot Up)</option>
                            <option value="靜態定鏡無相機移動">靜態定鏡無相機移動 (Static Lock)</option>
                          </select>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Right Column: Workflow Trigger & Scenes List */}
                  <div className="xl:col-span-8 space-y-6 relative z-10">
                    {/* Storyboard Keyframes Banner */}
                    <div className="bg-gradient-to-r from-purple-950/40 via-indigo-900/20 to-slate-900/60 border border-purple-500/20 rounded-2xl p-5 shadow-xl flex items-center justify-between gap-6 relative z-20">
                      <div className="space-y-1">
                        <h4 className="text-sm font-bold text-white flex items-center gap-1.5">
                          <Film className="w-4 h-4 text-purple-400" />
                          AI 分鏡劇本首尾幀 (首尾轉換無縫連貫模式)
                        </h4>
                        <p className="text-xs text-slate-300 max-w-xl leading-relaxed">
                          在此模式下，各分鏡影片獨立製作。以<strong>當前分鏡產生的相片為首影格 (Start Frame)</strong>，並以<strong>下一分鏡的相片為尾影格 (End Frame)</strong>，實現影格與影格之間的無縫連貫過渡！
                        </p>
                        <p className="text-xs text-amber-400 font-medium pt-1">
                          ● 建議：影片長度必須考慮首尾幀過渡的時長，確保過渡效果合理及順暢。
                        </p>
                      </div>

                      <button
                        onClick={handleGenerateAllKeyframesSequentially}
                        disabled={isGeneratingAllKeyframesSequentially || activeProject.scenes.length === 0}
                        className="py-2.5 px-4 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white font-medium rounded-xl text-xs transition flex items-center gap-1.5 cursor-pointer disabled:opacity-55 shrink-0 hover:scale-[1.02] relative z-20"
                      >
                        {isGeneratingAllKeyframesSequentially ? (
                          <>
                            <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                            <span>自動依序首尾轉換生成中...</span>
                          </>
                        ) : (
                          <>
                            <Sparkles className="w-3.5 h-3.5 text-purple-200" />
                            <span>一鍵自動依序首尾過渡生成所有分鏡</span>
                          </>
                        )}
                      </button>
                    </div>

                    {/* Scenes List Container */}
                    <div className="space-y-4 pt-6 border-t border-slate-800">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-3">
                          <h3 className="font-display font-extrabold text-lg text-white">
                            分鏡卡片列表 ({activeProject.scenes.length} 場)
                          </h3>
                          <span className="inline-flex items-center space-x-1.5 bg-slate-900 border border-slate-800 px-2.5 py-1 rounded-full text-[10px]">
                            <span className="w-2 h-2 rounded-full bg-purple-500" />
                            <span className="text-purple-400 font-medium capitalize">首尾影格連續過渡已就緒</span>
                          </span>
                        </div>

                        <div className="flex items-center space-x-2">
                          <button
                            onClick={handleAddCustomScene}
                            className="py-1.5 px-3 bg-slate-900 hover:bg-slate-800 text-slate-300 hover:text-white text-xs font-semibold rounded-lg border border-slate-800 transition flex items-center gap-1 cursor-pointer relative z-50 pointer-events-auto"
                          >
                            <Plus className="w-3.5 h-3.5" />
                            <span>新增自定義場景</span>
                          </button>
                        </div>
                      </div>

                      {/* Scene Cards Loop */}
                      <div className="space-y-6">
                        {activeProject.scenes.map((scene, index) => (
                          <div key={scene.id} className="space-y-4">
                            {index < activeProject.scenes.length - 1 ? (
                              <div className="flex items-center space-x-2 pl-6 text-purple-400 text-[10px] font-bold font-mono">
                                <div className="w-1.5 h-1.5 rounded-full bg-purple-500" />
                                <span>🧬 首影格為「分鏡 {index + 1} 圖片」，尾影格將自動指定為「分鏡 {index + 2} 圖片」(首尾轉換過渡啟用)</span>
                              </div>
                            ) : (
                              <div className="flex items-center space-x-2 pl-6 text-purple-400 text-[10px] font-bold font-mono">
                                <div className="w-1.5 h-1.5 rounded-full bg-purple-500" />
                                <span>🧬 結尾分鏡：首影格為「分鏡 {index + 1} 圖片」，無後續分鏡作為尾影格 (將自動過渡至故事結尾)</span>
                              </div>
                            )}

                            <div 
                              draggable
                              onDragStart={(e) => handleDragStart(e, index)}
                              onDragOver={(e) => handleDragOver(e, index)}
                              onDragEnd={handleDragEnd}
                              onDrop={(e) => handleDrop(e, index)}
                              className={`bg-slate-900/60 border rounded-2xl p-6 shadow-xl backdrop-blur-md grid grid-cols-1 md:grid-cols-12 gap-6 relative group transition-all duration-200 ${
                                draggedIndex === index 
                                  ? "opacity-35 border-purple-500/50 scale-[0.98] shadow-inner" 
                                  : draggedOverIndex === index 
                                  ? "border-purple-400 bg-slate-900/90 shadow-purple-500/10 shadow-2xl scale-[1.01] ring-2 ring-purple-500/20" 
                                  : "border-slate-800 hover:border-slate-750"
                              }`}
                            >
                              {/* Delete specific scene */}
                              <button
                                onClick={() => handleDeleteScene(scene.id)}
                                className="absolute top-4 right-4 p-1.5 bg-slate-950 hover:bg-red-950/80 border border-slate-800 rounded-lg text-slate-500 hover:text-red-400 transition"
                                title="刪除此分鏡"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>

                              {/* Left Col: Scene Text Configurations (Inputs) */}
                              <div className="md:col-span-7 flex flex-col space-y-4">
                                <div className="flex items-center space-x-2">
                                  <div 
                                    className="p-1 text-slate-500 hover:text-slate-300 hover:bg-slate-800/40 rounded cursor-grab active:cursor-grabbing transition"
                                    title="拖曳調整場景順序"
                                  >
                                    <GripVertical className="w-4 h-4" />
                                  </div>
                                  <span className="bg-purple-500/10 border border-purple-500/30 text-purple-400 font-mono text-[10px] font-bold px-2 py-0.5 rounded-full">
                                    分鏡首尾幀 {index + 1}
                                  </span>
                                  {scene.durationSeconds && (
                                    <span className="bg-purple-500/10 border border-purple-500/30 text-purple-400 font-mono text-[10px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1">
                                      <Clock className="w-3 h-3" />
                                      {scene.durationSeconds}s
                                    </span>
                                  )}
                                  <input
                                    type="text"
                                    className="bg-transparent text-sm font-bold text-white border-b border-transparent hover:border-slate-850 focus:border-purple-500 focus:outline-none w-full pb-0.5 transition"
                                    value={scene.title}
                                    onChange={(e) => handleUpdateSceneField(scene.id, "title", e.target.value)}
                                  />
                                </div>

                                {/* Character select and Duration */}
                                <div className="grid grid-cols-2 gap-4">
                                  <div className="space-y-1">
                                    <label className="text-[10px] font-mono text-slate-500 font-bold uppercase block">出場角色</label>
                                    <input
                                      type="text"
                                      className="w-full bg-slate-950 border border-slate-850 rounded-lg px-3 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-indigo-500 transition"
                                      value={scene.character}
                                      onChange={(e) => handleUpdateSceneField(scene.id, "character", e.target.value)}
                                    />
                                  </div>
                                  <div className="space-y-1">
                                    <div className="flex justify-between items-center mb-0.5">
                                      <label className="text-[10px] font-mono text-slate-500 font-bold uppercase block">視頻時長 (秒)</label>
                                      {scene.durationSeconds !== estimateDialogueDuration(scene.dialogue, scene.narration) && (
                                        <button
                                          onClick={() => handleUpdateSceneField(scene.id, "durationSeconds", estimateDialogueDuration(scene.dialogue, scene.narration))}
                                          className="text-[9px] text-pink-400 hover:text-pink-300 font-bold underline cursor-pointer bg-pink-500/10 px-1.5 py-0.5 rounded transition flex items-center gap-0.5"
                                          title={`依台詞與旁白自動計算最合適時長: ${estimateDialogueDuration(scene.dialogue, scene.narration)} 秒`}
                                        >
                                          <span>💡 建議 {estimateDialogueDuration(scene.dialogue, scene.narration)}s</span>
                                        </button>
                                      )}
                                    </div>
                                    <input
                                      type="number"
                                      className="w-full bg-slate-950 border border-slate-850 rounded-lg px-3 py-1.5 text-xs text-slate-200 focus:outline-none focus:border-indigo-500 transition"
                                      value={scene.durationSeconds || 5}
                                      onChange={(e) => handleUpdateSceneField(scene.id, "durationSeconds", parseInt(e.target.value) || 5)}
                                    />
                                  </div>
                                </div>

                                {/* Subtitle / Dialogue / Audio Cue Split */}
                                <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                                  <div className="space-y-1">
                                    <label className="text-[10px] font-mono text-slate-500 font-bold uppercase block">台詞對白 (Dialogue)</label>
                                    <textarea
                                      className="w-full bg-slate-950 border border-slate-850 rounded-lg p-2.5 text-xs text-yellow-300 focus:outline-none focus:border-indigo-500 transition min-h-[60px]"
                                      value={scene.dialogue}
                                      onChange={(e) => handleUpdateSceneField(scene.id, "dialogue", e.target.value)}
                                      placeholder="角色在此場景說的對白"
                                    />
                                  </div>
                                  <div className="space-y-1">
                                    <label className="text-[10px] font-mono text-slate-500 font-bold uppercase block">場景旁白 (Narration)</label>
                                    <textarea
                                      className="w-full bg-slate-950 border border-slate-850 rounded-lg p-2.5 text-xs text-slate-300 focus:outline-none focus:border-indigo-500 transition min-h-[60px]"
                                      value={scene.narration || ""}
                                      onChange={(e) => handleUpdateSceneField(scene.id, "narration", e.target.value)}
                                      placeholder="此場景的背景氛圍旁白"
                                    />
                                  </div>
                                  <div className="space-y-1">
                                    <label className="text-[10px] font-mono text-slate-500 font-bold uppercase block">🎵 氛圍音效與背景音樂 (鏡頭音訊)</label>
                                    <textarea
                                      className="w-full bg-slate-950 border border-slate-850 rounded-lg p-2.5 text-xs text-slate-200 focus:outline-none focus:border-pink-500 transition min-h-[60px]"
                                      value={scene.audioCue || ""}
                                      onChange={(e) => handleUpdateSceneField(scene.id, "audioCue", e.target.value)}
                                      placeholder="例如：窗外淅淅瀝瀝的下雨聲，或者是雨停後的寂靜無雨聲。"
                                    />
                                  </div>
                                </div>

                                <div className="space-y-1">
                                  <div className="flex justify-between items-center">
                                    <label className="text-[10px] font-mono text-slate-500 font-bold uppercase block">AI 繪圖英文描述提示詞 (Prompt)</label>
                                    <button
                                      onClick={() => handleTranslatePrompt(scene.id)}
                                      className="text-[9px] text-indigo-400 hover:text-indigo-300 font-bold underline cursor-pointer"
                                      title="根據標題、台詞與旁白，調用 Gemini 翻譯為高品質英文繪圖提示詞"
                                    >
                                      ✨ AI 智慧優化 / 翻譯 Prompt
                                    </button>
                                  </div>
                                  <textarea
                                    className="w-full bg-slate-950 border border-slate-850 rounded-lg p-2.5 text-xs text-slate-200 focus:outline-none focus:border-indigo-500 transition min-h-[70px]"
                                    value={scene.visualPrompt}
                                    onChange={(e) => handleUpdateSceneField(scene.id, "visualPrompt", e.target.value)}
                                    placeholder="英文提示詞，例如：A young Asian male standing on a balcony..."
                                  />
                                </div>

                                {/* Action Prompt */}
                                <div className="space-y-1">
                                  <label className="text-[9px] font-mono text-slate-500 font-bold uppercase block">影片動作描述提示詞 (Action Prompt)</label>
                                  <textarea
                                    className="w-full bg-slate-950 border border-slate-850 rounded-lg p-2.5 text-xs text-slate-200 focus:outline-none focus:border-indigo-500 transition min-h-[50px]"
                                    value={scene.actionPrompt || ""}
                                    onChange={(e) => handleUpdateSceneField(scene.id, "actionPrompt", e.target.value)}
                                    placeholder="英文動作描述，例如：The girl hugs the cat tightly."
                                  />
                                </div>

                                {/* Transition Prompt */}
                                <div className="space-y-1">
                                  <label className="text-[9px] font-mono text-slate-500 font-bold uppercase block">過渡到下個場景提示詞 (Transition Prompt)</label>
                                  <textarea
                                    className="w-full bg-slate-950 border border-slate-850 rounded-lg p-2.5 text-xs text-slate-200 focus:outline-none focus:border-indigo-500 transition min-h-[40px]"
                                    value={scene.transitionPrompt || ""}
                                    onChange={(e) => handleUpdateSceneField(scene.id, "transitionPrompt", e.target.value)}
                                    placeholder="英文過渡描述，例如：stands up and walks away."
                                  />
                                </div>

                                {/* Director's Personal Notes */}
                                <div className="space-y-1">
                                  <label className="text-[10px] font-mono text-amber-500 font-bold uppercase flex items-center gap-1">
                                    <span>🎬 導演註記 / 個人拍攝筆記 (Director's Notes)</span>
                                  </label>
                                  <textarea
                                    className="w-full bg-slate-950 border border-slate-850 rounded-lg p-2.5 text-xs text-slate-200 focus:outline-none focus:border-amber-500 transition min-h-[60px]"
                                    value={scene.directorNotes || ""}
                                    onChange={(e) => handleUpdateSceneField(scene.id, "directorNotes", e.target.value)}
                                    placeholder="在此撰寫該分鏡的導演註記、燈光配置、運鏡細節 or 個人備忘筆記..."
                                  />
                                </div>
                              </div>

                              {/* Right Col: Video Production & Rendering */}
                              <div className="md:col-span-5 flex flex-col space-y-4 justify-between bg-slate-950/40 p-4 rounded-xl border border-slate-850">
                                <div className="space-y-3">
                                  <span className="text-[10px] font-mono text-slate-500 font-bold tracking-wider uppercase block">
                                    🎥 首尾影格渲染中心
                                  </span>
                                  
                                  {/* Canvas preview */}
                                  <div className="relative w-full aspect-video bg-slate-900 border border-slate-800 rounded-xl overflow-hidden shadow-inner flex items-center justify-center group-video">
                                    {scene.videoUrl ? (
                                      <div className="relative w-full h-full">
                                        <video
                                          src={scene.videoUrl}
                                          className="w-full h-full object-cover"
                                          controls
                                          autoPlay
                                          muted
                                          preload="metadata"
                                          loop
                                        />
                                      </div>
                                    ) : scene.imageUrl ? (
                                      <div className="relative w-full h-full">
                                        <img
                                          src={scene.imageUrl}
                                          alt="Storyboard preview"
                                          className="w-full h-full object-cover"
                                          referrerPolicy="no-referrer"
                                        />
                                        <div className="absolute top-2 left-2 bg-black/80 backdrop-blur text-yellow-400 text-[9px] px-2 py-0.5 rounded-md border border-yellow-500/20 font-bold font-mono z-20">
                                          首幀圖片就緒
                                        </div>
                                      </div>
                                    ) : (
                                      <div className="flex flex-col items-center space-y-1 text-slate-600">
                                        <Clapperboard className="w-8 h-8" />
                                        <span className="text-[10px]">無渲染畫布 (請先點選下方算圖)</span>
                                      </div>
                                    )}

                                    {scene.isGeneratingVideo && (
                                      <div className="absolute inset-0 bg-black/85 backdrop-blur-sm flex flex-col items-center justify-center p-4 text-center">
                                        <RefreshCw className="w-7 h-7 text-purple-400 animate-spin mb-2" />
                                        <span className="text-xs font-bold text-white mb-1">正在進行首尾影格轉換渲染...</span>
                                        <div className="w-3/4 bg-slate-800 h-1.5 rounded-full overflow-hidden mb-2">
                                          <div 
                                            className="bg-gradient-to-r from-purple-500 to-indigo-500 h-full transition-all duration-300"
                                            style={{ width: scene.videoProgress || "0%" }}
                                          />
                                        </div>
                                        <span className="text-[10px] text-slate-400 font-mono">進度: {scene.videoProgress || "0%"}</span>
                                        {scene.videoLogs && scene.videoLogs.length > 0 && (
                                          <div className="w-full mt-2 bg-black/90 p-2 rounded-lg text-[8px] font-mono text-purple-400 text-left h-24 overflow-y-auto border border-purple-500/20 select-text leading-relaxed">
                                            {scene.videoLogs.map((logLine, logIdx) => (
                                              <div key={logIdx}>{logLine}</div>
                                            ))}
                                          </div>
                                        )}
                                      </div>
                                    )}
                                  </div>

                                  {/* Error message */}
                                  {scene.videoError && (
                                    <div className="p-3 bg-red-950/40 border border-red-900/30 rounded-xl text-red-400 text-[10px] space-y-1 font-mono leading-relaxed select-text">
                                      <div className="font-bold flex items-center gap-1">
                                        <AlertCircle className="w-3.5 h-3.5" />
                                        <span>首尾轉換出錯 (代碼 {scene.videoErrorCode || "N/A"})</span>
                                      </div>
                                      <p>{scene.videoError}</p>
                                      {scene.videoLogs && scene.videoLogs.length > 0 && (
                                        <details className="mt-1">
                                          <summary className="cursor-pointer font-bold text-[9px] text-slate-400">查看完整渲染日誌</summary>
                                          <div className="mt-1 bg-black/80 p-2 rounded text-[8px] max-h-28 overflow-y-auto text-left leading-normal text-red-300">
                                            {scene.videoLogs.map((ll, idx) => <div key={idx}>{ll}</div>)}
                                          </div>
                                        </details>
                                      )}
                                    </div>
                                  )}

                                  {/* Playback & Download triggers */}
                                  <div className="space-y-2">
                                    {scene.videoUrl && (
                                      <a
                                        href={`/api/download?url=${encodeURIComponent(scene.videoUrl)}`}
                                        className="w-full py-2 bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white text-xs font-bold rounded-lg transition shadow-md shadow-purple-900/20 flex items-center justify-center gap-1.5 cursor-pointer border border-purple-500/30"
                                        download={`toonflow-scene-${index + 1}.mp4`}
                                      >
                                        <Download className="w-3.5 h-3.5" />
                                        <span>📥 下載已生成之 MP4 影片</span>
                                      </a>
                                    )}
                                    {scene.imageUrl && (
                                      <button
                                        onClick={() => {
                                          setSelectedSceneForSimulation(scene);
                                          setIsPlayingSimulation(true);
                                        }}
                                        className="w-full py-1.5 bg-slate-900 hover:bg-slate-800 text-slate-300 hover:text-white text-[10px] font-bold rounded-lg border border-slate-800 transition flex items-center justify-center gap-1 cursor-pointer"
                                      >
                                        <Eye className="w-3.5 h-3.5 text-purple-400" />
                                        <span>🎥 實時首尾過渡與台詞預覽 (免費)</span>
                                      </button>
                                    )}
                                  </div>
                                </div>

                                {/* Multi Action buttons */}
                                <div className="flex flex-col gap-2">
                                  <div className="grid grid-cols-3 gap-2">
                                    <button
                                      onClick={() => handleGenerateImage(scene.id, 'nanobanana')}
                                      className="w-full py-2 bg-slate-900 hover:bg-slate-800 text-slate-300 text-[9px] font-bold rounded-lg border border-slate-800 hover:border-slate-700 transition flex flex-col items-center justify-center gap-1 cursor-pointer"
                                    >
                                      {scene.isGeneratingImage ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5 text-yellow-400" />}
                                      <span>Nano 繪圖</span>
                                    </button>
                                    <button
                                      onClick={() => handleGenerateImage(scene.id, 'gemini')}
                                      className="w-full py-2 bg-indigo-950 hover:bg-indigo-900 text-indigo-300 text-[9px] font-bold rounded-lg border border-indigo-900 hover:border-indigo-700 transition flex flex-col items-center justify-center gap-1 cursor-pointer"
                                    >
                                      {scene.isGeneratingImage ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5 text-indigo-400" />}
                                      <span>Gemini 繪圖</span>
                                    </button>
                                    <button
                                      onClick={() => handleGenerateImage(scene.id, 'agnes')}
                                      className="w-full py-2 bg-pink-950 hover:bg-pink-900 text-pink-300 text-[9px] font-bold rounded-lg border border-pink-900 hover:border-pink-700 transition flex flex-col items-center justify-center gap-1 cursor-pointer"
                                    >
                                      {scene.isGeneratingImage ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5 text-pink-400" />}
                                      <span>Agnes 繪圖</span>
                                    </button>
                                  </div>
                                  {scene.isGeneratingImage && (
                                    <div className="flex flex-col gap-1.5 items-center justify-center p-2 bg-slate-900/80 rounded-lg border border-red-500/30 animate-pulse">
                                      <div className="text-[10px] text-slate-400 font-medium">
                                        AI 正在生成插圖中...
                                      </div>
                                      <div className="flex gap-2 w-full">
                                        <button
                                          onClick={() => handleStopGenerateImage(scene.id)}
                                          className="flex-1 py-1.5 bg-red-600/90 hover:bg-red-500 text-white text-[10px] font-bold rounded-md flex items-center justify-center gap-1 transition cursor-pointer z-30"
                                        >
                                          <StopCircle className="w-3.5 h-3.5" />
                                          <span>停止</span>
                                        </button>
                                        <button
                                          onClick={() => handleGenerateImage(scene.id, 'agnes')}
                                          className="flex-1 py-1.5 bg-pink-700/90 hover:bg-pink-600 text-white text-[10px] font-bold rounded-md flex items-center justify-center gap-1 transition cursor-pointer z-30"
                                        >
                                          <RefreshCw className="w-3.5 h-3.5 animate-spin" style={{ animationDuration: '4s' }} />
                                          <span>重繪 (Agnes)</span>
                                        </button>
                                      </div>
                                    </div>
                                  )}
                                  <button
                                    onClick={() => handleGenerateVideoKeyframes(scene.id, index)}
                                    disabled={scene.isGeneratingVideo || !scene.imageUrl}
                                    className={`w-full py-2.5 text-xs font-semibold rounded-lg border transition flex items-center justify-center gap-1.5 cursor-pointer ${
                                      !scene.imageUrl 
                                        ? "bg-slate-950 text-slate-600 border-slate-900 cursor-not-allowed opacity-55" 
                                        : "bg-gradient-to-tr from-purple-600 to-indigo-600 text-white hover:opacity-95 border-transparent shadow"
                                    }`}
                                    title={!scene.imageUrl ? "請先完成分鏡繪圖再生成影片" : "以本分鏡與下一分鏡之相片作為首尾影格過渡生成 5秒 影片"}
                                  >
                                    <Video className="w-4 h-4" />
                                    <span>🎬 一鍵 AI 首尾過渡影片</span>
                                  </button>

                                  {index < activeProject.scenes.length - 1 && (
                                    <button
                                      onClick={() => handleInsertTransitionScene(index)}
                                      className="w-full py-2.5 text-xs font-semibold rounded-lg border transition flex items-center justify-center gap-1.5 cursor-pointer bg-slate-900 text-slate-300 border-slate-800 hover:bg-slate-800 hover:text-white"
                                      title="AI 會自動偵測相鄰兩個分鏡之間的敘事斷層，並生成一個額外的過渡場景"
                                    >
                                      <Plus className="w-4 h-4" />
                                      <span>插入自動銜接場景</span>
                                    </button>
                                  )}
                                </div>
                              </div>
                            </div>
                          </div>
                        ))}

                        {activeProject.scenes.length === 0 && (
                          <div className="text-center p-12 border border-dashed border-slate-800 rounded-2xl text-slate-500 text-xs">
                            此專案尚未拆解分鏡。請在上方原著小說頁面輸入劇本文字，並按下「一鍵 AI 拆解分鏡」生成豐富的故事劇本！
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              )}

            </div>

          </div>
        )}

      {/* ================= MODAL: 3D SIMULATION PLAYBACK (本地 100% 免費影片製作大師) ================= */}
      <AnimatePresence>
        {selectedSceneForSimulation && isPlayingSimulation && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/95 z-50 flex flex-col items-center justify-center p-4 backdrop-blur"
          >
            <div className="max-w-4xl w-full flex flex-col space-y-4">
              
              {/* Header inside player */}
              <div className="flex items-center justify-between text-slate-300 px-2">
                <div className="flex items-center space-x-2">
                  <span className="text-xs bg-pink-500/20 text-pink-400 font-mono font-bold border border-pink-500/20 px-2 py-0.5 rounded">
                    本地 100% 免費影片製作大師
                  </span>
                  <h3 className="text-sm font-bold text-white">{selectedSceneForSimulation.title}</h3>
                </div>
                <button
                  onClick={() => {
                    setIsPlayingSimulation(false);
                    setSelectedSceneForSimulation(null);
                  }}
                  className="p-1.5 bg-slate-900 hover:bg-slate-800 border border-slate-800 rounded-lg text-slate-400 hover:text-white transition cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              {/* Simulated Screen with cinematic borders and zoom effect */}
              <div className="relative aspect-video w-full bg-black rounded-2xl overflow-hidden border border-slate-800 shadow-2xl flex items-center justify-center">
                
                {/* Widescreen Cinematic bars */}
                <div className="absolute top-0 inset-x-0 h-[10%] bg-black z-20" />
                <div className="absolute bottom-0 inset-x-0 h-[10%] bg-black z-20" />

                {/* Subtitle / Dialogue overlay */}
                <div className="absolute bottom-[14%] inset-x-8 text-center z-30 pointer-events-none px-4">
                  <div className="inline-block bg-black/85 backdrop-blur-md text-yellow-300 font-sans px-4 py-2 rounded-lg border border-yellow-500/10 shadow-lg font-bold text-sm md:text-base tracking-wide leading-relaxed animate-pulse">
                    【{selectedSceneForSimulation.character}】: {selectedSceneForSimulation.dialogue}
                  </div>
                </div>

                {/* Canvas image zooming with moving camera animation */}
                <div className="absolute inset-0 z-0">
                  <img
                    src={selectedSceneForSimulation.imageUrl || "https://images.unsplash.com/photo-1579783900882-c0d3dad7b119?auto=format&fit=crop&w=800&q=80"}
                    alt="Cinema storyboard zoom"
                    className="w-full h-full object-cover origin-center animate-zoomPan"
                    style={{
                      animation: "zoomPan 8s infinite alternate ease-in-out"
                    }}
                  />
                </div>

                 {/* Simulated Audio waveform visualization */}
                <div className="absolute top-12 right-6 z-30 flex flex-col items-end space-y-1.5">
                  <div className="flex items-center space-x-0.5 bg-black/75 backdrop-blur-md border border-slate-800/80 px-3 py-1.5 rounded-full text-[10px] font-mono text-pink-400 font-bold shadow-lg">
                    <Volume2 className="w-3.5 h-3.5 mr-1 text-pink-400 animate-bounce" />
                    <span>TTS 音訊合成: 已開啟 (24kHz)</span>
                    <div className="flex items-end h-3 space-x-0.5 ml-2">
                      <div className="w-0.5 bg-pink-500 animate-soundwave-1" />
                      <div className="w-0.5 bg-pink-500 animate-soundwave-2" />
                      <div className="w-0.5 bg-pink-500 animate-soundwave-3" />
                      <div className="w-0.5 bg-pink-500 animate-soundwave-4" />
                    </div>
                  </div>
                  {selectedSceneForSimulation.audioCue && (
                    <div className="bg-black/85 backdrop-blur-md border border-pink-500/20 text-pink-300 font-sans px-3 py-1 text-[10px] font-bold rounded-lg max-w-[280px] shadow-lg flex items-center gap-1 animate-pulse">
                      <span className="text-yellow-400">🎵</span>
                      <span className="truncate" title={selectedSceneForSimulation.audioCue}>
                        音訊氛圍：{selectedSceneForSimulation.audioCue}
                      </span>
                    </div>
                  )}
                </div>

              </div>

              {/* Sub-text explanation */}
              <div className="bg-slate-900 border border-slate-800 p-4 rounded-xl text-xs text-slate-400 text-center leading-relaxed">
                正在以 <strong>{activeProject?.cameraMotion || "經典推拉運鏡"}</strong> 進行實時 3D 相機移動渲染。寬螢幕字幕、聲波合成已完成，支援流暢導出。
              </div>

            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ================= MODAL: DELETE PROJECT CONFIRMATION ================= */}
      <AnimatePresence>
        {projectToDelete && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm"
          >
            <motion.div 
              initial={{ scale: 0.95, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.95, opacity: 0 }}
              className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-sm overflow-hidden shadow-2xl relative"
            >
              <div className="p-6">
                <div className="w-12 h-12 rounded-full bg-red-500/20 flex items-center justify-center mb-4 text-red-500">
                  <Trash2 className="w-6 h-6" />
                </div>
                <h3 className="text-xl font-bold text-white mb-2">Delete Project?</h3>
                <p className="text-slate-400 text-sm mb-6">
                  This action cannot be undone. All scenes and characters within this project will be permanently deleted.
                </p>
                <div className="flex items-center gap-3 w-full">
                  <button 
                    onClick={() => setProjectToDelete(null)}
                    className="flex-1 py-2.5 px-4 rounded-xl border border-slate-700 text-slate-300 hover:bg-slate-800 transition font-bold text-sm"
                  >
                    Cancel
                  </button>
                  <button 
                    onClick={confirmDeleteProject}
                    className="flex-1 py-2.5 px-4 rounded-xl bg-red-600 hover:bg-red-500 text-white transition font-bold text-sm"
                  >
                    Delete
                  </button>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* ================= SETTINGS DRAWER ================= */}
      <AnimatePresence>
        {isSettingsOpen && (
          <div className="fixed inset-0 z-50 overflow-hidden">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 0.5 }}
              exit={{ opacity: 0 }}
              onClick={() => setIsSettingsOpen(false)}
              className="absolute inset-0 bg-black"
            />

            <div className="absolute inset-y-0 right-0 max-w-md w-full flex pl-10">
              <motion.div 
                initial={{ x: "100%" }}
                animate={{ x: 0 }}
                exit={{ x: "100%" }}
                className="w-screen max-w-md bg-slate-900 border-l border-slate-800 p-6 flex flex-col space-y-6 shadow-2xl relative"
              >
                {/* Close Settings */}
                <button
                  onClick={() => setIsSettingsOpen(false)}
                  className="absolute top-4 right-4 p-1.5 bg-slate-950 hover:bg-slate-850 border border-slate-800 rounded-lg text-slate-400 hover:text-white transition cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>

                <div className="space-y-1 pr-10">
                  <h3 className="font-display font-extrabold text-lg text-white flex items-center gap-2">
                    <Settings className="w-5 h-5 text-pink-500" />
                    Toonflow Settings
                  </h3>
                  <p className="text-xs text-slate-400">Configure your professional AI video keys and integrations.</p>
                </div>

                <div className="space-y-5 flex-1 overflow-y-auto">
                  {/* Custom API key parameter input */}
                  <div className="space-y-2">
                    <label className="text-xs text-slate-300 font-bold uppercase block">
                      個人專屬 Agnes API Key (AGNES_API_KEY)
                    </label>
                    <input
                      type="password"
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-3 text-xs font-mono text-slate-200 focus:outline-none focus:border-pink-500 transition placeholder:text-slate-700"
                      placeholder="cpk-CJxrCSyi..."
                      value={customApiKey}
                      onChange={(e) => handleSaveApiKey(e.target.value)}
                    />
                    <div className="bg-slate-950 p-3.5 border border-slate-850 rounded-xl text-[10px] text-slate-400 leading-normal space-y-1">
                      <p className="font-bold text-slate-300">💡 提示與免費額度說明</p>
                      <p>
                        預設免費用量：我們已在伺服器後台環境中為您內置配置了目前最新可成功調用的內建有效金鑰，您無需設定即可直接成功調用。
                      </p>
                      <p className="text-indigo-400 font-bold">
                        如果您有自己註冊的 Agnes 帳號，在此貼上您的金鑰後，系統會將它儲存於您的瀏覽器本地，並在生成影片時自動以您的個人配額發起請求！
                      </p>
                    </div>
                  </div>

                  {/* Force Reset Task Lock Section */}
                  <div className="bg-slate-950 p-4 border border-slate-850 rounded-xl space-y-2">
                    <p className="text-xs font-bold text-slate-300">⚙️ 影片生成狀態修復</p>
                    <p className="text-[10px] text-slate-400 leading-normal">
                      如果系統提示「A video generation is already in progress」或生成進度卡住，請點擊下方按鈕強制清除背景任務排程鎖。
                    </p>
                    <button
                      onClick={() => handleResetVideoTask()}
                      className="w-full py-2 bg-pink-600 hover:bg-pink-700 text-white text-xs font-semibold rounded-lg transition flex items-center justify-center gap-1.5 cursor-pointer shadow"
                    >
                      <RefreshCw className="w-3.5 h-3.5" />
                      <span>強制重置影片生成鎖 (Force Reset Lock)</span>
                    </button>
                  </div>

                  <div className="border-t border-slate-800/80 pt-4 space-y-2">
                    <p className="text-xs font-bold text-slate-400">Environment Metadata</p>
                    <div className="bg-slate-950 p-3 rounded-lg text-[11px] font-mono text-slate-500 space-y-1">
                      <div className="flex justify-between">
                        <span>PORT:</span>
                        <span>3000</span>
                      </div>
                      <div className="flex justify-between">
                        <span>NODE_ENV:</span>
                        <span>development</span>
                      </div>
                      <div className="flex justify-between">
                        <span>VITE_HMR:</span>
                        <span>disabled</span>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="border-t border-slate-850 pt-4">
                  <button
                    onClick={() => setIsSettingsOpen(false)}
                    className="w-full py-2.5 bg-slate-800 hover:bg-slate-700 border border-slate-750 text-white font-medium rounded-xl text-xs transition text-center"
                  >
                    關閉設定並返回
                  </button>
                </div>

              </motion.div>
            </div>
          </div>
        )}
      </AnimatePresence>

      {/* ================= PRINT / PDF SCRIPT PREVIEW MODAL ================= */}
      <AnimatePresence>
        {isPrintModalOpen && activeProject && (
          <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/85 backdrop-blur-sm flex justify-center items-start p-4 md:p-8">
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              className="bg-slate-900 border border-slate-800 w-full max-w-5xl rounded-2xl shadow-2xl flex flex-col overflow-hidden relative"
            >
              {/* Top Action Bar (hidden when printing) */}
              <div className="no-print bg-slate-900/95 border-b border-slate-800/80 px-6 py-4 flex items-center justify-between sticky top-0 z-30 backdrop-blur-md">
                <div className="flex items-center space-x-2.5">
                  <Printer className="w-5 h-5 text-pink-500 animate-pulse" />
                  <div>
                    <h3 className="font-display font-extrabold text-white text-sm">
                      導演劇本與分鏡腳本預覽 (Screenplay & Storyboard)
                    </h3>
                    <p className="text-[10px] text-slate-400">
                      專案：{activeProject.name} | 共 {activeProject.scenes.length} 個分鏡場景
                    </p>
                  </div>
                </div>

                <div className="flex items-center space-x-3">
                  <button
                    onClick={() => window.print()}
                    className="py-2 px-4 bg-gradient-to-r from-pink-600 to-indigo-600 hover:from-pink-500 hover:to-indigo-500 text-white text-xs font-bold rounded-xl transition flex items-center gap-1.5 cursor-pointer shadow-lg shadow-pink-500/10"
                  >
                    <Printer className="w-4 h-4" />
                    <span>立即列印 / 另存為 PDF</span>
                  </button>
                  <button
                    onClick={() => setIsPrintModalOpen(false)}
                    className="p-2 bg-slate-800 hover:bg-slate-700 border border-slate-700 rounded-xl text-slate-300 hover:text-white transition cursor-pointer"
                    title="關閉預覽"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Printable Area (Main Sheet) */}
              <div id="print-preview-modal" className="flex-1 bg-slate-950 p-6 md:p-10 text-slate-100 overflow-y-auto max-h-[80vh] scrollbar-thin">
                
                {/* Print Banner */}
                <div className="border-b border-slate-800 pb-6 mb-8 flex flex-col md:flex-row justify-between items-start md:items-end gap-4">
                  <div className="space-y-2">
                    <span className="text-[10px] bg-indigo-500/10 text-indigo-400 font-mono tracking-widest uppercase font-extrabold border border-indigo-500/20 px-2 py-0.5 rounded">
                      ToonFlow Storyboard & Director's Book
                    </span>
                    <h1 className="font-display font-black text-2xl md:text-3xl text-white tracking-tight leading-tight">
                      {activeProject.name}
                    </h1>
                    {activeProject.novelText && (
                      <p className="text-xs text-slate-400 max-w-2xl line-clamp-2 italic">
                        原著內容摘要：{activeProject.novelText}
                      </p>
                    )}
                  </div>
                  <div className="text-left md:text-right text-[10px] font-mono text-slate-500 space-y-1">
                    <p>編制日期: {new Date().toLocaleDateString()}</p>
                    <p>創立時間: {activeProject.createdAt}</p>
                    <p>劇本系統: ToonFlow Studio v2.0</p>
                  </div>
                </div>

                {/* Cast / Characters Section */}
                {activeProject.characters && activeProject.characters.length > 0 && (
                  <div className="mb-10 space-y-3 print-card">
                    <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider font-mono flex items-center gap-1.5 border-b border-slate-900 pb-2">
                      <Users className="w-4 h-4 text-pink-400" />
                      <span>登場角色名冊 (Cast & Characters)</span>
                    </h3>
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                      {activeProject.characters.map((char) => (
                        <div key={char.id} className="bg-slate-900/40 border border-slate-850 p-3.5 rounded-xl space-y-2 print-bg-light">
                          <div className="flex items-center gap-2">
                            {char.imageUrl ? (
                              <img
                                src={char.imageUrl}
                                alt={char.name}
                                referrerPolicy="no-referrer"
                                className="w-8 h-8 rounded-full object-cover border border-slate-800"
                              />
                            ) : (
                              <div className="w-8 h-8 rounded-full bg-slate-800 flex items-center justify-center text-[10px] text-slate-400 font-bold uppercase border border-slate-700">
                                {char.name.slice(0, 1)}
                              </div>
                            )}
                            <div>
                              <p className="text-xs font-bold text-white print-text-dark">{char.name}</p>
                              <p className="text-[9px] text-slate-500 font-mono">風格: {char.artStyle || "預設"}</p>
                            </div>
                          </div>
                          {char.description && (
                            <p className="text-[10px] text-slate-400 leading-relaxed line-clamp-2 print-text-muted">
                              描述：{char.description}
                            </p>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {/* Storyboard List */}
                <div className="space-y-6">
                  <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider font-mono flex items-center gap-1.5 pb-2 border-b border-slate-900">
                    <Layers className="w-4 h-4 text-indigo-400" />
                    <span>分鏡對白與導演規劃腳本 (Storyboard Script)</span>
                  </h3>

                  {activeProject.scenes.length === 0 ? (
                    <div className="text-center py-12 border border-dashed border-slate-800 rounded-2xl text-slate-500 text-xs">
                      目前此專案尚無分鏡場景資料。
                    </div>
                  ) : (
                    <div className="space-y-8">
                      {activeProject.scenes.map((scene, index) => (
                        <div
                          key={scene.id}
                          className="bg-slate-900/30 border border-slate-850 rounded-2xl p-5 md:p-6 space-y-4 print-card print-bg-light relative"
                        >
                          {/* Card Header Info */}
                          <div className="flex flex-wrap justify-between items-center gap-3 border-b border-slate-850 pb-3">
                            <div className="flex items-center space-x-2.5">
                              <span className="w-6 h-6 rounded-lg bg-pink-500 text-white text-[11px] font-mono font-bold flex items-center justify-center shadow-lg shadow-pink-500/20">
                                {index + 1}
                              </span>
                              <div>
                                <h4 className="text-xs font-extrabold text-white print-text-dark">
                                  {scene.title || `未命名分鏡場景 ${index + 1}`}
                                </h4>
                                <p className="text-[9px] text-slate-500 font-mono">
                                  ID: {scene.id}
                                </p>
                              </div>
                            </div>

                            <div className="flex items-center gap-3 text-[10px] font-mono text-slate-400">
                              <span className="bg-slate-950 px-2 py-0.5 rounded border border-slate-800 print-bg-light print-text-muted">
                                🎬 角色: <strong className="text-pink-400 font-sans">{scene.character || "無"}</strong>
                              </span>
                              <span className="bg-slate-950 px-2 py-0.5 rounded border border-slate-800 print-bg-light print-text-muted">
                                ⏱️ 時長: <strong className="text-indigo-400">{scene.durationSeconds || 5} 秒</strong>
                              </span>
                            </div>
                          </div>

                          {/* Grid with image and content */}
                          <div className="grid grid-cols-1 md:grid-cols-12 gap-5">
                            {/* Visual reference thumbnail */}
                            <div className="md:col-span-4 space-y-2">
                              <div className="aspect-video bg-slate-950 border border-slate-850 rounded-xl overflow-hidden relative shadow-inner print-bg-light">
                                {scene.imageUrl ? (
                                  <img
                                    src={scene.imageUrl}
                                    alt={scene.title}
                                    referrerPolicy="no-referrer"
                                    className="w-full h-full object-cover"
                                  />
                                ) : (
                                  <div className="w-full h-full flex flex-col items-center justify-center text-[10px] text-slate-600 gap-1 p-4 text-center">
                                    <span>無分鏡預覽圖片</span>
                                    <span>No Reference Image</span>
                                  </div>
                                )}
                              </div>
                              <p className="text-[9px] font-mono text-slate-500 line-clamp-1 truncate" title={scene.imageUrl}>
                                {scene.imageUrl || "未上傳/未生成圖片網址"}
                              </p>
                            </div>

                            {/* Dialogue, narration & prompts */}
                            <div className="md:col-span-8 space-y-3 text-xs">
                              {scene.dialogue && (
                                <div className="space-y-1">
                                  <span className="text-[9px] font-mono font-bold text-yellow-500/80 uppercase block">🗣️ 角色對白 (Dialogue)</span>
                                  <div className="bg-slate-950 p-3 rounded-xl border border-slate-900 text-yellow-300 font-medium leading-relaxed print-bg-light print-text-dark">
                                    {scene.dialogue}
                                  </div>
                                </div>
                              )}

                              {scene.narration && (
                                <div className="space-y-1">
                                  <span className="text-[9px] font-mono font-bold text-slate-500 uppercase block">📖 場景旁白 (Narration)</span>
                                  <p className="text-slate-300 pl-1 leading-relaxed italic print-text-muted">
                                    {scene.narration}
                                  </p>
                                </div>
                              )}

                              {scene.audioCue && (
                                <div className="space-y-1 bg-pink-500/5 p-2 rounded-lg border border-pink-500/10 print-bg-light">
                                  <span className="text-[9px] font-mono font-bold text-pink-400 uppercase flex items-center gap-1">
                                    <span>🎵 音效與氛圍音樂 (Audio Cue)</span>
                                  </span>
                                  <p className="text-slate-300 text-[10px] pl-1 print-text-dark">
                                    {scene.audioCue}
                                  </p>
                                </div>
                              )}

                              {scene.visualPrompt && (
                                <div className="space-y-1">
                                  <span className="text-[9px] font-mono font-bold text-cyan-400/80 uppercase block">🎨 英文畫面提示詞 (Visual Prompt)</span>
                                  <div className="bg-slate-950/40 p-2 rounded-lg border border-slate-900 text-[10px] font-mono text-slate-400 leading-normal select-all print-text-muted">
                                    {scene.visualPrompt}
                                  </div>
                                </div>
                              )}
                            </div>
                          </div>

                          {/* Director Notes Row (Separated fully) */}
                          {scene.directorNotes && (
                            <div className="mt-2 pt-3 border-t border-slate-850 space-y-1 bg-amber-500/5 p-3 rounded-xl border border-amber-500/10 print-bg-light">
                              <span className="text-[9px] font-mono font-bold text-amber-500 uppercase flex items-center gap-1">
                                🎬 導演註記與個人拍攝備忘 (Director's & Camera Notes)
                              </span>
                              <p className="text-[11px] text-slate-300 pl-1 leading-relaxed print-text-dark font-sans whitespace-pre-wrap">
                                {scene.directorNotes}
                              </p>
                            </div>
                          )}

                        </div>
                      ))}
                    </div>
                  )}

                </div>

                {/* Print Footer */}
                <div className="mt-12 pt-6 border-t border-slate-900 text-center text-[10px] text-slate-600 space-y-1">
                  <p>ToonFlow Studio © 2026. All rights reserved.</p>
                  <p className="no-print">離線儲存小技巧：點擊上方列印按鈕後，在印表機目標中選擇「另存為 PDF (Save as PDF)」即可匯出完美的高解析度電子劇本！</p>
                </div>

              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>

      {/* Styled inline animation helpers */}
      <style>{`
        @keyframes zoomPan {
          0% { transform: scale(1.0) translate(0, 0); }
          50% { transform: scale(1.15) translate(1%, -1%); }
          100% { transform: scale(1.05) translate(-1%, 1%); }
        }
        .animate-zoomPan {
          animation: zoomPan 10s infinite alternate ease-in-out;
        }
        @keyframes bounce-small {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-3px); }
        }
        @keyframes soundwave {
          0%, 100% { height: 4px; }
          50% { height: 12px; }
        }
        .animate-soundwave-1 { animation: soundwave 0.8s infinite ease-in-out; }
        .animate-soundwave-2 { animation: soundwave 1.1s infinite ease-in-out; }
        .animate-soundwave-3 { animation: soundwave 0.6s infinite ease-in-out; }
        .animate-soundwave-4 { animation: soundwave 0.9s infinite ease-in-out; }

        @media print {
          body {
            background: white !important;
            color: black !important;
          }
          /* Hide everything in the main layout */
          #root > div:not(.fixed), 
          main > *:not(#print-preview-modal),
          header, footer, .no-print {
            display: none !important;
            height: 0 !important;
            overflow: hidden !important;
            visibility: hidden !important;
          }
          /* Style the printable area */
          #print-preview-modal {
            display: block !important;
            position: absolute !important;
            left: 0 !important;
            top: 0 !important;
            width: 100% !important;
            height: auto !important;
            background: white !important;
            color: black !important;
            padding: 0 !important;
            margin: 0 !important;
            box-shadow: none !important;
            border: none !important;
            overflow: visible !important;
          }
          .print-card {
            background: white !important;
            color: black !important;
            border: 1px solid #ddd !important;
            page-break-inside: avoid !important;
            margin-bottom: 20px !important;
          }
          .print-text-dark {
            color: #111 !important;
          }
          .print-text-muted {
            color: #555 !important;
          }
          .print-bg-light {
            background-color: #f9f9f9 !important;
            border-color: #eee !important;
          }
        }
      `}</style>

      </main>

      {/* Footer */}
      <footer className="border-t border-slate-900 bg-slate-950/80 backdrop-blur-md text-center py-6 text-xs text-slate-500 mt-auto relative z-10">
        <p>Built with Agnes Video V2.0 Integration & Gemini AI Engine. Toonflow Platform © 2026.</p>
      </footer>
    </div>
  );
}
