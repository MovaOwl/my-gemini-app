import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { News } from '@/types';
import { Card, CardContent } from '@/components/ui/card';
import { motion } from 'motion/react';
import { AspectRatio } from '@/components/ui/aspect-ratio';
import { Loader2 } from 'lucide-react';

export default function NewsPage() {
  const [news, setNews] = useState<News[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchNews = async () => {
      try {
        const response = await fetch('/api/news');
        if (!response.ok) throw new Error('Fetch failed');
        const data = await response.json();
        setNews(data);
      } catch (error) {
        console.error('Error fetching news:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchNews();
  }, []);

  return (
    <div className="container mx-auto px-4 py-8 pb-32">
      <div className="mb-8 text-center">
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="font-sans text-[9px] font-bold uppercase tracking-[0.4em] text-brand-gold/80 mb-2"
        >
          Пресс-центр
        </motion.p>
        <motion.h1
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="font-serif text-2xl md:text-4xl font-bold text-brand-ink/80 mb-3"
        >
          Новости агентства
        </motion.h1>
      </div>

      {loading ? (
        <div className="flex justify-center py-20">
          <Loader2 className="h-12 w-12 text-brand-gold animate-spin" />
        </div>
      ) : news.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-12 max-w-5xl mx-auto">
          {news.map((item) => (
            <motion.div
              key={item.id}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
            >
              <Link to={`/news/${item.id}`}>
                <Card className="overflow-hidden border border-brand-border bg-brand-card rounded-[32px] group cursor-pointer transition-all hover:shadow-[0_0_30px_rgba(197,160,89,0.1)] hover:border-brand-gold/30">
                  <AspectRatio ratio={16 / 9}>
                    <img src={item.image} alt="" className="h-full w-full object-cover opacity-80 group-hover:opacity-100 transition-all duration-500 group-hover:scale-105" />
                  </AspectRatio>
                  <CardContent className="p-8">
                    <p className="font-sans text-[10px] uppercase tracking-widest text-brand-gold mb-4">
                      {new Date(item.createdAt).toLocaleDateString('ru-RU', { day: 'numeric', month: 'long', year: 'numeric' })}
                    </p>
                    <h2 className="font-serif text-2xl font-bold mb-4 text-brand-ink group-hover:text-brand-gold transition-colors">{item.title}</h2>
                    <p className="font-sans text-sm text-brand-ink/40 leading-relaxed line-clamp-3">{item.content}</p>
                    <div className="mt-8 pt-8 border-t border-brand-border">
                        <span className="font-sans text-xs font-bold uppercase tracking-widest text-brand-ink group-hover:text-brand-gold transition-colors">Читать далее</span>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            </motion.div>
          ))}
        </div>
      ) : (
        <div className="text-center py-20 bg-brand-card border border-brand-border rounded-[32px] max-w-5xl mx-auto">
          <p className="font-serif text-2xl text-brand-ink/20">Пока новостей нет.</p>
        </div>
      )}
    </div>
  );
}

