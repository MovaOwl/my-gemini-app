/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React from 'react';
import { Property } from '@/types';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { AspectRatio } from '@/components/ui/aspect-ratio';
import { Building2, MapPin, Maximize2, BedDouble } from 'lucide-react';
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';

interface PropertyCardProps {
  property: Property;
  key?: React.Key;
}

const categoryLabels: Record<Property['category'], string> = {
  new: 'Новостройка',
  secondary: 'Вторичка',
  land: 'Участок',
  commercial: 'Коммерция',
};

export default function PropertyCard({ property }: PropertyCardProps) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.5 }}
    >
      <Card className="group overflow-hidden border border-brand-border bg-brand-card transition-all hover:shadow-[0_0_30px_rgba(197,160,89,0.1)] hover:border-brand-gold/30 rounded-[24px]">
        <Link to={`/property/${property.id}`} className="block">
          <div className="relative">
            <AspectRatio ratio={4 / 3}>
              <img
                src={property.images[0] || 'https://images.unsplash.com/photo-1564013799919-ab600027ffc6?auto=format&fit=crop&q=80&w=800'}
                alt={property.title}
                className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
            </AspectRatio>
            <div className="absolute top-4 left-4 flex gap-2">
              <Badge className="bg-brand-gold text-brand-paper font-sans text-[10px] uppercase tracking-wider border-none">
                {categoryLabels[property.category]}
              </Badge>
              {property.isNewOffer && (
                <Badge variant="secondary" className="bg-brand-paper/80 backdrop-blur-md text-brand-gold font-sans text-[10px] uppercase tracking-wider border-brand-gold/20">
                  Новое
                </Badge>
              )}
            </div>
          </div>
        </Link>

        <CardContent className="p-6">
          <Link to={`/property/${property.id}`} className="block group/title">
            <div className="flex justify-between items-start mb-2">
              <h3 className="font-serif text-xl font-bold leading-tight text-brand-ink group-hover/title:text-brand-gold transition-colors">
                {property.title}
              </h3>
              <p className="font-sans font-bold text-brand-gold">
                {new Intl.NumberFormat('ru-RU', { style: 'currency', currency: property.currency, maximumFractionDigits: 0 }).format(property.price)}
              </p>
            </div>
            <div className="flex items-center gap-2 text-brand-ink/40 mb-4">
              <MapPin className="h-4 w-4" />
              <p className="font-sans text-xs">{property.address}</p>
            </div>
            <div className="flex items-center gap-6 pt-4 border-t border-brand-border">
              <div className="flex items-center gap-2">
                <Maximize2 className="h-4 w-4 text-brand-gold" />
                <span className="font-sans text-xs font-semibold text-brand-ink/60">{property.area} м²</span>
              </div>
              {property.rooms && (
                <div className="flex items-center gap-2">
                  <BedDouble className="h-4 w-4 text-brand-gold" />
                  <span className="font-sans text-xs font-semibold text-brand-ink/60">{property.rooms}</span>
                </div>
              )}
              <div className="flex items-center gap-2">
                <Building2 className="h-4 w-4 text-brand-gold" />
                <span className="font-sans text-xs font-semibold text-brand-ink/60">{property.type}</span>
              </div>
            </div>
          </Link>
        </CardContent>
      </Card>
    </motion.div>
  );
}
