/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useParams } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { Property } from '@/types';
import PropertyCard from '@/components/PropertyCard';
import { motion } from 'motion/react';
import { Loader2 } from 'lucide-react';
import { FilterBar } from '@/components/FilterBar';

const categoryMap: Record<string, { label: string; title: string }> = {
  new: { label: 'new', title: 'Новостройки' },
  secondary: { label: 'secondary', title: 'Вторичное жилье' },
  land: { label: 'land', title: 'Земельные участки' },
  commercial: { label: 'commercial', title: 'Коммерческая недвижимость' },
};

export default function Properties() {
  const { category } = useParams<{ category: string }>();
  const [properties, setProperties] = useState<Property[]>([]);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({
    minPrice: '',
    maxPrice: '',
    minArea: '',
    maxArea: '',
  });
  
  const currentCategory = categoryMap[category || ''] || { title: 'Каталог недвижимости' };

  useEffect(() => {
    async function fetchProperties() {
      setLoading(true);
      try {
        const response = await fetch('/api/properties');
        if (!response.ok) throw new Error('Fetch failed');
        let propertyList = await response.json();
        
        if (category) {
          propertyList = propertyList.filter((p: Property) => p.category === category);
        }
        
        setProperties(propertyList);
      } catch (error) {
        console.error("Error fetching properties:", error);
      } finally {
        setLoading(false);
      }
    }

    fetchProperties();
  }, [category]);

  const filteredProperties = properties.filter(p => {
    const matchesMinPrice = !filters.minPrice || p.price >= Number(filters.minPrice);
    const matchesMaxPrice = !filters.maxPrice || p.price <= Number(filters.maxPrice);
    const matchesMinArea = !filters.minArea || p.area >= Number(filters.minArea);
    const matchesMaxArea = !filters.maxArea || p.area <= Number(filters.maxArea);
    return matchesMinPrice && matchesMaxPrice && matchesMinArea && matchesMaxArea;
  });

  return (
    <div className="container mx-auto px-4 py-8 pb-32">
      <div className="mb-8">
        <motion.p
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="font-sans text-[9px] font-bold uppercase tracking-[0.4em] text-brand-gold/80 mb-2"
        >
          {category ? 'Категория' : 'Все объекты'}
        </motion.p>
        <motion.h1
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          className="font-serif text-2xl md:text-4xl font-bold text-brand-ink/80 mb-3"
        >
          {currentCategory.title}
        </motion.h1>
      </div>

      <FilterBar 
        filters={filters} 
        onChange={setFilters} 
      />

      {loading ? (
        <div className="flex justify-center py-20">
          <Loader2 className="h-10 w-10 text-brand-gold animate-spin" />
        </div>
      ) : filteredProperties.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-10">
          {filteredProperties.map((property) => (
            <PropertyCard key={property.id} property={property} />
          ))}
        </div>
      ) : (
        <div className="text-center py-40 bg-brand-card/20 rounded-[48px] border-2 border-dashed border-brand-border">
          <p className="font-serif text-3xl text-brand-ink/20 mb-2">Ничего не найдено</p>
          <p className="font-sans text-xs text-brand-ink/10 uppercase tracking-widest">Попробуйте изменить параметры фильтра</p>
        </div>
      )}
    </div>
  );
}

// Mock data as fallback
const mockProperties: Property[] = [
  {
    id: '1',
    title: 'Резиденция у озера',
    category: 'new',
    price: 45000000,
    currency: 'RUB',
    images: ['https://images.unsplash.com/photo-1613490493576-7fde63acd811?auto=format&fit=crop&q=80&w=800'],
    address: 'Абакан, ул. Щетинкина, 1',
    area: 320,
    rooms: 5,
    type: 'Особняк',
    description: '',
    features: [],
    uploadedFiles: [],
    createdAt: '',
    updatedAt: '',
    isNewOffer: true,
  },
  {
    id: '3',
    title: 'Участок в сосновом бору',
    category: 'land',
    price: 15000000,
    currency: 'RUB',
    images: ['https://images.unsplash.com/photo-1500382017468-9049fee74a62?auto=format&fit=crop&q=80&w=800'],
    address: 'Хакасия, Усть-Абаканский район',
    area: 2500,
    type: 'Участок',
    description: '',
    features: [],
    uploadedFiles: [],
    createdAt: '',
    updatedAt: '',
    isNewOffer: false,
  }
];
