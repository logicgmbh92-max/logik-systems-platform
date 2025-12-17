import { useState } from "react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { PlayCircle, X, CheckCircle2 } from "lucide-react";

export interface Tutorial {
  id: string;
  title: string;
  description: string;
  videoUrl: string;
  duration: string;
  category: "getting-started" | "features" | "advanced" | "agi";
}

const TUTORIALS: Tutorial[] = [
  {
    id: "dashboard-overview",
    title: "Dashboard Overview",
    description: "Learn how to navigate your compliance dashboard and understand key metrics",
    videoUrl: "https://www.youtube.com/embed/dQw4w9WgXcQ", // Replace with actual tutorial videos
    duration: "3:45",
    category: "getting-started",
  },
  {
    id: "register-ai-system",
    title: "Register Your First AI System",
    description: "Step-by-step guide to adding and configuring AI systems",
    videoUrl: "https://www.youtube.com/embed/dQw4w9WgXcQ",
    duration: "5:20",
    category: "getting-started",
  },
  {
    id: "risk-classification",
    title: "Understanding Risk Classification",
    description: "How our AGI classifies AI systems according to EU AI Act",
    videoUrl: "https://www.youtube.com/embed/dQw4w9WgXcQ",
    duration: "7:15",
    category: "features",
  },
  {
    id: "compliance-monitoring",
    title: "Real-time Compliance Monitoring",
    description: "Set up alerts and monitor compliance status automatically",
    videoUrl: "https://www.youtube.com/embed/dQw4w9WgXcQ",
    duration: "6:30",
    category: "features",
  },
  {
    id: "agi-swarm",
    title: "AGI Swarm Intelligence",
    description: "Interact with our 8-head AGI swarm for compliance assistance",
    videoUrl: "https://www.youtube.com/embed/dQw4w9WgXcQ",
    duration: "8:45",
    category: "agi",
  },
  {
    id: "algorithm-generation",
    title: "Algorithm Generation",
    description: "How the superintelligence generates custom compliance algorithms",
    videoUrl: "https://www.youtube.com/embed/dQw4w9WgXcQ",
    duration: "10:20",
    category: "advanced",
  },
  {
    id: "api-integration",
    title: "API Integration Guide",
    description: "Connect your systems using our powerful API",
    videoUrl: "https://www.youtube.com/embed/dQw4w9WgXcQ",
    duration: "12:00",
    category: "advanced",
  },
];

interface VideoTutorialProps {
  tutorialId?: string;
  trigger?: React.ReactNode;
  autoOpen?: boolean;
}

export function VideoTutorial({ tutorialId, trigger, autoOpen = false }: VideoTutorialProps) {
  const [open, setOpen] = useState(autoOpen);
  const [selectedTutorial, setSelectedTutorial] = useState<Tutorial | null>(
    tutorialId ? TUTORIALS.find(t => t.id === tutorialId) || null : null
  );
  const [completedTutorials, setCompletedTutorials] = useState<string[]>([]);
  
  const handleTutorialSelect = (tutorial: Tutorial) => {
    setSelectedTutorial(tutorial);
  };
  
  const handleMarkComplete = () => {
    if (selectedTutorial && !completedTutorials.includes(selectedTutorial.id)) {
      setCompletedTutorials([...completedTutorials, selectedTutorial.id]);
    }
  };
  
  const getCategoryColor = (category: Tutorial["category"]) => {
    switch (category) {
      case "getting-started":
        return "bg-green-100 text-green-800";
      case "features":
        return "bg-blue-100 text-blue-800";
      case "advanced":
        return "bg-purple-100 text-purple-800";
      case "agi":
        return "bg-pink-100 text-pink-800";
      default:
        return "bg-gray-100 text-gray-800";
    }
  };
  
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>
        {trigger || (
          <Button variant="outline" size="sm">
            <PlayCircle className="mr-2 h-4 w-4" />
            Watch Tutorial
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="max-w-5xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Video Tutorials</DialogTitle>
          <DialogDescription>
            Learn how to use LOGIK SYSTEMS with our comprehensive video guides
          </DialogDescription>
        </DialogHeader>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mt-4">
          {/* Tutorial List */}
          <div className="md:col-span-1 space-y-2">
            <h3 className="font-semibold text-sm mb-3">All Tutorials</h3>
            {TUTORIALS.map((tutorial) => (
              <button
                key={tutorial.id}
                onClick={() => handleTutorialSelect(tutorial)}
                className={`w-full text-left p-3 rounded-lg border transition-colors ${
                  selectedTutorial?.id === tutorial.id
                    ? "border-primary bg-primary/5"
                    : "border-border hover:border-primary/50"
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <p className="font-medium text-sm truncate">{tutorial.title}</p>
                      {completedTutorials.includes(tutorial.id) && (
                        <CheckCircle2 className="h-4 w-4 text-green-500 flex-shrink-0" />
                      )}
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge variant="secondary" className={`text-xs ${getCategoryColor(tutorial.category)}`}>
                        {tutorial.category.replace("-", " ")}
                      </Badge>
                      <span className="text-xs text-muted-foreground">{tutorial.duration}</span>
                    </div>
                  </div>
                </div>
              </button>
            ))}
          </div>
          
          {/* Video Player */}
          <div className="md:col-span-2">
            {selectedTutorial ? (
              <div className="space-y-4">
                <div className="aspect-video bg-black rounded-lg overflow-hidden">
                  <iframe
                    src={selectedTutorial.videoUrl}
                    title={selectedTutorial.title}
                    className="w-full h-full"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                    allowFullScreen
                  />
                </div>
                
                <div>
                  <div className="flex items-start justify-between mb-2">
                    <div>
                      <h3 className="text-lg font-semibold">{selectedTutorial.title}</h3>
                      <p className="text-sm text-muted-foreground">{selectedTutorial.description}</p>
                    </div>
                    {!completedTutorials.includes(selectedTutorial.id) && (
                      <Button onClick={handleMarkComplete} variant="outline" size="sm">
                        <CheckCircle2 className="mr-2 h-4 w-4" />
                        Mark Complete
                      </Button>
                    )}
                  </div>
                  
                  <div className="flex items-center gap-4 text-sm text-muted-foreground">
                    <span>Duration: {selectedTutorial.duration}</span>
                    <Badge variant="secondary" className={getCategoryColor(selectedTutorial.category)}>
                      {selectedTutorial.category.replace("-", " ")}
                    </Badge>
                  </div>
                </div>
              </div>
            ) : (
              <div className="aspect-video bg-muted rounded-lg flex items-center justify-center">
                <div className="text-center">
                  <PlayCircle className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
                  <p className="text-muted-foreground">Select a tutorial to watch</p>
                </div>
              </div>
            )}
          </div>
        </div>
        
        <div className="mt-4 pt-4 border-t">
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">
              Progress: {completedTutorials.length} of {TUTORIALS.length} completed
            </span>
            <div className="flex gap-2">
              <Button variant="outline" size="sm" onClick={() => setOpen(false)}>
                Close
              </Button>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

// Contextual Help Button Component
interface HelpButtonProps {
  tutorialId: string;
  position?: "top-right" | "bottom-right";
}

export function HelpButton({ tutorialId, position = "bottom-right" }: HelpButtonProps) {
  const positionClasses = {
    "top-right": "top-4 right-4",
    "bottom-right": "bottom-4 right-4",
  };
  
  return (
    <div className={`fixed ${positionClasses[position]} z-50`}>
      <VideoTutorial
        tutorialId={tutorialId}
        trigger={
          <Button size="sm" className="shadow-lg">
            <PlayCircle className="mr-2 h-4 w-4" />
            Help
          </Button>
        }
      />
    </div>
  );
}
