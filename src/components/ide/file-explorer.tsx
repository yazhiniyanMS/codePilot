'use client';

import * as React from 'react';
import { Folder, FolderOpen, FileCode2 } from 'lucide-react';
import { FileSystemNode } from '@/lib/types';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';

interface FileExplorerProps {
  files: FileSystemNode[];
  activeFileId: string | null;
  onFileSelect: (id: string) => void;
}

export function FileExplorer({ files, activeFileId, onFileSelect }: FileExplorerProps) {
  return (
    <div className="w-full">
      <ul>
        {files.map((node) => (
          <FileTreeNode
            key={node.id}
            node={node}
            activeFileId={activeFileId}
            onFileSelect={onFileSelect}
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
  level: number;
}

function FileTreeNode({ node, activeFileId, onFileSelect, level }: FileTreeNodeProps) {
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
      <Button
        variant="ghost"
        className={cn(
          'w-full justify-start h-8 px-2',
          isActive && 'bg-sidebar-accent text-sidebar-accent-foreground'
        )}
        style={{ paddingLeft: `${level * 1.5 + 0.5}rem` }}
        onClick={handleToggle}
      >
        <Icon className="mr-2 h-4 w-4 flex-shrink-0 text-primary" />
        <span className="truncate text-sm">{node.name}</span>
      </Button>
      {isFolder && isOpen && node.children && (
        <ul>
          {node.children.map((child) => (
            <FileTreeNode
              key={child.id}
              node={child}
              activeFileId={activeFileId}
              onFileSelect={onFileSelect}
              level={level + 1}
            />
          ))}
        </ul>
      )}
    </li>
  );
}
