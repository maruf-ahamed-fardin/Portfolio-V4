import fs from 'node:fs';
import path from 'node:path';
import App from '../components/App.jsx';

// Render this page on the server for every request.
export const dynamic = 'force-dynamic';

export default function Page() {
  const hasIntroVideo = fs.existsSync(path.join(process.cwd(), 'public', 'intro-office.mp4'));
  return <App hasIntroVideo={hasIntroVideo} />;
}
