import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { isAdminAuthenticated } from "@/lib/admin-auth";

// GET /api/admin/products — список товаров
export async function GET(request: NextRequest) {
  try {
    const isAuth = await isAdminAuthenticated();
    if (!isAuth) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { searchParams } = new URL(request.url);
    const page = parseInt(searchParams.get("page") || "1", 10);
    const limit = parseInt(searchParams.get("limit") || "20", 10);
    const search = searchParams.get("search") || "";
    const categoryId = searchParams.get("categoryId") || undefined;
    const isActive = searchParams.get("isActive");

    const where: any = {};
    if (search) {
      where.OR = [
        { nameUk: { contains: search, mode: "insensitive" } },
        { nameRu: { contains: search, mode: "insensitive" } },
        { slug: { contains: search, mode: "insensitive" } },
      ];
    }
    if (categoryId) where.categoryId = categoryId;
    if (isActive !== null) where.isActive = isActive === "true";

    const [products, total] = await Promise.all([
      prisma.product.findMany({
        where,
        include: { category: true },
        orderBy: [{ isFeatured: "desc" }, { createdAt: "desc" }],
        skip: (page - 1) * limit,
        take: limit,
      }),
      prisma.product.count({ where }),
    ]);

    return NextResponse.json({
      products,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    });
  } catch (error) {
    console.error("Get products error:", error);
    return NextResponse.json({ error: "Ошибка при получении товаров" }, { status: 500 });
  }
}

// POST /api/admin/products — создание товара
// Функция для транслитерации кириллицы в латиницу и генерации безопасного slug
function generateSlug(text: string): string {
  const ukrMap: { [key: string]: string } = {
    а: "a", б: "b", в: "v", г: "h", ґ: "g", д: "d", е: "e", є: "ye", ж: "zh",
    з: "z", и: "y", і: "i", ї: "yi", й: "y", к: "k", л: "l", м: "m", н: "n",
    о: "o", п: "p", р: "r", с: "s", т: "t", у: "u", ф: "f", х: "kh", ц: "ts",
    ч: "ch", ш: "sh", щ: "shch", ю: "yu", я: "ya", ъ: "", ь: "", э: "e", ы: "y",
    ё: "yo"
  };

  return text
    .toLowerCase()
    .split("")
    .map((char) => ukrMap[char] || char)
    .join("")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/-+/g, "-")
    .replace(/^-|-$/g, "");
}

export async function POST(request: NextRequest) {
  try {
    const isAuth = await isAdminAuthenticated();
    if (!isAuth) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const {
      nameUk,
      nameRu,
      descriptionUk,
      descriptionRu,
      price,
      oldPrice,
      brand,
      colorUk,
      colorRu,
      sizes,
      images,
      stock,
      isActive,
      isFeatured,
      categoryId,
    } = body;

    // Валидация обязательных полей
    if (!nameUk || !nameRu || !price || !categoryId) {
      return NextResponse.json(
        { error: "Заполните обязательные поля: nameUk, nameRu, price, categoryId" },
        { status: 400 }
      );
    }

    // Генерируем slug из названия с транслитерацией
    const baseSlug = generateSlug(nameUk) || "product";
    let slug = baseSlug;
    let counter = 1;
    while (await prisma.product.findUnique({ where: { slug } })) {
      slug = `${baseSlug}-${counter}`;
      counter++;
    }

    const product = await prisma.product.create({
      data: {
        slug,
        nameUk,
        nameRu,
        descriptionUk: descriptionUk || null,
        descriptionRu: descriptionRu || null,
        price: price,
        oldPrice: oldPrice || null,
        brand: brand || null,
        colorUk: colorUk || null,
        colorRu: colorRu || null,
        sizes: sizes || [],
        images: images || [],
        stock: stock || 0,
        isActive: isActive !== false,
        isFeatured: isFeatured === true,
        categoryId,
      },
      include: { category: true },
    });

    return NextResponse.json({ success: true, product });
  } catch (error) {
    console.error("Create product error:", error);
    return NextResponse.json({ error: "Ошибка при создании товара" }, { status: 500 });
  }
}
