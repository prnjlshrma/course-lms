import { useState } from "react";
import { useListCourses, useListCategories } from "@workspace/api-client-react";
import { Link } from "wouter";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Search, BookOpen, Users, SlidersHorizontal, FilterX } from "lucide-react";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useDebounce } from "@/hooks/use-debounce"; // We need to create this

export default function Courses() {
  const [search, setSearch] = useState("");
  const debouncedSearch = useDebounce(search, 500);
  const [category, setCategory] = useState<string>("all");
  const [level, setLevel] = useState<string>("all");

  const { data: courses, isLoading: loadingCourses } = useListCourses({
    search: debouncedSearch || undefined,
    category: category !== "all" ? category : undefined,
    level: level !== "all" ? level : undefined,
  });

  const { data: categories } = useListCategories();

  const resetFilters = () => {
    setSearch("");
    setCategory("all");
    setLevel("all");
  };

  return (
    <div className="flex-1 p-6 md:p-8 max-w-7xl mx-auto w-full space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Browse Courses</h1>
          <p className="text-muted-foreground mt-1">Explore our catalog and find your next skill.</p>
        </div>
      </div>

      {/* Filters */}
      <Card className="bg-muted/30 border-dashed">
        <CardContent className="p-4 flex flex-col md:flex-row gap-4 items-center">
          <div className="relative flex-1 w-full">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
            <Input 
              placeholder="Search courses..." 
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="pl-9 bg-background"
            />
          </div>
          
          <div className="flex w-full md:w-auto gap-4">
            <Select value={category} onValueChange={setCategory}>
              <SelectTrigger className="w-[160px] bg-background">
                <SelectValue placeholder="Category" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Categories</SelectItem>
                {categories?.map(c => (
                  <SelectItem key={c.category} value={c.category}>{c.category}</SelectItem>
                ))}
              </SelectContent>
            </Select>

            <Select value={level} onValueChange={setLevel}>
              <SelectTrigger className="w-[160px] bg-background">
                <SelectValue placeholder="Level" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Levels</SelectItem>
                <SelectItem value="beginner">Beginner</SelectItem>
                <SelectItem value="intermediate">Intermediate</SelectItem>
                <SelectItem value="advanced">Advanced</SelectItem>
              </SelectContent>
            </Select>

            {(search || category !== "all" || level !== "all") && (
              <Button variant="ghost" size="icon" onClick={resetFilters} title="Reset filters">
                <FilterX className="h-4 w-4" />
              </Button>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Course Grid */}
      {loadingCourses ? (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[1, 2, 3, 4, 5, 6].map(i => <Skeleton key={i} className="h-80 w-full rounded-xl" />)}
        </div>
      ) : courses && courses.length > 0 ? (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {courses.map(course => (
            <Card key={course.id} className="overflow-hidden flex flex-col hover-elevate transition-all duration-200">
              {course.thumbnailUrl ? (
                <div className="h-48 w-full bg-muted overflow-hidden">
                  <img src={course.thumbnailUrl} alt={course.title} className="w-full h-full object-cover transition-transform hover:scale-105" />
                </div>
              ) : (
                <div className="h-48 w-full bg-muted flex items-center justify-center text-muted-foreground">
                  <BookOpen className="h-12 w-12 opacity-20" />
                </div>
              )}
              <CardHeader className="pb-3">
                <div className="flex items-center justify-between mb-2">
                  <Badge variant="secondary" className="font-normal">{course.category || "Uncategorized"}</Badge>
                  <span className="text-xs font-medium text-muted-foreground uppercase tracking-wider">{course.level || "All Levels"}</span>
                </div>
                <CardTitle className="line-clamp-2 text-xl leading-tight">{course.title}</CardTitle>
                <p className="text-sm text-muted-foreground line-clamp-2 mt-2">{course.description}</p>
              </CardHeader>
              <CardContent className="flex-1 pb-2">
                <div className="text-sm font-medium">By {course.instructorName || "Instructor"}</div>
              </CardContent>
              <CardFooter className="flex items-center justify-between border-t bg-muted/20 py-3">
                <div className="flex items-center text-sm text-muted-foreground">
                  <Users className="h-4 w-4 mr-1.5" /> {course.enrollmentCount || 0}
                </div>
                <Link href={`/courses/${course.id}`}>
                  <Button variant="default" size="sm">View Course</Button>
                </Link>
              </CardFooter>
            </Card>
          ))}
        </div>
      ) : (
        <div className="text-center py-20 bg-muted/20 rounded-xl border border-dashed flex flex-col items-center">
          <BookOpen className="h-12 w-12 text-muted-foreground opacity-20 mb-4" />
          <h3 className="text-lg font-medium">No courses found</h3>
          <p className="text-muted-foreground mt-1 max-w-md mx-auto">
            We couldn't find any courses matching your filters. Try adjusting your search criteria.
          </p>
          <Button variant="outline" className="mt-4" onClick={resetFilters}>Clear Filters</Button>
        </div>
      )}
    </div>
  );
}