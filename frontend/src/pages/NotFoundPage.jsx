import { Link } from 'react-router-dom';
import { Button, Card } from '../components/common';

function NotFoundPage() {
  return (
    <main className="min-h-screen bg-surface-canvas flex items-center justify-center p-6">
      <Card className="max-w-md w-full text-center" padding="lg">
        <p className="text-4xl font-bold text-brand-600 mb-2">404</p>
        <h1 className="text-xl font-bold text-slate-900 mb-2">Page not found</h1>
        <p className="text-sm text-slate-600 mb-6">
          The page you are looking for does not exist or has been moved.
        </p>
        <Link to="/dashboard">
          <Button>Return to Dashboard</Button>
        </Link>
      </Card>
    </main>
  );
}

export default NotFoundPage;
