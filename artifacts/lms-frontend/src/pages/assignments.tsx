import { useState } from "react";
import { Link } from "wouter";
import { useAuth } from "@/lib/auth";
import { 
  useListAssignments, 
  useCreateAssignment, 
  useUpdateAssignment, 
  useDeleteAssignment,
  useListCourses
} from "@workspace/api-client-react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Skeleton } from "@/components/ui/skeleton";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Plus, Edit3, Trash2, Calendar, FileText, CheckCircle, BookOpen } from "lucide-react";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";

const assignmentSchema = z.object({
  courseId: z.coerce.number().min(1, "Course is required"),
  title: z.string().min(3, "Title must be at least 3 characters"),
  description: z.string().optional(),
  dueDate: z.string().optional(),
  maxPoints: z.coerce.number().min(1, "Max points must be at least 1"),
});

type AssignmentFormValues = z.infer<typeof assignmentSchema>;

export default function Assignments() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [isCreateOpen, setIsCreateOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);

  const { data: allCourses, isLoading: loadingCourses } = useListCourses({});
  const myCourses = allCourses?.filter(c => c.instructorId === user?.id) || [];
  
  const [selectedCourseId, setSelectedCourseId] = useState<string>("all");
  
  const { data: assignments, isLoading: loadingAssignments, refetch } = useListAssignments({
    courseId: selectedCourseId !== "all" ? parseInt(selectedCourseId) : undefined
  });

  const createMutation = useCreateAssignment();
  const updateMutation = useUpdateAssignment();
  const deleteMutation = useDeleteAssignment();

  const form = useForm<AssignmentFormValues>({
    resolver: zodResolver(assignmentSchema),
    defaultValues: {
      courseId: 0,
      title: "",
      description: "",
      dueDate: "",
      maxPoints: 100,
    },
  });

  const onSubmit = (data: AssignmentFormValues) => {
    if (editingId) {
      updateMutation.mutate(
        { id: editingId, data },
        {
          onSuccess: () => {
            toast({ title: "Assignment updated successfully" });
            setEditingId(null);
            refetch();
          },
          onError: (err) => toast({ variant: "destructive", title: "Update failed", description: err.message })
        }
      );
    } else {
      createMutation.mutate(
        { data },
        {
          onSuccess: () => {
            toast({ title: "Assignment created successfully" });
            setIsCreateOpen(false);
            form.reset();
            refetch();
          },
          onError: (err) => toast({ variant: "destructive", title: "Creation failed", description: err.message })
        }
      );
    }
  };

  const handleEdit = (assignment: any) => {
    form.reset({
      courseId: assignment.courseId,
      title: assignment.title,
      description: assignment.description || "",
      dueDate: assignment.dueDate || "",
      maxPoints: assignment.maxPoints,
    });
    setEditingId(assignment.id);
  };

  const handleDelete = (id: number) => {
    deleteMutation.mutate(
      { id },
      {
        onSuccess: () => {
          toast({ title: "Assignment deleted" });
          refetch();
        }
      }
    );
  };

  const getCourseName = (id: number) => {
    return myCourses.find(c => c.id === id)?.title || `Course #${id}`;
  };

  return (
    <div className="flex-1 p-6 md:p-8 max-w-7xl mx-auto w-full space-y-8">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Assignments</h1>
          <p className="text-muted-foreground mt-1">Create and manage assignments for your courses.</p>
        </div>
        
        <div className="flex items-center gap-4 w-full md:w-auto">
          <Select value={selectedCourseId} onValueChange={setSelectedCourseId}>
            <SelectTrigger className="w-[200px]">
              <SelectValue placeholder="Filter by course" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Courses</SelectItem>
              {myCourses.map(c => (
                <SelectItem key={c.id} value={c.id.toString()}>{c.title}</SelectItem>
              ))}
            </SelectContent>
          </Select>

          <Dialog open={isCreateOpen} onOpenChange={(open) => {
            setIsCreateOpen(open);
            if (!open) {
              setEditingId(null);
              form.reset();
            }
          }}>
            <DialogTrigger asChild>
              <Button><Plus className="h-4 w-4 mr-2" /> New Assignment</Button>
            </DialogTrigger>
            <DialogContent className="sm:max-w-[500px]">
              <DialogHeader>
                <DialogTitle>Create Assignment</DialogTitle>
                <DialogDescription>Add a new task for your students.</DialogDescription>
              </DialogHeader>
              <Form {...form}>
                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 pt-4">
                  <FormField
                    control={form.control}
                    name="courseId"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Course</FormLabel>
                        <Select onValueChange={(val) => field.onChange(parseInt(val))} value={field.value ? field.value.toString() : undefined}>
                          <FormControl><SelectTrigger><SelectValue placeholder="Select a course" /></SelectTrigger></FormControl>
                          <SelectContent>
                            {myCourses.map(c => (
                              <SelectItem key={c.id} value={c.id.toString()}>{c.title}</SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="title"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Title</FormLabel>
                        <FormControl><Input {...field} /></FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="description"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Instructions / Description</FormLabel>
                        <FormControl><Textarea className="min-h-[100px]" {...field} /></FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <div className="grid grid-cols-2 gap-4">
                    <FormField
                      control={form.control}
                      name="dueDate"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Due Date (Optional)</FormLabel>
                          <FormControl><Input type="datetime-local" {...field} /></FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="maxPoints"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Maximum Points</FormLabel>
                          <FormControl><Input type="number" min="1" {...field} /></FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                  <DialogFooter className="pt-4">
                    <Button type="submit" disabled={createMutation.isPending}>
                      {createMutation.isPending ? "Creating..." : "Create Assignment"}
                    </Button>
                  </DialogFooter>
                </form>
              </Form>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      {loadingAssignments ? (
        <div className="space-y-4">
          {[1, 2, 3].map(i => <Skeleton key={i} className="h-24 w-full rounded-xl" />)}
        </div>
      ) : assignments && assignments.length > 0 ? (
        <div className="grid gap-4">
          {assignments.map(assignment => (
            <Card key={assignment.id} className="hover-elevate">
              <CardContent className="p-6 flex flex-col md:flex-row gap-6 items-start md:items-center justify-between">
                <div className="flex-1 space-y-2">
                  <div className="flex items-center gap-2">
                    <h3 className="font-semibold text-lg">{assignment.title}</h3>
                    <span className="text-xs px-2 py-0.5 rounded-full bg-muted text-muted-foreground font-medium border">
                      {assignment.maxPoints} pts
                    </span>
                  </div>
                  <p className="text-sm text-muted-foreground line-clamp-2 max-w-2xl">{assignment.description}</p>
                  <div className="flex flex-wrap gap-4 text-xs font-medium pt-1">
                    <span className="flex items-center text-primary/80">
                      <BookOpen className="h-3.5 w-3.5 mr-1" /> {getCourseName(assignment.courseId)}
                    </span>
                    {assignment.dueDate && (
                      <span className="flex items-center text-muted-foreground">
                        <Calendar className="h-3.5 w-3.5 mr-1" /> Due: {new Date(assignment.dueDate).toLocaleString()}
                      </span>
                    )}
                  </div>
                </div>
                
                <div className="flex items-center gap-2 w-full md:w-auto justify-end border-t md:border-0 pt-4 md:pt-0">
                  <Dialog open={editingId === assignment.id} onOpenChange={(open) => {
                    if (open) handleEdit(assignment);
                    else setEditingId(null);
                  }}>
                    <DialogTrigger asChild>
                      <Button variant="outline" size="sm"><Edit3 className="h-4 w-4 mr-2" /> Edit</Button>
                    </DialogTrigger>
                    <DialogContent className="sm:max-w-[500px]">
                      <DialogHeader>
                        <DialogTitle>Edit Assignment</DialogTitle>
                      </DialogHeader>
                      <Form {...form}>
                        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4 pt-4">
                          <FormField
                            control={form.control}
                            name="title"
                            render={({ field }) => (
                              <FormItem><FormLabel>Title</FormLabel><FormControl><Input {...field} /></FormControl><FormMessage /></FormItem>
                            )}
                          />
                          <FormField
                            control={form.control}
                            name="description"
                            render={({ field }) => (
                              <FormItem><FormLabel>Instructions / Description</FormLabel><FormControl><Textarea className="min-h-[100px]" {...field} /></FormControl><FormMessage /></FormItem>
                            )}
                          />
                          <div className="grid grid-cols-2 gap-4">
                            <FormField
                              control={form.control}
                              name="dueDate"
                              render={({ field }) => (
                                <FormItem><FormLabel>Due Date (Optional)</FormLabel><FormControl><Input type="datetime-local" {...field} /></FormControl><FormMessage /></FormItem>
                              )}
                            />
                            <FormField
                              control={form.control}
                              name="maxPoints"
                              render={({ field }) => (
                                <FormItem><FormLabel>Maximum Points</FormLabel><FormControl><Input type="number" min="1" {...field} /></FormControl><FormMessage /></FormItem>
                              )}
                            />
                          </div>
                          <DialogFooter className="pt-4">
                            <Button type="button" variant="outline" onClick={() => setEditingId(null)}>Cancel</Button>
                            <Button type="submit" disabled={updateMutation.isPending}>{updateMutation.isPending ? "Saving..." : "Save Changes"}</Button>
                          </DialogFooter>
                        </form>
                      </Form>
                    </DialogContent>
                  </Dialog>

                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <Button variant="outline" size="sm" className="text-destructive hover:bg-destructive/10"><Trash2 className="h-4 w-4" /></Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                      <AlertDialogHeader><AlertDialogTitle>Delete Assignment?</AlertDialogTitle><AlertDialogDescription>This will remove the assignment and all related student submissions.</AlertDialogDescription></AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel>Cancel</AlertDialogCancel>
                        <AlertDialogAction onClick={() => handleDelete(assignment.id)} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">Delete</AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      ) : (
        <Card className="flex flex-col items-center justify-center p-12 text-center border-dashed bg-muted/20">
          <FileText className="h-12 w-12 text-muted-foreground opacity-20 mb-4" />
          <h2 className="text-xl font-bold">No assignments found</h2>
          <p className="text-muted-foreground mt-2 max-w-sm mx-auto mb-6">
            Create your first assignment to challenge your students.
          </p>
          <Button onClick={() => setIsCreateOpen(true)}>Create Assignment</Button>
        </Card>
      )}
    </div>
  );
}