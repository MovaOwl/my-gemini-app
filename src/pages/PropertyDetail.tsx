/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useParams, Link } from 'react-router-dom';
import { useEffect, useState } from 'react';
import { Property } from '@/types';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { AGENT_INFO } from '@/constants';
import { 
  ChevronLeft, 
  MapPin, 
  Maximize2, 
  BedDouble, 
  Building2, 
  Phone, 
  Mail,
  FileText,
  Download,
  Loader2,
  Scaling,
  MessageCircle
} from 'lucide-react';
import { motion } from 'motion/react';
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogTrigger,
} from '@/components/ui/dialog';
import { 
  Carousel, 
  CarouselContent, 
  CarouselItem, 
  CarouselNext, 
  CarouselPrevious 
} from '@/components/ui/carousel';
import { Card } from '@/components/ui/card';

// Declare DG for 2GIS Maps
declare const DG: any;

export default function PropertyDetail() {
  const { id } = useParams<{ id: string }>();
  const [property, setProperty] = useState<Property | null>(null);
  const [loading, setLoading] = useState(true);
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [isPreviewOpen, setIsPreviewOpen] = useState(false);

  const openPreview = (img: string) => {
    setSelectedImage(img);
    setIsPreviewOpen(true);
  };

  useEffect(() => {
    async function fetchProperty() {
      if (!id) return;
      try {
        const response = await fetch(`/api/properties/${id}`);
        if (!response.ok) throw new Error('Fetch failed');
        const data = await response.json();
        setProperty(data);
      } catch (error) {
        console.error("Error fetching property:", error);
      } finally {
        setLoading(false);
      }
    }

    fetchProperty();
  }, [id]);

  useEffect(() => {
    let map: any;
    if (property?.location && typeof property.location.lat === 'number') {
      const initMap = () => {
        if (typeof DG !== 'undefined') {
          DG.then(() => {
            const mapContainer = document.getElementById('map-container');
            if (mapContainer && !mapContainer.innerHTML) {
              map = DG.map('map-container', {
                center: [property.location.lat, property.location.lng],
                zoom: 15,
                dragging: true,
                touchZoom: true,
                scrollWheelZoom: false,
                doubleClickZoom: true,
                boxZoom: true,
                geolocate: true,
                control: true
              });
              DG.marker([property.location.lat, property.location.lng]).addTo(map).bindPopup(property.title);
            }
          });
        } else {
          setTimeout(initMap, 500);
        }
      };
      initMap();
    }
    return () => {
      if (map) map.remove();
    };
  }, [property]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-brand-paper">
        <Loader2 className="h-12 w-12 text-brand-gold animate-spin" />
      </div>
    );
  }

  if (!property) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-brand-paper p-4 text-center">
        <h1 className="font-serif text-4xl text-brand-ink mb-4">Объект не найден</h1>
        <p className="text-brand-ink/40 mb-8">Запрашиваемая недвижимость могла быть удалена или перемещена.</p>
        <Button render={<Link to="/" className="bg-brand-gold text-brand-paper font-bold uppercase tracking-widest px-8" />} nativeButton={false}>
          Вернуться на главную
        </Button>
      </div>
    );
  }

  return (
    <div className="pb-40 bg-brand-paper">
      {/* Hero Gallery */}
      <section className="relative h-[70vh] bg-brand-surface overflow-hidden border-b border-brand-border">
        {property.images && property.images.length > 0 ? (
          <Carousel className="w-full h-full">
            <CarouselContent className="h-full">
              {property.images.map((img, i) => (
                <CarouselItem key={i} className="h-full cursor-zoom-in" onClick={() => openPreview(img)}>
                  <img src={img} alt="" className="h-full w-full object-cover" />
                </CarouselItem>
              ))}
            </CarouselContent>
            <div className="absolute inset-x-0 bottom-12 container mx-auto px-4 flex justify-between items-end z-10">
              <div className="max-w-2xl">
                <Link to="/" className="inline-flex items-center gap-2 text-brand-ink/50 hover:text-brand-gold mb-6 font-sans text-[10px] uppercase tracking-[0.3em] transition-colors">
                  <ChevronLeft className="h-3 w-3" />
                  Назад к поиску
                </Link>
                <motion.h1 
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="font-serif text-2xl md:text-4xl font-bold mb-3 text-brand-ink/80 leading-tight drop-shadow-[0_2px_4px_rgba(255,255,255,0.8)]"
                >
                  {property.title}
                </motion.h1>
                <div className="flex items-center gap-3 text-brand-ink/60">
                  <MapPin className="h-5 w-5 text-brand-gold" />
                  <p className="font-sans text-lg italic tracking-wide drop-shadow-[0_1px_2px_rgba(255,255,255,0.8)]">{property.address}</p>
                </div>
              </div>
              <div className="hidden lg:flex gap-4">
                 <CarouselPrevious className="relative inset-auto bg-brand-card/80 hover:bg-brand-gold border-brand-gold/30 text-brand-ink" />
                 <CarouselNext className="relative inset-auto bg-brand-card/80 hover:bg-brand-gold border-brand-gold/30 text-brand-ink" />
              </div>
            </div>
          </Carousel>
        ) : (
          <div className="h-full w-full bg-brand-card flex items-center justify-center">
             <Building2 className="h-20 w-20 text-brand-ink/10" />
          </div>
        )}
      </section>

      <div className="container mx-auto px-4 mt-12">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-12">
          {/* Main Info */}
          <div className="lg:col-span-2">
            <div className="flex flex-wrap gap-4 mb-16">
              <Badge className="bg-brand-gold text-brand-paper px-6 py-2 rounded-full font-sans text-[10px] font-black uppercase tracking-[0.2em] border-none shadow-lg shadow-brand-gold/20">
                {property.type}
              </Badge>
              <div className="flex items-center gap-3 bg-brand-card px-6 py-2 rounded-full border border-brand-border">
                <Maximize2 className="h-4 w-4 text-brand-gold" />
                <span className="font-sans text-sm font-bold text-brand-ink">{property.area} м²</span>
              </div>
              {property.rooms && (
                <div className="flex items-center gap-3 bg-brand-card px-6 py-2 rounded-full border border-brand-border">
                  <BedDouble className="h-4 w-4 text-brand-gold" />
                  <span className="font-sans text-sm font-bold text-brand-ink">{property.rooms} комнаты</span>
                </div>
              )}
            </div>

            <div className="mb-20">
              <h2 className="font-serif text-4xl font-bold mb-10 text-brand-ink flex items-center gap-4">
                Описание
                <div className="h-px bg-brand-gold/30 flex-grow" />
              </h2>
              <div className="font-sans text-brand-ink/70 leading-relaxed whitespace-pre-wrap text-xl font-light">
                {property.description}
              </div>
            </div>

            {property.features && property.features.length > 0 && (
              <div className="mb-20">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-10">
                  <h2 className="font-serif text-4xl font-bold text-brand-ink flex items-center gap-4 shrink-0">
                    Характеристики
                  </h2>
                  <div className="h-px bg-brand-gold/30 flex-grow hidden md:block" />
                  
                  {property.floorPlanUrl && (
                    <Dialog>
                      <DialogTrigger nativeButton={false} render={
                        <Button variant="outline" className="border-brand-gold/50 text-brand-gold hover:bg-brand-gold hover:text-brand-paper rounded-2xl gap-2 font-sans font-bold uppercase tracking-widest text-xs h-12 px-6" render={<span />} nativeButton={false}>
                          <Scaling className="h-4 w-4" />
                          Показать планировку
                        </Button>
                      } />
                      <DialogContent className="max-w-4xl bg-brand-surface border-brand-border rounded-[32px] text-brand-ink">
                        <DialogHeader>
                          <DialogTitle className="font-serif text-3xl font-bold text-brand-ink">Планировка объекта</DialogTitle>
                        </DialogHeader>
                        <div className="mt-6 aspect-video rounded-2xl overflow-hidden bg-brand-card">
                          <img src={property.floorPlanUrl} alt="Floor Plan" className="w-full h-full object-contain" />
                        </div>
                      </DialogContent>
                    </Dialog>
                  )}
                </div>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                  {property.features.map((feature, i) => (
                    <div key={i} className="flex items-center gap-4 bg-brand-card p-6 rounded-[24px] border border-brand-border group hover:border-brand-gold/40 transition-all hover:bg-brand-card/80">
                      <div className="h-2 w-2 rounded-full bg-brand-gold shadow-[0_0_10px_rgba(197,160,89,1)]" />
                      <span className="font-sans text-md font-medium text-brand-ink/90">{feature}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Map Section */}
            <div className="mb-20">
              <h2 className="font-serif text-4xl font-bold mb-10 text-brand-ink flex items-center gap-4">
                Расположение
                <div className="h-px bg-brand-gold/30 flex-grow" />
              </h2>
              <div className="h-[500px] w-full rounded-[32px] overflow-hidden border border-brand-border shadow-2xl relative bg-brand-card">
                {property.location && typeof property.location.lat === 'number' ? (
                  <div id="map-container" className="w-full h-full" />
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center p-8 text-center">
                    <MapPin className="h-12 w-12 text-brand-gold/20 mb-4" />
                    <p className="font-sans text-brand-ink/40 mb-4 italic">Локация не указана</p>
                  </div>
                )}
              </div>
            </div>

            {/* Files */}
            {property.uploadedFiles && property.uploadedFiles.length > 0 && (
              <div className="mb-20">
                <h2 className="font-serif text-4xl font-bold mb-10 text-brand-ink flex items-center gap-4">
                  Материалы
                  <div className="h-px bg-brand-gold/30 flex-grow" />
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {property.uploadedFiles.map((file, i) => (
                    <div key={i} className="flex items-center justify-between p-8 bg-brand-card rounded-[24px] border border-brand-border group hover:border-brand-gold/50 transition-all">
                      <div className="flex items-center gap-5">
                        <div className="h-14 w-14 rounded-[18px] bg-brand-paper flex items-center justify-center text-brand-gold group-hover:scale-110 transition-transform">
                          <FileText className="h-7 w-7" />
                        </div>
                        <div>
                          <p className="font-sans font-bold text-brand-ink group-hover:text-brand-gold transition-colors">{file.name}</p>
                          <p className="font-sans text-[10px] text-brand-ink/30 uppercase tracking-[0.2em] mt-1">{file.type}</p>
                        </div>
                      </div>
                      <Button variant="ghost" size="icon" className="h-12 w-12 text-brand-gold hover:bg-brand-gold hover:text-brand-paper rounded-xl shrink-0">
                        <Download className="h-6 w-6" />
                      </Button>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>

          {/* Sticky Sidebar */}
          <div className="lg:col-span-1">
            <div className="sticky top-32">
              <Card className="p-10 rounded-[40px] border border-brand-border shadow-[0_0_50px_rgba(0,0,0,0.5)] bg-brand-surface relative overflow-hidden">
                <div className="absolute top-0 right-0 w-32 h-32 bg-brand-gold/5 rounded-full -mr-16 -mt-16 blur-3xl" />
                
                <p className="font-sans text-[10px] font-bold uppercase tracking-[0.3em] text-brand-gold mb-3">Эксклюзивная цена</p>
                <div className="font-serif text-5xl font-bold mb-10 text-brand-ink">
                   {new Intl.NumberFormat('ru-RU', { style: 'currency', currency: property.currency, maximumFractionDigits: 0 }).format(property.price)}
                </div>
                
                <div className="space-y-4">
                  <Button 
                    className="w-full h-16 bg-brand-gold hover:bg-brand-gold/90 text-white rounded-[20px] font-sans font-black uppercase tracking-[0.2em] text-[10px] border-none"
                    onClick={() => window.location.href = `tel:${AGENT_INFO.phoneRaw}`}
                  >
                    <Phone className="mr-3 h-4 w-4" />
                    Позвонить агенту
                  </Button>
                  <Button 
                    variant="outline" 
                    className="w-full h-16 border-brand-border hover:bg-brand-paper text-brand-ink rounded-[20px] font-sans font-black uppercase tracking-[0.2em] text-[10px] transition-all"
                    onClick={() => window.location.href = AGENT_INFO.telegram}
                  >
                    <MessageCircle className="mr-3 h-4 w-4" />
                    Написать в Telegram
                  </Button>
                  <Button 
                    variant="ghost" 
                    className="w-full h-12 text-brand-ink/40 hover:text-brand-ink font-sans text-[9px] uppercase tracking-[0.3em]"
                    onClick={() => window.location.href = `mailto:${AGENT_INFO.email}`}
                  >
                    <Mail className="mr-2 h-3 w-3" />
                    {AGENT_INFO.email}
                  </Button>
                </div>

                <div className="mt-14 flex items-center gap-5 p-6 rounded-[30px] bg-brand-paper border border-brand-border/50">
                  <div className="h-14 w-14 rounded-full overflow-hidden shrink-0 border-2 border-brand-gold/20 shadow-lg">
                    <img src={AGENT_INFO.avatar} alt="Realtor" className="h-full w-full object-cover" />
                  </div>
                  <div className="overflow-hidden">
                    <p className="font-sans font-bold text-md text-brand-ink truncate">{AGENT_INFO.name}</p>
                    <p className="font-sans text-[10px] uppercase tracking-[0.2em] text-brand-gold opacity-60 font-medium truncate">{AGENT_INFO.agency}</p>
                  </div>
                </div>

                <div className="mt-6 grid grid-cols-4 gap-2">
                  <a href={AGENT_INFO.vk} target="_blank" rel="noopener noreferrer" className="h-10 flex items-center justify-center rounded-xl bg-brand-paper hover:bg-brand-card text-brand-ink/50 hover:text-brand-gold transition-all">
                    <span className="font-sans text-[10px] font-bold">VK</span>
                  </a>
                  <a href={AGENT_INFO.instagram} target="_blank" rel="noopener noreferrer" className="h-10 flex items-center justify-center rounded-xl bg-brand-paper hover:bg-brand-card text-brand-ink/50 hover:text-brand-gold transition-all">
                    <span className="font-sans text-[10px] font-bold">IG</span>
                  </a>
                  <a href={AGENT_INFO.max} target="_blank" rel="noopener noreferrer" className="h-10 flex items-center justify-center rounded-xl bg-brand-paper hover:bg-brand-card text-brand-ink/50 hover:text-brand-gold transition-all">
                    <span className="font-sans text-[10px] font-bold">MAX</span>
                  </a>
                  <a href={AGENT_INFO.telegram} target="_blank" rel="noopener noreferrer" className="h-10 flex items-center justify-center rounded-xl bg-brand-paper hover:bg-brand-card text-brand-ink/50 hover:text-brand-gold transition-all">
                    <MessageCircle className="h-4 w-4" />
                  </a>
                </div>
              </Card>
            </div>
          </div>
        </div>
      </div>

      {/* Image Preview Modal */}
      <Dialog open={isPreviewOpen} onOpenChange={setIsPreviewOpen}>
        <DialogContent className="max-w-[95vw] max-h-[95vh] p-0 border-none bg-transparent flex items-center justify-center overflow-hidden">
          <div className="relative w-full h-full flex items-center justify-center">
            {selectedImage && (
              <img 
                src={selectedImage} 
                alt="Property Preview" 
                className="max-w-full max-h-[90vh] object-contain rounded-xl shadow-2xl" 
              />
            )}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}

// Fallback Mock Data
const mockProperty: Property = {
  id: '1',
  title: 'Резиденция у озера',
  description: `Представляем вашему вниманию исключительную резиденцию, расположенную в самом сердце Курортного района. Этот объект сочетает в себе классическую европейскую архитектуру и современные технологические решения.

На первом этаже расположена просторная гостиная с камином, переходящая в обеденную зону и кухню, оснащенную техникой премиум-класса. Панорамное остекление открывает захватывающий вид на сад и берег озера.

Второй этаж отведен под приватные зоны: мастер-спальня с собственной гардеробной и ванной комнатой, а также три дополнительные спальни.

На участке выполнен ландшафтный дизайн, оборудована зона барбекю и подогреваемый бассейн.`,
  category: 'new',
  price: 45000000,
  currency: 'RUB',
  images: [
    'https://images.unsplash.com/photo-1613490493576-7fde63acd811?auto=format&fit=crop&q=80&w=1200',
    'https://images.unsplash.com/photo-1613977257363-707ba9348227?auto=format&fit=crop&q=80&w=1200',
    'https://images.unsplash.com/photo-1613977257592-4871e5fcd7c4?auto=format&fit=crop&q=80&w=1200'
  ],
  features: ['Бассейн', 'Вид на озеро', 'Умный дом', 'Камин', 'Охраняемая территория', 'Гараж на 2 авто'],
  address: 'Абакан, Проспект Дружбы Народов',
  area: 320,
  rooms: 5,
  type: 'Особняк',
  uploadedFiles: [
    { name: 'Технический паспорт.pdf', url: '#', type: 'pdf' },
    { name: 'Презентация объекта.pdf', url: '#', type: 'pdf' }
  ],
  createdAt: new Date().toISOString(),
  updatedAt: new Date().toISOString(),
  isNewOffer: true,
  floorPlanUrl: 'https://images.unsplash.com/photo-1580587771525-78b9dba3b914?auto=format&fit=crop&q=80&w=1200',
  location: { lat: 53.7176, lng: 91.4297 }
};
