import { Box, Gift, Layers, Mail, Scissors, ShoppingBag } from 'lucide-react'
import type { LucideIcon } from 'lucide-react'
import type { CategoryIcon } from '../data/categories'

export const categoryIconMap: Record<CategoryIcon, LucideIcon> = {
  mail: Mail,
  box: Box,
  gift: Gift,
  bag: ShoppingBag,
  layers: Layers,
  tape: Scissors,
}
