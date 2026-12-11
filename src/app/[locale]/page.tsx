import { getTranslations, setRequestLocale } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { prisma } from "@/lib/prisma";

type Props = {
  params: Promise<{ locale: string }>;
};

export default async function HomePage({ params }: Props) {
  const { locale } = await params;
  setRequestLocale(locale);

  const t = await getTranslations("Catalog");
  const tCommon = await getTranslations("Common");

  // Загружаем до 7 активных товаров с изображениями для витрины-коллажа
  const products = await prisma.product.findMany({
    where: {
      isActive: true,
      images: {
        isEmpty: false,
      },
    },
    take: 7,
    orderBy: { createdAt: "desc" },
  });

  // Расширенные стили и резкие углы для эффекта динамического разброса
  const scatterStyles = [
    // Индекс 0 — самая левая фотография (сдвинута влево и вверх к левому верхнему краю)
    "rotate-[-26deg] -translate-x-[110px] sm:-translate-x-[220px] -translate-y-24 sm:-translate-y-36 z-22",
    // Веерная группа в центре
    "rotate-[-14deg] -translate-x-8 sm:-translate-x-16 translate-y-3 z-10",
    "rotate-[2deg] translate-x-3 sm:translate-x-1 -translate-y-6 z-20",
    "rotate-[18deg] translate-x-14 sm:translate-x-20 translate-y-8 z-15",
    // Беспорядочно разбросанные по столу вокруг
    "rotate-[28deg] translate-x-36 sm:translate-x-56 -translate-y-16 z-25",
    "rotate-[-32deg] -translate-x-40 sm:-translate-x-64 translate-y-20 z-10",
    "rotate-[12deg] translate-x-56 sm:translate-x-88 translate-y-10 z-30",
  ];

  return (
    <div className="container mx-auto px-4 py-16 overflow-hidden">
      <div className="max-w-4xl mx-auto text-center space-y-8 mb-16">
        <h1 className="text-4xl md:text-6xl font-bold tracking-tight">
          {t("title")}
        </h1>

        <p className="text-lg text-gray-600 max-w-2xl mx-auto">
          {locale === "uk"
            ? "Ласкаво просимо до магазину якісних кросівок. Оберіть свою пару вже сьогодні."
            : "Добро пожаловать в магазин качественных кроссовок. Выберите свою пару уже сегодня."}
        </p>

        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
          <Link
            href="/products"
            className="inline-flex items-center justify-center px-8 py-3 bg-black text-white font-medium rounded-xl hover:bg-gray-800 transition-colors shadow-md"
          >
            {tCommon("catalog")}
          </Link>

          <Link
            href="/cart"
            className="inline-flex items-center justify-center w-[56px] h-[56px] p-1 bg-emerald-200 hover:bg-emerald-300 border-2 border-emerald-400 rounded-xl transition-colors shadow-md text-[#000000]"
            aria-label={tCommon("cart")}
            title={tCommon("cart")}
          >
            <span className="text-[36px] leading-none text-[#000000] font-black stroke-[3.5] drop-shadow-md">🛒</span>
          </Link>
        </div>
      </div>

      {/* Витрина-коллаж «веер + разбросанные фото» */}
      {products.length > 0 && (
        <div className="relative min-h-[480px] sm:min-h-[580px] w-full max-w-6xl mx-auto my-12 flex items-center justify-center px-4">
          <div className="relative w-full flex items-center justify-center">
            {products.map((product, index) => {
              const name = locale === "uk" ? product.nameUk : product.nameRu;
              const mainImage = product.images[0];
              const positionClass = scatterStyles[index % scatterStyles.length];

              return (
                <Link
                  key={product.id}
                  href={`/products/${product.slug}`}
                  className={`absolute group bg-white p-0.5 sm:p-1 rounded-xl border-2 border-white transition-all duration-300 hover:rotate-0 hover:-translate-y-3 hover:scale-110 hover:z-50 shadow-[0_20px_40px_-8px_rgba(15,23,42,0.45),0_8px_18px_-4px_rgba(15,23,42,0.28)] w-52 h-52 sm:w-64 sm:h-64 md:w-72 md:h-72 shrink-0 ${positionClass}`}
                >
                  <div className="relative w-full h-full bg-gray-100 rounded-lg overflow-hidden">
                    {mainImage ? (
                      <img
                        src={mainImage}
                        alt={name}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                    ) : (
                      <div className="absolute inset-0 flex items-center justify-center text-gray-400 text-sm">
                        <span className="text-6xl">👟</span>
                      </div>
                    )}
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
