import { useState, useEffect, useRef } from "react";
import { 
  useGetMyResume, 
  useCreateResume, 
  useUpdateResume 
} from "@workspace/api-client-react";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import * as z from "zod";
import { useDebounce } from "@/hooks/use-debounce";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Save, CheckCircle2, FileText, Link as LinkIcon, Briefcase, GraduationCap, Award, Code } from "lucide-react";

const resumeSchema = z.object({
  headline: z.string().optional(),
  summary: z.string().optional(),
  skills: z.string().optional(),
  experience: z.string().optional(),
  education: z.string().optional(),
  certifications: z.string().optional(),
  linkedinUrl: z.string().url().optional().or(z.literal("")),
  githubUrl: z.string().url().optional().or(z.literal("")),
  portfolioUrl: z.string().url().optional().or(z.literal("")),
});

type ResumeFormValues = z.infer<typeof resumeSchema>;

export default function ResumeBuilder() {
  const { toast } = useToast();
  const { data: resume, isLoading, refetch } = useGetMyResume();
  const createMutation = useCreateResume();
  const updateMutation = useUpdateResume();

  const [isSaved, setIsSaved] = useState(false);

  const form = useForm<ResumeFormValues>({
    resolver: zodResolver(resumeSchema),
    defaultValues: {
      headline: "",
      summary: "",
      skills: "",
      experience: "",
      education: "",
      certifications: "",
      linkedinUrl: "",
      githubUrl: "",
      portfolioUrl: "",
    },
  });

  const initRef = useRef(false);
  useEffect(() => {
    if (resume && !initRef.current) {
      initRef.current = true;
      form.reset({
        headline: resume.headline || "",
        summary: resume.summary || "",
        skills: resume.skills || "",
        experience: resume.experience || "",
        education: resume.education || "",
        certifications: resume.certifications || "",
        linkedinUrl: resume.linkedinUrl || "",
        githubUrl: resume.githubUrl || "",
        portfolioUrl: resume.portfolioUrl || "",
      });
    }
  }, [resume, form]);

  const onSubmit = (data: ResumeFormValues) => {
    const isUpdate = !!resume?.id;
    const mutation = isUpdate ? updateMutation : createMutation;

    mutation.mutate(
      { data },
      {
        onSuccess: () => {
          setIsSaved(true);
          setTimeout(() => setIsSaved(false), 3000);
          if (!isUpdate) refetch();
        },
        onError: (err) => {
          toast({ variant: "destructive", title: "Save failed", description: err.message });
        }
      }
    );
  };

  if (isLoading) {
    return (
      <div className="flex-1 p-6 md:p-8 max-w-4xl mx-auto w-full space-y-8">
        <Skeleton className="h-10 w-64 mb-6" />
        <Skeleton className="h-[600px] w-full rounded-xl" />
      </div>
    );
  }

  const isPending = createMutation.isPending || updateMutation.isPending;

  return (
    <div className="flex-1 p-6 md:p-8 max-w-4xl mx-auto w-full space-y-8 pb-32">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">Resume Builder</h1>
          <p className="text-muted-foreground mt-1">Build your professional profile to showcase your skills.</p>
        </div>
      </div>

      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
          
          <Card className="border-primary/10 shadow-sm">
            <CardHeader className="bg-muted/20 pb-4">
              <div className="flex items-center">
                <FileText className="h-5 w-5 mr-2 text-primary" />
                <CardTitle>Professional Overview</CardTitle>
              </div>
            </CardHeader>
            <CardContent className="space-y-4 pt-6">
              <FormField
                control={form.control}
                name="headline"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Headline</FormLabel>
                    <FormControl><Input placeholder="e.g. Full Stack Developer | React Enthusiast" {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="summary"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Professional Summary</FormLabel>
                    <FormControl><Textarea placeholder="A brief overview of your background and goals..." className="min-h-[100px]" {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </CardContent>
          </Card>

          <Card className="border-primary/10 shadow-sm">
            <CardHeader className="bg-muted/20 pb-4">
              <div className="flex items-center">
                <Code className="h-5 w-5 mr-2 text-primary" />
                <CardTitle>Skills & Expertise</CardTitle>
              </div>
            </CardHeader>
            <CardContent className="pt-6">
              <FormField
                control={form.control}
                name="skills"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Skills (Comma separated)</FormLabel>
                    <FormControl><Input placeholder="JavaScript, React, Python, SQL, Docker..." {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </CardContent>
          </Card>

          <Card className="border-primary/10 shadow-sm">
            <CardHeader className="bg-muted/20 pb-4">
               <div className="flex items-center">
                <Briefcase className="h-5 w-5 mr-2 text-primary" />
                <CardTitle>Experience & Education</CardTitle>
              </div>
            </CardHeader>
            <CardContent className="space-y-6 pt-6">
              <FormField
                control={form.control}
                name="experience"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Work Experience</FormLabel>
                    <FormControl><Textarea placeholder="List your relevant work history..." className="min-h-[120px]" {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="education"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="flex items-center"><GraduationCap className="h-4 w-4 mr-1"/> Education</FormLabel>
                    <FormControl><Textarea placeholder="Degrees, bootcamps, relevant coursework..." className="min-h-[80px]" {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="certifications"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="flex items-center"><Award className="h-4 w-4 mr-1"/> Certifications</FormLabel>
                    <FormControl><Textarea placeholder="AWS, CompTIA, specialized certifications..." className="min-h-[80px]" {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </CardContent>
          </Card>

          <Card className="border-primary/10 shadow-sm">
            <CardHeader className="bg-muted/20 pb-4">
              <div className="flex items-center">
                <LinkIcon className="h-5 w-5 mr-2 text-primary" />
                <CardTitle>Links & Profiles</CardTitle>
              </div>
            </CardHeader>
            <CardContent className="space-y-4 pt-6">
              <FormField
                control={form.control}
                name="linkedinUrl"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>LinkedIn URL</FormLabel>
                    <FormControl><Input placeholder="https://linkedin.com/in/..." {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="githubUrl"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>GitHub URL</FormLabel>
                    <FormControl><Input placeholder="https://github.com/..." {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="portfolioUrl"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Portfolio Website</FormLabel>
                    <FormControl><Input placeholder="https://..." {...field} /></FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </CardContent>
          </Card>

          {/* Fixed bottom bar for save action */}
          <div className="fixed bottom-0 left-0 md:left-64 right-0 p-4 border-t bg-card/95 backdrop-blur shadow-[0_-4px_10px_rgba(0,0,0,0.05)] z-20">
            <div className="max-w-4xl mx-auto flex items-center justify-between">
              <span className="text-sm text-muted-foreground hidden sm:inline-flex items-center">
                {isSaved ? (
                  <span className="text-green-600 flex items-center"><CheckCircle2 className="h-4 w-4 mr-1" /> All changes saved</span>
                ) : "Don't forget to save your changes."}
              </span>
              <Button type="submit" size="lg" className="w-full sm:w-auto" disabled={isPending}>
                {isPending ? "Saving..." : <><Save className="mr-2 h-4 w-4" /> Save Resume</>}
              </Button>
            </div>
          </div>
        </form>
      </Form>
    </div>
  );
}