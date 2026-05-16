/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Link } from 'react-router-dom';
import { AGENT_INFO } from '@/constants';

export default function Footer() {
  return (
    <footer className="bg-brand-surface text-brand-ink py-16 border-t border-brand-border">
      <div className="container mx-auto px-4">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-12">
          <div className="col-span-1 md:col-span-2">
            <Link to="/" className="flex items-center gap-2 mb-6 group">
              <span className="font-serif text-3xl font-bold tracking-tight text-brand-gold group-hover:brightness-110 transition-all flex items-start">
                M<span className="text-sm -mt-1 ml-0.5">2</span>
              </span>
              <span className="font-sans text-xs font-medium uppercase tracking-[0.2em] opacity-30 text-brand-ink">Мечта в квадрате</span>
            </Link>
            <p className="font-sans text-sm text-brand-ink/50 max-w-sm leading-relaxed mb-8">
              Агентство недвижимости "{AGENT_INFO.agency}". {AGENT_INFO.description}
            </p>
          </div>
          
          <div>
            <h4 className="font-sans text-xs font-bold uppercase tracking-widest text-brand-gold mb-6">Разделы</h4>
            <ul className="flex flex-col gap-4">
              <li><Link to="/category/new" className="font-sans text-sm text-brand-ink/70 hover:text-brand-gold transition-colors">Новостройки</Link></li>
              <li><Link to="/category/secondary" className="font-sans text-sm text-brand-ink/70 hover:text-brand-gold transition-colors">Вторичка</Link></li>
              <li><Link to="/category/land" className="font-sans text-sm text-brand-ink/70 hover:text-brand-gold transition-colors">Участки</Link></li>
              <li><Link to="/news" className="font-sans text-sm text-brand-ink/70 hover:text-brand-gold transition-colors">Новости</Link></li>
            </ul>
          </div>
          
          <div>
            <h4 className="font-sans text-xs font-bold uppercase tracking-widest text-brand-gold mb-6">Контакты</h4>
            <ul className="flex flex-col gap-4 font-sans text-sm text-brand-ink/70">
              <li>{AGENT_INFO.city}, {AGENT_INFO.region}</li>
              <li><a href={`tel:${AGENT_INFO.phoneRaw}`} className="hover:text-brand-gold transition-colors">{AGENT_INFO.phone}</a></li>
              <li><a href={`mailto:${AGENT_INFO.email}`} className="hover:text-brand-gold transition-colors">{AGENT_INFO.email}</a></li>
              <li className="flex gap-4 mt-2">
                <a href={AGENT_INFO.telegram} target="_blank" rel="noopener noreferrer" className="hover:text-brand-gold transition-colors underline decoration-brand-gold/30">Telegram</a>
                <a href={AGENT_INFO.vk} target="_blank" rel="noopener noreferrer" className="hover:text-brand-gold transition-colors underline decoration-brand-gold/30">VK</a>
              </li>
            </ul>
          </div>
        </div>
        
        <div className="border-t border-brand-ink/10 mt-16 pt-8 flex flex-col md:flex-row justify-between items-center gap-4">
          <p className="font-sans text-[10px] uppercase tracking-widest text-brand-ink/30">
            © 2026 Мечта в квадрате. Все права защищены.
          </p>
          <div className="flex gap-8">
              <span className="font-sans text-[10px] uppercase tracking-widest text-brand-ink/30 cursor-pointer hover:text-brand-ink/50 transition-colors">Политика конфиденциальности</span>
              <span className="font-sans text-[10px] uppercase tracking-widest text-brand-ink/30 cursor-pointer hover:text-brand-ink/50 transition-colors">Условия использования</span>
          </div>
        </div>
      </div>
    </footer>
  );
}
