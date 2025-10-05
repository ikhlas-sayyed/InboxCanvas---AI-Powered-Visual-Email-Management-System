import React from "react";

interface TopBarProps {
  totalEmails: number;
  unreadCount: number;
  lastSynced: string;
  onSync?: () => void;
  onOpenSettings?: () => void;
  onSearch?: (value: string) => void;
}

export const TopBar: React.FC<TopBarProps> = ({ totalEmails, unreadCount, lastSynced, onSync, onOpenSettings, onSearch }) => {
  const [query, setQuery] = React.useState("");
  return (
    <div className="w-full border-b border-gray-200 bg-white/80 backdrop-blur supports-[backdrop-filter]:bg-white/60">
      <div className="max-w-7xl mx-auto px-4 py-3 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <span className="text-2xl">📧</span>
          <h1 className="text-lg font-semibold tracking-tight">Email Canvas</h1>
        </div>
        <div className="flex items-center gap-3">
          <div className="hidden md:flex items-center gap-2 text-sm text-gray-600">
            <div className="px-2 py-1 rounded bg-gray-100">{totalEmails} emails</div>
            <div className="px-2 py-1 rounded bg-gray-100">{unreadCount} unread</div>
            <div className="px-2 py-1 rounded bg-gray-100">Last synced: {lastSynced}</div>
          </div>
          <div className="flex items-center gap-2">
            <div className="relative">
              <input
                value={query}
                onChange={(e) => {
                  setQuery(e.target.value);
                  onSearch?.(e.target.value);
                }}
                placeholder="Search"
                className="w-44 md:w-64 rounded-md border border-gray-300 px-3 py-1.5 text-sm focus:outline-none focus:ring-2 focus:ring-brand/50 focus:border-brand"
              />
              <span className="absolute right-2 top-1.5 text-gray-400">🔎</span>
            </div>
            <button onClick={onSync} className="rounded-md border px-3 py-1.5 text-sm hover:bg-gray-50">🔄 Sync</button>
            <button onClick={onOpenSettings} className="rounded-md border px-3 py-1.5 text-sm hover:bg-gray-50">⚙️ Settings</button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default TopBar;


