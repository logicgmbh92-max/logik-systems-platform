/**
 * Video Tutorial Management System
 * 
 * This module manages video tutorial URLs and metadata.
 * Videos should be hosted on YouTube, Vimeo, or S3.
 */

export interface VideoTutorial {
  id: string;
  title: string;
  description: string;
  url: string;
  duration: number; // in seconds
  category: "dashboard" | "ai-systems" | "compliance" | "agi" | "api" | "admin";
  order: number;
  thumbnail?: string;
}

// In-memory storage for uploaded videos (in production, use database)
const uploadedTutorials: VideoTutorial[] = [];

// Default video tutorials (placeholder URLs - replace with real videos)
export const DEFAULT_TUTORIALS: VideoTutorial[] = [
  {
    id: "dashboard-overview",
    title: "Dashboard-Übersicht",
    description: "Lernen Sie die wichtigsten Features des Dashboards kennen: Compliance-Status, AI-Systeme und Alerts.",
    url: "https://www.youtube.com/embed/dQw4w9WgXcQ", // Placeholder - replace with real video
    duration: 300, // 5 minutes
    category: "dashboard",
    order: 1,
    thumbnail: "https://img.youtube.com/vi/dQw4w9WgXcQ/maxresdefault.jpg",
  },
  {
    id: "ai-system-registration",
    title: "AI-System registrieren",
    description: "Schritt-für-Schritt-Anleitung zum Hinzufügen und Klassifizieren Ihrer AI-Systeme.",
    url: "https://www.youtube.com/embed/dQw4w9WgXcQ", // Placeholder
    duration: 420, // 7 minutes
    category: "ai-systems",
    order: 2,
    thumbnail: "https://img.youtube.com/vi/dQw4w9WgXcQ/maxresdefault.jpg",
  },
  {
    id: "risk-classification",
    title: "Risikoeinstufung verstehen",
    description: "Erfahren Sie, wie die automatische Risikoeinstufung funktioniert und was die verschiedenen Stufen bedeuten.",
    url: "https://www.youtube.com/embed/dQw4w9WgXcQ", // Placeholder
    duration: 360, // 6 minutes
    category: "ai-systems",
    order: 3,
    thumbnail: "https://img.youtube.com/vi/dQw4w9WgXcQ/maxresdefault.jpg",
  },
  {
    id: "compliance-monitoring",
    title: "Compliance-Monitoring",
    description: "Nutzen Sie die Echtzeit-Überwachung und automatische Compliance-Checks für Ihre AI-Systeme.",
    url: "https://www.youtube.com/embed/dQw4w9WgXcQ", // Placeholder
    duration: 480, // 8 minutes
    category: "compliance",
    order: 4,
    thumbnail: "https://img.youtube.com/vi/dQw4w9WgXcQ/maxresdefault.jpg",
  },
  {
    id: "agi-swarm",
    title: "AGI-Schwarm-Intelligenz",
    description: "Entdecken Sie die 8-köpfige AGI-Schwarm-Intelligenz und wie sie Ihre Compliance verbessert.",
    url: "https://www.youtube.com/embed/dQw4w9WgXcQ", // Placeholder
    duration: 540, // 9 minutes
    category: "agi",
    order: 5,
    thumbnail: "https://img.youtube.com/vi/dQw4w9WgXcQ/maxresdefault.jpg",
  },
  {
    id: "algorithm-generation",
    title: "Algorithmus-Generierung",
    description: "Sehen Sie, wie die AGI automatisch Compliance-Algorithmen generiert und optimiert.",
    url: "https://www.youtube.com/embed/dQw4w9WgXcQ", // Placeholder
    duration: 420, // 7 minutes
    category: "agi",
    order: 6,
    thumbnail: "https://img.youtube.com/vi/dQw4w9WgXcQ/maxresdefault.jpg",
  },
  {
    id: "api-integration",
    title: "API-Integration",
    description: "Integrieren Sie die LOGIK SYSTEMS API in Ihre eigenen Systeme und Workflows.",
    url: "https://www.youtube.com/embed/dQw4w9WgXcQ", // Placeholder
    duration: 600, // 10 minutes
    category: "api",
    order: 7,
    thumbnail: "https://img.youtube.com/vi/dQw4w9WgXcQ/maxresdefault.jpg",
  },
];

/**
 * Get all video tutorials (default + uploaded)
 */
export function getAllTutorials(): VideoTutorial[] {
  return [...DEFAULT_TUTORIALS, ...uploadedTutorials];
}

/**
 * Get tutorials by category
 */
export function getTutorialsByCategory(category: VideoTutorial["category"]): VideoTutorial[] {
  return DEFAULT_TUTORIALS.filter((t) => t.category === category);
}

/**
 * Get single tutorial by ID
 */
export function getTutorialById(id: string): VideoTutorial | undefined {
  return DEFAULT_TUTORIALS.find((t) => t.id === id);
}

/**
 * Format duration in human-readable format
 */
export function formatDuration(seconds: number): string {
  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = seconds % 60;
  return `${minutes}:${remainingSeconds.toString().padStart(2, "0")}`;
}

/**
 * Get YouTube video ID from URL
 */
export function getYouTubeVideoId(url: string): string | null {
  const match = url.match(/(?:youtube\.com\/(?:[^\/]+\/.+\/|(?:v|e(?:mbed)?)\/|.*[?&]v=)|youtu\.be\/)([^"&?\/\s]{11})/);
  return match ? match[1] : null;
}

/**
 * Get Vimeo video ID from URL
 */
export function getVimeoVideoId(url: string): string | null {
  const match = url.match(/vimeo\.com\/(?:video\/)?(\d+)/);
  return match ? match[1] : null;
}

/**
 * Convert regular YouTube/Vimeo URL to embed URL
 */
export function getEmbedUrl(url: string): string {
  // YouTube
  const youtubeId = getYouTubeVideoId(url);
  if (youtubeId) {
    return `https://www.youtube.com/embed/${youtubeId}`;
  }

  // Vimeo
  const vimeoId = getVimeoVideoId(url);
  if (vimeoId) {
    return `https://player.vimeo.com/video/${vimeoId}`;
  }

  // Already an embed URL or direct video file
  return url;
}

/**
 * Create a new video tutorial
 */
export function createVideoTutorial(data: Omit<VideoTutorial, "id" | "order">): VideoTutorial {
  const id = `uploaded-${Date.now()}-${Math.random().toString(36).substring(7)}`;
  const order = DEFAULT_TUTORIALS.length + uploadedTutorials.length + 1;
  
  const tutorial: VideoTutorial = {
    id,
    order,
    ...data,
  };
  
  uploadedTutorials.push(tutorial);
  return tutorial;
}

/**
 * Delete a video tutorial
 */
export function deleteVideoTutorial(id: number): boolean {
  // Convert number ID to string ID for uploaded tutorials
  const stringId = `uploaded-${id}`;
  const index = uploadedTutorials.findIndex((t) => t.id === stringId || t.id === id.toString());
  
  if (index !== -1) {
    uploadedTutorials.splice(index, 1);
    return true;
  }
  
  return false;
}
