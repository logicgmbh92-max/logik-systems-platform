import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { toast } from "sonner";
import { trpc } from "@/lib/trpc";
import { Upload, Video, Trash2, ExternalLink } from "lucide-react";

export default function VideoManagement() {
  const [uploading, setUploading] = useState(false);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [formData, setFormData] = useState({
    title: "",
    description: "",
    category: "dashboard" as "dashboard" | "ai-systems" | "compliance" | "agi" | "api" | "admin",
    duration: 0,
  });

  const { data: tutorials, refetch } = trpc.tutorials.list.useQuery();
  const uploadMutation = trpc.admin.uploadVideo.useMutation({
    onSuccess: () => {
      toast.success("Video erfolgreich hochgeladen!");
      refetch();
      // Reset form
      setSelectedFile(null);
      setFormData({
        title: "",
        description: "",
        category: "dashboard",
        duration: 0,
      });
    },
    onError: (error) => {
      toast.error(`Upload fehlgeschlagen: ${error.message}`);
    },
  });

  const deleteMutation = trpc.admin.deleteVideo.useMutation({
    onSuccess: () => {
      toast.success("Video gelöscht!");
      refetch();
    },
    onError: (error) => {
      toast.error(`Löschen fehlgeschlagen: ${error.message}`);
    },
  });

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      // Check file type
      if (!file.type.startsWith("video/")) {
        toast.error("Bitte wählen Sie eine Video-Datei aus");
        return;
      }

      // Check file size (max 500MB)
      if (file.size > 500 * 1024 * 1024) {
        toast.error("Video ist zu groß (max. 500MB)");
        return;
      }

      setSelectedFile(file);

      // Get video duration
      const video = document.createElement("video");
      video.preload = "metadata";
      video.onloadedmetadata = () => {
        window.URL.revokeObjectURL(video.src);
        setFormData((prev) => ({ ...prev, duration: Math.floor(video.duration) }));
      };
      video.src = URL.createObjectURL(file);
    }
  };

  const handleUpload = async () => {
    if (!selectedFile) {
      toast.error("Bitte wählen Sie eine Video-Datei aus");
      return;
    }

    if (!formData.title || !formData.description) {
      toast.error("Bitte füllen Sie alle Felder aus");
      return;
    }

    setUploading(true);

    try {
      // Convert file to base64
      const reader = new FileReader();
      reader.onload = async () => {
        const base64 = reader.result as string;

        await uploadMutation.mutateAsync({
          filename: selectedFile.name,
          fileData: base64,
          title: formData.title,
          description: formData.description,
          category: formData.category,
          duration: formData.duration,
        });

        setUploading(false);
      };

      reader.onerror = () => {
        toast.error("Fehler beim Lesen der Datei");
        setUploading(false);
      };

      reader.readAsDataURL(selectedFile);
    } catch (error) {
      console.error("Upload error:", error);
      setUploading(false);
    }
  };

  const formatDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, "0")}`;
  };

  const getCategoryLabel = (category: string) => {
    const labels = {
      dashboard: "Dashboard",
      "ai-systems": "AI-Systeme",
      compliance: "Compliance",
      agi: "AGI",
      api: "API",
      admin: "Admin",
    };
    return labels[category as keyof typeof labels] || category;
  };

  return (
    <div className="container py-8 space-y-8">
      <div>
        <h1 className="text-3xl font-bold">Video-Verwaltung</h1>
        <p className="text-muted-foreground mt-2">
          Laden Sie Tutorial-Videos hoch und verwalten Sie bestehende Videos
        </p>
      </div>

      {/* Upload Form */}
      <Card>
        <CardHeader>
          <CardTitle>Neues Video hochladen</CardTitle>
          <CardDescription>
            Laden Sie ein Tutorial-Video hoch. Unterstützte Formate: MP4, WebM, MOV (max. 500MB)
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="video-file">Video-Datei</Label>
            <div className="flex items-center gap-4">
              <Input
                id="video-file"
                type="file"
                accept="video/*"
                onChange={handleFileSelect}
                disabled={uploading}
              />
              {selectedFile && (
                <span className="text-sm text-muted-foreground">
                  {(selectedFile.size / (1024 * 1024)).toFixed(2)} MB
                </span>
              )}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="title">Titel</Label>
              <Input
                id="title"
                value={formData.title}
                onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                placeholder="z.B. Dashboard-Übersicht"
                disabled={uploading}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="category">Kategorie</Label>
              <Select
                value={formData.category}
                onValueChange={(value: any) => setFormData({ ...formData, category: value })}
                disabled={uploading}
              >
                <SelectTrigger id="category">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="dashboard">Dashboard</SelectItem>
                  <SelectItem value="ai-systems">AI-Systeme</SelectItem>
                  <SelectItem value="compliance">Compliance</SelectItem>
                  <SelectItem value="agi">AGI</SelectItem>
                  <SelectItem value="api">API</SelectItem>
                  <SelectItem value="admin">Admin</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Beschreibung</Label>
            <Textarea
              id="description"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              placeholder="Beschreiben Sie, was in diesem Video gelernt wird..."
              rows={3}
              disabled={uploading}
            />
          </div>

          {formData.duration > 0 && (
            <div className="text-sm text-muted-foreground">
              Dauer: {formatDuration(formData.duration)}
            </div>
          )}

          <Button onClick={handleUpload} disabled={uploading || !selectedFile} className="w-full">
            <Upload className="w-4 h-4 mr-2" />
            {uploading ? "Wird hochgeladen..." : "Video hochladen"}
          </Button>
        </CardContent>
      </Card>

      {/* Video List */}
      <Card>
        <CardHeader>
          <CardTitle>Bestehende Videos ({tutorials?.length || 0})</CardTitle>
          <CardDescription>Verwalten Sie alle hochgeladenen Tutorial-Videos</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {tutorials && tutorials.length > 0 ? (
              tutorials.map((tutorial) => (
                <div
                  key={tutorial.id}
                  className="flex items-start gap-4 p-4 border rounded-lg hover:bg-accent/50 transition-colors"
                >
                  <div className="flex-shrink-0">
                    {tutorial.thumbnail ? (
                      <img
                        src={tutorial.thumbnail}
                        alt={tutorial.title}
                        className="w-32 h-20 object-cover rounded"
                      />
                    ) : (
                      <div className="w-32 h-20 bg-muted rounded flex items-center justify-center">
                        <Video className="w-8 h-8 text-muted-foreground" />
                      </div>
                    )}
                  </div>

                  <div className="flex-1 min-w-0">
                    <h3 className="font-semibold truncate">{tutorial.title}</h3>
                    <p className="text-sm text-muted-foreground line-clamp-2 mt-1">
                      {tutorial.description}
                    </p>
                    <div className="flex items-center gap-4 mt-2 text-xs text-muted-foreground">
                      <span className="px-2 py-1 bg-primary/10 text-primary rounded">
                        {getCategoryLabel(tutorial.category)}
                      </span>
                      <span>{formatDuration(tutorial.duration)}</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    <Button variant="outline" size="sm" asChild>
                      <a href={tutorial.url} target="_blank" rel="noopener noreferrer">
                        <ExternalLink className="w-4 h-4" />
                      </a>
                    </Button>
                    <Button
                      variant="destructive"
                      size="sm"
                      onClick={() => {
                        if (confirm(`Video "${tutorial.title}" wirklich löschen?`)) {
                          deleteMutation.mutate({ id: parseInt(tutorial.id) || 0 });
                        }
                      }}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              ))
            ) : (
              <div className="text-center py-12 text-muted-foreground">
                <Video className="w-12 h-12 mx-auto mb-4 opacity-50" />
                <p>Noch keine Videos hochgeladen</p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
