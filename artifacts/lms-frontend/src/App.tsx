import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { Toaster } from '@/components/ui/toaster';
import { TooltipProvider } from '@/components/ui/tooltip';
import { Route, Switch, Router as WouterRouter, Redirect } from 'wouter';
import { AuthProvider, useAuth } from '@/lib/auth';
import { Layout } from '@/components/layout';

// Pages (we will create these)
import Home from '@/pages/home';
import Login from '@/pages/login';
import Register from '@/pages/register';
import Dashboard from '@/pages/dashboard';
import Courses from '@/pages/courses';
import CourseDetail from '@/pages/course-detail';
import LessonViewer from '@/pages/lesson-viewer';
import MyCourses from '@/pages/my-courses';
import InstructorCourses from '@/pages/instructor-courses';
import EditCourse from '@/pages/edit-course';
import Assignments from '@/pages/assignments';
import Grades from '@/pages/grades';
import AdminUsers from '@/pages/admin-users';
import Profile from '@/pages/profile';
import ResumeBuilder from '@/pages/resume-builder';
import NotFound from '@/pages/not-found';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: 1,
      refetchOnWindowFocus: false,
    },
  },
});

function ProtectedRoute({ component: Component, roles }: { component: any, roles?: string[] }) {
  const { isAuthenticated, user } = useAuth();
  
  if (!isAuthenticated) {
    return <Redirect to="/login" />;
  }

  if (roles && user && !roles.includes(user.role)) {
    return <Redirect to="/dashboard" />;
  }

  return <Component />;
}

function Router() {
  return (
    <Layout>
      <Switch>
        <Route path="/" component={Home} />
        <Route path="/login" component={Login} />
        <Route path="/register" component={Register} />
        <Route path="/courses" component={Courses} />
        <Route path="/courses/:id" component={CourseDetail} />
        
        {/* Protected Routes */}
        <Route path="/dashboard">
          {() => <ProtectedRoute component={Dashboard} />}
        </Route>
        <Route path="/courses/:id/learn">
          {() => <ProtectedRoute component={LessonViewer} />}
        </Route>
        <Route path="/profile">
          {() => <ProtectedRoute component={Profile} />}
        </Route>
        
        {/* Student Routes */}
        <Route path="/my-courses">
          {() => <ProtectedRoute component={MyCourses} roles={['student']} />}
        </Route>
        <Route path="/resume">
          {() => <ProtectedRoute component={ResumeBuilder} roles={['student']} />}
        </Route>

        {/* Instructor Routes */}
        <Route path="/instructor/courses">
          {() => <ProtectedRoute component={InstructorCourses} roles={['instructor']} />}
        </Route>
        <Route path="/instructor/courses/:id/edit">
          {() => <ProtectedRoute component={EditCourse} roles={['instructor']} />}
        </Route>
        <Route path="/instructor/assignments">
          {() => <ProtectedRoute component={Assignments} roles={['instructor']} />}
        </Route>
        <Route path="/instructor/grades">
          {() => <ProtectedRoute component={Grades} roles={['instructor']} />}
        </Route>

        {/* Admin Routes */}
        <Route path="/admin/users">
          {() => <ProtectedRoute component={AdminUsers} roles={['admin']} />}
        </Route>

        <Route component={NotFound} />
      </Switch>
    </Layout>
  );
}

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <AuthProvider>
          <WouterRouter base={import.meta.env.BASE_URL.replace(/\/$/, '')}>
            <Router />
          </WouterRouter>
          <Toaster />
        </AuthProvider>
      </TooltipProvider>
    </QueryClientProvider>
  );
}

export default App;