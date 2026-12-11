import { Prisma } from "@prisma/client";

export type WishlistItem = {
  productId: string;
  slug: string;
  nameUk: string;
  nameRu: string;
  price: number;
  oldPrice?: number | null;
  image: string;
  brand: string | null;
  stock: number;
};
