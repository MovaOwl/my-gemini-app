import React from 'react';
import { Input } from '@/components/ui/input';

interface FilterState {
  minPrice: string;
  maxPrice: string;
  minArea: string;
  maxArea: string;
}

interface FilterBarProps {
  filters: FilterState;
  onChange: (filters: FilterState) => void;
  showCategory?: boolean;
  category?: string;
  onCategoryChange?: (category: string) => void;
}

export function FilterBar({ filters, onChange, showCategory, category, onCategoryChange }: FilterBarProps) {
  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    if (name === 'category' && onCategoryChange) {
      onCategoryChange(value);
    } else {
      onChange({ ...filters, [name]: value });
    }
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-4 lg:grid-cols-5 gap-4 p-6 bg-brand-card/50 backdrop-blur-md border border-brand-border rounded-[32px] mb-12">
      {showCategory && (
        <div className="space-y-2">
          <label className="font-sans text-[10px] font-bold uppercase tracking-widest text-brand-gold/60">Категория</label>
          <select 
            name="category"
            value={category}
            onChange={handleChange}
            className="flex h-12 w-full rounded-2xl border border-brand-border bg-brand-paper px-4 py-1 text-xs text-brand-ink focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-brand-gold transition-all"
          >
            <option value="all">Все категории</option>
            <option value="new">Новостройки</option>
            <option value="secondary">Вторичка</option>
            <option value="land">Участки</option>
            <option value="commercial">Коммерция</option>
          </select>
        </div>
      )}
      <div className="space-y-2">
        <label className="font-sans text-[10px] font-bold uppercase tracking-widest text-brand-gold/60">Мин. цена (₽)</label>
        <Input 
          type="number" 
          name="minPrice"
          value={filters.minPrice}
          onChange={handleChange}
          placeholder="0" 
          className="h-12 rounded-2xl border-brand-border bg-brand-paper text-xs text-brand-ink placeholder:text-brand-ink/20 focus:border-brand-gold/50" 
        />
      </div>
      <div className="space-y-2">
        <label className="font-sans text-[10px] font-bold uppercase tracking-widest text-brand-gold/60">Макс. цена (₽)</label>
        <Input 
          type="number" 
          name="maxPrice"
          value={filters.maxPrice}
          onChange={handleChange}
          placeholder="999+ млн" 
          className="h-12 rounded-2xl border-brand-border bg-brand-paper text-xs text-brand-ink placeholder:text-brand-ink/20 focus:border-brand-gold/50" 
        />
      </div>
      <div className="space-y-2">
        <label className="font-sans text-[10px] font-bold uppercase tracking-widest text-brand-gold/60">Мин. площ. (м²)</label>
        <Input 
          type="number" 
          name="minArea"
          value={filters.minArea}
          onChange={handleChange}
          placeholder="0" 
          className="h-12 rounded-2xl border-brand-border bg-brand-paper text-xs text-brand-ink placeholder:text-brand-ink/20 focus:border-brand-gold/50" 
        />
      </div>
      <div className="space-y-2">
        <label className="font-sans text-[10px] font-bold uppercase tracking-widest text-brand-gold/60">Макс. площ. (м²)</label>
        <Input 
          type="number" 
          name="maxArea"
          value={filters.maxArea}
          onChange={handleChange}
          placeholder="1000+" 
          className="h-12 rounded-2xl border-brand-border bg-brand-paper text-xs text-brand-ink placeholder:text-brand-ink/20 focus:border-brand-gold/50" 
        />
      </div>
    </div>
  );
}
