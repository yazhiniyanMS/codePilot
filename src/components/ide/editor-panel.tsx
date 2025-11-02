'use client';

import * as React from 'react';
import { File } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { FileSystemNode } from '@/lib/types';

interface EditorPanelProps {
  file: FileSystemNode | null;
  code: string;
  onCodeChange: (newCode: string) => void;
}

export function EditorPanel({
  file,
  code,
  onCodeChange,
}: EditorPanelProps) {

  return (
    <Card className="flex flex-col h-full rounded-none shadow-none border-t border-l-0 border-r-0 border-b-0">
      <CardHeader className="flex flex-row items-center justify-between py-2 px-4 border-b">
        <div className="flex items-center gap-2">
          {file ? (
            <File className="h-4 w-4 text-primary" />
          ) : (
            <div className="h-4 w-4" />
          )}
          <CardTitle className="text-base font-medium">
            {file?.name || 'No file selected'}
          </CardTitle>
        </div>
      </CardHeader>
      <CardContent className="p-0 flex-1 relative">
        <Textarea
          value={code}
          onChange={(e) => onCodeChange(e.target.value)}
          placeholder="Select a file to start coding or use AI to generate it."
          className="w-full h-full resize-none border-none rounded-none font-code text-base focus-visible:ring-0"
          disabled={!file}
        />
      </CardContent>
    </Card>
  );
}
