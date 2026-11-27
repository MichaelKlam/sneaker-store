import { z } from "zod";

export const checkoutItemSchema = z.object({
  productId: z.string(),
  size: z.string(),
  quantity: z.number().int().min(1),
  price: z.number().positive(), // цена с клиента (будет перезаписана ценой из БД)
  nameUk: z.string(),
  nameRu: z.string(),
});

export const checkoutBodySchema = z.object({
  customerName: z.string().min(1),
  customerEmail: z.string().email(),
  customerPhone: z.string().min(1),
  customerComment: z.string().optional(),
  shippingCity: z.string().optional(),
  shippingAddress: z.string().optional(),
  shippingMethod: z.enum(["nova_poshta", "ukrposhta", "self"]).optional(),
  locale: z.string().default("uk"),
  items: z.array(checkoutItemSchema).min(1),
});

export type CheckoutItemInput = z.infer<typeof checkoutItemSchema>;
export type CheckoutBodyInput = z.infer<typeof checkoutBodySchema>;