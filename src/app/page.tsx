import { promises as fs } from 'fs';
import path from 'path';

export default async function Home() {
  const htmlPath = path.join(process.cwd(), 'src', 'app', 'craftera-landing.html');
  let htmlContent: string;
  try {
    htmlContent = await fs.readFile(htmlPath, 'utf-8');
  } catch {
    const fallbackPath = path.join(process.cwd(), 'public', 'craftera.html');
    htmlContent = await fs.readFile(fallbackPath, 'utf-8');
  }

  return (
    <>
      <style>{`
        html, body {
          margin: 0 !important;
          padding: 0 !important;
          font-family: inherit !important;
          background: inherit !important;
          color: inherit !important;
        }
        body {
          background: transparent !important;
        }
      `}</style>
      <div
        dangerouslySetInnerHTML={{ __html: htmlContent }}
      />
    </>
  );
}
