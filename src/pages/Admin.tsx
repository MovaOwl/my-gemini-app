/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Plus, 
  Settings, 
  Trash2, 
  Edit3, 
  ChevronRight, 
  ChevronLeft,
  Building2, 
  Newspaper,
  LayoutDashboard,
  Upload,
  Scaling,
  Loader2
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { 
  Dialog, 
  DialogContent, 
  DialogHeader, 
  DialogTitle, 
  DialogTrigger,
  DialogDescription
} from '@/components/ui/dialog';
import { toast } from 'sonner';
import { Property, News } from '@/types';
import { GoogleGenAI } from "@google/genai";

export default function AdminPage() {
  const [user, setUser] = useState<any>({ email: 'admin@local.com' }); // Mock user
  const [authLoading, setAuthLoading] = useState(false);
  const [loginEmail, setLoginEmail] = useState('Igor.mova.tarasov@gmail.com');
  const [loginPassword, setLoginPassword] = useState('Zageno96.');
  const [loginLoading, setLoginLoading] = useState(false);
  const [loginMethod, setLoginMethod] = useState<'google' | 'email'>('email');
  const [activeTab, setActiveTab] = useState('properties');
  const [isPropertyModalOpen, setIsPropertyModalOpen] = useState(false);
  const [isDeleteConfirmOpen, setIsDeleteConfirmOpen] = useState(false);
  const [propertyToDelete, setPropertyToDelete] = useState<string | null>(null);
  const [properties, setProperties] = useState<Property[]>([]);
  const [news, setNews] = useState<News[]>([]);
  const [loading, setLoading] = useState(true);
  const [newsLoading, setNewsLoading] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [editingProperty, setEditingProperty] = useState<Property | null>(null);
  const [editingNews, setEditingNews] = useState<News | null>(null);
  const [isNewsModalOpen, setIsNewsModalOpen] = useState(false);
  const [isNewsDeleteConfirmOpen, setIsNewsDeleteConfirmOpen] = useState(false);
  const [newsToDelete, setNewsToDelete] = useState<string | null>(null);
  
  // Pagination state
  const [currentPage, setCurrentPage] = useState(1);
  const itemsPerPage = 10;
  
  // News Pagination
  const [currentNewsPage, setCurrentNewsPage] = useState(1);
  
  // Map selection state
  const [selectedLat, setSelectedLat] = useState<number | null>(null);
  const [selectedLng, setSelectedLng] = useState<number | null>(null);

  // Filters state
  const [filterCategory, setFilterCategory] = useState('all');
  const [filterMinPrice, setFilterMinPrice] = useState<string>('');
  const [filterMaxPrice, setFilterMaxPrice] = useState<string>('');
  const [filterMinArea, setFilterMinArea] = useState<string>('');
  const [filterMaxArea, setFilterMaxArea] = useState<string>('');

  const BYPASS_AUTH = true; // Без авторизации для настройки сайта

  const isAdmin = true;

  const handleLogin = async () => {
    toast.success('Вход выполнен (локальный режим)');
  };

  const handleEmailLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    toast.success('Вход выполнен (локальный режим)');
  };

  const handleApiError = (error: any, operation: string) => {
    console.error(`API Error (${operation}):`, error);
    toast.error(`Ошибка (${operation}): ${error.message || 'Ошибка сервера'}`);
  };

  // Fetch properties
  const fetchProperties = async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/properties');
      if (!response.ok) throw new Error('Failed to fetch');
      const data = await response.json();
      setProperties(data);
    } catch (error: any) {
      handleApiError(error, 'загрузка объектов');
    } finally {
      setLoading(false);
    }
  };

  const fetchNews = async () => {
    setNewsLoading(true);
    try {
      const response = await fetch('/api/news');
      if (!response.ok) throw new Error('Failed to fetch');
      const data = await response.json();
      setNews(data);
    } catch (error: any) {
      handleApiError(error, 'загрузка новостей');
    } finally {
      setNewsLoading(false);
    }
  };

  useEffect(() => {
    fetchProperties();
    fetchNews();
  }, []);

  // ... (map selection effects)

  if (authLoading && !BYPASS_AUTH) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-brand-paper">
        <Loader2 className="h-12 w-12 text-brand-gold animate-spin" />
      </div>
    );
  }

  const handleSaveProperty = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsSubmitting(true);
    
    const formData = new FormData(e.currentTarget);
    const title = formData.get('title') as string;
    const price = Number(formData.get('price'));
    const description = formData.get('description') as string;
    const category = formData.get('category') as string;
    const area = Number(formData.get('area'));
    const rooms = Number(formData.get('rooms'));
    const address = formData.get('address') as string;
    const imagesStr = formData.get('images') as string;
    const floorPlanUrl = formData.get('floorPlanUrl') as string;

    const images = imagesStr ? imagesStr.split('\n').filter(url => url.trim() !== '') : (editingProperty?.images || ['https://images.unsplash.com/photo-1564013799919-ab600027ffc6?auto=format&fit=crop&q=80&w=800']);

    const uploadedFilesStr = formData.get('uploadedFiles') as string;
    const uploadedFiles = uploadedFilesStr ? uploadedFilesStr.split('\n').filter(url => url.trim() !== '') : (editingProperty?.uploadedFiles || []);

    const featuresStr = formData.get('features') as string;
    const features = featuresStr ? featuresStr.split('\n').filter(f => f.trim() !== '') : (editingProperty?.features || ['Эко-стиль', 'Премиум']);

    const propertyData = {
      title,
      price,
      description,
      category,
      area,
      rooms,
      address,
      currency: 'RUB',
      type: category === 'land' ? 'Участок' : (category === 'commercial' ? 'Коммерция' : (category === 'secondary' ? 'Вторичка' : 'Новостройка')),
      images,
      floorPlanUrl: floorPlanUrl || '',
      location: selectedLat !== null ? { lat: selectedLat, lng: selectedLng } : null,
      features,
      uploadedFiles,
      isNewOffer: editingProperty ? editingProperty.isNewOffer : true,
    };

    try {
      const url = editingProperty ? `/api/properties/${editingProperty.id}` : '/api/properties';
      const method = editingProperty ? 'PUT' : 'POST';
      
      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(propertyData),
      });

      if (!response.ok) throw new Error('Save failed');
      
      toast.success(editingProperty ? 'Объект обновлен' : 'Объект успешно добавлен!');
      setIsPropertyModalOpen(false);
      setEditingProperty(null);
      fetchProperties();
    } catch (error) {
      handleApiError(error, 'сохранение объекта');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteProperty = async (id: string) => {
    const toastId = toast.loading('Удаление...');
    try {
      const response = await fetch(`/api/properties/${id}`, { method: 'DELETE' });
      if (!response.ok) throw new Error('Delete failed');
      toast.success('Объект удален', { id: toastId });
      fetchProperties();
    } catch (error) {
      handleApiError(error, 'удаление объекта');
      toast.dismiss(toastId);
    }
  };

  const handleSaveNews = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setIsSubmitting(true);
    
    const formData = new FormData(e.currentTarget);
    const title = formData.get('title') as string;
    const content = formData.get('content') as string;
    const image = formData.get('image') as string;

    const newsData = {
      title,
      content,
      date: new Date().toISOString(),
      excerpt: content.substring(0, 150) + (content.length > 150 ? '...' : ''),
      image: image || 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&q=80&w=800',
    };

    try {
      const url = editingNews ? `/api/news/${editingNews.id}` : '/api/news';
      const method = editingNews ? 'PUT' : 'POST';
      
      const response = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newsData),
      });

      if (!response.ok) throw new Error('Save failed');

      toast.success(editingNews ? 'Новость обновлена' : 'Новость успешно добавлена!');
      setIsNewsModalOpen(false);
      setEditingNews(null);
      fetchNews();
    } catch (error: any) {
      handleApiError(error, 'сохранение новости');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteNews = async (id: string) => {
    const toastId = toast.loading('Удаление...');
    try {
      const response = await fetch(`/api/news/${id}`, { method: 'DELETE' });
      if (!response.ok) throw new Error('Delete failed');
      toast.success('Новость удалена', { id: toastId });
      fetchNews();
    } catch (error) {
      handleApiError(error, 'удаление новости');
      toast.dismiss(toastId);
    }
  };

  const openEditModal = (property: Property) => {
    setEditingProperty(property);
    setSelectedLat(property.location?.lat || null);
    setSelectedLng(property.location?.lng || null);
    setIsPropertyModalOpen(true);
  };

  const openCreateModal = () => {
    setEditingProperty(null);
    setIsPropertyModalOpen(true);
  };

  const compressImage = (base64: string, maxWidth = 1200, quality = 0.7): Promise<string> => {
    return new Promise((resolve) => {
      const img = new Image();
      img.src = base64;
      img.onload = () => {
        const canvas = document.createElement('canvas');
        let width = img.width;
        let height = img.height;

        if (width > maxWidth) {
          height = (maxWidth / width) * height;
          width = maxWidth;
        }

        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx?.drawImage(img, 0, 0, width, height);
        resolve(canvas.toDataURL('image/jpeg', quality));
      };
    });
  };

  return (
    <div className="container mx-auto px-4 py-8 pb-32">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 mb-8">
        <div>
          <h1 className="font-serif text-2xl font-bold mb-1 text-brand-ink/80">Админ-панель</h1>
          <p className="font-sans text-xs text-brand-ink/40 tracking-wide">Управление объектами и новостями агентства.</p>
        </div>

        <div className="flex items-center gap-4 px-4 py-2 bg-brand-paper/50 rounded-full border border-brand-border h-12">
          <div className="flex items-center gap-2">
            <div className={`h-2 w-2 rounded-full ${loading || newsLoading ? 'bg-amber-400 animate-pulse' : 'bg-green-500'}`} />
            <span className="font-sans text-[10px] uppercase tracking-widest text-brand-gold">
              {loading || newsLoading ? 'Синхронизация...' : 'Локальная БД: OK'}
            </span>
          </div>
          <div className="flex gap-2">
            <Button 
              variant="ghost" 
              size="sm" 
              onClick={() => { fetchProperties(); fetchNews(); }}
              className="h-8 px-3 text-[9px] uppercase tracking-widest text-brand-ink/40 hover:text-brand-ink"
            >
              Обновить
            </Button>
          </div>
        </div>
        
        <div className="flex gap-4">
          <Dialog open={isNewsModalOpen} onOpenChange={(open) => {
            setIsNewsModalOpen(open);
            if (!open) setEditingNews(null);
          }}>
            <DialogTrigger render={
              <Button 
                className="h-12 px-6 bg-brand-gold/10 hover:bg-brand-gold/20 text-brand-gold rounded-xl gap-2 font-sans font-bold uppercase tracking-widest text-xs border border-brand-gold/20" 
                onClick={() => {
                  setEditingNews(null);
                  setIsNewsModalOpen(true);
                }}
              >
                <Plus className="h-4 w-4" />
                Добавить новость
              </Button>
            } />
            <DialogContent className="max-w-3xl bg-brand-surface border-brand-border max-h-[90vh] overflow-y-auto rounded-[32px] text-brand-ink">
              <DialogHeader>
                <DialogTitle className="font-serif text-3xl font-bold text-brand-ink">
                  {editingNews ? 'Редактировать новость' : 'Новая новость'}
                </DialogTitle>
                <DialogDescription className="font-sans text-brand-ink/40">
                   {editingNews ? 'Внесите изменения в новость.' : 'Напишите интересную новость для ваших клиентов.'}
                </DialogDescription>
              </DialogHeader>
              <form key={editingNews?.id || 'new-news'} onSubmit={handleSaveNews} className="space-y-6 mt-8">
                <div className="space-y-2">
                  <label className="font-sans text-[10px] font-bold uppercase tracking-widest text-brand-ink/40">Заголовок</label>
                  <Input name="title" defaultValue={editingNews?.title} placeholder="Заголовок новости" className="rounded-xl border-brand-border bg-brand-card h-12 text-brand-ink placeholder:text-brand-ink/20" required />
                </div>

                <div className="space-y-2">
                  <label className="font-sans text-[10px] font-bold uppercase tracking-widest text-brand-ink/40">Содержание</label>
                  <Textarea name="content" defaultValue={editingNews?.content} placeholder="Текст новости..." className="rounded-xl border-brand-border bg-brand-card min-h-[200px] text-brand-ink placeholder:text-brand-ink/20" required />
                </div>

                <div className="space-y-2">
                   <label className="font-sans text-[10px] font-bold uppercase tracking-widest text-brand-ink/40">Изображение (URL)</label>
                   <Input name="image" defaultValue={editingNews?.image} placeholder="https://images.unsplash.com/..." className="rounded-xl border-brand-border bg-brand-card h-12 text-brand-ink placeholder:text-brand-ink/20" />
                </div>

                <Button 
                   type="submit" 
                   disabled={isSubmitting}
                   className="w-full h-14 bg-brand-gold hover:bg-brand-gold/90 text-white rounded-2xl font-sans font-bold uppercase tracking-widest mt-8 border-none"
                >
                  {isSubmitting ? <Loader2 className="animate-spin" /> : (editingNews ? 'Сохранить новость' : 'Опубликовать новость')}
                </Button>
              </form>
            </DialogContent>
          </Dialog>

          <Dialog open={isPropertyModalOpen} onOpenChange={(open) => {
            setIsPropertyModalOpen(open);
            if (!open) setEditingProperty(null);
          }}>
            <DialogTrigger render={
              <Button 
                className="h-12 px-6 bg-brand-gold hover:bg-brand-gold/90 text-white rounded-xl gap-2 font-sans font-bold uppercase tracking-widest text-xs border-none" 
                onClick={openCreateModal}
              >
                <Plus className="h-4 w-4" />
                Добавить объект
              </Button>
            } />
            <DialogContent className="max-w-5xl bg-brand-surface border-brand-border max-h-[90vh] overflow-y-auto rounded-[32px] text-brand-ink">
              <DialogHeader>
                <DialogTitle className="font-serif text-3xl font-bold text-brand-ink">
                  {editingProperty ? 'Редактировать объект' : 'Новый объект'}
                </DialogTitle>
                <DialogDescription className="font-sans text-brand-ink/40">
                   {editingProperty ? 'Внесите изменения в данные объекта.' : 'Заполните форму ниже, чтобы добавить новый объект в каталог.'}
                </DialogDescription>
              </DialogHeader>
              <form key={editingProperty?.id || 'new'} onSubmit={handleSaveProperty} className="space-y-6 mt-8">
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <label className="font-sans text-[10px] font-bold uppercase tracking-widest text-brand-ink/40">Заголовок</label>
                    <Input name="title" defaultValue={editingProperty?.title} placeholder="Например: Резиденция у озера" className="rounded-xl border-brand-border bg-brand-card h-12 text-brand-ink placeholder:text-brand-ink/20" required />
                  </div>
                  <div className="space-y-2">
                    <label className="font-sans text-[10px] font-bold uppercase tracking-widest text-brand-ink/40">Цена</label>
                    <Input name="price" type="number" defaultValue={editingProperty?.price} placeholder="45 000 000" className="rounded-xl border-brand-border bg-brand-card h-12 text-brand-ink placeholder:text-brand-ink/20" required />
                  </div>
                </div>

                <div className="space-y-2">
                  <div className="flex justify-between items-end mb-2">
                    <label className="font-sans text-[10px] font-bold uppercase tracking-widest text-brand-ink/40">Описание</label>
                    <Button 
                      type="button"
                      variant="ghost" 
                      size="sm" 
                      className="h-6 text-[10px] uppercase tracking-widest text-brand-gold hover:text-brand-gold hover:bg-brand-gold/10"
                      onClick={async () => {
                        const title = (document.querySelector('input[name="title"]') as HTMLInputElement)?.value;
                        const area = (document.querySelector('input[name="area"]') as HTMLInputElement)?.value;
                        const category = (document.querySelector('select[name="category"]') as HTMLSelectElement)?.value;
                        const featuresStr = (document.querySelector('textarea[name="features"]') as HTMLTextAreaElement)?.value;
                        const features = featuresStr ? featuresStr.split('\n').filter(f => f.trim() !== '') : ['Оригинальная архитектура', 'Премиальная отделка'];
                        
                        if (!title) {
                          toast.error('Сначала введите название объекта');
                          return;
                        }

                        const toastId = toast.loading('Генерация описания (ИИ)...');
                        try {
                          const apiKey = (import.meta as any).env.VITE_GEMINI_API_KEY || (process.env as any).GEMINI_API_KEY;
                          
                          if (!apiKey) {
                            throw new Error('GEMINI_API_KEY не настроен');
                          }

                          const ai = new GoogleGenAI({ apiKey });

                          const prompt = `Ты — профессиональный копирайтер в сфере элитной недвижимости. 
                          Напиши привлекательное, статусное описание для объекта:
                          Название: ${title}
                          Площадь: ${area} м²
                          Категория: ${category}
                          Особенности: ${features.join(', ')}
                          
                          Описание должно быть на русском языке, в элегантном стиле, с акцентом на преимущества и детали. Не используй слишком много восклицательных знаков.`;

                          const response = await ai.models.generateContent({
                            model: "gemini-1.5-flash",
                            contents: [{ role: "user", parts: [{ text: prompt }] }],
                          });

                          const text = response.text;

                          if (text) {
                            const textarea = document.querySelector('textarea[name="description"]') as HTMLTextAreaElement;
                            if (textarea) textarea.value = text;
                            toast.success('Описание успешно сгенерировано', { id: toastId });
                          }
                        } catch (err: any) {
                          console.error("Gemini error:", err);
                          toast.error('Ошибка генерации: ' + (err.message || 'неизвестная ошибка'), { id: toastId });
                        }
                      }}
                    >
                      Сгенерировать ИИ
                    </Button>
                  </div>
                  <Textarea name="description" defaultValue={editingProperty?.description} placeholder="Полное описание недвижимости..." className="rounded-xl border-brand-border bg-brand-card min-h-[120px] text-brand-ink placeholder:text-brand-ink/20" required />
                </div>

                <div className="grid grid-cols-3 gap-4">
                  <div className="space-y-2">
                    <label className="font-sans text-[10px] font-bold uppercase tracking-widest text-brand-ink/40">Категория</label>
                    <select name="category" defaultValue={editingProperty?.category || 'new'} className="flex h-12 w-full rounded-xl border border-brand-border bg-brand-card px-3 py-2 text-sm text-brand-ink focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand-gold">
                      <option value="new">Новостройка</option>
                      <option value="secondary">Вторичка</option>
                      <option value="land">Участок</option>
                      <option value="commercial">Коммерция</option>
                    </select>
                  </div>
                  <div className="space-y-2">
                    <label className="font-sans text-[10px] font-bold uppercase tracking-widest text-brand-ink/40">Площадь (м²)</label>
                    <Input name="area" type="number" defaultValue={editingProperty?.area} placeholder="320" className="rounded-xl border-brand-border bg-brand-card h-12 text-brand-ink placeholder:text-brand-ink/20" />
                  </div>
                  <div className="space-y-2">
                    <label className="font-sans text-[10px] font-bold uppercase tracking-widest text-brand-ink/40">Комнат</label>
                    <Input name="rooms" type="number" defaultValue={editingProperty?.rooms} placeholder="5" className="rounded-xl border-brand-border bg-brand-card h-12 text-brand-ink placeholder:text-brand-ink/20" />
                  </div>
                </div>

                <div className="space-y-2">
                  <label className="font-sans text-[10px] font-bold uppercase tracking-widest text-brand-ink/40 flex justify-between">
                    Локация на карте (кликните на карту, чтобы установить метку)
                    <span className="text-brand-gold">
                      {selectedLat && selectedLng ? `Координаты: ${selectedLat.toFixed(6)}, ${selectedLng.toFixed(6)}` : 'Локация не выбрана'}
                    </span>
                  </label>
                  <div id="admin-map-container" className="h-[300px] w-full rounded-xl border border-brand-border bg-brand-card overflow-hidden"></div>
                </div>

                <div className="space-y-2">
                   <label className="font-sans text-[10px] font-bold uppercase tracking-widest text-brand-ink/40">Адрес</label>
                   <Input name="address" defaultValue={editingProperty?.address} placeholder="Город, Район, Улица..." className="rounded-xl border-brand-border bg-brand-card h-12 text-brand-ink placeholder:text-brand-ink/20" required />
                </div>

                <div className="space-y-4">
                   <label className="font-sans text-[10px] font-bold uppercase tracking-widest text-brand-ink/40">Изображения (ссылки или загрузка файлов)</label>
                   <div className="grid grid-cols-2 gap-4 mb-2">
                     <div className="relative">
                       <input 
                         type="file" 
                         multiple 
                         accept="image/*" 
                         className="absolute inset-0 w-full h-full opacity-0 cursor-pointer" 
                         onChange={async (e) => {
                           const files = e.target.files;
                           if (!files) return;
                           
                           const newImages: string[] = [];
                           for (let i = 0; i < files.length; i++) {
                             const file = files[i];
                             if (file.size > 5 * 1024 * 1024) {
                               toast.error(`Файл ${file.name} слишком велик (макс 5МБ)`);
                               continue;
                             }
                             if (!file.type.startsWith('image/')) {
                               toast.error(`Файл ${file.name} не является изображением`);
                               continue;
                             }
                             const reader = new FileReader();
                             const promise = new Promise<string>((resolve) => {
                               reader.onload = async (e) => {
                                 const base64 = e.target?.result as string;
                                 const compressed = await compressImage(base64);
                                 resolve(compressed);
                               };
                             });
                             reader.readAsDataURL(file);
                             newImages.push(await promise);
                           }

                           const textarea = document.getElementById('images-textarea') as HTMLTextAreaElement;
                           if (textarea) {
                             const currentVal = textarea.value;
                             textarea.value = currentVal + (currentVal ? '\n' : '') + newImages.join('\n');
                             textarea.dispatchEvent(new Event('change', { bubbles: true }));
                           }
                         }}
                       />
                       <div className="h-12 rounded-xl border border-dashed border-brand-gold/30 bg-brand-gold/5 flex items-center justify-center gap-2 hover:bg-brand-gold/10 transition-colors">
                         <Upload className="h-4 w-4 text-brand-gold" />
                         <span className="font-sans text-[10px] font-bold uppercase text-brand-gold">Загрузить фото</span>
                       </div>
                     </div>
                     <div className="relative">
                        <input 
                          type="file" 
                          accept="image/*" 
                          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer" 
                          onChange={async (e) => {
                            const file = e.target.files?.[0];
                            if (!file) return;
                            if (file.size > 5 * 1024 * 1024) {
                              toast.error(`Файл слишком велик (макс 5МБ)`);
                              return;
                            }
                            if (!file.type.startsWith('image/')) {
                              toast.error(`Файл не является изображением`);
                              return;
                            }
                            const reader = new FileReader();
                            const promise = new Promise<string>((resolve) => {
                              reader.onload = async (e) => {
                                const base64 = e.target?.result as string;
                                const compressed = await compressImage(base64, 1600, 0.8);
                                resolve(compressed);
                              };
                            });
                            reader.readAsDataURL(file);
                            const base64 = await promise;
                            const input = document.getElementById('floor-plan-input') as HTMLInputElement;
                            if (input) input.value = base64;
                          }}
                        />
                        <div className="h-12 rounded-xl border border-dashed border-brand-ink/20 bg-brand-card/5 flex items-center justify-center gap-2 hover:bg-brand-card/10 transition-colors">
                          <Scaling className="h-4 w-4 text-brand-ink/40" />
                          <span className="font-sans text-[10px] font-bold uppercase text-brand-ink/40">Загрузить план</span>
                        </div>
                     </div>
                   </div>
                   <Textarea 
                     name="images" 
                     id="images-textarea"
                     defaultValue={editingProperty?.images.join('\n')} 
                     placeholder="https://example.com/image1.jpg&#10;https://example.com/image2.jpg" 
                     className="rounded-xl border-brand-border bg-brand-card min-h-[100px] text-brand-ink placeholder:text-brand-ink/20" 
                     onChange={(e) => {
                       const urls = e.target.value.split('\n').filter(u => u.trim() !== '');
                       const previewGrid = document.getElementById('image-previews');
                       if (previewGrid) {
                         previewGrid.innerHTML = urls.map(url => `
                           <div class="aspect-square rounded-lg overflow-hidden border border-brand-ink/10">
                             <img src="${url}" class="w-full h-full object-cover" onerror="this.src='https://via.placeholder.com/150?text=Error'"/>
                           </div>
                         `).join('');
                       }
                     }}
                   />
                   <div id="image-previews" className="grid grid-cols-4 gap-2 mt-2">
                     {editingProperty?.images.map((url, i) => (
                       <div key={i} className="aspect-square rounded-lg overflow-hidden border border-brand-ink/10">
                         <img src={url} className="w-full h-full object-cover" />
                       </div>
                     ))}
                   </div>
                </div>

                <div className="space-y-2">
                   <label className="font-sans text-[10px] font-bold uppercase tracking-widest text-brand-ink/40">Ссылка на планировку (одна фото)</label>
                   <Input 
                     name="floorPlanUrl" 
                     id="floor-plan-input"
                     defaultValue={editingProperty?.floorPlanUrl} 
                     placeholder="https://example.com/floor-plan.jpg" 
                     className="rounded-xl border-brand-border bg-brand-card h-12 text-brand-ink placeholder:text-brand-ink/20" 
                   />
                </div>

                <div className="space-y-4">
                   <label className="font-sans text-[10px] font-bold uppercase tracking-widest text-brand-ink/40">Особенности / Характеристики (одна на строку)</label>
                   <Textarea 
                     name="features" 
                     defaultValue={editingProperty?.features?.join('\n') || 'Эко-стиль\nПремиум\nПанорамные окна\nУмный дом'} 
                     placeholder="Эко-стиль&#10;Премиум&#10;Панорамные окна" 
                     className="rounded-xl border-brand-border bg-brand-card min-h-[100px] text-brand-ink placeholder:text-brand-ink/20" 
                   />
                </div>

                <div className="space-y-4">
                   <label className="font-sans text-[10px] font-bold uppercase tracking-widest text-brand-ink/40">Документы (PDF и др.)</label>
                   <div className="flex flex-col gap-4">
                     <div className="relative">
                       <input 
                         type="file" 
                         multiple 
                         className="absolute inset-0 w-full h-full opacity-0 cursor-pointer" 
                         onChange={async (e) => {
                           const files = e.target.files;
                           if (!files) return;
                           const newDocs: string[] = [];
                           for (let i = 0; i < files.length; i++) {
                             const file = files[i];
                             const allowedTypes = [
                               'application/pdf', 
                               'application/msword', 
                               'application/vnd.openxmlformats-officedocument.wordprocessingml.document', 
                               'image/jpeg', 
                               'image/png'
                             ];
                             if (file.size > 10 * 1024 * 1024) {
                               toast.error(`Файл ${file.name} слишком велик (макс 10МБ)`);
                               continue;
                             }
                             if (!allowedTypes.includes(file.type) && !file.type.startsWith('image/')) {
                               toast.error(`Неподдерживаемый тип файла: ${file.name}`);
                               continue;
                             }
                             const reader = new FileReader();
                             const promise = new Promise<string>((resolve) => {
                               reader.onload = (e) => resolve(e.target?.result as string);
                             });
                             reader.readAsDataURL(file);
                             newDocs.push(await promise);
                           }
                           const textarea = document.getElementById('docs-textarea') as HTMLTextAreaElement;
                           if (textarea) {
                             const currentVal = textarea.value;
                             textarea.value = currentVal + (currentVal ? '\n' : '') + newDocs.join('\n');
                             textarea.dispatchEvent(new Event('change', { bubbles: true }));
                           }
                         }}
                       />
                       <div className="h-12 rounded-xl border border-dashed border-brand-gold/30 bg-brand-gold/5 flex items-center justify-center gap-2 hover:bg-brand-gold/10 transition-colors">
                         <Upload className="h-4 w-4 text-brand-gold" />
                         <span className="font-sans text-[10px] font-bold uppercase text-brand-gold">Прикрепить документы</span>
                       </div>
                     </div>
                     <Textarea 
                       name="uploadedFiles" 
                       id="docs-textarea"
                       defaultValue={editingProperty?.uploadedFiles?.join('\n')} 
                       placeholder="Ссылки на документы появятся здесь..." 
                       className="rounded-xl border-brand-border bg-brand-card min-h-[60px] text-brand-ink/40 text-[10px] pointer-events-none" 
                     />
                   </div>
                </div>

                <Button 
                   type="submit" 
                   disabled={isSubmitting}
                   className="w-full h-14 bg-brand-gold hover:bg-brand-gold/90 text-white rounded-2xl font-sans font-bold uppercase tracking-widest mt-8 border-none"
                >
                  {isSubmitting ? <Loader2 className="animate-spin" /> : (editingProperty ? 'Сохранить изменения' : 'Опубликовать объект')}
                </Button>
              </form>
            </DialogContent>
          </Dialog>
        </div>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-8">
        <TabsList className="bg-transparent border-b border-brand-ink/10 rounded-none w-full justify-start gap-8 h-auto p-0">
          <TabsTrigger 
            value="news" 
            className="rounded-none border-b-2 border-transparent data-[state=active]:border-brand-gold data-[state=active]:bg-transparent pb-4 px-0 font-sans text-xs font-bold uppercase tracking-widest text-brand-ink"
          >
            Новости
          </TabsTrigger>
          <TabsTrigger 
            value="properties" 
            className="rounded-none border-b-2 border-transparent data-[state=active]:border-brand-gold data-[state=active]:bg-transparent pb-4 px-0 font-sans text-xs font-bold uppercase tracking-widest text-brand-ink"
          >
            Недвижимость
          </TabsTrigger>
        </TabsList>
        
        <TabsContent value="news">
          {newsLoading ? (
            <div className="flex justify-center py-20">
              <Loader2 className="h-8 w-8 text-brand-gold animate-spin" />
            </div>
          ) : news.length > 0 ? (() => {
            const totalPages = Math.ceil(news.length / itemsPerPage);
            const startIndex = (currentNewsPage - 1) * itemsPerPage;
            const currentItems = news.slice(startIndex, startIndex + itemsPerPage);

            return (
              <div className="space-y-8">
                <div className="grid grid-cols-1 gap-4">
                  {currentItems.map((item) => (
                    <Card key={item.id} className="group border border-brand-border shadow-none hover:shadow-[0_0_20px_rgba(197,160,89,0.05)] transition-all rounded-[24px] overflow-hidden bg-brand-card">
                      <div className="flex flex-col md:flex-row">
                        <div className="w-full md:w-32 h-24 md:h-auto bg-brand-paper">
                          <img 
                            src={item.image || 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&q=80&w=200'} 
                            className="h-full w-full object-cover opacity-80 group-hover:opacity-100 transition-opacity" 
                            alt="" 
                          />
                        </div>
                        <CardContent className="flex-grow p-6 flex flex-col md:flex-row md:items-center justify-between gap-6">
                          <div>
                            <h3 className="font-serif text-xl font-bold mb-1 text-brand-ink">{item.title}</h3>
                            <p className="font-sans text-[10px] text-brand-ink/40 tracking-widest uppercase">
                              {new Date(item.createdAt).toLocaleDateString('ru-RU')}
                            </p>
                          </div>
                          <div className="flex gap-2">
                            <Button 
                              variant="ghost" 
                              size="icon" 
                              onClick={() => {
                                setEditingNews(item);
                                setIsNewsModalOpen(true);
                              }}
                              className="h-10 w-10 text-brand-ink/20 hover:text-brand-gold hover:bg-brand-gold/10"
                            >
                               <Edit3 className="h-5 w-5" />
                            </Button>
                            <Button 
                              variant="ghost" 
                              size="icon" 
                              onClick={() => {
                                setNewsToDelete(item.id);
                                setIsNewsDeleteConfirmOpen(true);
                              }}
                              className="h-10 w-10 text-brand-ink/20 hover:text-red-500 hover:bg-red-500/10"
                            >
                               <Trash2 className="h-5 w-5" />
                            </Button>
                          </div>
                        </CardContent>
                      </div>
                    </Card>
                  ))}
                </div>

                {totalPages > 1 && (
                  <div className="flex items-center justify-center gap-2 mt-8">
                    <Button
                      variant="outline"
                      size="icon"
                      onClick={() => setCurrentNewsPage(prev => Math.max(1, prev - 1))}
                      disabled={currentNewsPage === 1}
                      className="rounded-xl border-brand-border text-brand-ink disabled:opacity-30 h-10 w-10"
                    >
                      <ChevronLeft className="h-4 w-4" />
                    </Button>
                    <span className="font-sans text-xs text-brand-ink/40">Страница {currentNewsPage} из {totalPages}</span>
                    <Button
                      variant="outline"
                      size="icon"
                      onClick={() => setCurrentNewsPage(prev => Math.min(totalPages, prev + 1))}
                      disabled={currentNewsPage === totalPages}
                      className="rounded-xl border-brand-border text-brand-ink disabled:opacity-30 h-10 w-10"
                    >
                      <ChevronRight className="h-4 w-4" />
                    </Button>
                  </div>
                )}
              </div>
            );
          })() : (
            <div className="text-center py-20 bg-brand-surface rounded-[32px] border-2 border-dashed border-brand-border">
              <p className="font-serif text-2xl text-brand-ink/20">Новости не найдены.</p>
            </div>
          )}
        </TabsContent>

        <TabsContent value="properties" className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-5 gap-4 p-6 bg-brand-card border border-brand-border rounded-[24px]">
            <div className="space-y-2">
              <label className="font-sans text-[10px] font-bold uppercase tracking-widest text-brand-ink/40">Категория</label>
              <select 
                value={filterCategory}
                onChange={(e) => setFilterCategory(e.target.value)}
                className="flex h-10 w-full rounded-xl border border-brand-border bg-brand-surface px-3 py-1 text-xs text-brand-ink focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-brand-gold"
              >
                <option value="all">Все категории</option>
                <option value="new">Новостройки</option>
                <option value="secondary">Вторичка</option>
                <option value="land">Участки</option>
                <option value="commercial">Коммерция</option>
              </select>
            </div>
            <div className="space-y-2">
              <label className="font-sans text-[10px] font-bold uppercase tracking-widest text-brand-ink/40">Мин. цена</label>
              <Input 
                type="number" 
                value={filterMinPrice}
                onChange={(e) => setFilterMinPrice(e.target.value)}
                placeholder="0" 
                className="h-10 rounded-xl border-brand-border bg-brand-surface text-xs text-brand-ink placeholder:text-brand-ink/20" 
              />
            </div>
            <div className="space-y-2">
              <label className="font-sans text-[10px] font-bold uppercase tracking-widest text-brand-ink/40">Макс. цена</label>
              <Input 
                type="number" 
                value={filterMaxPrice}
                onChange={(e) => setFilterMaxPrice(e.target.value)}
                placeholder="999+ млн" 
                className="h-10 rounded-xl border-brand-border bg-brand-surface text-xs text-brand-ink placeholder:text-brand-ink/20" 
              />
            </div>
            <div className="space-y-2">
              <label className="font-sans text-[10px] font-bold uppercase tracking-widest text-brand-ink/40">Мин. площ. (м²)</label>
              <Input 
                type="number" 
                value={filterMinArea}
                onChange={(e) => setFilterMinArea(e.target.value)}
                placeholder="0" 
                className="h-10 rounded-xl border-brand-border bg-brand-surface text-xs text-brand-ink placeholder:text-brand-ink/20" 
              />
            </div>
            <div className="space-y-2">
              <label className="font-sans text-[10px] font-bold uppercase tracking-widest text-brand-ink/40">Макс. площ. (м²)</label>
              <Input 
                type="number" 
                value={filterMaxArea}
                onChange={(e) => setFilterMaxArea(e.target.value)}
                placeholder="1000+" 
                className="h-10 rounded-xl border-brand-border bg-brand-surface text-xs text-brand-ink placeholder:text-brand-ink/20" 
              />
            </div>
          </div>

          {loading ? (
            <div className="flex justify-center py-20">
              <Loader2 className="h-8 w-8 text-brand-gold animate-spin" />
            </div>
          ) : properties.length > 0 ? (() => {
            const filteredProperties = properties.filter(p => {
              const matchesCategory = filterCategory === 'all' || p.category === filterCategory;
              const matchesMinPrice = !filterMinPrice || p.price >= Number(filterMinPrice);
              const matchesMaxPrice = !filterMaxPrice || p.price <= Number(filterMaxPrice);
              const matchesMinArea = !filterMinArea || p.area >= Number(filterMinArea);
              const matchesMaxArea = !filterMaxArea || p.area <= Number(filterMaxArea);
              return matchesCategory && matchesMinPrice && matchesMaxPrice && matchesMinArea && matchesMaxArea;
            });

            const totalPages = Math.ceil(filteredProperties.length / itemsPerPage);
            const startIndex = (currentPage - 1) * itemsPerPage;
            const currentItems = filteredProperties.slice(startIndex, startIndex + itemsPerPage);

            if (filteredProperties.length === 0) {
              return (
                <div className="text-center py-20 bg-brand-surface rounded-[32px] border-2 border-dashed border-brand-border">
                  <p className="font-serif text-2xl text-brand-ink/20">Подходящих объектов не найдено.</p>
                </div>
              );
            }

            return (
              <div className="space-y-8">
                <div className="grid grid-cols-1 gap-4">
                  {currentItems.map((property) => (
                    <Card key={property.id} className="group border border-brand-border shadow-none hover:shadow-[0_0_20px_rgba(197,160,89,0.05)] transition-all rounded-[24px] overflow-hidden bg-brand-card">
                      <div className="flex flex-col md:flex-row">
                        <div className="w-full md:w-48 h-32 md:h-auto bg-brand-paper">
                          <img 
                            src={property.images[0] || 'https://images.unsplash.com/photo-1564013799919-ab600027ffc6?auto=format&fit=crop&q=80&w=400'} 
                            className="h-full w-full object-cover opacity-80 group-hover:opacity-100 transition-opacity" 
                            alt="" 
                          />
                        </div>
                        <CardContent className="flex-grow p-6 flex flex-col md:flex-row md:items-center justify-between gap-6">
                          <div>
                            <h3 className="font-serif text-xl font-bold mb-1 text-brand-ink">{property.title}</h3>
                            <p className="font-sans text-xs text-brand-ink/40 tracking-widest uppercase">{property.type} • {property.area} м²</p>
                          </div>
                          <div className="flex gap-2">
                            <Button 
                              variant="ghost" 
                              size="icon" 
                              onClick={() => openEditModal(property)}
                              className="h-10 w-10 text-brand-ink/20 hover:text-brand-gold hover:bg-brand-gold/10"
                            >
                               <Edit3 className="h-5 w-5" />
                            </Button>
                            <Button 
                              variant="ghost" 
                              size="icon" 
                              onClick={() => {
                                setPropertyToDelete(property.id);
                                setIsDeleteConfirmOpen(true);
                              }}
                              className="h-10 w-10 text-brand-ink/20 hover:text-red-500 hover:bg-red-500/10"
                            >
                               <Trash2 className="h-5 w-5" />
                            </Button>
                          </div>
                        </CardContent>
                      </div>
                    </Card>
                  ))}
                </div>

                {totalPages > 1 && (
                  <div className="flex items-center justify-center gap-2 mt-8">
                    <Button
                      variant="outline"
                      size="icon"
                      onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                      disabled={currentPage === 1}
                      className="rounded-xl border-brand-border text-brand-ink disabled:opacity-30 h-10 w-10 flex items-center justify-center"
                    >
                      <ChevronLeft className="h-4 w-4" />
                    </Button>
                    
                    <div className="flex items-center gap-1">
                      {Array.from({ length: totalPages }, (_, i) => i + 1).map((page) => (
                        <Button
                          key={page}
                          variant={currentPage === page ? "default" : "outline"}
                          size="sm"
                          onClick={() => setCurrentPage(page)}
                          className={`w-10 h-10 rounded-xl font-sans text-xs font-bold transition-all ${
                            currentPage === page 
                              ? "bg-brand-gold text-white border-none" 
                              : "border-brand-border text-brand-ink hover:bg-brand-gold/10 hover:border-brand-gold/30"
                          }`}
                        >
                          {page}
                        </Button>
                      ))}
                    </div>

                    <Button
                      variant="outline"
                      size="icon"
                      onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                      disabled={currentPage === totalPages}
                      className="rounded-xl border-brand-border text-brand-ink disabled:opacity-30 h-10 w-10 flex items-center justify-center"
                    >
                      <ChevronRight className="h-4 w-4" />
                    </Button>
                  </div>
                )}
              </div>
            );
          })() : (
            <div className="text-center py-20 bg-brand-surface rounded-[32px] border-2 border-dashed border-brand-border">
              <p className="font-serif text-2xl text-brand-ink/20">Список объектов пуст.</p>
            </div>
          )}
        </TabsContent>
      </Tabs>

      <Dialog open={isDeleteConfirmOpen} onOpenChange={setIsDeleteConfirmOpen}>
        <DialogContent className="max-w-md bg-brand-surface border-brand-border rounded-[32px] text-brand-ink">
          <DialogHeader>
            <DialogTitle className="font-serif text-3xl font-bold text-brand-ink">Удаление объекта</DialogTitle>
            <DialogDescription className="font-sans text-brand-ink/40">
              Вы уверены? Это действие нельзя отменить.
            </DialogDescription>
          </DialogHeader>
          <div className="flex gap-4 mt-8">
            <Button 
              variant="outline" 
              className="flex-1 rounded-2xl border-brand-border text-brand-ink hover:bg-brand-card/10"
              onClick={() => setIsDeleteConfirmOpen(false)}
            >
              Отмена
            </Button>
            <Button 
              className="flex-1 bg-red-600 hover:bg-red-700 text-white rounded-2xl border-none"
              onClick={() => {
                if (propertyToDelete) {
                  handleDeleteProperty(propertyToDelete);
                  setIsDeleteConfirmOpen(false);
                }
              }}
            >
              Удалить
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={isNewsDeleteConfirmOpen} onOpenChange={setIsNewsDeleteConfirmOpen}>
        <DialogContent className="max-w-md bg-brand-surface border-brand-border rounded-[32px] text-brand-ink">
          <DialogHeader>
            <DialogTitle className="font-serif text-3xl font-bold text-brand-ink">Удаление новости</DialogTitle>
            <DialogDescription className="font-sans text-brand-ink/40">
              Вы уверены? Эта новость будет удалена навсегда.
            </DialogDescription>
          </DialogHeader>
          <div className="flex gap-4 mt-8">
            <Button 
              variant="outline" 
              className="flex-1 rounded-2xl border-brand-border text-brand-ink hover:bg-brand-card/10"
              onClick={() => setIsNewsDeleteConfirmOpen(false)}
            >
              Отмена
            </Button>
            <Button 
              className="flex-1 bg-red-600 hover:bg-red-700 text-white rounded-2xl border-none"
              onClick={() => {
                if (newsToDelete) {
                  handleDeleteNews(newsToDelete);
                  setIsNewsDeleteConfirmOpen(false);
                }
              }}
            >
              Удалить
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
