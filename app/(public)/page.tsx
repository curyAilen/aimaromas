import type { Metadata } from "next";
import Link from "next/link";
import { Sparkles } from "lucide-react";
import { Catalog, ProductCard } from "@/components/features/tienda/Catalog";
import { InstallApp } from "@/components/features/tienda/InstallApp";
import {
    CATALOG_FIRST_PAGE,
    listCategories,
    listFeaturedProducts,
    listPublicProducts,
    type CatalogCategory,
    type CatalogProduct,
} from "@/lib/catalog";
import { getSiteUrl } from "@/lib/slug";

// El catálogo se arma en el servidor para que Google y WhatsApp vean los productos
export const dynamic = "force-dynamic";

const TITLE = "AIMA Aromas | Velas de soja, wax melts y jabones artesanales";
const DESCRIPTION =
    "Velas de soja, wax melts y jabones artesanales hechos a mano en Argentina. Elegí tus productos, armá tu pedido y enviálo por WhatsApp. Sin registro, sin vueltas.";

export const metadata: Metadata = {
    title: { absolute: TITLE },
    description: DESCRIPTION,
    alternates: { canonical: "/" },
    openGraph: {
        type: "website",
        url: "/",
        title: TITLE,
        description: DESCRIPTION,
        siteName: "AIMA Aromas",
        locale: "es_AR",
        images: [{ url: "/logo.png", width: 963, height: 962, alt: "AIMA Aromas" }],
    },
    twitter: {
        card: "summary_large_image",
        title: TITLE,
        description: DESCRIPTION,
        images: ["/logo.png"],
    },
};

export default async function HomePage() {
    let products: CatalogProduct[] = [];
    let total = 0;
    let categories: CatalogCategory[] = [];
    let failed = false;

    try {
        const [page, cats] = await Promise.all([
            listPublicProducts({ offset: 0, limit: CATALOG_FIRST_PAGE }),
            listCategories(),
        ]);
        products = page.products;
        total = page.total;
        categories = cats;
    } catch (error) {
        console.error("Error cargando el catálogo en el servidor:", error);
        failed = true;
    }

    // Si fallan los destacados, la portada sigue funcionando sin ellos
    const featured = await listFeaturedProducts().catch((error) => {
        console.error("Error cargando los destacados:", error);
        return [] as CatalogProduct[];
    });

    const siteUrl = getSiteUrl();
    const jsonLd = {
        "@context": "https://schema.org",
        "@type": "Store",
        name: "AIMA Aromas",
        description: DESCRIPTION,
        url: siteUrl,
        logo: `${siteUrl}/logo.png`,
        image: `${siteUrl}/logo.png`,
        areaServed: "AR",
    };

    return (
        <div className="max-w-6xl mx-auto px-4 py-4 md:py-8 space-y-6 md:space-y-8">
            <InstallApp dismissible />

            {/* Hero */}
            <div className="bg-gradient-soft rounded-3xl p-6 md:p-12 text-center">
                <div className="flex items-center justify-center gap-2 mb-3">
                    <Sparkles className="w-5 h-5 text-accent-pink" />
                    <span className="text-xs font-medium text-accent-pink uppercase tracking-wide">
                        Hecho a mano con amor
                    </span>
                </div>
                <h1 className="text-2xl md:text-4xl font-bold text-text-primary mb-3">
                    Velas y Jabones Artesanales
                </h1>
                <p className="text-sm md:text-base text-text-secondary max-w-xl mx-auto">
                    Elegí tus productos favoritos, armá tu pedido y enviálo por WhatsApp.
                    Sin registro, sin vueltas.
                </p>
            </div>

            {/* En el celular, las categorías llevan a la lista completa */}
            {categories.length > 0 && (
                <nav aria-label="Categorías" className="md:hidden grid grid-cols-2 gap-2">
                    {categories.map((cat) => (
                        <Link
                            key={cat.id_category}
                            href={`/productos?categoria=${cat.id_category}`}
                            className="min-h-14 px-4 py-3 rounded-2xl bg-white border border-gray-100 flex items-center text-sm font-semibold text-text-primary leading-tight active:scale-95 transition-transform"
                        >
                            {cat.name}
                        </Link>
                    ))}
                </nav>
            )}

            {featured.length > 0 && (
                <section aria-labelledby="destacados" className="space-y-4">
                    <h2 id="destacados" className="text-xl font-bold text-text-primary">
                        Destacados
                    </h2>
                    <div className="flex gap-4 overflow-x-auto snap-x -mx-4 px-4 pt-1 pb-4">
                        {featured.map((product, index) => (
                            <div
                                key={product.id_product}
                                className="snap-start scroll-ml-4 flex-none w-40 lg:w-auto lg:flex-1 lg:min-w-0 lg:max-w-[220px] flex *:w-full"
                            >
                                <ProductCard product={product} priority={index < 3} />
                            </div>
                        ))}
                    </div>
                </section>
            )}

            <Link
                href="/productos"
                className="md:hidden block w-full bg-gradient-main text-white rounded-full px-6 py-4 text-base font-semibold text-center active:scale-95 transition-transform"
            >
                Ver todos los productos
            </Link>

            <div className="hidden md:block">
                <Catalog
                    initialProducts={products}
                    initialTotal={total}
                    categories={categories}
                    initialFailed={failed}
                    eagerImages={false}
                />
            </div>

            <script
                type="application/ld+json"
                dangerouslySetInnerHTML={{
                    __html: JSON.stringify(jsonLd).replace(/</g, "\\u003c"),
                }}
            />
        </div>
    );
}
