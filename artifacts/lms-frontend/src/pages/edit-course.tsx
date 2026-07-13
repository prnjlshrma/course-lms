import { useState, useEffect, useRef } from "react";
import { useRoute, Link } from "wouter";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { 
  useGetCourse, 
  useUpdateCourse, 
  useDeleteCourse,
  useListCourseLessons,
  useCreateLesson,
  useUpdateLesson,
  useDeleteLesson,
  Lesson
} from "@workspace/api-client-react";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/lib/auth";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Skeleton } from "@/components/ui/skeleton";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Switch } from "@/components/ui/switch";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  FormDescription
} from "@/components/ui/form";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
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
import { 
  ArrowLeft, GripVertical, Plus, Trash2, Pencil, Save, Clock, Eye, AlertCircle
} from "lucide-react";
import { queryClient } from "@/lib/query-client";

const courseSchema = z.object({
  title: z.string().min(3),
  description: z.string().optional(),
  category: z.string().optional(),
  level: z.string().optional(),
  thumbnailUrl: z.string().url().optional().or(z.literal("")),
  isPublished: z.boolean().default(false),
});

const lessonSchema = z.object({
  title: z.string().min(3, "Title required"),
  content: z.string().optional(),
  videoUrl: z.string().url().optional().or(z.literal("")),
  durationMinutes: z.coerce.number().min(0).optional(),
});

type CourseFormValues = z.infer<typeof courseSchema>;
type LessonFormValues = z.infer<typeof lessonSchema>;

export default function EditCourse() {
  const [, params] = useRoute("/instructor/courses/:id/edit");
  const courseId = params?.id ? parseInt(params.id, 10) : 0;
  
  const { toast } = useToast();
  const [editingLessonId, setEditingLessonId] = useState<number | "new" | null>(null);

  const { data: course, isLoading: loadingCourse, refetch: refetchCourse } = useGetCourse(courseId, { 
    query: { enabled: !!courseId } 
  });
  
  const { data: lessons, isLoading: loadingLessons, refetch: refetchLessons } = useListCourseLessons(courseId, {
    query: { enabled: !!courseId }
  });

  const updateCourseMutation = useUpdateCourse();
  const deleteCourseMutation = useDeleteCourse();
  const createLessonMutation = useCreateLesson();
  const updateLessonMutation = useUpdateLesson();
  const deleteLessonMutation = useDeleteLesson();

  const courseForm = useForm<CourseFormValues>({
    resolver: zodResolver(courseSchema),
  });

  const lessonForm = useForm<LessonFormValues>({
    resolver: zodResolver(lessonSchema),
  });

  // Init forms
  const courseInitRef = useRef<number | null>(null);
  useEffect(() => {
    if (course && courseInitRef.current !== course.id) {
      courseInitRef.current = course.id;
      courseForm.reset({
        title: course.title,
        description: course.description || "",
        category: course.category || "",
        level: course.level || "beginner",
        thumbnailUrl: course.thumbnailUrl || "",
        isPublished: course.isPublished,
      });
    }
  }, [course, courseForm]);

  useEffect(() => {
    if (editingLessonId === "new") {
      lessonForm.reset({ title: "", content: "", videoUrl: "", durationMinutes: 0 });
    } else if (editingLessonId && lessons) {
      const lesson = lessons.find(l => l.id === editingLessonId);
      if (lesson) {
        lessonForm.reset({
          title: lesson.title,
          content: lesson.content || "",
          videoUrl: lesson.videoUrl || "",
          durationMinutes: lesson.durationMinutes || 0,
        });
      }
    }
  }, [editingLessonId, lessons, lessonForm]);

  const onSubmitCourse = (data: CourseFormValues) => {
    updateCourseMutation.mutate(
      { id: courseId, data },
      {
        onSuccess: () => {
          toast({ title: "Course updated successfully" });
          refetchCourse();
        },
        onError: (err) => {
          toast({ variant: "destructive", title: "Update failed", description: err.message });
        }
      }
    );
  };

  const onSubmitLesson = (data: LessonFormValues) => {
    if (editingLessonId === "new") {
      const order = lessons ? lessons.length + 1 : 1;
      createLessonMutation.mutate(
        { id: courseId, data: { ...data, order } },
        {
          onSuccess: () => {
            toast({ title: "Lesson created" });
            setEditingLessonId(null);
            refetchLessons();
          },
          onError: (err) => toast({ variant: "destructive", title: "Failed to create", description: err.message })
        }
      );
    } else if (editingLessonId) {
      updateLessonMutation.mutate(
        { id: courseId, lessonId: editingLessonId, data },
        {
          onSuccess: () => {
            toast({ title: "Lesson updated" });
            setEditingLessonId(null);
            refetchLessons();
          },
          onError: (err) => toast({ variant: "destructive", title: "Failed to update", description: err.message })
        }
      );
    }
  };

  const handleDeleteLesson = (id: number) => {
    deleteLessonMutation.mutate(
      { id: courseId, lessonId: id },
      {
        onSuccess: () => {
          toast({ title: "Lesson deleted" });
          refetchLessons();
          if (editingLessonId === id) setEditingLessonId(null);
        }
      }
    );
  };

  const handleTogglePublish = (checked: boolean) => {
    if (checked && (!lessons || lessons.length === 0)) {
      toast({ 
        variant: "destructive", 
        title: "Cannot publish", 
        description: "Add at least one lesson before publishing." 
      });
      return;
    }
    
    updateCourseMutation.mutate(
      { id: courseId, data: { isPublished: checked } },
      {
        onSuccess: () => {
          toast({ title: checked ? "Course published" : "Course unpublished" });
          courseForm.setValue("isPublished", checked);
          refetchCourse();
        }
      }
    );
  };

  if (loadingCourse) {
    return <div className="p-8 max-w-5xl mx-auto space-y-6"><Skeleton className="h-10 w-1/3" /><Skeleton className="h-96 w-full" /></div>;
  }

  if (!course) {
    return <div className="p-8 text-center">Course not found.</div>;
  }

  const sortedLessons = lessons ? [...lessons].sort((a, b) => a.order - b.order) : [];

  return (
    <div className="flex-1 p-6 md:p-8 max-w-5xl mx-auto w-full space-y-8">
      <div className="flex items-center justify-between mb-2">
        <Link href="/instructor/courses" className="text-sm font-medium text-muted-foreground hover:text-foreground flex items-center">
          <ArrowLeft className="h-4 w-4 mr-1" /> Back to Dashboard
        </Link>
        <div className="flex items-center gap-4">
          <span className="text-sm text-muted-foreground font-medium flex items-center gap-2">
            Status: {course.isPublished ? <span className="text-primary flex items-center"><Eye className="h-4 w-4 mr-1"/> Published</span> : "Draft"}
          </span>
          <Switch 
            checked={course.isPublished} 
            onCheckedChange={handleTogglePublish} 
            disabled={updateCourseMutation.isPending}
          />
        </div>
      </div>

      <div>
        <h1 className="text-3xl font-bold tracking-tight mb-2">Edit Course: {course.title}</h1>
      </div>

      <Tabs defaultValue="details" className="w-full">
        <TabsList className="grid w-full grid-cols-2 md:w-96 mb-6">
          <TabsTrigger value="details">Course Details</TabsTrigger>
          <TabsTrigger value="lessons">Lessons Content</TabsTrigger>
        </TabsList>
        
        <TabsContent value="details">
          <Card>
            <CardHeader>
              <CardTitle>Basic Information</CardTitle>
              <CardDescription>Update the public details of your course.</CardDescription>
            </CardHeader>
            <CardContent>
              <Form {...courseForm}>
                <form onSubmit={courseForm.handleSubmit(onSubmitCourse)} className="space-y-6">
                  <FormField
                    control={courseForm.control}
                    name="title"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Course Title</FormLabel>
                        <FormControl><Input {...field} /></FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={courseForm.control}
                    name="description"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Description</FormLabel>
                        <FormControl><Textarea className="min-h-[120px]" {...field} /></FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <div className="grid grid-cols-2 gap-4">
                    <FormField
                      control={courseForm.control}
                      name="category"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Category</FormLabel>
                          <FormControl><Input {...field} /></FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={courseForm.control}
                      name="level"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Level</FormLabel>
                          <Select onValueChange={field.onChange} value={field.value}>
                            <FormControl><SelectTrigger><SelectValue /></SelectTrigger></FormControl>
                            <SelectContent>
                              <SelectItem value="beginner">Beginner</SelectItem>
                              <SelectItem value="intermediate">Intermediate</SelectItem>
                              <SelectItem value="advanced">Advanced</SelectItem>
                            </SelectContent>
                          </Select>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  </div>
                  <FormField
                    control={courseForm.control}
                    name="thumbnailUrl"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Thumbnail Image URL</FormLabel>
                        <FormControl><Input {...field} /></FormControl>
                        <FormDescription>Must be a valid HTTP URL pointing to an image.</FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <div className="flex justify-end gap-4 pt-4 border-t">
                    <Button type="submit" disabled={updateCourseMutation.isPending}>
                      {updateCourseMutation.isPending ? "Saving..." : <><Save className="h-4 w-4 mr-2" /> Save Details</>}
                    </Button>
                  </div>
                </form>
              </Form>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="lessons">
          <div className="grid md:grid-cols-3 gap-6">
            <div className="md:col-span-1 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="text-lg font-semibold">Curriculum</h3>
                <Button size="sm" variant="outline" onClick={() => setEditingLessonId("new")}>
                  <Plus className="h-4 w-4" />
                </Button>
              </div>
              
              <div className="space-y-2">
                {sortedLessons.length === 0 ? (
                  <div className="p-4 text-center border border-dashed rounded-lg bg-muted/20 text-sm text-muted-foreground">
                    No lessons yet.
                  </div>
                ) : (
                  sortedLessons.map((lesson, idx) => (
                    <div 
                      key={lesson.id} 
                      className={`group flex items-center p-3 rounded-md border bg-card cursor-pointer transition-colors ${editingLessonId === lesson.id ? 'border-primary ring-1 ring-primary/20' : 'hover:border-primary/50'}`}
                      onClick={() => setEditingLessonId(lesson.id)}
                    >
                      <GripVertical className="h-4 w-4 text-muted-foreground opacity-50 mr-2 shrink-0 cursor-grab" />
                      <div className="flex-1 min-w-0">
                        <div className="text-xs text-muted-foreground font-medium mb-0.5">Lesson {idx + 1}</div>
                        <div className="text-sm font-medium truncate">{lesson.title}</div>
                      </div>
                      <div className="opacity-0 group-hover:opacity-100 flex gap-1 shrink-0 ml-2 transition-opacity">
                        <AlertDialog>
                          <AlertDialogTrigger asChild>
                            <Button variant="ghost" size="icon" className="h-7 w-7 text-destructive hover:bg-destructive/10" onClick={(e) => e.stopPropagation()}>
                              <Trash2 className="h-3.5 w-3.5" />
                            </Button>
                          </AlertDialogTrigger>
                          <AlertDialogContent>
                            <AlertDialogHeader>
                              <AlertDialogTitle>Delete Lesson?</AlertDialogTitle>
                              <AlertDialogDescription>This cannot be undone.</AlertDialogDescription>
                            </AlertDialogHeader>
                            <AlertDialogFooter>
                              <AlertDialogCancel>Cancel</AlertDialogCancel>
                              <AlertDialogAction onClick={() => handleDeleteLesson(lesson.id)} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">Delete</AlertDialogAction>
                            </AlertDialogFooter>
                          </AlertDialogContent>
                        </AlertDialog>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

            <div className="md:col-span-2">
              {!editingLessonId ? (
                <Card className="h-full border-dashed bg-muted/10 flex flex-col items-center justify-center p-12 text-center text-muted-foreground min-h-[400px]">
                  <Pencil className="h-12 w-12 opacity-20 mb-4" />
                  <p>Select a lesson from the sidebar to edit it,<br/>or click + to create a new one.</p>
                </Card>
              ) : (
                <Card>
                  <CardHeader>
                    <CardTitle>{editingLessonId === "new" ? "Create New Lesson" : "Edit Lesson"}</CardTitle>
                  </CardHeader>
                  <CardContent>
                    <Form {...lessonForm}>
                      <form onSubmit={lessonForm.handleSubmit(onSubmitLesson)} className="space-y-4">
                        <FormField
                          control={lessonForm.control}
                          name="title"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Lesson Title</FormLabel>
                              <FormControl><Input {...field} /></FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={lessonForm.control}
                          name="videoUrl"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Video URL (Optional)</FormLabel>
                              <FormControl><Input placeholder="https://..." {...field} /></FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={lessonForm.control}
                          name="durationMinutes"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Duration (Minutes)</FormLabel>
                              <FormControl><Input type="number" min="0" {...field} /></FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={lessonForm.control}
                          name="content"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Text Content (Markdown/HTML supported in API)</FormLabel>
                              <FormControl>
                                <Textarea className="min-h-[250px] font-mono text-sm" placeholder="<h1>Heading</h1><p>Content...</p>" {...field} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <div className="flex justify-between pt-4 border-t mt-6">
                          <Button type="button" variant="outline" onClick={() => setEditingLessonId(null)}>Cancel</Button>
                          <Button type="submit" disabled={createLessonMutation.isPending || updateLessonMutation.isPending}>
                            {(createLessonMutation.isPending || updateLessonMutation.isPending) ? "Saving..." : "Save Lesson"}
                          </Button>
                        </div>
                      </form>
                    </Form>
                  </CardContent>
                </Card>
              )}
            </div>
          </div>
        </TabsContent>
      </Tabs>
    </div>
  );
}