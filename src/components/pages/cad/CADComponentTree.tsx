import React, { useState } from 'react';
import { Input, Tooltip, Empty } from 'antd';
import {
    ApartmentOutlined,
    EyeOutlined,
    EyeInvisibleOutlined,
    SearchOutlined,
    BorderOuterOutlined,
    CodeSandboxOutlined,
} from '@ant-design/icons';
import type { CADComponentInfo } from './cadTypes';

interface CADComponentTreeProps {
    components: CADComponentInfo[];
    selectedId: string | null;
    hiddenMeshIds: Set<string>;
    onSelectComponent: (comp: CADComponentInfo) => void;
    onToggleVisibility: (name: string, e: React.MouseEvent) => void;
    modelTitle?: string;
}

export const CADComponentTree: React.FC<CADComponentTreeProps> = ({
    components,
    selectedId,
    hiddenMeshIds,
    onSelectComponent,
    onToggleVisibility,
    modelTitle = 'CAD Assembly',
}) => {
    const [searchTerm, setSearchTerm] = useState('');

    const filtered = components.filter((c) =>
        c.name.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div className="flex flex-col h-full bg-[#0F1726] text-slate-200 select-none">
            {/* Header */}
            <div className="p-3 border-b border-slate-800 flex items-center justify-between">
                <div className="flex items-center gap-2">
                    <ApartmentOutlined className="text-cyan-400 text-sm" />
                    <span className="text-xs font-bold uppercase tracking-wider text-slate-300 font-mono">
                        Component Tree
                    </span>
                </div>
                <span className="text-[11px] font-mono text-slate-400 bg-[#121C2E] px-2 py-0.5 rounded border border-slate-700/60">
                    {components.length} {components.length === 1 ? 'Part' : 'Parts'}
                </span>
            </div>

            {/* Filter input */}
            <div className="p-2 border-b border-slate-800/80 bg-[#0b1120]">
                <Input
                    prefix={<SearchOutlined className="text-slate-500 text-xs" />}
                    placeholder="Filter components..."
                    size="small"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="text-xs bg-[#121C2E] border-slate-700 text-slate-200 placeholder-slate-500 font-mono"
                    allowClear
                />
            </div>

            {/* Tree / List Hierarchy */}
            <div className="flex-1 overflow-y-auto p-2 space-y-1 custom-scrollbar">
                {/* Root Model Node */}
                <div className="flex items-center gap-1.5 px-2 py-1.5 text-xs font-semibold text-slate-300 bg-[#121C2E]/60 rounded border border-slate-800 font-mono">
                    <CodeSandboxOutlined className="text-blue-400" />
                    <span className="truncate">{modelTitle}</span>
                </div>

                {filtered.length === 0 ? (
                    <div className="py-8 text-center text-slate-500 text-xs font-mono">
                        <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description="No components match filter" />
                    </div>
                ) : (
                    <div className="pl-3 border-l border-slate-800 ml-3 space-y-1 mt-1">
                        {filtered.map((comp) => {
                            const isSelected = selectedId === comp.name || selectedId === comp.id;
                            const isHidden = hiddenMeshIds.has(comp.name);

                            return (
                                <div
                                    key={comp.id || comp.name}
                                    onClick={() => onSelectComponent(comp)}
                                    className={`group flex items-center justify-between px-2.5 py-1.5 rounded cursor-pointer transition-all text-xs font-mono border ${
                                        isSelected
                                            ? 'bg-blue-900/40 border-cyan-500/80 text-white font-medium shadow-sm'
                                            : 'border-transparent hover:bg-[#121C2E] hover:border-slate-700/60 text-slate-300'
                                    }`}
                                >
                                    <div className="flex items-center gap-2 min-w-0 flex-1">
                                        <BorderOuterOutlined
                                            className={isSelected ? 'text-cyan-400' : 'text-slate-500'}
                                        />
                                        <span className="truncate" title={comp.name}>
                                            {comp.name}
                                        </span>
                                    </div>

                                    <div className="flex items-center gap-1.5 flex-shrink-0 ml-2">
                                        {/* Triangles badge */}
                                        <span className="text-[10px] text-slate-400 group-hover:text-slate-300 bg-[#0b1120] px-1.5 py-0.5 rounded border border-slate-800">
                                            {comp.triangleCount > 0 ? `${comp.triangleCount}Δ` : 'Mesh'}
                                        </span>

                                        {/* Visibility Toggle */}
                                        <Tooltip title={isHidden ? 'Show Component' : 'Hide Component'}>
                                            <button
                                                type="button"
                                                onClick={(e) => onToggleVisibility(comp.name, e)}
                                                className={`p-1 rounded transition-colors ${
                                                    isHidden
                                                        ? 'text-slate-600 hover:text-slate-400'
                                                        : 'text-slate-400 hover:text-cyan-400'
                                                }`}
                                            >
                                                {isHidden ? (
                                                    <EyeInvisibleOutlined className="text-xs" />
                                                ) : (
                                                    <EyeOutlined className="text-xs" />
                                                )}
                                            </button>
                                        </Tooltip>
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>

            {/* Tree Footer Tip */}
            <div className="p-2 border-t border-slate-800 bg-[#0b1120] text-[11px] font-mono text-slate-400 flex items-center justify-between">
                <span>Click part to highlight</span>
                <span className="text-cyan-400">WebGL Sync</span>
            </div>
        </div>
    );
};
