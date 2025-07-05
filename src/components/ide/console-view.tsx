'use client';

import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { ScrollArea } from '@/components/ui/scroll-area';
import { X } from 'lucide-react';
import { cn } from '@/lib/utils';

export interface ConsoleLog {
  type: 'log' | 'error' | 'warn';
  message: string;
}

interface ConsoleViewProps {
  logs: ConsoleLog[];
  onClear: () => void;
}

export function ConsoleView({ logs, onClear }: ConsoleViewProps) {
  return (
    <Card className="flex flex-col h-full rounded-lg overflow-hidden border shadow-lg">
      <CardHeader className="flex flex-row items-center justify-between py-2 px-4 border-b">
        <CardTitle className="text-base font-medium">Console</CardTitle>
        <Button variant="ghost" size="icon" className="h-6 w-6" onClick={onClear}>
          <X className="h-4 w-4" />
          <span className="sr-only">Clear console</span>
        </Button>
      </CardHeader>
      <CardContent className="p-0 flex-1">
        <ScrollArea className="h-full">
          <div className="p-4 font-code text-sm">
            {logs.map((log, index) => (
              <p
                key={index}
                className={cn('whitespace-pre-wrap', {
                  'text-destructive': log.type === 'error',
                  'text-yellow-500': log.type === 'warn',
                  'text-muted-foreground': log.type === 'log',
                })}
              >
                <span className="mr-2">{'>'}</span>
                {log.message}
              </p>
            ))}
          </div>
        </ScrollArea>
      </CardContent>
    </Card>
  );
}
