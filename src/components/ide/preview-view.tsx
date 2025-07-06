'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

interface PreviewViewProps {
  htmlContent: string | null;
}

export function PreviewView({ htmlContent }: PreviewViewProps) {
  const iframeSrcDoc =
    htmlContent ||
    '<body style="font-family: sans-serif; color: #ccc; background-color: #222; height: 100%; display: flex; align-items: center; justify-content: center; margin: 0;"><p>Run an HTML or Markdown file to see a preview.</p></body>';

  return (
    <Card className="flex flex-col h-full rounded-none shadow-none border-t-0">
      <CardHeader className="flex flex-row items-center justify-between py-2 px-4 border-b">
        <CardTitle className="text-base font-medium">Preview</CardTitle>
      </CardHeader>
      <CardContent className="p-0 flex-1">
        <iframe
          srcDoc={iframeSrcDoc}
          title="Preview"
          sandbox="allow-scripts allow-same-origin"
          className="w-full h-full border-0 bg-white"
        />
      </CardContent>
    </Card>
  );
}
