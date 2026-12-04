import { createRoot } from 'react-dom/client';
import {
  createRootRoute,
  createRoute,
  createRouter,
  Link,
  notFound,
  Outlet,
  RouterProvider,
} from '@tanstack/react-router';
import './style.css';

const demoProfile = {
  handle: 'release-demo',
  title: 'Release demo',
  links: [
    { title: 'Build and rollback lab', url: 'https://github.com/loftwah/depot-educator-lab' },
    { title: 'DevOps Round Robin', url: 'https://github.com/loftwah/devops-roundrobin' },
  ],
};

function MissingProfile() {
  return (
    <>
      <h1>Profile not found</h1>
      <Link to="/">Back to the lab</Link>
    </>
  );
}

const rootRoute = createRootRoute({
  component: () => <main><Outlet /></main>,
  notFoundComponent: MissingProfile,
});

const indexRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/',
  component: () => (
    <>
      <h1>Linkarooie routing lab</h1>
      <Link to="/profiles/$handle" params={{ handle: demoProfile.handle }}>
        Open the release demo
      </Link>
    </>
  ),
});

const profileRoute = createRoute({
  getParentRoute: () => rootRoute,
  path: '/profiles/$handle',
  loader: ({ params: { handle } }) => {
    if (handle !== demoProfile.handle) throw notFound();
    return demoProfile;
  },
  component: Profile,
  notFoundComponent: MissingProfile,
});

function Profile() {
  const profile = profileRoute.useLoaderData();
  return (
    <>
      <h1>{profile.title}</h1>
      <ul>
        {profile.links.map(({ title, url }) => (
          <li key={url}><a href={url}>{title}</a></li>
        ))}
      </ul>
      <Link to="/">Back to the lab</Link>
    </>
  );
}

const router = createRouter({
  routeTree: rootRoute.addChildren([indexRoute, profileRoute]),
});

declare module '@tanstack/react-router' {
  interface Register {
    router: typeof router;
  }
}

const rootElement = document.getElementById('root');
if (!rootElement) throw new Error('Missing root element');
createRoot(rootElement).render(<RouterProvider router={router} />);
