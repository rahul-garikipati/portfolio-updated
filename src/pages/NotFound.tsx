import { useEffect } from 'react';
import { Link } from 'react-router-dom';

export default function NotFound() {
  useEffect(() => {
    document.title = 'Page not found | Rahul Garikipati';
  }, []);
  return (
    <div className="shell grid min-h-[70vh] place-content-center pt-16 text-center">
      <p className="gradient-text font-display text-7xl font-bold">404</p>
      <h1 className="mt-3 text-2xl font-bold">That page doesn’t exist</h1>
      <Link to="/" className="btn btn-primary mx-auto mt-6">Back to the portfolio</Link>
    </div>
  );
}
