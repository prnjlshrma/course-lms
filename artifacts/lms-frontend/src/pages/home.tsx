import { Link } from "wouter";
import { Button } from "@/components/ui/button";
import { useListFeaturedCourses, useListCategories } from "@workspace/api-client-react";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { BookOpen, Users, Trophy, ArrowRight } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";

export default function Home() {
  const { data: featuredCourses, isLoading: loadingCourses } = useListFeaturedCourses();
  const { data: categories, isLoading: loadingCategories } = useListCategories();

  return (
    <div className="flex flex-col min-h-screen">
      {/* Hero Section */}
      <section className="bg-card border-b py-20 px-6">
        <div className="max-w-5xl mx-auto text-center space-y-8">
          <h1 className="text-5xl md:text-6xl font-extrabold tracking-tight text-foreground">
            Master the Skills <br className="hidden md:block" />
            <span className="text-primary">That Matter.</span>
          </h1>
          <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
            A professional learning platform designed for developers. Structured courses, hands-on assignments, and real-world projects.
          </p>
          <div className="flex items-center justify-center gap-4 pt-4">
            <Link href="/register">
              <Button size="lg" className="h-12 px-8 text-base">
                Start Learning Now <ArrowRight className="ml-2 h-5 w-5" />
              </Button>
            </Link>
            <Link href="/courses">
              <Button size="lg" variant="outline" className="h-12 px-8 text-base">
                Browse Courses
              </Button>
            </Link>
          </div>
        </div>
      </section>

      {/* Featured Courses */}
      <section className="py-20 px-6">
        <div className="max-w-6xl mx-auto space-y-10">
          <div className="flex items-center justify-between">
            <h2 className="text-3xl font-bold">Featured Courses</h2>
            <Link href="/courses">
              <Button variant="ghost">View All Courses <ArrowRight className="ml-2 h-4 w-4" /></Button>
            </Link>
          </div>

          {loadingCourses ? (
            <div className="grid md:grid-cols-3 gap-6">
              {[1, 2, 3].map(i => <Skeleton key={i} className="h-80 w-full rounded-xl" />)}
            </div>
          ) : featuredCourses && featuredCourses.length > 0 ? (
            <div className="grid md:grid-cols-3 gap-6">
              {featuredCourses.map(course => (
                <Card key={course.id} className="overflow-hidden flex flex-col">
                  {course.thumbnailUrl ? (
                    <div className="h-48 w-full bg-muted overflow-hidden">
                      <img src={course.thumbnailUrl} alt={course.title} className="w-full h-full object-cover transition-transform hover:scale-105" />
                    </div>
                  ) : (
                    <div className="h-48 w-full bg-muted flex items-center justify-center text-muted-foreground">
                      <BookOpen className="h-12 w-12 opacity-20" />
                    </div>
                  )}
                  <CardHeader>
                    <div className="flex items-center justify-between mb-2">
                      <Badge variant="secondary">{course.category}</Badge>
                      <span className="text-xs font-medium text-muted-foreground">{course.level}</span>
                    </div>
                    <CardTitle className="line-clamp-2">{course.title}</CardTitle>
                  </CardHeader>
                  <CardContent className="flex-1">
                    <p className="text-sm text-muted-foreground line-clamp-2">{course.description}</p>
                  </CardContent>
                  <CardFooter className="flex items-center justify-between border-t bg-muted/50 py-3">
                    <div className="flex items-center text-sm text-muted-foreground">
                      <Users className="h-4 w-4 mr-1" /> {course.enrollmentCount || 0}
                    </div>
                    <Link href={`/courses/${course.id}`}>
                      <Button variant="ghost" size="sm">Details</Button>
                    </Link>
                  </CardFooter>
                </Card>
              ))}
            </div>
          ) : (
            <div className="text-center py-10 bg-muted/30 rounded-xl border border-dashed">
              <p className="text-muted-foreground">No featured courses available yet.</p>
            </div>
          )}
        </div>
      </section>

      {/* Categories */}
      <section className="bg-card border-t py-20 px-6">
        <div className="max-w-6xl mx-auto space-y-10">
          <h2 className="text-3xl font-bold text-center">Explore Categories</h2>
          
          {loadingCategories ? (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {[1, 2, 3, 4].map(i => <Skeleton key={i} className="h-24 w-full rounded-xl" />)}
            </div>
          ) : categories && categories.length > 0 ? (
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {categories.map(cat => (
                <Link key={cat.category} href={`/courses?category=${encodeURIComponent(cat.category)}`}>
                  <Card className="hover-elevate cursor-pointer transition-colors hover:border-primary">
                    <CardContent className="p-6 flex flex-col items-center justify-center text-center space-y-2">
                      <h3 className="font-semibold">{cat.category}</h3>
                      <p className="text-sm text-muted-foreground">{cat.count} courses</p>
                    </CardContent>
                  </Card>
                </Link>
              ))}
            </div>
          ) : null}
        </div>
      </section>
    </div>
  );
}