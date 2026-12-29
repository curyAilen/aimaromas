import type { Metadata } from "next";
import { Catalog } from "@/components/features/tienda/Catalog";
import {
    CATALOG_FIRST_PAGE,
    listCategories,
    listPublicProducts,
    type CatalogCategory,
    type CatalogProduct,
} from "@/lib/catalog";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
    title: "Productos",
    description:
        "Todos los productos de AIMA Aromas: velas de soja, wax melts, jabones artesanales y accesorios.",
    alternates: { canonical: "/productos" },
};

interface Props {
    searchParams: Promise<{ categoria?: string | string[] }>;
}

// /productos?categoria=8 abre la lista ya filtrada
export default async function ProductosPage({ searchParams }: Props) {
    const { categoria } = await searchParams;
    const requested = Number(categoria);

    let products: CatalogProduct[] = [];
    let total = 0;
    let categories: CatalogCategory[] = [];
    let categoryId: number | null = null;
    let failed = false;

    try {
        categories = await listCategories();
        categoryId = categories.find((c) => c.id_category === requested)?.id_category ?? null;
        const page = await listPublicProducts({ categoryId, offset: 0, limit: CATALOG_FIRST_PAGE });
        products = page.products;
        total = page.total;
    } catch (error) {
        console.error("Error cargando los productos en el servidor:", error);
        failed = true;
    }

    return (
        <div className="max-w-6xl mx-auto px-4 py-4 md:py-8 space-y-4 md:space-y-8">
            <h1 className="text-2xl md:text-3xl font-bold text-text-primary">Productos</h1>
            <Catalog
                key={categoryId ?? "todos"}
                initialProducts={products}
                initialTotal={total}
                categories={categories}
                initialCategory={categoryId}
                initialFailed={failed}
                stickySearch
            />
        </div>
    );
}
