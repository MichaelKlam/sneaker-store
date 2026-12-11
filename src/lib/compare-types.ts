import { Prisma } from "@prisma/client";

export type CompareItem = {
  productId: string;
  slug: string;
  nameUk: string;
  nameRu: string;
  price: number;
  oldPrice?: number | null;
  image: string;
  brand: string | null;
  sizes: string[];
  colorUk?: string | null;
  colorRu?: string | null;
  stock: number;
  descriptionUk?: string | null;
  descriptionRu?: string | null;
};
