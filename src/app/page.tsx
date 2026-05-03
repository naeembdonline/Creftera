import { promises as fs } from 'fs';
import path from 'path';

export default async function Home() {
  const htmlPath = path.join(process.cwd(), 'public', 'craftera.html');
  const htmlContent = await fs.readFile(htmlPath, 'utf-8');

  return (
    <>
      <style>{`
        /* Reset all Next.js layout styles */
        html, body, #__next {
          margin: 0 !important;
          padding: 0 !important;
          font-family: inherit !important;
          background: inherit !important;
          color: inherit !important;
          -webkit-font-smoothing: inherit !important;
          antialiased: inherit !important;
        }
        /* Hide the Next.js scrollbar and background from layout */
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
