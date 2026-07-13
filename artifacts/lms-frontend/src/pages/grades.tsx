import { useState } from "react";
import { useAuth } from "@/lib/auth";
import { 
  useListSubmissions, 
  useListAssignments,
  useGradeSubmission,
  useListCourses
} from "@workspace/api-client-react";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Skeleton } from "@/components/ui/skeleton";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
} from "@/components/ui/dialog";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { CheckCircle2, Clock, FileText, Check } from "lucide-react";

export default function Grades() {
  const { user } = useAuth();
  const { toast } = useToast();
  
  const [selectedAssignmentId, setSelectedAssignmentId] = useState<string>("all");
  const [gradingSubmission, setGradingSubmission] = useState<any>(null);
  const [gradeInput, setGradeInput] = useState("");
  const [feedbackInput, setFeedbackInput] = useState("");

  const { data: assignments } = useListAssignments({});
  
  const { data: submissions, isLoading, refetch } = useListSubmissions({
    assignmentId: selectedAssignmentId !== "all" ? parseInt(selectedAssignmentId) : undefined
  });

  const gradeMutation = useGradeSubmission();

  const handleOpenGrading = (sub: any) => {
    setGradingSubmission(sub);
    setGradeInput(sub.grade?.toString() || "");
    setFeedbackInput(sub.feedback || "");
  };

  const handleGradeSubmit = () => {
    if (!gradingSubmission) return;
    
    gradeMutation.mutate(
      { 
        id: gradingSubmission.id, 
        data: { 
          grade: parseFloat(gradeInput), 
          feedback: feedbackInput 
        } 
      },
      {
        onSuccess: () => {
          toast({ title: "Grade saved successfully" });
          setGradingSubmission(null);
          refetch();
        },
        onError: (err) => {
          toast({ variant: "destructive", title: "Failed to save grade", description: err.message });
        }
      }
    );
  };

  const getAssignmentDetails = (id: number) => {
    return assignments?.find(a => a.id === id);
  };

  return (
    <div className="flex-1 p-6 md:p-8 max-w-7xl mx-auto w-full space-y-8">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Grades & Submissions</h1>
          <p className="text-muted-foreground mt-1">Review student work and provide feedback.</p>
        </div>
        
        <div className="w-full md:w-[300px]">
          <Select value={selectedAssignmentId} onValueChange={setSelectedAssignmentId}>
            <SelectTrigger>
              <SelectValue placeholder="Filter by assignment" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Assignments</SelectItem>
              {assignments?.map(a => (
                <SelectItem key={a.id} value={a.id.toString()}>{a.title}</SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <Card>
        <CardHeader className="pb-0 border-b">
          <div className="grid grid-cols-12 text-sm font-medium text-muted-foreground pb-3 px-2">
            <div className="col-span-4 md:col-span-3">Student</div>
            <div className="col-span-4 md:col-span-4">Assignment</div>
            <div className="col-span-4 md:col-span-2 hidden md:block">Submitted</div>
            <div className="col-span-2 md:col-span-1 text-center">Status</div>
            <div className="col-span-2 md:col-span-2 text-right">Action</div>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          {isLoading ? (
            <div className="divide-y">
              {[1, 2, 3].map(i => (
                <div key={i} className="p-4 grid grid-cols-12 items-center"><Skeleton className="h-6 w-full col-span-12" /></div>
              ))}
            </div>
          ) : submissions && submissions.length > 0 ? (
            <div className="divide-y">
              {submissions.map(sub => {
                const isGraded = sub.grade !== null && sub.grade !== undefined;
                const assignment = getAssignmentDetails(sub.assignmentId);
                
                return (
                  <div key={sub.id} className="p-4 grid grid-cols-12 items-center hover:bg-muted/30 transition-colors px-6">
                    <div className="col-span-4 md:col-span-3 font-medium truncate pr-4">
                      {sub.studentName || `Student #${sub.studentId}`}
                    </div>
                    <div className="col-span-4 md:col-span-4 text-sm truncate pr-4">
                      {assignment?.title || `Assignment #${sub.assignmentId}`}
                    </div>
                    <div className="col-span-4 md:col-span-2 hidden md:block text-sm text-muted-foreground">
                      {new Date(sub.submittedAt).toLocaleDateString()}
                    </div>
                    <div className="col-span-2 md:col-span-1 text-center flex justify-center">
                      {isGraded ? (
                        <Badge variant="outline" className="bg-primary/10 text-primary border-primary/20">
                          {sub.grade} / {assignment?.maxPoints || 100}
                        </Badge>
                      ) : (
                        <Badge variant="secondary" className="bg-yellow-500/10 text-yellow-600 hover:bg-yellow-500/20 border-0">
                          Pending
                        </Badge>
                      )}
                    </div>
                    <div className="col-span-2 md:col-span-2 text-right">
                      <Button variant="ghost" size="sm" onClick={() => handleOpenGrading(sub)}>
                        {isGraded ? "Edit Grade" : "Grade"}
                      </Button>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="p-12 text-center text-muted-foreground flex flex-col items-center">
              <CheckCircle2 className="h-12 w-12 opacity-20 mb-3" />
              <p>No submissions found.</p>
              <p className="text-sm mt-1">You're all caught up!</p>
            </div>
          )}
        </CardContent>
      </Card>

      <Dialog open={!!gradingSubmission} onOpenChange={(open) => !open && setGradingSubmission(null)}>
        <DialogContent className="sm:max-w-[600px] max-h-[90vh] flex flex-col">
          <DialogHeader>
            <DialogTitle>Grade Submission</DialogTitle>
          </DialogHeader>
          
          {gradingSubmission && (
            <div className="flex-1 overflow-y-auto pr-2 space-y-6 py-4">
              <div className="space-y-1">
                <h4 className="text-sm font-medium text-muted-foreground">Student</h4>
                <p className="font-medium">{gradingSubmission.studentName || `Student #${gradingSubmission.studentId}`}</p>
              </div>
              
              <div className="space-y-2">
                <h4 className="text-sm font-medium text-muted-foreground">Submission Content</h4>
                <div className="p-4 bg-muted/30 rounded-md border font-mono text-sm whitespace-pre-wrap min-h-[100px]">
                  {gradingSubmission.content}
                </div>
              </div>
              
              <div className="grid grid-cols-2 gap-4 border-t pt-6">
                <div className="space-y-2">
                  <label className="text-sm font-medium">Grade Points</label>
                  <div className="flex items-center gap-2">
                    <Input 
                      type="number" 
                      value={gradeInput} 
                      onChange={(e) => setGradeInput(e.target.value)} 
                      placeholder="e.g. 95"
                      className="w-24"
                    />
                    <span className="text-muted-foreground text-sm">
                      / {getAssignmentDetails(gradingSubmission.assignmentId)?.maxPoints || 100}
                    </span>
                  </div>
                </div>
              </div>
              
              <div className="space-y-2">
                <label className="text-sm font-medium">Feedback (Optional)</label>
                <Textarea 
                  value={feedbackInput} 
                  onChange={(e) => setFeedbackInput(e.target.value)}
                  placeholder="Provide constructive feedback..."
                  className="min-h-[100px]"
                />
              </div>
            </div>
          )}
          
          <DialogFooter className="pt-4 border-t">
            <Button variant="outline" onClick={() => setGradingSubmission(null)}>Cancel</Button>
            <Button onClick={handleGradeSubmit} disabled={gradeMutation.isPending || !gradeInput}>
              {gradeMutation.isPending ? "Saving..." : "Save Grade"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}