import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { PlanningAssessor } from '@/components/planning-assessor';
import { LogOut, Scale, User } from 'lucide-react';
import Link from 'next/link';

export default function Home() {
  return (
    <div className="flex flex-col min-h-screen bg-background text-foreground">
      <header className="sticky top-0 z-10 w-full bg-background/80 backdrop-blur-md border-b">
        <div className="container mx-auto flex h-16 items-center justify-between px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-4">
            <Scale className="w-8 h-8 text-primary" />
            <div>
              <h1 className="text-2xl font-headline font-bold text-primary">
                PlanAssessor
              </h1>
              <p className="text-sm text-muted-foreground">
                AI-Powered Planning Decision Support
              </p>
            </div>
          </div>
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" className="relative h-10 w-10 rounded-full">
                <Avatar className="h-10 w-10">
                  {/* In a real app, you'd have a user's avatar image */}
                  {/* <AvatarImage src="https://placehold.co/40x40.png" alt="User avatar" /> */}
                  <AvatarFallback>PA</AvatarFallback>
                </Avatar>
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent className="w-56" align="end" forceMount>
              <DropdownMenuLabel className="font-normal">
                <div className="flex flex-col space-y-1">
                  <p className="text-sm font-medium leading-none">Planning Officer</p>
                  <p className="text-xs leading-none text-muted-foreground">
                    officer@localgov.uk
                  </p>
                </div>
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              <DropdownMenuItem>
                <User className="mr-2" />
                <span>My Account</span>
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <Link href="/sign-in">
                <DropdownMenuItem>
                    <LogOut className="mr-2" />
                    <span>Log out</span>
                </DropdownMenuItem>
              </Link>
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </header>
      <main className="flex-1">
        <PlanningAssessor />
      </main>
      <footer className="py-4 border-t">
        <div className="container mx-auto text-center text-sm text-muted-foreground">
          PlanAssessor &copy; {new Date().getFullYear()}
        </div>
      </footer>
    </div>
  );
}
