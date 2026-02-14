import { Link } from '@tanstack/react-router';
import { Button } from '@/components/ui/button';
import { Home, Search } from 'lucide-react';

export default function NotFoundState() {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-background via-background to-accent/5">
      <div className="text-center px-4 max-w-md">
        <div className="mb-6">
          <Search className="w-20 h-20 mx-auto text-muted-foreground/50" />
        </div>
        <h1 className="text-3xl font-bold mb-3">Profile Not Found</h1>
        <p className="text-muted-foreground mb-8">
          The profile you're looking for doesn't exist or has been removed.
        </p>
        <Button asChild size="lg">
          <Link to="/admin">
            <Home className="w-4 h-4 mr-2" />
            Go to Admin Panel
          </Link>
        </Button>
      </div>
    </div>
  );
}
