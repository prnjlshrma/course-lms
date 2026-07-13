import { Button } from "@/components/ui/button";
import { Link } from "wouter";

export default function NotFound() {
  return (
    <div className="flex flex-col items-center justify-center min-h-[calc(100vh-4rem)] p-4 text-center">
      <h1 className="text-9xl font-extrabold text-primary/20 tracking-tighter">404</h1>
      <h2 className="text-3xl font-bold tracking-tight mt-4">Page not found</h2>
      <p className="text-muted-foreground mt-2 max-w-md">
        Sorry, we couldn't find the page you're looking for. It might have been moved or doesn't exist.
      </p>
      <Link href="/" className="mt-8">
        <Button size="lg">Return to Home</Button>
      </Link>
    </div>
  );
}