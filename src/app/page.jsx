import App from '../components/App.jsx';

// Render this page on the server for every request.
export const dynamic = 'force-dynamic';

export default function Page() {
  return <App />;
}
