import { useRoute, Link } from "wouter";
import { useGetCourse, useCreateEnrollment } from "@workspace/api-client-react";
import { useAuth } from "@/lib/auth";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Card, CardContent } from "@/components/ui/card";
import { Separator } from "@/components/ui/separator";
import { BookOpen, Users, Clock, PlayCircle, CheckCircle2, ArrowLeft, Loader2 } from "lucide-react";

export default function CourseDetail() {
  const [, params] = useRoute("/courses/:id");
  const courseId = params?.id ? parseInt(params.id, 10) : 0;
  
  const { user, isAuthenticated } = useAuth();
  const { toast } = useToast();
  const { data: course, isLoading, refetch } = useGetCourse(courseId, { 
    query: { enabled: !!courseId } 
  });
  
  const enrollMutation = useCreateEnrollment();

  const handleEnroll = () => {
    if (!isAuthenticated) {
      toast({
        title: "Please log in",
        description: "You need to log in to enroll in this course.",
      });
      // A full implementation might redirect to login with a returnUrl
      return;
    }

    enrollMutation.mutate(
      { data: { courseId } },
      {
        onSuccess: () => {
          toast({
            title: "Successfully enrolled!",
            description: `You are now enrolled in ${course?.title}.`,
          });
          refetch(); // Refetch to potentially update enrollment status (if API supported it)
          // For now, redirect to learning view
          window.location.href = `/courses/${courseId}/learn`;
        },
        onError: (err) => {
          toast({
            variant: "destructive",
            title: "Enrollment failed",
            description: err.message || "Something went wrong.",
          });
        }
      }
    );
  };

  if (isLoading) {
    return (
      <div className="flex-1 max-w-6xl mx-auto w-full p-6 md:p-8 space-y-8">
        <Skeleton className="h-8 w-32" />
        <div className="grid md:grid-cols-3 gap-8">
          <div className="md:col-span-2 space-y-6">
            <Skeleton className="h-12 w-3/4" />
            <Skeleton className="h-6 w-full" />
            <Skeleton className="h-6 w-5/6" />
            <div className="mt-8 space-y-4">
              {[1, 2, 3].map(i => <Skeleton key={i} className="h-16 w-full" />)}
            </div>
          </div>
          <div className="md:col-span-1">
            <Skeleton className="h-96 w-full rounded-xl" />
          </div>
        </div>
      </div>
    );
  }

  if (!course) {
    return (
      <div className="flex-1 flex flex-col items-center justify-center p-8">
        <BookOpen className="h-16 w-16 text-muted-foreground opacity-20 mb-4" />
        <h2 className="text-2xl font-bold">Course not found</h2>
        <p className="text-muted-foreground mt-2 mb-6">The course you are looking for does not exist or has been removed.</p>
        <Link href="/courses">
          <Button>Back to Courses</Button>
        </Link>
      </div>
    );
  }

  const isInstructor = user?.id === course.instructorId;
  const isStudent = user?.role === "student";
  
  // Calculate total duration roughly if available
  const totalDuration = course.lessons?.reduce((acc, lesson) => acc + (lesson.durationMinutes || 0), 0) || 0;
  const hours = Math.floor(totalDuration / 60);
  const minutes = totalDuration % 60;
  const durationStr = hours > 0 ? `${hours}h ${minutes}m` : `${minutes}m`;

  return (
    <div className="flex flex-col min-h-screen">
      {/* Hero Header */}
      <div className="bg-muted py-12 px-6 border-b">
        <div className="max-w-6xl mx-auto">
          <Link href="/courses" className="inline-flex items-center text-sm font-medium text-muted-foreground hover:text-foreground mb-6 transition-colors">
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Catalog
          </Link>
          <div className="grid md:grid-cols-3 gap-8 items-start">
            <div className="md:col-span-2 space-y-4">
              <div className="flex flex-wrap gap-2">
                <Badge className="bg-primary/20 text-primary hover:bg-primary/30 border-none">{course.category}</Badge>
                <Badge variant="outline" className="uppercase tracking-wider text-xs">{course.level}</Badge>
              </div>
              <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight text-foreground leading-tight">
                {course.title}
              </h1>
              <p className="text-lg text-muted-foreground leading-relaxed">
                {course.description}
              </p>
              <div className="flex flex-wrap items-center gap-6 pt-4 text-sm font-medium">
                <div className="flex items-center">
                  <div className="h-8 w-8 rounded-full bg-primary/10 flex items-center justify-center mr-3">
                    <span className="text-primary font-bold text-xs">{course.instructorName?.charAt(0)}</span>
                  </div>
                  <div>
                    <span className="text-muted-foreground block text-xs">Instructor</span>
                    {course.instructorName}
                  </div>
                </div>
                <Separator orientation="vertical" className="h-10 hidden sm:block" />
                <div className="flex items-center">
                  <Users className="h-5 w-5 mr-2 text-muted-foreground" />
                  <div>
                    <span className="text-muted-foreground block text-xs">Enrolled</span>
                    {course.enrollmentCount || 0} students
                  </div>
                </div>
              </div>
            </div>
            
            {/* Enrollment Card Desktop */}
            <div className="md:col-span-1 hidden md:block">
              <Card className="shadow-lg border-primary/10 sticky top-24 overflow-hidden">
                {course.thumbnailUrl ? (
                  <div className="h-48 w-full bg-muted">
                    <img src={course.thumbnailUrl} alt={course.title} className="w-full h-full object-cover" />
                  </div>
                ) : (
                  <div className="h-48 w-full bg-muted flex items-center justify-center">
                    <BookOpen className="h-16 w-16 opacity-20" />
                  </div>
                )}
                <CardContent className="p-6 space-y-6">
                  <div className="space-y-3">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-muted-foreground flex items-center"><PlayCircle className="h-4 w-4 mr-2" /> Lessons</span>
                      <span className="font-medium">{course.lessons?.length || 0}</span>
                    </div>
                    {totalDuration > 0 && (
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-muted-foreground flex items-center"><Clock className="h-4 w-4 mr-2" /> Duration</span>
                        <span className="font-medium">{durationStr}</span>
                      </div>
                    )}
                  </div>
                  
                  {isInstructor ? (
                    <Link href={`/instructor/courses/${course.id}/edit`}>
                      <Button className="w-full h-12 text-base">Edit Course</Button>
                    </Link>
                  ) : (
                    <Button 
                      className="w-full h-12 text-base" 
                      onClick={handleEnroll}
                      disabled={enrollMutation.isPending || !isStudent}
                    >
                      {enrollMutation.isPending ? <Loader2 className="h-5 w-5 animate-spin mr-2" /> : null}
                      {isAuthenticated ? "Enroll Now" : "Log in to Enroll"}
                    </Button>
                  )}
                  {!isAuthenticated && <p className="text-xs text-center text-muted-foreground">Free enrollment for a limited time</p>}
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="flex-1 max-w-6xl mx-auto w-full p-6 space-y-12 py-12">
        {/* Mobile Enrollment Card */}
        <div className="md:hidden">
           <Card className="shadow-md">
              <CardContent className="p-6 space-y-6">
                {isInstructor ? (
                  <Link href={`/instructor/courses/${course.id}/edit`}>
                    <Button className="w-full h-12 text-base">Edit Course</Button>
                  </Link>
                ) : (
                  <Button 
                    className="w-full h-12 text-base" 
                    onClick={handleEnroll}
                    disabled={enrollMutation.isPending || !isStudent}
                  >
                    {enrollMutation.isPending ? <Loader2 className="h-5 w-5 animate-spin mr-2" /> : null}
                    {isAuthenticated ? "Enroll Now" : "Log in to Enroll"}
                  </Button>
                )}
              </CardContent>
            </Card>
        </div>

        <div className="md:w-2/3 space-y-8">
          <section>
            <h2 className="text-2xl font-bold mb-6">Course Content</h2>
            {course.lessons && course.lessons.length > 0 ? (
              <div className="border rounded-xl overflow-hidden bg-card">
                {course.lessons.sort((a, b) => a.order - b.order).map((lesson, index) => (
                  <div 
                    key={lesson.id} 
                    className={`p-4 flex items-center justify-between hover:bg-muted/50 transition-colors ${
                      index !== course.lessons!.length - 1 ? 'border-b' : ''
                    }`}
                  >
                    <div className="flex items-center gap-4">
                      <div className="flex-shrink-0 h-8 w-8 rounded-full bg-muted flex items-center justify-center text-sm font-medium text-muted-foreground">
                        {index + 1}
                      </div>
                      <div>
                        <h4 className="font-medium text-foreground">{lesson.title}</h4>
                      </div>
                    </div>
                    {lesson.durationMinutes && (
                      <span className="text-sm text-muted-foreground flex items-center">
                        <Clock className="h-3 w-3 mr-1" /> {lesson.durationMinutes}m
                      </span>
                    )}
                  </div>
                ))}
              </div>
            ) : (
              <div className="p-8 text-center border border-dashed rounded-xl bg-muted/20">
                <p className="text-muted-foreground">This course doesn't have any lessons yet.</p>
              </div>
            )}
          </section>

          <section>
            <h2 className="text-2xl font-bold mb-6">What you'll learn</h2>
            <div className="grid sm:grid-cols-2 gap-4">
              {[
                "Master the core concepts and advanced techniques",
                "Build real-world projects from scratch",
                "Apply best practices used by industry professionals",
                "Prepare for technical interviews and assessments"
              ].map((item, i) => (
                <div key={i} className="flex items-start gap-3">
                  <CheckCircle2 className="h-5 w-5 text-primary flex-shrink-0 mt-0.5" />
                  <span className="text-muted-foreground">{item}</span>
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}