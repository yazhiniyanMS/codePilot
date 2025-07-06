'use client';

import * as React from 'react';
import { Folder, FolderOpen, FileCode2, FilePlus, Trash2 } from 'lucide-react';
import { FileSystemNode } from '@/lib/types';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip';

interface FileExplorerProps {
  files: FileSystemNode[];
  activeFileId: string | null;
  onFileSelect: (id: string) => void;
  onFileCreate: () => void;
  onFileDelete: (id: string) => void;
}

export function FileExplorer({ files, activeFileId, onFileSelect, onFileCreate, onFileDelete }: FileExplorerProps) {
  return (
    <div className="w-full h-full flex flex-col p-2">
      <div className="flex items-center justify-between pb-2">
        <h3 className="text-sm font-semibold text-muted-foreground group-data-[collapsible=icon]:hidden">Files</h3>
        <TooltipProvider>
          <Tooltip>
            <TooltipTrigger asChild>
              <Button variant="ghost" size="icon" className="h-7 w-7" onClick={onFileCreate}>
                <FilePlus className="h-4 w-4" />
                <span className="sr-only">Create File</span>
              </Button>
            </TooltipTrigger>
            <TooltipContent side="right">
              <p>Create File</p>
            </TooltipContent>
          </Tooltip>
        </TooltipProvider>
      </div>
      <ul className="flex-1 overflow-y-auto">
        {files.map((node) => (
          <FileTreeNode
            key={node.id}
            node={node}
            activeFileId={activeFileId}
            onFileSelect={onFileSelect}
            onFileDelete={onFileDelete}
            level={0}
          />
        ))}
      </ul>
    </div>
  );
}

interface FileTreeNodeProps {
  node: FileSystemNode;
  activeFileId: string | null;
  onFileSelect: (id: string) => void;
  onFileDelete: (id: string) => void;
  level: number;
}

function FileTreeNode({ node, activeFileId, onFileSelect, onFileDelete, level }: FileTreeNodeProps) {
  const [isOpen, setIsOpen] = React.useState(true);

  const isFolder = node.type === 'folder';
  const isActive = node.id === activeFileId;

  const handleToggle = () => {
    if (isFolder) {
      setIsOpen(!isOpen);
    } else {
      onFileSelect(node.id);
    }
  };

  const Icon = isFolder ? (isOpen ? FolderOpen : Folder) : FileCode2;

  return (
    <li>
      <div className="group/item flex items-center pr-1">
        <Button
          variant="ghost"
          className={cn(
            'w-full justify-start h-8 px-2 text-left flex-1',
            isActive && 'bg-sidebar-accent text-sidebar-accent-foreground'
          )}
          style={{ paddingLeft: `${level * 1.5 + 0.5}rem` }}
          onClick={handleToggle}
        >
          <Icon className="mr-2 h-4 w-4 flex-shrink-0 text-primary" />
          <span className="truncate text-sm">{node.name}</span>
        </Button>
        {!isFolder && (
            <TooltipProvider>
                <Tooltip>
                    <TooltipTrigger asChild>
                        <Button
                            variant="ghost"
                            size="icon"
                            className="h-7 w-7 opacity-0 group-hover/item:opacity-100 flex-shrink-0"
                            onClick={(e) => {
                                e.stopPropagation();
                                onFileDelete(node.id);
                            }}
                        >
                            <Trash2 className="h-4 w-4 text-destructive" />
                            <span className="sr-only">Delete file</span>
                        </Button>
                    </TooltipTrigger>
                    <TooltipContent side="right">
                        <p>Delete File</p>
                    </TooltipContent>
                </Tooltip>
            </TooltipProvider>
        )}
      </div>

      {isFolder && isOpen && node.children && (
        <ul>
          {node.children.map((child) => (
            <FileTreeNode
              key={child.id}
              node={child}
              activeFileId={activeFileId}
              onFileSelect={onFileSelect}
              level={level + 1}
              onFileDelete={onFileDelete}
            />
          ))}
        </ul>
      )}
    </li>
  );
}
