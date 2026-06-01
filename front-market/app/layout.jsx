import "./styles/style.scss";
import "@uploadthing/react/styles.css";
import SiteHeader from "./components/SiteHeader";
import SiteFooter from "./components/SiteFooter";
import { CartProvider } from "./lib/CartContext";
import { AuthProvider } from "./lib/AuthContext";
import { ProductsProvider } from "./lib/ProductsContext";
import { RealtimeProvider } from "./lib/RealtimeContext";
import { FeedbackProvider } from "./lib/FeedbackContext";

export const metadata = {
  title: "Гаджетариум",
  description: "Магазин цифровых устройств - яркие гаджеты на любой вкус",
};

export default function RootLayout({ children }) {
  return (
    <html lang="ru">
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin=""
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Manrope:wght@400;500;600;700;800&display=swap"
          rel="stylesheet"
        />
      </head>
      <body style={{ fontFamily: "Manrope, system-ui, sans-serif", background: "#F4F5F9", margin: 0 }}>
        <FeedbackProvider>
          <AuthProvider>
            <RealtimeProvider>
              <ProductsProvider>
                <CartProvider>
                  <SiteHeader />
                  {children}
                  <SiteFooter />
                </CartProvider>
              </ProductsProvider>
            </RealtimeProvider>
          </AuthProvider>
        </FeedbackProvider>
      </body>
    </html>
  );
}
