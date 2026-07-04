export interface Scene {
  id: string;
  title: string;
  dialogue: string;
  narration?: string;
  character: string;
  visualPrompt: string;
  actionPrompt?: string;
  transitionPrompt?: string;
  durationSeconds?: number;
  imageUrl?: string;
  videoUrl?: string;
  isGeneratingImage?: boolean;
  isGeneratingVideo?: boolean;
  videoProgress?: string;
  videoLogs?: string[];
  videoError?: string;
  videoErrorCode?: number;
  audioCue?: string;
  directorNotes?: string;
}

export interface Character {
  id: string;
  name: string;
  description: string;
  role?: string;
  avatarUrl?: string;
  avatarUrls?: string[];
  uploadedAvatarUrl?: string;
  uploadedAvatarUrls?: string[];
  isGeneratingAvatar?: boolean;
  artStyle?: string;
  age?: string;
  clothing?: string;
  personality?: string;
  seed?: number;
}

export interface Project {
  id: string;
  name: string;
  createdAt: string;
  novelText: string;
  scenes: Scene[];
  characters: Character[];
  // Configurations
  disassemblyEngine: "mistral" | "zhipu";
  selectedModel: string;
  drawingChannel: "flux" | "sd";
  artStyle: string;
  cameraMotion: string;
  agnesVideoMode?: "fast" | "balanced" | "quality";
  agnesImageMode?: "fast" | "balanced" | "quality";
}

export interface TaskState {
  status: "idle" | "running" | "completed" | "failed" | "in_progress";
  progress: string;
  logs: string[];
  error?: string;
  errorCode?: number;
  outputPath?: string;
  prompt?: string;
}
