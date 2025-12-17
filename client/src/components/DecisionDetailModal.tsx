import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { Progress } from "@/components/ui/progress";
import { CheckCircle, XCircle, Clock, TrendingUp, DollarSign, Target, AlertTriangle, Lightbulb, Zap } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { Streamdown } from "streamdown";

interface DecisionDetailModalProps {
  decision: {
    id: string;
    type: string;
    title: string;
    description: string;
    reasoning: string;
    expectedImpact: {
      revenue?: number;
      conversion?: number;
      engagement?: number;
      risk?: string;
    };
    requiredActions: string[];
    confidence: number;
    urgency: "low" | "medium" | "high" | "critical";
    estimatedBudget?: number;
    status: "pending" | "approved" | "rejected" | "executed";
    createdAt: Date;
  } | null;
  open: boolean;
  onClose: () => void;
  onApprove?: (decisionId: string, note?: string) => Promise<void>;
  onReject?: (decisionId: string, reason?: string) => Promise<void>;
}

export function DecisionDetailModal({
  decision,
  open,
  onClose,
  onApprove,
  onReject,
}: DecisionDetailModalProps) {
  const [note, setNote] = useState("");
  const [isProcessing, setIsProcessing] = useState(false);

  if (!decision) return null;

  const handleApprove = async () => {
    if (!onApprove) return;
    
    setIsProcessing(true);
    try {
      await onApprove(decision.id, note);
      toast.success("Decision approved and executed");
      onClose();
    } catch (error: any) {
      toast.error(`Failed to approve: ${error.message}`);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleReject = async () => {
    if (!onReject) return;
    
    if (!note.trim()) {
      toast.error("Please provide a reason for rejection");
      return;
    }
    
    setIsProcessing(true);
    try {
      await onReject(decision.id, note);
      toast.success("Decision rejected");
      onClose();
    } catch (error: any) {
      toast.error(`Failed to reject: ${error.message}`);
    } finally {
      setIsProcessing(false);
    }
  };

  const urgencyColor = {
    low: "bg-blue-500",
    medium: "bg-yellow-500",
    high: "bg-orange-500",
    critical: "bg-red-500",
  }[decision.urgency];

  const statusIcon = {
    pending: <Clock className="h-4 w-4" />,
    approved: <CheckCircle className="h-4 w-4" />,
    rejected: <XCircle className="h-4 w-4" />,
    executed: <Zap className="h-4 w-4" />,
  }[decision.status];

  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <div className="flex items-start justify-between">
            <div className="flex-1">
              <DialogTitle className="text-2xl flex items-center gap-3">
                {statusIcon}
                {decision.title}
              </DialogTitle>
              <DialogDescription className="mt-2">
                {decision.description}
              </DialogDescription>
            </div>
            <div className="flex flex-col items-end gap-2">
              <Badge variant="outline" className={`${urgencyColor} text-white border-0`}>
                {decision.urgency.toUpperCase()}
              </Badge>
              <Badge variant="secondary">
                {decision.type.replace(/_/g, " ").toUpperCase()}
              </Badge>
            </div>
          </div>
        </DialogHeader>

        <div className="space-y-6 mt-6">
          {/* Confidence Score */}
          <Card>
            <CardContent className="pt-6">
              <div className="flex items-center justify-between mb-2">
                <Label className="text-base font-medium flex items-center gap-2">
                  <Target className="h-4 w-4" />
                  Confidence Score
                </Label>
                <span className="text-2xl font-bold">{(decision.confidence * 100).toFixed(0)}%</span>
              </div>
              <Progress value={decision.confidence * 100} className="h-2" />
            </CardContent>
          </Card>

          {/* AI Reasoning */}
          <Card>
            <CardContent className="pt-6">
              <Label className="text-base font-medium flex items-center gap-2 mb-3">
                <Lightbulb className="h-4 w-4" />
                AI Reasoning & Analysis
              </Label>
              <div className="bg-muted p-4 rounded-lg prose prose-sm max-w-none">
                <Streamdown>{decision.reasoning}</Streamdown>
              </div>
            </CardContent>
          </Card>

          {/* Expected Impact */}
          <Card>
            <CardContent className="pt-6">
              <Label className="text-base font-medium flex items-center gap-2 mb-4">
                <TrendingUp className="h-4 w-4" />
                Expected Impact
              </Label>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {decision.expectedImpact.revenue !== undefined && (
                  <div className="bg-green-50 dark:bg-green-950 p-4 rounded-lg">
                    <div className="flex items-center gap-2 text-green-700 dark:text-green-300 mb-1">
                      <DollarSign className="h-4 w-4" />
                      <span className="text-sm font-medium">Revenue Impact</span>
                    </div>
                    <p className="text-2xl font-bold text-green-900 dark:text-green-100">
                      +€{decision.expectedImpact.revenue.toLocaleString()}
                    </p>
                  </div>
                )}
                
                {decision.expectedImpact.conversion !== undefined && (
                  <div className="bg-blue-50 dark:bg-blue-950 p-4 rounded-lg">
                    <div className="flex items-center gap-2 text-blue-700 dark:text-blue-300 mb-1">
                      <Target className="h-4 w-4" />
                      <span className="text-sm font-medium">Conversion Rate</span>
                    </div>
                    <p className="text-2xl font-bold text-blue-900 dark:text-blue-100">
                      +{decision.expectedImpact.conversion}%
                    </p>
                  </div>
                )}
                
                {decision.expectedImpact.engagement !== undefined && (
                  <div className="bg-purple-50 dark:bg-purple-950 p-4 rounded-lg">
                    <div className="flex items-center gap-2 text-purple-700 dark:text-purple-300 mb-1">
                      <Zap className="h-4 w-4" />
                      <span className="text-sm font-medium">Engagement</span>
                    </div>
                    <p className="text-2xl font-bold text-purple-900 dark:text-purple-100">
                      +{decision.expectedImpact.engagement}%
                    </p>
                  </div>
                )}
              </div>
              
              {decision.expectedImpact.risk && (
                <div className="mt-4 bg-yellow-50 dark:bg-yellow-950 p-4 rounded-lg">
                  <div className="flex items-start gap-2">
                    <AlertTriangle className="h-5 w-5 text-yellow-700 dark:text-yellow-300 mt-0.5" />
                    <div>
                      <p className="text-sm font-medium text-yellow-900 dark:text-yellow-100 mb-1">
                        Risk Assessment
                      </p>
                      <p className="text-sm text-yellow-800 dark:text-yellow-200">
                        {decision.expectedImpact.risk}
                      </p>
                    </div>
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Required Actions */}
          <Card>
            <CardContent className="pt-6">
              <Label className="text-base font-medium mb-3 block">
                Required Actions
              </Label>
              <ul className="space-y-2">
                {decision.requiredActions.map((action, idx) => (
                  <li key={idx} className="flex items-start gap-3">
                    <CheckCircle className="h-5 w-5 text-primary mt-0.5 flex-shrink-0" />
                    <span className="text-sm">{action}</span>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>

          {/* Budget */}
          {decision.estimatedBudget !== undefined && (
            <Card>
              <CardContent className="pt-6">
                <div className="flex items-center justify-between">
                  <Label className="text-base font-medium flex items-center gap-2">
                    <DollarSign className="h-4 w-4" />
                    Estimated Budget
                  </Label>
                  <span className="text-2xl font-bold">
                    €{decision.estimatedBudget.toLocaleString()}
                  </span>
                </div>
              </CardContent>
            </Card>
          )}

          {/* Decision Timestamp */}
          <div className="text-sm text-muted-foreground">
            Created: {new Date(decision.createdAt).toLocaleString()}
          </div>

          <Separator />

          {/* Approval/Rejection Section */}
          {decision.status === "pending" && (onApprove || onReject) && (
            <div className="space-y-4">
              <div>
                <Label htmlFor="decision-note" className="mb-2 block">
                  Notes / Reason {onReject && "(required for rejection)"}
                </Label>
                <Textarea
                  id="decision-note"
                  placeholder="Add your notes or reason for this decision..."
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  rows={3}
                />
              </div>

              <div className="flex items-center justify-end gap-3">
                <Button variant="outline" onClick={onClose} disabled={isProcessing}>
                  Cancel
                </Button>
                {onReject && (
                  <Button
                    variant="destructive"
                    onClick={handleReject}
                    disabled={isProcessing}
                  >
                    <XCircle className="h-4 w-4 mr-2" />
                    Reject Decision
                  </Button>
                )}
                {onApprove && (
                  <Button onClick={handleApprove} disabled={isProcessing}>
                    <CheckCircle className="h-4 w-4 mr-2" />
                    {isProcessing ? "Processing..." : "Approve & Execute"}
                  </Button>
                )}
              </div>
            </div>
          )}

          {decision.status !== "pending" && (
            <div className="text-center py-4">
              <Badge variant="outline" className="text-base px-4 py-2">
                {decision.status === "approved" && "✓ Decision Approved"}
                {decision.status === "rejected" && "✗ Decision Rejected"}
                {decision.status === "executed" && "⚡ Decision Executed"}
              </Badge>
            </div>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
