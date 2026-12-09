import { Link, Route, Routes } from 'react-router-dom';

function Placeholder({ title }: { title: string }) {
  return (
    <section>
      <h1 className="text-3xl font-semibold">{title}</h1>
      <p className="mt-4 text-slate-600">This page is coming soon.</p>
    </section>
  );
}

export default function App() {
  return (
    <div className="mx-auto max-w-4xl px-6 py-8">
      <nav aria-label="Main navigation" className="mb-10 flex flex-wrap gap-4">
        <Link to="/">About</Link>
        <Link to="/experience">Experience</Link>
        <Link to="/projects">Projects</Link>
        <Link to="/login">Login</Link>
        <Link to="/admin">Admin</Link>
      </nav>
      <main>
        <Routes>
          <Route path="/" element={<Placeholder title="About" />} />
          <Route path="/experience" element={<Placeholder title="Experience" />} />
          <Route path="/projects" element={<Placeholder title="Projects" />} />
          <Route path="/login" element={<Placeholder title="Login" />} />
          <Route path="/admin" element={<Placeholder title="Admin" />} />
          <Route path="*" element={<Placeholder title="Page not found" />} />
        </Routes>
      </main>
    </div>
  );
}
