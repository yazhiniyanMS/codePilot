'use client';

import * as React from 'react';
import {
  Sidebar,
  SidebarContent,
  SidebarHeader,
  SidebarInset,
  SidebarProvider,
} from '@/components/ui/sidebar';
import { FileSystemNode } from '@/lib/types';
import { AppHeader } from '@/components/ide/app-header';
import { FileExplorer } from '@/components/ide/file-explorer';
import { EditorPanel } from '@/components/ide/editor-panel';
import { ConsoleView, ConsoleLog } from '@/components/ide/console-view';
import { CodePilotIcon } from '@/components/ide/codepilot-icon';
import { nlToCode } from '@/ai/flows/nl-to-code';
import { codeCompletion } from '@/ai/flows/code-completion';
import { useToast } from '@/hooks/use-toast';
import { CreateFileDialog } from '@/components/ide/create-file-dialog';
import { SettingsDialog } from '@/components/ide/settings-dialog';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { PreviewView } from '@/components/ide/preview-view';
import { marked } from 'marked';
import { DeleteFileDialog } from '@/components/ide/delete-file-dialog';

const initialFiles: FileSystemNode[] = [
  {
    id: '1',
    name: 'src',
    type: 'folder',
    children: [
      { id: '2', name: 'index.html', type: 'file' },
      { id: '3', name: 'style.css', type: 'file' },
      { id: '4', name: 'script.js', type: 'file' },
    ],
  },
  { id: '5', name: 'package.json', type: 'file' },
  { id: '6', name: 'README.md', type: 'file' },
];

const initialFileContents: Record<string, string> = {
  '2': `<!DOCTYPE html>
<html>
<head>
  <title>CodePilot</title>
  <link rel="stylesheet" href="style.css">
</head>
<body>
  <h1>Welcome to CodePilot</h1>
  <p>You can edit this HTML and click "Run" to see the preview.</p>
  <script src="script.js"></script>
</body>
</html>`,
  '3': `body {
  font-family: sans-serif;
  background-color: #222;
  color: #fff;
}`,
  '4': `console.log("Hello from CodePilot!");`,
  '5': `{
  "name": "codepilot-project",
  "version": "1.0.0"
}`,
  '6': `# Project Readme
  
Welcome to your project within CodePilot.

This is a Markdown file. Click the **Run** button to see it rendered in the preview pane.

- You can write lists.
- And other markdown features.`,
};

export default function Home() {
  const { toast } = useToast();
  const [files, setFiles] = React.useState<FileSystemNode[]>(initialFiles);
  const [fileContents, setFileContents] = React.useState<Record<string, string>>(initialFileContents);
  const [activeFileId, setActiveFileId] = React.useState<string | null>('2');
  const [consoleLogs, setConsoleLogs] = React.useState<ConsoleLog[]>([
    { type: 'log', message: 'Welcome to CodePilot! Select a file to start editing.' },
  ]);
  const [isAiLoading, setIsAiLoading] = React.useState(false);
  const [isCreateFileDialogOpen, setIsCreateFileDialogOpen] = React.useState(false);
  const [isSettingsDialogOpen, setIsSettingsDialogOpen] = React.useState(false);
  const [previewContent, setPreviewContent] = React.useState<string | null>(null);
  const [activeBottomTab, setActiveBottomTab] = React.useState('console');
  const [fileToDelete, setFileToDelete] = React.useState<string | null>(null);


  const activeFile = React.useMemo(() => {
    const findFile = (nodes: FileSystemNode[], id: string | null): FileSystemNode | null => {
      if (!id) return null;
      for (const node of nodes) {
        if (node.id === id) return node;
        if (node.children) {
          const found = findFile(node.children, id);
          if (found) return found;
        }
      }
      return null;
    };
    return findFile(files, activeFileId);
  }, [files, activeFileId]);

  const handleCodeChange = (newCode: string) => {
    if (activeFileId) {
      setFileContents((prev) => ({ ...prev, [activeFileId]: newCode }));
    }
  };
  
  const handleSave = () => {
    if (activeFile) {
        setConsoleLogs(prev => [...prev, { type: 'log', message: `File saved: ${activeFile.name}` }]);
        toast({ title: "File Saved", description: `${activeFile.name} has been saved.`});
    }
  };

  const handleBuild = () => {
    if (!activeFile) {
        toast({ variant: "destructive", title: "Error", description: "No active file to build." });
        return;
    }
    setConsoleLogs(prev => [...prev, { type: 'log', message: `Building ${activeFile.name}...` }]);
    // Simulate build time
    setTimeout(() => {
        const hasErrors = Math.random() > 0.8; // Simulate build failure 20% of the time
        if (hasErrors) {
            setConsoleLogs(prev => [...prev, 
                { type: 'error', message: `Build failed for ${activeFile.name}.`},
                { type: 'error', message: `SyntaxError: Unexpected token 'x' in ${activeFile.name}:3:14` }
            ]);
            toast({ variant: "destructive", title: "Build Failed", description: `${activeFile.name} failed to build.`});
        } else {
            setConsoleLogs(prev => [...prev, { type: 'log', message: `Build successful for ${activeFile.name}.` }]);
            toast({ title: "Build Successful", description: `${activeFile.name} has been built.`});
        }
    }, 2000);
  };

  const handleTest = () => {
    if (!activeFile) {
      toast({ variant: "destructive", title: "Error", description: "No active file to test." });
      return;
    }
    setConsoleLogs(prev => [
      ...prev, 
      { type: 'log', message: `Running tests for ${activeFile.name}...` }
    ]);

    // Simulate test execution
    setTimeout(() => {
      const testResults: ConsoleLog[] = [
        { type: 'log', message: `  ✓ Test Case 1: Renders correctly` },
        { type: 'error', message: `  ✗ Test Case 2: Handles clicks` },
        { type: 'error', message: `    - Expected '1' to be '2'.` },
        { type: 'log', message: `  ✓ Test Case 3: Initial state is valid` },
      ];
      const summary = { type: 'log', message: `\nTests complete. 2 passed, 1 failed.` };
      
      setConsoleLogs(prev => [...prev, ...testResults, summary]);
      toast({ title: "Tests Finished", description: "Check the console for results." });
    }, 1800);
  };
  
  const handleRun = async () => {
    if (!activeFile || !activeFileId) return;

    const code = fileContents[activeFileId];
    setConsoleLogs(prev => [...prev, { type: 'log', message: `Running ${activeFile.name}...` }]);

    if (activeFile.name.endsWith('.html')) {
        setPreviewContent(code);
        setActiveBottomTab('preview');
        toast({ title: 'Preview Ready', description: `Live preview is showing for ${activeFile.name}` });
        setConsoleLogs(prev => [...prev, { type: 'log', message: `Preview updated for ${activeFile.name}.` }]);
    } else if (activeFile.name.endsWith('.md') || activeFile.name.endsWith('.markdown')) {
        try {
            const html = await marked.parse(code);
            setPreviewContent(html);
            setActiveBottomTab('preview');
            toast({ title: 'Preview Ready', description: `Markdown has been rendered for ${activeFile.name}` });
            setConsoleLogs(prev => [...prev, { type: 'log', message: `Markdown preview updated for ${activeFile.name}.` }]);
        } catch (e) {
            const errorMessage = e instanceof Error ? e.message : 'An unknown error occurred during parsing.';
            setConsoleLogs(prev => [...prev, { type: 'error', message: `Markdown parsing failed: ${errorMessage}` }]);
            toast({ variant: "destructive", title: "Markdown Error", description: errorMessage });
        }
    } else if (activeFile.name.endsWith('.js') || activeFile.name.endsWith('.ts')) {
      setActiveBottomTab('console');
      const newLogs: ConsoleLog[] = [];
      const tempConsole = {
        log: (...args: any[]) => {
          newLogs.push({ type: 'log', message: args.map(arg => {
            if (typeof arg === 'object' && arg !== null) return JSON.stringify(arg, null, 2);
            return String(arg);
          }).join(' ') });
        },
        error: (...args: any[]) => {
          newLogs.push({ type: 'error', message: args.map(arg => {
            if (arg instanceof Error) return arg.message;
            if (typeof arg === 'object' && arg !== null) return JSON.stringify(arg, null, 2);
            return String(arg);
          }).join(' ') });
        },
        warn: (...args: any[]) => {
          newLogs.push({ type: 'warn', message: args.map(String).join(' ') });
        },
      };

      try {
        new Function('console', code)(tempConsole);
        setConsoleLogs(prev => [...prev, ...newLogs, { type: 'log', message: `Execution finished for ${activeFile.name}.` }]);
      } catch (e) {
        const errorLogs: ConsoleLog[] = [];
        if (e instanceof Error) {
          errorLogs.push({type: 'error', message: e.message});
        } else {
          errorLogs.push({type: 'error', message: 'An unknown error occurred during execution.'});
        }
        setConsoleLogs(prev => [...prev, ...newLogs, ...errorLogs]);
      }
    } else if (activeFile.name.endsWith('.py')) {
      setActiveBottomTab('console');
      const newLogs: ConsoleLog[] = [];
      const printRegex = /print\((['"])(.*?)\1\)/g;
      let match;
      while ((match = printRegex.exec(code)) !== null) {
        newLogs.push({ type: 'log', message: match[2] });
      }
      setConsoleLogs(prev => [...prev, ...newLogs, { type: 'log', message: `Execution finished for ${activeFile.name}.` }]);
    } else if (activeFile.name.endsWith('.cpp')) {
        setActiveBottomTab('console');
        const newLogs: ConsoleLog[] = [];
        const coutRegex = /std::cout\s*<<\s*"(.*?)"/g;
        let match;
        while ((match = coutRegex.exec(code)) !== null) {
            newLogs.push({ type: 'log', message: match[1] });
        }
        setConsoleLogs(prev => [...prev, ...newLogs, { type: 'log', message: `Execution finished for ${activeFile.name}.` }]);
    } else if (activeFile.name.endsWith('.cs')) {
        setActiveBottomTab('console');
        const newLogs: ConsoleLog[] = [];
        const writeLineRegex = /Console\.WriteLine\s*\(\s*"(.*?)"\s*\)/g;
        let match;
        while ((match = writeLineRegex.exec(code)) !== null) {
            newLogs.push({ type: 'log', message: match[1] });
        }
        setConsoleLogs(prev => [...prev, ...newLogs, { type: 'log', message: `Execution finished for ${activeFile.name}.` }]);
    } else if (activeFile.name.endsWith('.kt')) {
        setActiveBottomTab('console');
        const newLogs: ConsoleLog[] = [];
        const printlnRegex = /println\s*\(\s*"(.*?)"\s*\)/g;
        let match;
        while ((match = printlnRegex.exec(code)) !== null) {
            newLogs.push({ type: 'log', message: match[1] });
        }
        setConsoleLogs(prev => [...prev, ...newLogs, { type: 'log', message: `Execution finished for ${activeFile.name}.` }]);
    }
    else {
       setActiveBottomTab('console');
       setTimeout(() => setConsoleLogs(prev => [...prev, { type: 'log', message: `Execution of ${activeFile.name} is for display only.` }]), 500);
    }
  };

  const handleCreateFile = (fileName: string, language: string) => {
    const fileExtensionMap: Record<string, string> = {
      javascript: '.js',
      python: '.py',
      html: '.html',
      css: '.css',
      typescript: '.ts',
      markdown: '.md',
      cplusplus: '.cpp',
      csharp: '.cs',
      kotlin: '.kt',
      assembly: '.asm',
    };
    const extension = fileExtensionMap[language] || '';
  
    let finalFileName = fileName;
    if (extension && !fileName.endsWith(extension)) {
      finalFileName += extension;
    }
  
    const newFileId = String(Date.now());
    const newFile: FileSystemNode = {
      id: newFileId,
      name: finalFileName,
      type: 'file',
    };
  
    setFiles(prevFiles => [...prevFiles, newFile]);
  
    const initialContentMap: Record<string, string> = {
      javascript: `console.log("Hello from ${finalFileName}!");`,
      python: `print("Hello from ${finalFileName}!")`,
      html: `<!DOCTYPE html>
<html>
<head>
  <title>${fileName}</title>
</head>
<body>
  <h1>Hello, HTML!</h1>
</body>
</html>`,
      css: `body {\n  margin: 0;\n  padding: 0;\n}`,
      typescript: `console.log("Hello from ${finalFileName}!");`,
      markdown: `# ${fileName}\n\nStart writing markdown...`,
      cplusplus: `#include <iostream>\n\nint main() {\n    std::cout << "Hello, C++!" << std::endl;\n    return 0;\n}`,
      csharp: `using System;\n\nclass Program {\n    static void Main(string[] args) {\n        Console.WriteLine("Hello, C#!");\n    }\n}`,
      kotlin: `fun main() {\n    println("Hello, Kotlin!")\n}`,
      assembly: `; Hello World in NASM\n\nsection .data\n    msg db 'Hello, Assembly!', 0ah\n\nsection .text\n    global _start\n\n_start:\n    mov rax, 1\n    mov rdi, 1\n    mov rsi, msg\n    mov rdx, 17\n    syscall\n\n    mov rax, 60\n    xor rdi, rdi\n    syscall`,
    };
  
    setFileContents(prev => ({...prev, [newFileId]: initialContentMap[language] || ''}));
    setActiveFileId(newFileId);
    setConsoleLogs(prev => [...prev, { type: 'log', message: `File created: ${finalFileName}` }]);
    toast({ title: 'File Created', description: `${finalFileName} has been created.` });
  };
  
  const handleNlToCode = async (prompt: string, language: string) => {
    if (!activeFileId) {
        toast({ variant: "destructive", title: "Error", description: "No active file selected." });
        return;
    }
    setIsAiLoading(true);
    setConsoleLogs(prev => [...prev, { type: 'log', message: 'Generating code from prompt...' }]);
    try {
      const result = await nlToCode({ prompt, language });
      handleCodeChange(result.code);
      toast({ title: "Code Generated", description: "The AI has generated the code in the editor." });
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'An unknown error occurred';
      setConsoleLogs(prev => [...prev, { type: 'error', message: `NL-to-Code failed: ${errorMessage}` }]);
      toast({ variant: "destructive", title: "AI Error", description: `Failed to generate code. ${errorMessage}` });
    } finally {
      setIsAiLoading(false);
    }
  };

  const handleCodeCompletion = async () => {
    if (!activeFileId) {
        toast({ variant: "destructive", title: "Error", description: "No active file selected." });
        return;
    }
    setIsAiLoading(true);
    setConsoleLogs(prev => [...prev, { type: 'log', message: 'Generating code completion...' }]);
    const codeContext = fileContents[activeFileId] || '';
    try {
      const result = await codeCompletion({ codeContext });
      handleCodeChange(codeContext + result.completion);
      toast({ title: "Completion Appended", description: "AI code completion has been added to the editor." });
    } catch (error) {
      const errorMessage = error instanceof Error ? error.message : 'An unknown error occurred';
      setConsoleLogs(prev => [...prev, { type: 'error', message: `Code completion failed: ${errorMessage}` }]);
      toast({ variant: "destructive", title: "AI Error", description: `Failed to get completion. ${errorMessage}` });
    } finally {
      setIsAiLoading(false);
    }
  };
  
  const handleConfirmDelete = () => {
    if (!fileToDelete) return;

    const findFile = (nodes: FileSystemNode[], id: string): FileSystemNode | null => {
        for (const node of nodes) {
            if (node.id === id) return node;
            if (node.children) {
                const found = findFile(node.children, id);
                if (found) return found;
            }
        }
        return null;
    };
    const file = findFile(files, fileToDelete);

    const removeFile = (nodes: FileSystemNode[], id: string): FileSystemNode[] => {
      return nodes.filter(node => {
        if (node.id === id) {
          return false;
        }
        if (node.children) {
          node.children = removeFile(node.children, id);
        }
        return true;
      });
    };

    setFiles(prevFiles => removeFile(prevFiles, fileToDelete));
    setFileContents(prevContents => {
      const newContents = { ...prevContents };
      delete newContents[fileToDelete];
      return newContents;
    });

    if (activeFileId === fileToDelete) {
      setActiveFileId(null);
    }
    
    if (file) {
        toast({ title: 'File Deleted', description: `${file.name} has been deleted.` });
    }

    setFileToDelete(null);
  };
  
  const fileToDeleteDetails = React.useMemo(() => {
    if (!fileToDelete) return null;
    const findFile = (nodes: FileSystemNode[], id: string): FileSystemNode | null => {
      for (const node of nodes) {
        if (node.id === id) return node;
        if (node.children) {
          const found = findFile(node.children, id);
          if (found) return found;
        }
      }
      return null;
    };
    return findFile(files, fileToDelete);
  }, [files, fileToDelete]);


  return (
    <SidebarProvider defaultOpen={true}>
      <Sidebar className="p-0 border-r" collapsible="icon" variant="sidebar">
        <div className="flex flex-col h-full">
          <SidebarHeader className="border-b">
            <div className="flex items-center gap-2 p-2">
              <CodePilotIcon className="w-8 h-8 text-primary" />
              <h1 className="text-xl font-bold group-data-[collapsible=icon]:hidden">
                CodePilot
              </h1>
            </div>
          </SidebarHeader>
          <SidebarContent>
            <FileExplorer
              files={files}
              activeFileId={activeFileId}
              onFileSelect={setActiveFileId}
              onFileCreate={() => setIsCreateFileDialogOpen(true)}
              onFileDelete={setFileToDelete}
            />
          </SidebarContent>
        </div>
      </Sidebar>
      <main className="flex-1 flex flex-col overflow-hidden">
        <AppHeader 
          onSave={handleSave}
          onBuild={handleBuild}
          onRun={handleRun}
          onTest={handleTest}
          onSettingsClick={() => setIsSettingsDialogOpen(true)}
        />
        <div className="flex-1 grid grid-rows-[minmax(0,3fr)_minmax(0,1fr)] overflow-hidden">
          <EditorPanel
            file={activeFile}
            code={activeFileId ? fileContents[activeFileId] : ''}
            onCodeChange={handleCodeChange}
            onGenerateCode={handleNlToCode}
            onCompleteCode={handleCodeCompletion}
            isAiLoading={isAiLoading}
          />
          <Tabs value={activeBottomTab} onValueChange={setActiveBottomTab} className="h-full flex flex-col min-h-0">
            <TabsList className="mx-4 mt-2 self-start">
              <TabsTrigger value="console">Console</TabsTrigger>
              <TabsTrigger value="preview">Preview</TabsTrigger>
            </TabsList>
            <TabsContent value="console" className="flex-1 mt-0">
              <ConsoleView logs={consoleLogs} onClear={() => setConsoleLogs([])} />
            </TabsContent>
            <TabsContent value="preview" className="flex-1 mt-0">
              <PreviewView htmlContent={previewContent} />
            </TabsContent>
          </Tabs>
        </div>
      </main>
      <CreateFileDialog
        open={isCreateFileDialogOpen}
        onOpenChange={setIsCreateFileDialogOpen}
        onCreate={handleCreateFile}
      />
      <SettingsDialog
        open={isSettingsDialogOpen}
        onOpenChange={setIsSettingsDialogOpen}
      />
      <DeleteFileDialog
        open={!!fileToDelete}
        onOpenChange={(open) => !open && setFileToDelete(null)}
        onConfirm={handleConfirmDelete}
        fileName={fileToDeleteDetails?.name ?? null}
      />
    </SidebarProvider>
  );
}
