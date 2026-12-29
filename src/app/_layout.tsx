import { AuthProvider } from "@/context/AuthContext";
import { CartProvider } from "@/context/CartContext";
import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";

export default function RootLayout() {
  return (
    <AuthProvider>
      <CartProvider>
        <StatusBar style="dark" />
        <Stack
          screenOptions={{
            contentStyle: { backgroundColor: "#F9FAFB" },
            headerStyle: { backgroundColor: "#FFFFFF" },
            headerTintColor: "#1F2937",
            headerTitleStyle: { fontWeight: "700", fontSize: 18 },
            headerShadowVisible: false,
          }}
        >
          {/* Ana uygulama: Alt sekmelerin olduğu grup */}
          <Stack.Screen
            name="(tabs)"
            options={{
              headerShown: false,
            }}
          />

          {/* Ürün Detay Sayfası */}
          <Stack.Screen
            name="product/[id]"
            options={{
              title: "Ürün Detayı",
              headerBackTitle: "Geri",
            }}
          />

          {/* Giriş ve Kayıt Sayfaları */}
          <Stack.Screen
            name="login"
            options={{
              title: "Giriş Yap",
              presentation: "modal",
            }}
          />

          <Stack.Screen
            name="register"
            options={{
              title: "Kayıt Ol",
              presentation: "modal",
            }}
          />

          <Stack.Screen
            name="account"
            options={{
              title: "Hesabım",
              presentation: "modal",
            }}
          />
          <Stack.Screen
            name="orders"
            options={{
              title: "Siparişlerim",
              headerBackTitle: "Geri",
            }}
          />
        </Stack>
      </CartProvider>
    </AuthProvider>
  );
}
