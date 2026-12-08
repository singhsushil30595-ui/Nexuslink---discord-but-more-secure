import React, { useState } from 'react';
import { Search } from 'lucide-react';

interface EmojiPickerProps {
  onSelect: (emoji: string) => void;
  onClose?: () => void;
}

const EMOJI_CATEGORIES = [
  {
    name: 'Smileys & People',
    emojis: ['😀', '😃', '😄', '😁', '😆', '😅', '😂', '🤣', '😊', '😇', '🙂', '🙃', '😉', '😌', '😍', '🥰', '😘', '😋', '😎', '🤓', '🧐', '🥳', '😏', '🤔', '🤫', '🫡', '🤐', '🤨', '😐', '😑', '😶', '😴', '🤤', '😷', '🤒', '🤕', '🤢', '🤮', '🤧', '🥵', '🥶', '😵', '🤯', '🤠', '🥸', '😭', '😱', '😡', '😠', '💀', '🤖', '👻', '👾', '👽'],
  },
  {
    name: 'Gestures & Reactions',
    emojis: ['👍', '👎', '👊', '✊', '🤛', '🤜', '👏', '🙌', '👐', '🤲', '🤝', '🙏', '✌️', '🤞', '🫰', '🤟', '🤘', '👌', '🤌', '👈', '👉', '👆', '👇', '☝️', '✋', '🤚', '🖐️', '👋', '🤙', '💪', '👀', '👁️', '🧠', '🫀', '🫁'],
  },
  {
    name: 'Hearts & Symbols',
    emojis: ['❤️', '🧡', '💛', '💚', '💙', '💜', '🖤', '🤍', '🤎', '💔', '❤️‍🔥', '❤️‍🩹', '💖', '💗', '💓', '💞', '💕', '✨', '⭐', '🌟', '💫', '🔥', '💥', '⚡', '🎉', '🎊', '🏆', '🥇', '🥈', '🥉', '💯', '💢', '❗', '❓'],
  },
  {
    name: 'Gaming, Tech & Activities',
    emojis: ['🎮', '🕹️', '🎯', '🎲', '🎰', '🎳', '🎧', '🎤', '🎬', '🎨', '💻', '🖥️', '⌨️', '🖱️', '📱', '📟', '🚀', '🛸', '🛰️', '⚙️', '🔧', '🔨', '🛡️', '⚔️', '🏹', '💣', '🧪', '🧬', '🔬', '🔭'],
  },
];

export const EmojiPicker: React.FC<EmojiPickerProps> = ({ onSelect, onClose }) => {
  const [search, setSearch] = useState('');
  const [selectedCategory, setSelectedCategory] = useState(0);

  const filteredCategories = EMOJI_CATEGORIES.map((cat) => ({
    ...cat,
    emojis: search.trim()
      ? cat.emojis.filter((e) => e.includes(search.trim()))
      : cat.emojis,
  })).filter((cat) => cat.emojis.length > 0);

  return (
    <div className="w-72 bg-[var(--bg-surface)] border border-[var(--border-subtle)] rounded-2xl shadow-2xl p-3 z-50 flex flex-col gap-2 backdrop-blur-xl animate-in fade-in zoom-in-95 duration-150">
      {/* Search Input */}
      <div className="relative">
        <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-[var(--text-muted)]" />
        <input
          type="text"
          placeholder="Search emojis..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full bg-[var(--bg-canvas)] border border-[var(--border-subtle)] rounded-xl pl-8 pr-3 py-1.5 text-xs text-[var(--text-primary)] placeholder-[var(--text-muted)] focus:outline-none focus:ring-1 focus:ring-sky-500"
          autoFocus
        />
      </div>

      {/* Category Tabs */}
      {!search.trim() && (
        <div className="flex items-center gap-1 border-b border-[var(--border-subtle)] pb-1.5 overflow-x-auto custom-scrollbar">
          {EMOJI_CATEGORIES.map((cat, idx) => (
            <button
              key={cat.name}
              onClick={() => setSelectedCategory(idx)}
              className={`px-2 py-1 text-[11px] font-medium rounded-lg transition-colors whitespace-nowrap cursor-pointer ${
                selectedCategory === idx ? 'water-pill font-bold shadow-sm' : 'text-[var(--text-muted)] hover:text-[var(--text-primary)]'
              }`}
            >
              {cat.name.split(' ')[0]}
            </button>
          ))}
        </div>
      )}

      {/* Emoji Grid */}
      <div className="max-h-48 overflow-y-auto pr-1 flex flex-col gap-2 custom-scrollbar">
        {filteredCategories.map((cat, catIdx) => {
          if (!search.trim() && catIdx !== selectedCategory) return null;
          return (
            <div key={cat.name}>
              <div className="text-[10px] font-semibold tracking-wider uppercase text-[var(--text-muted)] mb-1 px-1">
                {cat.name}
              </div>
              <div className="grid grid-cols-7 gap-1">
                {cat.emojis.map((emoji) => (
                  <button
                    key={emoji}
                    onClick={() => {
                      onSelect(emoji);
                      if (onClose) onClose();
                    }}
                    className="w-8 h-8 flex items-center justify-center text-lg rounded-lg hover:bg-white/10 transition-transform hover:scale-125 focus:outline-none select-none cursor-pointer"
                    title={emoji}
                  >
                    {emoji}
                  </button>
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};
