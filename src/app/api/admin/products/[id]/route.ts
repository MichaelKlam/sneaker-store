import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { isAdminAuthenticated } from "@/lib/admin-auth";

// DELETE /api/admin/products/[id] — удаление товара
export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const isAuth = await isAdminAuthenticated();
    if (!isAuth) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;

    // Проверяем существование товара
    const product = await prisma.product.findUnique({ where: { id } });
    if (!product) {
      return NextResponse.json({ error: "Товар не найден" }, { status: 404 });
    }

    // Удаляем товар (каскадно удалятся связанные OrderItem)
    await prisma.product.delete({ where: { id } });

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error("Delete product error:", error);
    return NextResponse.json({ error: "Ошибка при удалении товара" }, { status: 500 });
  }
}

// GET /api/admin/products/[id] — получение одного товара
export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const isAuth = await isAdminAuthenticated();
    if (!isAuth) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;
    const product = await prisma.product.findUnique({
      where: { id },
      include: { category: true },
    });

    if (!product) {
      return NextResponse.json({ error: "Товар не найден" }, { status: 404 });
    }

    return NextResponse.json({ product });
  } catch (error) {
    console.error("Get product error:", error);
    return NextResponse.json({ error: "Ошибка при получении товара" }, { status: 500 });
  }
}

// PUT /api/admin/products/[id] — обновление товара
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

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const isAuth = await isAdminAuthenticated();
    if (!isAuth) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const { id } = await params;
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

    // Проверяем существование товара
    const existing = await prisma.product.findUnique({ where: { id } });
    if (!existing) {
      return NextResponse.json({ error: "Товар не найден" }, { status: 404 });
    }

    // Если меняется название — проверяем/генерируем slug с транслитерацией
    let slug = existing.slug;
    if (nameUk && nameUk !== existing.nameUk) {
      const baseSlug = generateSlug(nameUk) || "product";
      let counter = 1;
      slug = baseSlug;
      while (await prisma.product.findUnique({ where: { slug } })) {
        slug = `${baseSlug}-${counter}`;
        counter++;
      }
    }

    const product = await prisma.product.update({
      where: { id },
      data: {
        slug,
        nameUk: nameUk ?? existing.nameUk,
        nameRu: nameRu ?? existing.nameRu,
        descriptionUk: descriptionUk ?? existing.descriptionUk,
        descriptionRu: descriptionRu ?? existing.descriptionRu,
        price: price ?? existing.price,
        oldPrice: oldPrice ?? existing.oldPrice,
        brand: brand ?? existing.brand,
        colorUk: colorUk ?? existing.colorUk,
        colorRu: colorRu ?? existing.colorRu,
        sizes: sizes ?? existing.sizes,
        images: images ?? existing.images,
        stock: stock ?? existing.stock,
        isActive: isActive ?? existing.isActive,
        isFeatured: isFeatured ?? existing.isFeatured,
        categoryId: categoryId ?? existing.categoryId,
      },
      include: { category: true },
    });

    return NextResponse.json({ success: true, product });
  } catch (error) {
    console.error("Update product error:", error);
    return NextResponse.json({ error: "Ошибка при обновлении товара" }, { status: 500 });
  }
}
