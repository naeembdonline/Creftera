import { promises as fs } from 'fs';
import path from 'path';

export const dynamic = 'force-dynamic';

export default async function Home() {
  const htmlPath = path.join(process.cwd(), 'src', 'app', 'craftera-landing.html');
  let htmlContent = '';

  try {
    htmlContent = await fs.readFile(htmlPath, 'utf-8');
  } catch {
    htmlContent = '<h1>Craftera BD</h1><p>Loading...</p>';
  }

  return (
    <div dangerouslySetInnerHTML={{ __html: htmlContent }} />
  );
}
