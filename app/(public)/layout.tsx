import { CartProvider } from "@/lib/cart-context";
import { PublicHeader } from "@/components/layout/PublicHeader";
import { PublicFooter } from "@/components/layout/PublicFooter";
import { WhatsAppConfig } from "@/components/layout/WhatsAppConfig";

export default function PublicLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <CartProvider>
            <div className="min-h-screen bg-bg-main flex flex-col">
                <WhatsAppConfig />
                <PublicHeader />
                <main className="pb-12 flex-1">{children}</main>
                <PublicFooter />
            </div>
        </CartProvider>
    );
}