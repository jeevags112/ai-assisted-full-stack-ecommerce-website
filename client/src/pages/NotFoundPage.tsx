import { EmptyState } from '../components/States';

export function NotFoundPage() {
  return <section className="page-section container"><EmptyState title="This page took a wrong turn." detail="The page you were looking for isn’t here, but there’s plenty worth finding." /></section>;
}
