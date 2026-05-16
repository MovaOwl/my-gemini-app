/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useEffect, useState } from 'react';
import { Property, News } from '@/types';
import PropertyCard from '@/components/PropertyCard';
import { motion } from 'motion/react';
import { Loader2, ArrowRight } from 'lucide-react';
import { FilterBar } from '@/components/FilterBar';
import { Link } from 'react-router-dom';
import { Card, CardContent } from '@/components/ui/card';
import { AspectRatio } from '@/components/ui/aspect-ratio';

export default function Home() {
  const [properties, setProperties] = useState<Property[]>([]);
  const [news, setNews] = useState<News[]>([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    minPrice: '',
    maxPrice: '',
    minArea: '',
    maxArea: '',
  });
  const [category, setCategory] = useState('all');

  useEffect(() => {
    async function fetchData() {
      try {
        const propRes = await fetch('/api/properties');
        if (!propRes.ok) throw new Error('Prop fetch failed');
        const allProps = await propRes.json();
        const propertyList = allProps.filter((p: Property) => p.isNewOffer).slice(0, 6);
        setProperties(propertyList);

        const newsRes = await fetch('/api/news');
        if (!newsRes.ok) throw new Error('News fetch failed');
        const allNews = await newsRes.json();
        setNews(allNews.slice(0, 3));

      } catch (error) {
        console.error("Error fetching data:", error);
      } finally {
        setLoading(false);
      }
    }

    fetchData();
  }, []);

  const filteredProperties = properties.filter(p => {
    const matchesCategory = category === 'all' || p.category === category;
    const matchesMinPrice = !filters.minPrice || p.price >= Number(filters.minPrice);
    const matchesMaxPrice = !filters.maxPrice || p.price <= Number(filters.maxPrice);
    const matchesMinArea = !filters.minArea || p.area >= Number(filters.minArea);
    const matchesMaxArea = !filters.maxArea || p.area <= Number(filters.maxArea);
    return matchesCategory && matchesMinPrice && matchesMaxPrice && matchesMinArea && matchesMaxArea;
  });

  if (loading) {
    return (
      <div className="min-h-[50vh] flex items-center justify-center">
        <Loader2 className="h-8 w-8 text-brand-gold animate-spin" />
      </div>
    );
  }

  return (
    <div className="container mx-auto px-4 py-8 pb-32">
      <div className="mb-8 text-center">
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="font-sans text-[9px] font-bold uppercase tracking-[0.4em] text-brand-gold/80 mb-2"
        >
          Эксклюзивная подборка
        </motion.p>
        <motion.h1
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="font-serif text-2xl md:text-4xl font-bold text-brand-ink/80 mb-3"
        >
          Горячие предложения
        </motion.h1>
      </div>

      <FilterBar 
        filters={filters} 
        onChange={setFilters} 
        showCategory 
        category={category} 
        onCategoryChange={setCategory} 
      />

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
        {filteredProperties.length > 0 ? (
          filteredProperties.map((property) => (
            <PropertyCard key={property.id} property={property} />
          ))
        ) : (
          <div className="col-span-full text-center py-20 bg-brand-card/20 rounded-[48px] border-2 border-dashed border-brand-border">
            <p className="font-serif text-3xl text-brand-ink/20 mb-2">Ничего не найдено</p>
            <p className="font-sans text-xs text-brand-ink/10 uppercase tracking-widest">Попробуйте изменить параметры фильтра</p>
          </div>
        )}
      </div>
      
      <div className="mt-40">
        <div className="flex items-center justify-between mb-12">
          <div>
            <p className="font-sans text-[10px] uppercase tracking-widest text-brand-gold mb-2">Свежие публикации</p>
            <h2 className="font-serif text-3xl md:text-5xl font-bold text-brand-ink">Пресс-центр</h2>
          </div>
          <Link to="/news" className="group flex items-center gap-2 text-brand-ink hover:text-brand-gold transition-colors">
            <span className="font-sans text-xs font-bold uppercase tracking-widest">Все новости</span>
            <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>

        {news.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {news.map((item) => (
              <Link key={item.id} to={`/news/${item.id}`} className="group">
                <Card className="overflow-hidden border border-brand-border bg-brand-card rounded-[32px] transition-all hover:shadow-[0_0_30px_rgba(197,160,89,0.05)] hover:border-brand-gold/30">
                  <AspectRatio ratio={16 / 10}>
                    <img src={item.image} alt="" className="h-full w-full object-cover opacity-80 group-hover:opacity-100 transition-all duration-500 group-hover:scale-105" />
                  </AspectRatio>
                  <CardContent className="p-6">
                    <p className="font-sans text-[9px] uppercase tracking-widest text-brand-gold mb-3">
                      {new Date(item.createdAt).toLocaleDateString('ru-RU')}
                    </p>
                    <h3 className="font-serif text-lg font-bold text-brand-ink group-hover:text-brand-gold transition-colors line-clamp-2 min-h-[3.5rem]">
                      {item.title}
                    </h3>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>
        ) : (
          <div className="text-center py-20 bg-brand-card/10 rounded-[32px] border-2 border-dashed border-brand-border">
             <p className="font-serif text-xl text-brand-ink/20">Пока новостей нет</p>
          </div>
        )}
      </div>

      <div className="mt-40 text-center">
        <p className="font-serif text-3xl italic text-brand-ink/30 max-w-3xl mx-auto leading-relaxed">
          "Мы не просто продаем недвижимость, мы подбираем для вас новый стиль жизни."
        </p>
      </div>
    </div>
  );
}

const mockProperties: Property[] = [
  {
    id: '1',
    title: 'Резиденция у озера',
    description: 'Великолепная резиденция в историческом стиле.',
    category: 'new',
    price: 45000000,
    currency: 'RUB',
    images: ['https://images.unsplash.com/photo-1613490493576-7fde63acd811?auto=format&fit=crop&q=80&w=800'],
    features: ['Бассейн', 'Вид на озеро', 'Умный дом'],
    address: 'Абакан, ул. Щетинкина, 1',
    area: 320,
    rooms: 5,
    type: 'Особняк',
    uploadedFiles: [],
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    isNewOffer: true,
  },
  {
      id: '2',
      title: 'Пентхаус в центре',
      description: 'Современный пентхаус с панорамным видом на город.',
      category: 'secondary',
      price: 15000000,
      currency: 'RUB',
      images: ['https://images.unsplash.com/photo-1512917774080-9991f1c4c750?auto=format&fit=crop&q=80&w=800'],
      features: ['Терраса', 'Панорамный вид'],
      address: 'Абакан, Проспект Ленина',
      area: 180,
      rooms: 3,
      type: 'Квартира',
      uploadedFiles: [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      isNewOffer: true,
    },
];
