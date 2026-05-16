/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { News } from '@/types';
import { motion } from 'motion/react';
import { Loader2, ArrowLeft, Calendar } from 'lucide-react';
import { Button } from '@/components/ui/button';

export default function NewsDetail() {
  const { id } = useParams<{ id: string }>();
  const [news, setNews] = useState<News | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchNewsItem = async () => {
      if (!id) return;
      try {
        const response = await fetch(`/api/news/${id}`);
        if (!response.ok) throw new Error('Fetch failed');
        const data = await response.json();
        setNews(data);
      } catch (error) {
        console.error('Error fetching news item:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchNewsItem();
  }, [id]);

  if (loading) {
    return (
      <div className="flex justify-center items-center h-screen">
        <Loader2 className="h-12 w-12 text-brand-gold animate-spin" />
      </div>
    );
  }

  if (!news) {
    return (
      <div className="container mx-auto px-4 py-20 text-center">
        <h1 className="font-serif text-3xl mb-8 text-brand-ink">Новость не найдена</h1>
        <Link to="/news">
          <Button variant="outline" className="border-brand-gold text-brand-gold hover:bg-brand-gold hover:text-white">
            <ArrowLeft className="mr-2 h-4 w-4" /> Назад к новостям
          </Button>
        </Link>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8 pb-32">
      <div className="max-w-4xl mx-auto">
        <motion.div
           initial={{ opacity: 0, x: -20 }}
           animate={{ opacity: 1, x: 0 }}
           className="mb-6"
        >
          <Link to="/news">
            <Button variant="ghost" className="text-brand-gold hover:text-brand-ink p-0 group h-auto">
              <ArrowLeft className="mr-2 h-4 w-4 transition-transform group-hover:-translate-x-1" /> Назад к новостям
            </Button>
          </Link>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <div className="relative aspect-video rounded-[32px] overflow-hidden mb-10 shadow-2xl">
            <img 
              src={news.image} 
              alt={news.title} 
              className="w-full h-full object-cover"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-black/20 to-transparent" />
          </div>

          <div className="flex items-center gap-4 mb-5">
            <div className="flex items-center gap-2 text-brand-gold font-sans text-[9px] font-bold uppercase tracking-[0.2em]">
              <Calendar className="h-3 w-3" />
              {new Date(news.createdAt).toLocaleDateString('ru-RU', { day: 'numeric', month: 'long', year: 'numeric' })}
            </div>
            <div className="h-px flex-grow bg-brand-border/30" />
          </div>

          <h1 className="font-serif text-2xl md:text-3xl font-bold text-brand-ink/80 mb-6 leading-tight">
            {news.title}
          </h1>

          <div className="prose prose-lg prose-brand max-w-none">
            <div className="font-sans text-brand-ink/70 leading-relaxed whitespace-pre-wrap text-lg">
              {news.content}
            </div>
          </div>
        </motion.div>
      </div>
    </div>
  );
}
