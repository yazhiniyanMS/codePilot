'use client';

import * as React from 'react';
import { WandSparkles, BrainCircuit, File, Bot } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import { FileSystemNode } from '@/lib/types';
import { NlToCodeDialog } from './nl-to-code-dialog';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '../ui/tooltip';

interface EditorPanelProps {
  file: FileSystemNode | null;
  code: string;
  onCodeChange: (newCode: string) => void;
  onGenerateCode: (prompt: string, language: string) => Promise<void>;
  onCompleteCode: () => Promise<void>;
  isAiLoading: boolean;
}

export function EditorPanel({
  file,
  code,
  onCodeChange,
  onGenerateCode,
  onCompleteCode,
  isAiLoading,
}: EditorPanelProps) {
  const [isDialogOpen, setIsDialogOpen] = React.useState(false);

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
        <div className="flex items-center gap-2">
          <TooltipProvider>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-7 w-7"
                  onClick={() => setIsDialogOpen(true)}
                  disabled={isAiLoading || !file}
                >
                  <BrainCircuit className="h-4 w-4" />
                </Button>
              </TooltipTrigger>
              <TooltipContent>
                <p>Generate code from prompt</p>
              </TooltipContent>
            </Tooltip>
            <Tooltip>
              <TooltipTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className="h-7 w-7"
                  onClick={onCompleteCode}
                  disabled={isAiLoading || !file}
                >
                   {isAiLoading ? <Bot className="h-4 w-4 animate-spin" /> : <WandSparkles className="h-4 w-4" />}
                </Button>
              </TooltipTrigger>
              <TooltipContent>
                <p>Advanced AI Autocomplete</p>
              </TooltipContent>
            </Tooltip>
          </TooltipProvider>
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
      <NlToCodeDialog
        open={isDialogOpen}
        onOpenChange={setIsDialogOpen}
        onGenerate={onGenerateCode}
        isLoading={isAiLoading}
      />
    </Card>
  );
}
