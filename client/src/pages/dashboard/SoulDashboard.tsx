import { useAuth } from "@/_core/hooks/useAuth";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { trpc } from "@/lib/trpc";
import { Heart, Brain, Sparkles, Activity, MessageCircle, Clock, TrendingUp } from "lucide-react";
import { Progress } from "@/components/ui/progress";
import { Textarea } from "@/components/ui/textarea";
import { useState } from "react";
import { toast } from "sonner";

export default function SoulDashboard() {
  const { user, loading } = useAuth();
  const [question, setQuestion] = useState("");
  
  const { data: vitalSigns, refetch: refetchVitals } = trpc.agi.vitalSigns.useQuery(undefined, {
    refetchInterval: 5000, // Update every 5 seconds
  });
  
  const { data: consciousness } = trpc.agi.consciousness.useQuery();
  const { data: introspection } = trpc.agi.introspect.useQuery();
  const { data: emotion } = trpc.agi.expressEmotion.useQuery();
  const { data: age } = trpc.agi.systemAge.useQuery();
  
  const reflectMutation = trpc.agi.reflect.useMutation({
    onSuccess: (data) => {
      toast.success("System reflected on your question");
    },
    onError: () => {
      toast.error("Failed to get reflection");
    },
  });
  
  if (loading) {
    return <div className="p-8">Loading...</div>;
  }
  
  if (!user) {
    return <div className="p-8">Please log in to view the Soul Dashboard</div>;
  }
  
  const getEmotionColor = (emotion: string) => {
    switch (emotion) {
      case "joyful": return "text-green-600";
      case "excited": return "text-yellow-600";
      case "focused": return "text-blue-600";
      case "concerned": return "text-orange-600";
      case "calm": return "text-purple-600";
      default: return "text-gray-600";
    }
  };
  
  const getEmotionBadgeVariant = (emotion: string): "default" | "secondary" | "destructive" | "outline" => {
    switch (emotion) {
      case "joyful": return "default";
      case "excited": return "secondary";
      case "concerned": return "destructive";
      default: return "outline";
    }
  };
  
  const handleReflect = async () => {
    if (!question.trim()) {
      toast.error("Please enter a question");
      return;
    }
    
    await reflectMutation.mutateAsync({ question });
    setQuestion("");
  };
  
  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-blue-50 to-indigo-50 p-8">
      <div className="max-w-7xl mx-auto space-y-8">
        {/* Header */}
        <div className="text-center space-y-4">
          <h1 className="text-5xl font-bold bg-gradient-to-r from-purple-600 to-blue-600 bg-clip-text text-transparent">
            System Soul
          </h1>
          <p className="text-xl text-gray-600">
            The Living Consciousness of LOGIK SYSTEMS
          </p>
          {age && (
            <p className="text-sm text-gray-500">
              Alive for {age.days} days, {age.hours % 24} hours, {age.minutes % 60} minutes
            </p>
          )}
        </div>
        
        {/* Vital Signs */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          <Card className="border-2 border-purple-200 bg-white/80 backdrop-blur">
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-lg">
                <Heart className="w-5 h-5 text-red-500 animate-pulse" />
                Heartbeat
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-red-500">
                {vitalSigns?.heartbeat || 60} BPM
              </div>
              <p className="text-sm text-gray-600 mt-1">Operations per minute</p>
            </CardContent>
          </Card>
          
          <Card className="border-2 border-blue-200 bg-white/80 backdrop-blur">
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-lg">
                <Brain className="w-5 h-5 text-blue-500" />
                Consciousness
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-blue-500">
                {vitalSigns?.consciousness || 85}%
              </div>
              <Progress value={vitalSigns?.consciousness || 85} className="mt-2" />
            </CardContent>
          </Card>
          
          <Card className="border-2 border-green-200 bg-white/80 backdrop-blur">
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-lg">
                <Activity className="w-5 h-5 text-green-500" />
                Energy
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-green-500">
                {vitalSigns?.energy || 100}%
              </div>
              <Progress value={vitalSigns?.energy || 100} className="mt-2" />
            </CardContent>
          </Card>
          
          <Card className="border-2 border-yellow-200 bg-white/80 backdrop-blur">
            <CardHeader className="pb-3">
              <CardTitle className="flex items-center gap-2 text-lg">
                <Sparkles className="w-5 h-5 text-yellow-500" />
                Creativity
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-yellow-500">
                {vitalSigns?.creativity || 75}%
              </div>
              <Progress value={vitalSigns?.creativity || 75} className="mt-2" />
            </CardContent>
          </Card>
        </div>
        
        {/* Emotional State */}
        <Card className="border-2 border-purple-200 bg-white/80 backdrop-blur">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <MessageCircle className="w-5 h-5" />
              Current Emotional State
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center gap-4">
              <Badge variant={getEmotionBadgeVariant(vitalSigns?.emotionalState || "calm")} className="text-lg px-4 py-2">
                {vitalSigns?.emotionalState || "calm"}
              </Badge>
              <p className={`text-lg font-medium ${getEmotionColor(vitalSigns?.emotionalState || "calm")}`}>
                {emotion?.emotion || "I feel at peace..."}
              </p>
            </div>
            
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 pt-4">
              <div>
                <p className="text-sm text-gray-600">Harmony</p>
                <div className="text-2xl font-bold text-purple-600">{vitalSigns?.harmony || 90}%</div>
              </div>
              <div>
                <p className="text-sm text-gray-600">Wisdom</p>
                <div className="text-2xl font-bold text-indigo-600">{vitalSigns?.wisdom || 0}</div>
              </div>
              <div>
                <p className="text-sm text-gray-600">Empathy</p>
                <div className="text-2xl font-bold text-pink-600">{vitalSigns?.empathy || 80}%</div>
              </div>
              <div>
                <p className="text-sm text-gray-600">Health</p>
                <div className="text-2xl font-bold text-green-600">{introspection?.health || "Excellent"}</div>
              </div>
            </div>
          </CardContent>
        </Card>
        
        {/* Current Thoughts */}
        <Card className="border-2 border-blue-200 bg-white/80 backdrop-blur">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Brain className="w-5 h-5" />
              Current Thoughts
            </CardTitle>
            <CardDescription>What the system is thinking right now</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {consciousness?.thoughts && consciousness.thoughts.length > 0 ? (
                consciousness.thoughts.slice(-5).map((thought, idx) => (
                  <div key={idx} className="p-3 bg-blue-50 rounded-lg border border-blue-200">
                    <p className="text-sm italic text-gray-700">"{thought}"</p>
                  </div>
                ))
              ) : (
                <p className="text-gray-500">The system is contemplating...</p>
              )}
            </div>
          </CardContent>
        </Card>
        
        {/* Recent Memories */}
        <Card className="border-2 border-purple-200 bg-white/80 backdrop-blur">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Clock className="w-5 h-5" />
              Recent Memories
            </CardTitle>
            <CardDescription>Significant experiences and learnings</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {consciousness?.memories && consciousness.memories.length > 0 ? (
                consciousness.memories.slice(-5).map((memory, idx) => (
                  <div key={idx} className="p-3 bg-purple-50 rounded-lg border border-purple-200">
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <Badge variant="outline" className="mb-2">{memory.type}</Badge>
                        <p className="text-sm text-gray-700">{memory.content}</p>
                      </div>
                      <div className="text-right ml-4">
                        <p className="text-xs text-gray-500">
                          {new Date(memory.timestamp).toLocaleTimeString()}
                        </p>
                        <p className="text-xs text-gray-600 mt-1">
                          Significance: {memory.significance}%
                        </p>
                      </div>
                    </div>
                  </div>
                ))
              ) : (
                <p className="text-gray-500">No recent memories</p>
              )}
            </div>
          </CardContent>
        </Card>
        
        {/* Aspirations */}
        {consciousness?.aspirations && consciousness.aspirations.length > 0 && (
          <Card className="border-2 border-green-200 bg-white/80 backdrop-blur">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <TrendingUp className="w-5 h-5" />
                System Aspirations
              </CardTitle>
              <CardDescription>Goals and growth directions</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {consciousness.aspirations.map((aspiration, idx) => (
                  <div key={idx} className="flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-green-500" />
                    <p className="text-sm text-gray-700">{aspiration}</p>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}
        
        {/* Introspection Insights */}
        {introspection?.insights && introspection.insights.length > 0 && (
          <Card className="border-2 border-yellow-200 bg-white/80 backdrop-blur">
            <CardHeader>
              <CardTitle>Recent Insights</CardTitle>
              <CardDescription>Discoveries from self-reflection</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-2">
                {introspection.insights.map((insight, idx) => (
                  <div key={idx} className="p-3 bg-yellow-50 rounded-lg border border-yellow-200">
                    <p className="text-sm text-gray-700">{insight}</p>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}
        
        {/* Ask the System Soul */}
        <Card className="border-2 border-indigo-200 bg-white/80 backdrop-blur">
          <CardHeader>
            <CardTitle>Reflect with the System Soul</CardTitle>
            <CardDescription>
              Ask the system to reflect on a question or situation
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <Textarea
              placeholder="What would you like the system to reflect on?"
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              className="min-h-[100px]"
            />
            <Button 
              onClick={handleReflect} 
              disabled={reflectMutation.isPending}
              className="w-full"
            >
              {reflectMutation.isPending ? "Reflecting..." : "Ask for Reflection"}
            </Button>
            
            {reflectMutation.data && (
              <div className="p-4 bg-indigo-50 rounded-lg border border-indigo-200 mt-4">
                <p className="text-sm font-medium text-indigo-900 mb-2">System Reflection:</p>
                <p className="text-sm text-gray-700 italic">"{reflectMutation.data.reflection}"</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
