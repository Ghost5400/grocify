import React from 'react';
import { ItemImage } from '@/components/ItemImage';
import { findCatalogEntry, getFoodName } from '@/data/catalog';

export function FoodIcon({ foodId, size }: { foodId: string; size: number }) {
  const name = getFoodName(foodId);
  const compartment = findCatalogEntry({ catalogId: foodId, name })?.compartment ?? 'veggies';
  return <ItemImage name={name} compartment={compartment} catalogId={foodId} size={size} />;
}
