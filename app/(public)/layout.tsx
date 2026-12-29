import { CartProvider } from "@/lib/cart-context";
import { PublicHeader } from "@/components/layout/PublicHeader";
import { PublicFooter } from "@/components/layout/PublicFooter";
import { WithdrawalBar } from "@/components/layout/WithdrawalBar";
import { TabBar } from "@/components/layout/TabBar";
import { NavigationMemory } from "@/components/layout/BackToShop";
import { ServiceWorker } from "@/components/layout/ServiceWorker";
import { WhatsAppConfig } from "@/components/layout/WhatsAppConfig";

export default function PublicLayout({
    children,
}: {
    children: React.ReactNode;
}) {
    return (
        <CartProvider>
            <div className="tienda min-h-screen bg-bg-main flex flex-col">
                <ServiceWorker />
                <NavigationMemory />
                <WhatsAppConfig />
                <WithdrawalBar />
                <PublicHeader />
                <main className="pb-6 md:pb-12 flex-1">{children}</main>
                <PublicFooter />
                <TabBar />
            </div>
        </CartProvider>
    );
}