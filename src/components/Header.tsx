/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { Link, useLocation } from 'react-router-dom';
import { Home, Building2, Landmark, Map, Menu, X, PlusCircle, Newspaper } from 'lucide-react';
import { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetTrigger } from '@/components/ui/sheet';

const navItems = [
  { label: 'Новости', path: '/news', icon: Newspaper },
  { label: 'Новые предложения', path: '/', icon: Home },
  { label: 'Новостройки', path: '/category/new', icon: Building2 },
  { label: 'Вторичное жилье', path: '/category/secondary', icon: Landmark },
  { label: 'Земельные участки', path: '/category/land', icon: Map },
];

export default function Header() {
  const location = useLocation();
  const [isOpen, setIsOpen] = useState(false);

  return (
    <header className="sticky top-0 z-50 w-full border-b border-brand-border/50 bg-brand-paper/85 backdrop-blur-xl">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex h-20 items-center justify-between">
          <Link to="/" className="flex flex-col group">
            <div className="flex items-baseline gap-0.5">
              <span className="font-serif text-2xl font-bold tracking-tight text-brand-ink group-hover:text-brand-gold transition-colors">
                M<span className="text-xs">2</span>
              </span>
              <div className="h-1 w-1 rounded-full bg-brand-gold" />
            </div>
            <span className="font-sans text-[8px] font-bold uppercase tracking-[0.3em] text-brand-gold/60 -mt-0.5 pl-0.5">Мечта в квадрате</span>
          </Link>

          {/* Desktop Nav */}
          <nav className="hidden lg:flex items-center gap-2 p-1 bg-brand-border/20 rounded-full border border-brand-border/30">
            {navItems.map((item) => {
              const isActive = location.pathname === item.path;
              return (
                <Link
                  key={item.path}
                  to={item.path}
                  className={`relative px-5 py-2.5 rounded-full font-sans text-[11px] font-bold uppercase tracking-widest transition-all duration-300 ${
                    isActive 
                      ? 'text-brand-paper' 
                      : 'text-brand-ink/60 hover:text-brand-gold hover:bg-brand-paper/50'
                  }`}
                >
                  {isActive && (
                    <motion.div
                      layoutId="nav-pill"
                      className="absolute inset-0 bg-brand-gold rounded-full shadow-[0_4px_12px_rgba(197,160,89,0.3)]"
                      transition={{ type: 'spring', bounce: 0.2, duration: 0.6 }}
                    />
                  )}
                  <span className="relative z-10">{item.label}</span>
                </Link>
              );
            })}
          </nav>

          <div className="flex items-center gap-4">
            <Link to="/admin">
              <Button 
                variant="outline" 
                size="sm" 
                className="hidden sm:flex items-center gap-2 border-brand-gold/30 text-brand-gold hover:bg-brand-gold hover:text-brand-paper font-sans text-[10px] font-bold uppercase tracking-widest rounded-full px-6 h-10 transition-all active:scale-95"
              >
                <PlusCircle className="h-4 w-4" />
                Админ-панель
              </Button>
            </Link>

            {/* Mobile Nav */}
            <Sheet open={isOpen} onOpenChange={setIsOpen}>
              <SheetTrigger
                render={
                  <Button variant="ghost" size="icon" className="text-brand-ink hover:text-brand-gold rounded-full w-12 h-12 lg:hidden">
                    <Menu className="h-6 w-6" />
                  </Button>
                }
              />
              <SheetContent side="right" className="bg-brand-paper border-l border-brand-border/50 p-0 overflow-hidden">
                <div className="flex flex-col h-full bg-[radial-gradient(circle_at_top_right,rgba(197,160,89,0.05),transparent)]">
                  <div className="p-8 pb-4">
                    <div className="flex items-center gap-2 mb-12">
                      <span className="font-serif text-2xl font-bold text-brand-gold">M2</span>
                      <div className="h-1.5 w-1.5 rounded-full bg-brand-gold" />
                    </div>
                    
                    <div className="flex flex-col gap-2">
                      <p className="font-sans text-[10px] font-bold uppercase tracking-widest text-brand-ink/30 mb-4 px-4">Меню</p>
                      {navItems.map((item, idx) => (
                        <motion.div
                          key={item.path}
                          initial={{ opacity: 0, x: 20 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: idx * 0.1 }}
                        >
                          <Link
                            to={item.path}
                            onClick={() => setIsOpen(false)}
                            className={`flex items-center gap-4 px-4 py-4 rounded-2xl font-sans text-xs font-bold uppercase tracking-[0.2em] transition-all ${
                              location.pathname === item.path 
                                ? 'bg-brand-gold text-brand-paper shadow-lg shadow-brand-gold/20' 
                                : 'text-brand-ink hover:bg-brand-border/30'
                            }`}
                          >
                            <item.icon className={`h-5 w-5 ${location.pathname === item.path ? 'text-brand-paper' : 'text-brand-gold'}`} />
                            {item.label}
                          </Link>
                        </motion.div>
                      ))}
                    </div>
                  </div>

                  <div className="mt-auto p-8 border-t border-brand-border/50 bg-brand-paper/50 backdrop-blur-md">
                    <Link
                      to="/admin"
                      onClick={() => setIsOpen(false)}
                      className="flex items-center justify-center gap-3 w-full py-4 bg-brand-ink text-brand-paper rounded-2xl font-sans text-xs font-bold uppercase tracking-widest shadow-xl transition-all active:scale-95"
                    >
                      <PlusCircle className="h-5 w-5 text-brand-gold" />
                      Админ-панель
                    </Link>
                    <p className="font-sans text-[9px] text-center mt-6 text-brand-ink/40 uppercase tracking-widest">Premium Real Estate Agency</p>
                  </div>
                </div>
              </SheetContent>
            </Sheet>
          </div>
        </div>
      </div>
    </header>
  );
}
