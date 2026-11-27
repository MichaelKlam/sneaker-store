import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { createPaymentFormData } from "@/lib/wayforpay";
import { Prisma } from "@prisma/client";
import { z } from "zod";
import { checkoutBodySchema, checkoutItemSchema } from "@/lib/validations/checkout";

type CheckoutBody = z.infer<typeof checkoutBodySchema>;
type CheckoutItem = z.infer<typeof checkoutItemSchema>;

export async function POST(request: NextRequest) {
  try {
    const body: CheckoutBody = await request.json();

    // Валидация через Zod
    const validation = checkoutBodySchema.safeParse(body);
    if (!validation.success) {
      return NextResponse.json(
        { error: "Неверные данные формы", details: validation.error.format() },
        { status: 400 }
      );
    }

    const { customerName, customerEmail, customerPhone, locale, items: rawItems, shippingCity, shippingAddress, shippingMethod } = validation.data;

    // Преобразуем items в тип CheckoutItem и собираем productId
    const items = rawItems.map((item): CheckoutItem => checkoutItemSchema.parse(item));

    const productIds = items.map((item) => item.productId);

    // Находим все товары в БД за один запрос
    const products = await prisma.product.findMany({
      where: {
        id: { in: productIds },
        isActive: true,
      },
    });

    // Создаем словарь productId -> product
    const productMap = new Map(products.map((p) => [p.id, p]));

    // Проверяем каждый товар
    for (const item of items) {
      const product = productMap.get(item.productId);
      if (!product) {
        return NextResponse.json(
          { error: `Товар с ID ${item.productId} не найден` },
          { status: 400 }
        );
      }
      if (!product.isActive) {
        return NextResponse.json(
          { error: `Товар "${product.nameUk}" (${product.nameRu}) не активен` },
          { status: 400 }
        );
      }
      if (!product.sizes.includes(item.size)) {
        return NextResponse.json(
          { error: `Размер "${item.size}" недоступен для товара "${product.nameUk}"` },
          { status: 400 }
        );
      }
      if (product.stock < item.quantity) {
        return NextResponse.json(
          { error: `Недостаточно товара на складе для "${product.nameUk}" (в наличии: ${product.stock}, требуется: ${item.quantity})` },
          { status: 400 }
        );
      }
    }

    // Вычисляем суммы на основе цен из БД
    const subtotal = items.reduce((sum, item) => {
      const product = productMap.get(item.productId)!;
      return sum + Number(product.price) * item.quantity;
    }, 0);

    const shippingCost = 0; // пока бесплатно / рассчитывается отдельно
    const total = subtotal + shippingCost;

    // Генерируем номер заказа
    const orderNumber = `ORD-${Date.now()}-${Math.floor(Math.random() * 1000)}`;

    // Создаем заказ в базе (используем данные из БД, а не с клиента)
    const order = await prisma.order.create({
      data: {
        orderNumber,
        customerName,
        customerEmail,
        customerPhone,
        customerComment: validation.data.customerComment || null,
        shippingCity: shippingCity || null,
        shippingAddress: shippingAddress || null,
        shippingMethod: shippingMethod || "nova_poshta",
        status: "PENDING",
        paymentStatus: "PENDING",
        paymentMethod: "wayforpay",
        subtotal: new Prisma.Decimal(subtotal),
        shippingCost: new Prisma.Decimal(shippingCost),
        total: new Prisma.Decimal(total),
        items: {
          create: items.map((item) => {
            const product = productMap.get(item.productId)!;
            return {
              productId: item.productId,
              productName: locale === "uk" ? product.nameUk : product.nameRu,
              size: item.size,
              quantity: item.quantity,
              price: new Prisma.Decimal(Number(product.price)),
            };
          }),
        },
      },
      include: {
        items: true,
      },
    });

    // Формируем данные для WayForPay (используем цены из БД)
    const baseUrl = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

    const paymentData = createPaymentFormData({
      orderReference: order.orderNumber,
      orderDate: Math.floor(Date.now() / 1000),
      amount: total,
      currency: "UAH",
      products: items.map((item) => {
        const product = productMap.get(item.productId)!;
        return {
          name: locale === "uk" ? product.nameUk : product.nameRu,
          count: item.quantity,
          price: Number(product.price),
        };
      }),
      clientFirstName: customerName.split(" ")[0] || customerName,
      clientLastName: customerName.split(" ").slice(1).join(" ") || "",
      clientEmail: customerEmail,
      clientPhone: customerPhone,
      language: locale === "uk" ? "UA" : "RU",
      serviceUrl: `${baseUrl}/api/wayforpay/webhook`,
      returnUrl: `${baseUrl}/${locale}/checkout/success?order=${order.orderNumber}`,
    });

    return NextResponse.json({
      success: true,
      orderId: order.id,
      orderNumber: order.orderNumber,
      paymentData,
    });
  } catch (error) {
    console.error("Checkout error:", error);
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: "Неверные данные формы", details: error.format() },
        { status: 400 }
      );
    }
    return NextResponse.json(
      { error: "Ошибка при создании заказа" },
      { status: 500 }
    );
  }
}
