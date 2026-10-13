import React, { useState } from 'react';
import { Folder, FolderOpen, FileCode, Search, Sparkles, ChevronRight, ChevronDown } from 'lucide-react';

export function FileTree({ files = [], selectedFilePath, onSelectFile }) {
  const [search, setSearch] = useState('');
  const [collapsedDirs, setCollapsedDirs] = useState({});

  // Build directory tree structure
  const filteredFiles = files.filter((f) =>
    f.path.toLowerCase().includes(search.toLowerCase())
  );

  const toggleDir = (dir) => {
    setCollapsedDirs((prev) => ({
      ...prev,
      [dir]: !prev[dir],
    }));
  };

  // Group by directory
  const tree = {};
  filteredFiles.forEach((file) => {
    const parts = file.path.split('/');
    if (parts.length === 1) {
      if (!tree['root']) tree['root'] = [];
      tree['root'].push(file);
    } else {
      const dir = parts.slice(0, -1).join('/');
      if (!tree[dir]) tree[dir] = [];
      tree[dir].push(file);
    }
  });

  return (
    <div className="flex flex-col h-full bg-bg-surface border-r border-border">
      {/* Explorer Header */}
      <div className="p-3 border-b border-border space-y-2">
        <div className="flex items-center justify-between">
          <span className="text-xs font-semibold uppercase tracking-wider text-txt-muted">
            Files ({files.length})
          </span>
          <span className="text-[10px] text-txt-muted bg-bg-raised px-1.5 py-0.5 rounded border border-border">
            Python AST
          </span>
        </div>
        <div className="relative">
          <Search className="w-3.5 h-3.5 absolute left-2.5 top-2.5 text-txt-muted" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Filter files..."
            className="w-full pl-8 pr-2.5 py-1.5 bg-bg text-xs text-txt rounded-md border border-border focus:outline-none focus:ring-1 focus:ring-accent"
          />
        </div>
      </div>

      {/* Tree Content */}
      <div className="flex-1 overflow-y-auto p-2 space-y-1">
        {filteredFiles.length === 0 ? (
          <div className="text-center py-8 text-xs text-txt-muted">
            No matching files found.
          </div>
        ) : (
          Object.keys(tree).map((dir) => {
            const isRoot = dir === 'root';
            const isCollapsed = collapsedDirs[dir];

            return (
              <div key={dir} className="space-y-0.5">
                {!isRoot && (
                  <button
                    onClick={() => toggleDir(dir)}
                    className="w-full flex items-center gap-1.5 px-2 py-1 rounded text-xs text-txt-muted hover:text-txt hover:bg-bg-raised transition-colors text-left font-mono"
                  >
                    {isCollapsed ? (
                      <ChevronRight className="w-3.5 h-3.5 text-txt-muted/60" />
                    ) : (
                      <ChevronDown className="w-3.5 h-3.5 text-txt-muted/60" />
                    )}
                    {isCollapsed ? (
                      <Folder className="w-3.5 h-3.5 text-accent" />
                    ) : (
                      <FolderOpen className="w-3.5 h-3.5 text-accent" />
                    )}
                    <span className="truncate font-semibold">{dir}/</span>
                  </button>
                )}

                {(!isCollapsed || isRoot) && (
                  <div className={!isRoot ? 'pl-4 space-y-0.5 border-l border-border/50 ml-3' : 'space-y-0.5'}>
                    {tree[dir].map((file) => {
                      const isSelected = selectedFilePath === file.path;
                      return (
                        <button
                          key={file.path}
                          onClick={() => onSelectFile(file.path)}
                          className={`w-full flex items-center justify-between px-2.5 py-1.5 rounded text-xs font-mono transition-all text-left group ${
                            isSelected
                              ? 'bg-accent/15 text-accent border border-accent/30 font-medium'
                              : 'text-txt-muted hover:text-txt hover:bg-bg-raised'
                          }`}
                        >
                          <div className="flex items-center gap-2 truncate">
                            <FileCode className={`w-3.5 h-3.5 flex-shrink-0 ${isSelected ? 'text-accent' : 'text-txt-muted'}`} />
                            <span className="truncate">{file.name}</span>
                          </div>

                          <div className="flex items-center gap-1 flex-shrink-0 ml-1">
                            {file.is_entry_point && (
                              <span className="text-[9px] uppercase px-1 py-0.2 rounded bg-status-warning/20 text-status-warning font-sans font-semibold">
                                Entry
                              </span>
                            )}
                            <span className="text-[10px] text-txt-muted/60 font-sans">
                              {(file.size_bytes / 1024).toFixed(1)}k
                            </span>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
