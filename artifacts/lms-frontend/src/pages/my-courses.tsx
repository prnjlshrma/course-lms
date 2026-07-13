import { useListMyEnrollments } from "@workspace/api-client-react";
import { Link } from "wouter";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { BookOpen, BookMarked, Clock, CheckCircle2 } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";

export default function MyCourses() {
  const { data: enrollments, isLoading } = useListMyEnrollments();

  return (
    <div className="flex-1 p-6 md:p-8 max-w-6xl mx-auto w-full space-y-8">
      <div>
        <h1 className="text-3xl font-bold tracking-tight">My Learning</h1>
        <p className="text-muted-foreground mt-1">
          Pick up right where you left off.
        </p>
      </div>

      {isLoading ? (
        <div className="grid md:grid-cols-2 gap-6">
          {[1, 2, 3, 4].map(i => <Skeleton key={i} className="h-64 w-full rounded-xl" />)}
        </div>
      ) : enrollments && enrollments.length > 0 ? (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {enrollments.map((enr) => {
            const isComplete = enr.progressPercent === 100;
            return (
              <Card key={enr.id} className="overflow-hidden flex flex-col hover-elevate transition-all border-primary/5">
                {enr.courseThumbnail ? (
                  <div className="h-40 w-full bg-muted overflow-hidden relative">
                    <img src={enr.courseThumbnail} alt={enr.courseTitle || "Course"} className="w-full h-full object-cover" />
                    {isComplete && (
                      <div className="absolute inset-0 bg-primary/20 flex items-center justify-center backdrop-blur-[2px]">
                        <div className="bg-background rounded-full p-2 text-primary shadow-lg flex items-center gap-2 pr-4 font-bold">
                          <CheckCircle2 className="h-6 w-6" /> Completed
                        </div>
                      </div>
                    )}
                  </div>
                ) : (
                  <div className="h-40 w-full bg-muted flex items-center justify-center relative">
                    <BookOpen className="h-12 w-12 text-muted-foreground opacity-20" />
                    {isComplete && (
                      <div className="absolute inset-0 bg-primary/20 flex items-center justify-center backdrop-blur-[2px]">
                        <div className="bg-background rounded-full p-2 text-primary shadow-lg flex items-center gap-2 pr-4 font-bold">
                          <CheckCircle2 className="h-6 w-6" /> Completed
                        </div>
                      </div>
                    )}
                  </div>
                )}
                
                <CardHeader className="pb-2 flex-1">
                  <CardTitle className="line-clamp-2 text-lg leading-tight">{enr.courseTitle}</CardTitle>
                </CardHeader>
                
                <CardContent className="space-y-4">
                  <div className="space-y-2">
                    <div className="flex justify-between text-xs font-medium">
                      <span>{isComplete ? 'Finished' : 'Progress'}</span>
                      <span className={isComplete ? "text-primary font-bold" : "text-muted-foreground"}>
                        {Math.round(enr.progressPercent)}%
                      </span>
                    </div>
                    <Progress value={enr.progressPercent} className={`h-2 ${isComplete ? "bg-primary/20 [&>div]:bg-primary" : ""}`} />
                  </div>
                  
                  <div className="flex items-center text-xs text-muted-foreground">
                    <Clock className="h-3 w-3 mr-1" />
                    Enrolled {new Date(enr.enrolledAt).toLocaleDateString()}
                  </div>
                  
                  <Link href={`/courses/${enr.courseId}/learn`} className="block w-full">
                    <Button variant={isComplete ? "outline" : "default"} className="w-full">
                      {isComplete ? "Review Course" : enr.progressPercent > 0 ? "Continue Learning" : "Start Learning"}
                    </Button>
                  </Link>
                </CardContent>
              </Card>
            );
          })}
        </div>
      ) : (
        <div className="text-center py-20 bg-muted/20 rounded-xl border border-dashed flex flex-col items-center">
          <div className="h-20 w-20 bg-primary/10 rounded-full flex items-center justify-center mb-4">
            <BookMarked className="h-10 w-10 text-primary opacity-80" />
          </div>
          <h3 className="text-xl font-bold text-foreground">No courses yet</h3>
          <p className="text-muted-foreground mt-2 max-w-md mx-auto mb-6">
            You haven't enrolled in any courses. Explore our catalog to find something new to learn.
          </p>
          <Link href="/courses">
            <Button size="lg">Browse Catalog</Button>
          </Link>
        </div>
      )}
    </div>
  );
}