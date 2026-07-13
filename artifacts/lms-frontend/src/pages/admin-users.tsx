import { useState } from "react";
import { useListUsers, useUpdateUser } from "@workspace/api-client-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Shield, ShieldAlert, MoreHorizontal, GraduationCap, User } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
  DropdownMenuSeparator,
  DropdownMenuLabel
} from "@/components/ui/dropdown-menu";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useToast } from "@/hooks/use-toast";

export default function AdminUsers() {
  const [roleFilter, setRoleFilter] = useState<string>("all");
  const { data: users, isLoading, refetch } = useListUsers({
    role: roleFilter !== "all" ? roleFilter : undefined
  });
  
  // Note: the backend API schema doesn't currently expose a role update endpoint 
  // via useUpdateUser (which only allows firstName, lastName, bio, avatarUrl).
  // In a real app, there would be a useUpdateUserRole admin endpoint.
  // For the sake of UI completeness we render the dropdown but the action is a no-op/toast.
  const { toast } = useToast();

  const handleRoleChange = (userId: number, newRole: string) => {
    toast({
      title: "Action not supported",
      description: "Role modification API endpoint is not available in the current backend schema.",
      variant: "destructive"
    });
  };

  return (
    <div className="flex-1 p-6 md:p-8 max-w-7xl mx-auto w-full space-y-8">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight">User Management</h1>
          <p className="text-muted-foreground mt-1">View and manage platform users.</p>
        </div>
        
        <div className="w-full md:w-[200px]">
          <Select value={roleFilter} onValueChange={setRoleFilter}>
            <SelectTrigger>
              <SelectValue placeholder="Filter by role" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Roles</SelectItem>
              <SelectItem value="student">Students</SelectItem>
              <SelectItem value="instructor">Instructors</SelectItem>
              <SelectItem value="admin">Admins</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      <Card>
        <CardHeader className="pb-0 border-b">
          <div className="grid grid-cols-12 text-sm font-medium text-muted-foreground pb-3 px-2">
            <div className="col-span-5 md:col-span-4">User</div>
            <div className="col-span-4 md:col-span-3">Role</div>
            <div className="col-span-3 md:col-span-4 hidden md:block">Joined</div>
            <div className="col-span-3 md:col-span-1 text-right">Actions</div>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          {isLoading ? (
            <div className="divide-y">
              {[1, 2, 3, 4, 5].map(i => (
                <div key={i} className="p-4 grid grid-cols-12 items-center">
                  <div className="col-span-5 md:col-span-4 flex items-center gap-3">
                    <Skeleton className="h-10 w-10 rounded-full" />
                    <div className="space-y-2">
                      <Skeleton className="h-4 w-32" />
                      <Skeleton className="h-3 w-24" />
                    </div>
                  </div>
                  <Skeleton className="col-span-4 md:col-span-3 h-6 w-20 rounded-full" />
                  <Skeleton className="col-span-3 md:col-span-4 hidden md:block h-4 w-24" />
                  <div className="col-span-3 md:col-span-1 flex justify-end"><Skeleton className="h-8 w-8 rounded-md" /></div>
                </div>
              ))}
            </div>
          ) : users && users.length > 0 ? (
            <div className="divide-y">
              {users.map(u => (
                <div key={u.id} className="p-4 grid grid-cols-12 items-center hover:bg-muted/30 transition-colors px-6">
                  <div className="col-span-6 md:col-span-4 flex items-center gap-3 min-w-0">
                    <div className="h-10 w-10 rounded-full bg-primary/10 flex items-center justify-center shrink-0">
                      <span className="font-bold text-primary text-sm uppercase">{u.username.substring(0, 2)}</span>
                    </div>
                    <div className="min-w-0 pr-4">
                      <p className="font-medium text-sm truncate">{u.firstName} {u.lastName} <span className="text-muted-foreground font-normal">({u.username})</span></p>
                      <p className="text-xs text-muted-foreground truncate">{u.email}</p>
                    </div>
                  </div>
                  
                  <div className="col-span-3 md:col-span-3">
                    <Badge variant={u.role === 'admin' ? "destructive" : u.role === 'instructor' ? "default" : "secondary"} className="capitalize">
                      {u.role === 'admin' && <ShieldAlert className="h-3 w-3 mr-1" />}
                      {u.role === 'instructor' && <GraduationCap className="h-3 w-3 mr-1" />}
                      {u.role === 'student' && <User className="h-3 w-3 mr-1" />}
                      {u.role}
                    </Badge>
                  </div>
                  
                  <div className="col-span-4 hidden md:block text-sm text-muted-foreground">
                    {new Date(u.createdAt).toLocaleDateString(undefined, { year: 'numeric', month: 'short', day: 'numeric' })}
                  </div>
                  
                  <div className="col-span-3 md:col-span-1 text-right">
                    <DropdownMenu>
                      <DropdownMenuTrigger asChild>
                        <Button variant="ghost" size="icon">
                          <MoreHorizontal className="h-4 w-4" />
                        </Button>
                      </DropdownMenuTrigger>
                      <DropdownMenuContent align="end">
                        <DropdownMenuLabel>Change Role</DropdownMenuLabel>
                        <DropdownMenuItem onClick={() => handleRoleChange(u.id, 'student')} disabled={u.role === 'student'}>
                          <User className="h-4 w-4 mr-2" /> Make Student
                        </DropdownMenuItem>
                        <DropdownMenuItem onClick={() => handleRoleChange(u.id, 'instructor')} disabled={u.role === 'instructor'}>
                          <GraduationCap className="h-4 w-4 mr-2" /> Make Instructor
                        </DropdownMenuItem>
                        <DropdownMenuSeparator />
                        <DropdownMenuItem onClick={() => handleRoleChange(u.id, 'admin')} disabled={u.role === 'admin'} className="text-destructive focus:text-destructive">
                          <ShieldAlert className="h-4 w-4 mr-2" /> Make Admin
                        </DropdownMenuItem>
                      </DropdownMenuContent>
                    </DropdownMenu>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="p-8 text-center text-muted-foreground">No users found.</div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}