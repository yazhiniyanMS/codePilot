'use client';

import * as React from 'react';
import { Bot } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { Textarea } from '@/components/ui/textarea';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

interface NlToCodeDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onGenerate: (prompt: string, language: string) => Promise<void>;
  isLoading: boolean;
}

export function NlToCodeDialog({
  open,
  onOpenChange,
  onGenerate,
  isLoading,
}: NlToCodeDialogProps) {
  const [prompt, setPrompt] = React.useState('');
  const [language, setLanguage] = React.useState('javascript');

  const handleGenerate = async () => {
    await onGenerate(prompt, language);
    if (!isLoading) {
        onOpenChange(false);
        setPrompt('');
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[425px]">
        <DialogHeader>
          <DialogTitle>Natural Language to Code</DialogTitle>
          <DialogDescription>
            Describe the code you want to generate. The AI will write it for you in the active file.
          </DialogDescription>
        </DialogHeader>
        <div className="grid gap-4 py-4">
          <Textarea
            id="prompt"
            placeholder="e.g., a React component with a button that increments a counter"
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            className="min-h-[120px]"
          />
          <Select value={language} onValueChange={setLanguage}>
            <SelectTrigger>
              <SelectValue placeholder="Select language" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="javascript">JavaScript</SelectItem>
              <SelectItem value="python">Python</SelectItem>
              <SelectItem value="html">HTML</SelectItem>
              <SelectItem value="css">CSS</SelectItem>
              <SelectItem value="typescript">TypeScript</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <DialogFooter>
          <Button type="button" onClick={handleGenerate} disabled={isLoading || !prompt}>
            {isLoading && <Bot className="mr-2 h-4 w-4 animate-spin" />}
            Generate Code
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
