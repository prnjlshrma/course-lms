import { useState, useEffect } from "react";
import { useRoute, Link, useLocation } from "wouter";
import { 
  useGetCourse, 
  useListCourseLessons, 
  useGetLesson,
  useUpdateEnrollmentProgress,
  Lesson
} from "@workspace/api-client-react";
import { useAuth } from "@/lib/auth";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Skeleton } from "@/components/ui/skeleton";
import { Checkbox } from "@/components/ui/checkbox";
import { 
  ArrowLeft, 
  Menu, 
  PlayCircle, 
  FileText, 
  CheckCircle2, 
  Circle,
  ChevronRight,
  ChevronLeft
} from "lucide-react";
import { Sheet, SheetContent, SheetTrigger } from "@/components/ui/sheet";

export default function LessonViewer() {
  const [, params] = useRoute("/courses/:id/learn");
  const courseId = params?.id ? parseInt(params.id, 10) : 0;
  const [, setLocation] = useLocation();
  
  const [activeLessonId, setActiveLessonId] = useState<number | null>(null);
  const [completedLessonIds, setCompletedLessonIds] = useState<Set<number>>(new Set());
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const { data: course, isLoading: loadingCourse } = useGetCourse(courseId, { 
    query: { enabled: !!courseId } 
  });
  
  const { data: lessons, isLoading: loadingLessons } = useListCourseLessons(courseId, {
    query: { enabled: !!courseId }
  });

  const { data: activeLesson, isLoading: loadingActiveLesson } = useGetLesson(courseId, activeLessonId || 0, {
    query: { enabled: !!courseId && !!activeLessonId }
  });

  const progressMutation = useUpdateEnrollmentProgress();

  // Set initial active lesson
  useEffect(() => {
    if (lessons && lessons.length > 0 && !activeLessonId) {
      // Sort lessons by order to get the first one
      const sorted = [...lessons].sort((a, b) => a.order - b.order);
      setActiveLessonId(sorted[0].id);
    }
  }, [lessons, activeLessonId]);

  const handleLessonSelect = (id: number) => {
    setActiveLessonId(id);
    setIsSidebarOpen(false);
  };

  const markLessonComplete = () => {
    if (!activeLessonId || !lessons) return;
    
    const newCompleted = new Set(completedLessonIds);
    newCompleted.add(activeLessonId);
    setCompletedLessonIds(newCompleted);

    // Calculate progress percentage
    const progressPercent = Math.round((newCompleted.size / lessons.length) * 100);

    progressMutation.mutate({
      data: {
        progressPercent,
        lessonId: activeLessonId
      }
    });

    // Auto-advance to next lesson if available
    const sorted = [...lessons].sort((a, b) => a.order - b.order);
    const currentIndex = sorted.findIndex(l => l.id === activeLessonId);
    
    if (currentIndex < sorted.length - 1) {
      setActiveLessonId(sorted[currentIndex + 1].id);
    }
  };

  const getNextLesson = () => {
    if (!lessons || !activeLessonId) return null;
    const sorted = [...lessons].sort((a, b) => a.order - b.order);
    const currentIndex = sorted.findIndex(l => l.id === activeLessonId);
    return currentIndex < sorted.length - 1 ? sorted[currentIndex + 1] : null;
  };

  const getPrevLesson = () => {
    if (!lessons || !activeLessonId) return null;
    const sorted = [...lessons].sort((a, b) => a.order - b.order);
    const currentIndex = sorted.findIndex(l => l.id === activeLessonId);
    return currentIndex > 0 ? sorted[currentIndex - 1] : null;
  };

  const nextLesson = getNextLesson();
  const prevLesson = getPrevLesson();

  if (loadingCourse || loadingLessons) {
    return (
      <div className="flex h-screen w-full items-center justify-center">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary"></div>
      </div>
    );
  }

  if (!course || !lessons) {
    return (
      <div className="flex h-screen w-full items-center justify-center flex-col gap-4">
        <h2 className="text-2xl font-bold">Course content not found</h2>
        <Button onClick={() => setLocation("/dashboard")}>Return to Dashboard</Button>
      </div>
    );
  }

  const sortedLessons = [...lessons].sort((a, b) => a.order - b.order);
  const progressPercent = Math.round((completedLessonIds.size / Math.max(1, lessons.length)) * 100);

  const SidebarContent = () => (
    <div className="flex flex-col h-full bg-card">
      <div className="p-4 border-b">
        <Link href={`/courses/${courseId}`} className="text-sm text-muted-foreground hover:text-foreground flex items-center mb-4 transition-colors">
          <ArrowLeft className="h-4 w-4 mr-1" /> Back to Course
        </Link>
        <h3 className="font-bold text-lg line-clamp-2">{course.title}</h3>
        <div className="mt-3">
          <div className="flex justify-between text-xs mb-1">
            <span className="font-medium">{progressPercent}% Complete</span>
            <span className="text-muted-foreground">{completedLessonIds.size}/{lessons.length}</span>
          </div>
          <div className="h-1.5 w-full bg-muted rounded-full overflow-hidden">
            <div 
              className="h-full bg-primary transition-all duration-500 ease-in-out"
              style={{ width: `${progressPercent}%` }}
            />
          </div>
        </div>
      </div>
      <ScrollArea className="flex-1">
        <div className="p-2 space-y-1">
          {sortedLessons.map((lesson, index) => {
            const isActive = lesson.id === activeLessonId;
            const isCompleted = completedLessonIds.has(lesson.id);
            
            return (
              <button
                key={lesson.id}
                onClick={() => handleLessonSelect(lesson.id)}
                className={`w-full text-left px-3 py-3 rounded-md flex items-start gap-3 transition-colors ${
                  isActive 
                    ? "bg-primary/10 text-primary font-medium" 
                    : "hover:bg-muted text-muted-foreground hover:text-foreground"
                }`}
              >
                <div className="mt-0.5 shrink-0">
                  {isCompleted ? (
                    <CheckCircle2 className="h-5 w-5 text-primary" />
                  ) : (
                    <Circle className={`h-5 w-5 ${isActive ? "text-primary" : ""}`} />
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-xs uppercase tracking-wider mb-1 opacity-70">Lesson {index + 1}</div>
                  <div className="text-sm line-clamp-2 leading-tight">{lesson.title}</div>
                  {lesson.durationMinutes && (
                    <div className="text-xs mt-1 opacity-70">{lesson.durationMinutes} min</div>
                  )}
                </div>
              </button>
            );
          })}
        </div>
      </ScrollArea>
    </div>
  );

  return (
    <div className="flex flex-col h-[100dvh] overflow-hidden">
      {/* Mobile Header */}
      <header className="md:hidden h-14 border-b flex items-center justify-between px-4 bg-card shrink-0">
        <Sheet open={isSidebarOpen} onOpenChange={setIsSidebarOpen}>
          <SheetTrigger asChild>
            <Button variant="ghost" size="icon" className="-ml-2">
              <Menu className="h-5 w-5" />
            </Button>
          </SheetTrigger>
          <SheetContent side="left" className="p-0 w-80">
            <SidebarContent />
          </SheetContent>
        </Sheet>
        <span className="font-semibold text-sm truncate px-2">{course.title}</span>
        <div className="w-8" /> {/* spacer for centering */}
      </header>

      <div className="flex flex-1 overflow-hidden">
        {/* Desktop Sidebar */}
        <aside className="hidden md:block w-80 border-r shrink-0">
          <SidebarContent />
        </aside>

        {/* Main Content Area */}
        <main className="flex-1 flex flex-col bg-background overflow-hidden relative">
          <ScrollArea className="flex-1 h-full">
            <div className="max-w-4xl mx-auto w-full p-4 md:p-8 lg:p-12 pb-32">
              {loadingActiveLesson ? (
                <div className="space-y-6">
                  <Skeleton className="h-10 w-3/4" />
                  <Skeleton className="aspect-video w-full rounded-xl" />
                  <div className="space-y-4">
                    <Skeleton className="h-4 w-full" />
                    <Skeleton className="h-4 w-full" />
                    <Skeleton className="h-4 w-5/6" />
                  </div>
                </div>
              ) : activeLesson ? (
                <div className="space-y-8 animate-in fade-in duration-500">
                  <div>
                    <h1 className="text-3xl md:text-4xl font-bold mb-4">{activeLesson.title}</h1>
                  </div>

                  {activeLesson.videoUrl && (
                    <div className="aspect-video bg-black rounded-xl overflow-hidden flex items-center justify-center relative group">
                      {/* Placeholder for actual video player */}
                      <div className="absolute inset-0 bg-muted/20 mix-blend-overlay"></div>
                      <div className="text-center text-white/70">
                        <PlayCircle className="h-16 w-16 mx-auto mb-2 opacity-50 group-hover:opacity-100 transition-opacity cursor-pointer text-white" />
                        <p className="text-sm">Video Player Placeholder</p>
                        <p className="text-xs opacity-50">{activeLesson.videoUrl}</p>
                      </div>
                    </div>
                  )}

                  <div className="prose prose-slate dark:prose-invert max-w-none prose-headings:font-bold prose-a:text-primary prose-a:no-underline hover:prose-a:underline">
                    {/* Render actual content or fallback */}
                    {activeLesson.content ? (
                      <div dangerouslySetItem={{ __html: activeLesson.content }} />
                    ) : (
                      <div className="text-muted-foreground p-8 text-center border border-dashed rounded-lg">
                        <FileText className="h-10 w-10 mx-auto mb-2 opacity-20" />
                        <p>No written content for this lesson.</p>
                      </div>
                    )}
                  </div>
                </div>
              ) : (
                <div className="flex h-full items-center justify-center text-muted-foreground">
                  Select a lesson to begin
                </div>
              )}
            </div>
          </ScrollArea>

          {/* Bottom Action Bar */}
          {activeLesson && (
            <div className="absolute bottom-0 left-0 right-0 border-t bg-card/95 backdrop-blur supports-[backdrop-filter]:bg-card/75 p-4 z-10 shadow-lg">
              <div className="max-w-4xl mx-auto flex items-center justify-between">
                <Button 
                  variant="outline" 
                  onClick={() => prevLesson && handleLessonSelect(prevLesson.id)}
                  disabled={!prevLesson}
                  className="hidden sm:flex"
                >
                  <ChevronLeft className="mr-2 h-4 w-4" /> Previous
                </Button>
                <Button 
                  variant="outline" size="icon"
                  onClick={() => prevLesson && handleLessonSelect(prevLesson.id)}
                  disabled={!prevLesson}
                  className="sm:hidden"
                >
                  <ChevronLeft className="h-4 w-4" />
                </Button>

                <Button 
                  variant={completedLessonIds.has(activeLesson.id) ? "outline" : "default"}
                  className="min-w-[160px] md:min-w-[200px]"
                  onClick={markLessonComplete}
                >
                  {completedLessonIds.has(activeLesson.id) ? (
                    <><CheckCircle2 className="mr-2 h-5 w-5 text-primary" /> Completed</>
                  ) : (
                    "Mark as Complete"
                  )}
                </Button>

                <Button 
                  variant="outline" 
                  onClick={() => nextLesson && handleLessonSelect(nextLesson.id)}
                  disabled={!nextLesson}
                  className="hidden sm:flex"
                >
                  Next <ChevronRight className="ml-2 h-4 w-4" />
                </Button>
                <Button 
                  variant="outline" size="icon"
                  onClick={() => nextLesson && handleLessonSelect(nextLesson.id)}
                  disabled={!nextLesson}
                  className="sm:hidden"
                >
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </div>
            </div>
          )}
        </main>
      </div>
    </div>
  );
}