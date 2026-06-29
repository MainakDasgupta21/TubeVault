import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { PlayCircle, Home } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-aurora px-6 text-center">
      <motion.div
        initial={{ opacity: 0, scale: 0.9 }}
        animate={{ opacity: 1, scale: 1 }}
        className="space-y-6"
      >
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-2xl bg-primary shadow-lg shadow-primary/30">
          <PlayCircle className="h-9 w-9 text-white" />
        </div>
        <div>
          <p className="text-7xl font-bold gradient-text">404</p>
          <h1 className="mt-2 text-2xl font-bold">Page not found</h1>
          <p className="mt-2 text-muted-foreground">
            The page you're looking for doesn't exist or was moved.
          </p>
        </div>
        <Link to="/dashboard">
          <Button size="lg">
            <Home className="h-4 w-4" /> Back to Dashboard
          </Button>
        </Link>
      </motion.div>
    </div>
  );
}
