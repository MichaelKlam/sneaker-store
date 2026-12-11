import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

// Таблица соответствия неправильной раскладки клавиатуры (рус/укр -> латиница)
const KEYBOARD_LAYOUT_MAP: Record<string, string> = {
  // ЙЦУКЕН / ФЫВАПЛ (русский)
  'й': 'q', 'ц': 'w', 'у': 'e', 'к': 'r', 'е': 't', 'н': 'y', 'г': 'u', 'ш': 'i', 'щ': 'o', 'з': 'p', 'х': '[', 'ъ': ']',
  'ф': 'a', 'ы': 's', 'в': 'd', 'а': 'f', 'п': 'g', 'р': 'h', 'о': 'j', 'л': 'k', 'д': 'l', 'ж': ';', 'э': "'",
  'я': 'z', 'ч': 'x', 'с': 'c', 'м': 'v', 'и': 'b', 'т': 'n', 'ь': 'm', 'б': ',', 'ю': '.',
  // ЙЦУКЕН / ГІФОЛ (украинский)
  'ґ': 'g', 'є': '\'', 'ії': 'i', 'і': 's', 'ї': 'f',
};

function normalizeQuery(rawQuery: string): string {
  let cleaned = rawQuery.trim().toLowerCase();
  
  // Транслитерация раскладки клавиатуры при необходимости (например "тшлу" -> "nike")
  let transliterated = "";
  for (const char of cleaned) {
    transliterated += KEYBOARD_LAYOUT_MAP[char] || char;
  }

  return transliterated;
}

export async function GET(request: NextRequest) {
  try {
    const { searchParams } = new URL(request.url);
    const q = searchParams.get("q") || "";

    if (!q || q.trim().length === 0) {
      return NextResponse.json({ products: [] });
    }

    const normalized = normalizeQuery(q);
    const terms = normalized.split(/\s+/).filter(Boolean);

    // Достаем активные товары для интеллектуального поиска
    const products = await prisma.product.findMany({
      where: {
        isActive: true,
      },
      select: {
        id: true,
        slug: true,
        nameUk: true,
        nameRu: true,
        price: true,
        oldPrice: true,
        images: true,
        brand: true,
        descriptionUk: true,
        descriptionRu: true,
        colorUk: true,
        colorRu: true,
        stock: true,
      },
      take: 50,
    });

    // Ренжирование (скоринг) результатов с учетом опечаток и раскладки
    const scoredProducts = products.map((product) => {
      let score = 0;
      const nameUk = product.nameUk.toLowerCase();
      const nameRu = product.nameRu.toLowerCase();
      const brand = (product.brand || "").toLowerCase();
      const slug = product.slug.toLowerCase();
      const descUk = (product.descriptionUk || "").toLowerCase();
      const descRu = (product.descriptionRu || "").toLowerCase();
      const colorUk = (product.colorUk || "").toLowerCase();
      const colorRu = (product.colorRu || "").toLowerCase();

      // Точное совпадение или вхождение целиком
      if (nameUk.includes(normalized) || nameRu.includes(normalized)) score += 10;
      if (brand.includes(normalized)) score += 8;
      if (slug.includes(normalized)) score += 6;
      if (colorUk.includes(normalized) || colorRu.includes(normalized)) score += 4;
      if (descUk.includes(normalized) || descRu.includes(normalized)) score += 2;

      // Поиск по отдельным словам (термам)
      for (const term of terms) {
        if (nameUk.includes(term) || nameRu.includes(term)) score += 5;
        if (brand.includes(term)) score += 4;
        if (slug.includes(term)) score += 3;
        if (colorUk.includes(term) || colorRu.includes(term)) score += 2;
        if (descUk.includes(term) || descRu.includes(term)) score += 1;
      }

      return { product, score };
    });

    // Фильтруем те, у которых score > 0, и сортируем по релевантности
    const matched = scoredProducts
      .filter((item) => item.score > 0)
      .sort((a, b) => b.score - a.score)
      .slice(0, 8)
      .map((item) => ({
        ...item.product,
        price: Number(item.product.price),
        oldPrice: item.product.oldPrice ? Number(item.product.oldPrice) : null,
      }));

    return NextResponse.json({ products: matched });
  } catch (error) {
    console.error("Search API error:", error);
    return NextResponse.json({ error: "Internal Search Error" }, { status: 500 });
  }
}
