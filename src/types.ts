/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type PropertyCategory = 'new' | 'secondary' | 'land' | 'commercial';

export interface PropertyFile {
  name: string;
  url: string;
  type: string;
}

export interface PropertyLocation {
  lat: number;
  lng: number;
}

export interface Property {
  id: string;
  title: string;
  description: string;
  category: PropertyCategory;
  price: number;
  currency: string;
  images: string[];
  features: string[];
  address: string;
  location?: PropertyLocation;
  area: number;
  rooms?: number;
  type: string;
  uploadedFiles: PropertyFile[];
  floorPlanUrl?: string;
  createdAt: any;
  updatedAt: any;
  isNewOffer: boolean;
}

export interface News {
  id: string;
  title: string;
  content: string;
  image?: string;
  createdAt: any;
}
