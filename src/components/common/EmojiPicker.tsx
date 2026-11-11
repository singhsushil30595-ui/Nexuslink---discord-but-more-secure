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
    <div className="w-72 bg-slate-900 border border-white/10 rounded-xl shadow-2xl p-3 z-50 flex flex-col gap-2 backdrop-blur-xl animate-in fade-in zoom-in-95 duration-150">
      {/* Search Input */}
      <div className="relative">
        <Search className="w-3.5 h-3.5 absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" />
        <input
          type="text"
          placeholder="Search emojis..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full bg-slate-800/80 border border-white/5 rounded-lg pl-8 pr-3 py-1.5 text-xs text-white placeholder-slate-400 focus:outline-none focus:ring-1 focus:ring-indigo-500"
          autoFocus
        />
      </div>

      {/* Category Tabs */}
      {!search.trim() && (
        <div className="flex items-center gap-1 border-b border-white/10 pb-1.5">
          {EMOJI_CATEGORIES.map((cat, idx) => (
            <button
              key={cat.name}
              onClick={() => setSelectedCategory(idx)}
              className={`px-2 py-1 text-[11px] font-medium rounded transition-colors whitespace-nowrap ${
                selectedCategory === idx ? 'bg-indigo-600/30 text-indigo-300 font-semibold' : 'text-slate-400 hover:text-white'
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
              <div className="text-[10px] font-semibold tracking-wider uppercase text-slate-400 mb-1 px-1">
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
                    className="w-8 h-8 flex items-center justify-center text-lg rounded-md hover:bg-white/15 transition-transform hover:scale-125 focus:outline-none select-none"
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
