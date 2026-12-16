import { AuthProvider } from "@/context/AuthContext";
import { Stack } from "expo-router";

export default function RootLayout() {
  return (
    <AuthProvider>
      <Stack
        screenOptions={{
          contentStyle: { backgroundColor: "#f5f5f5" },
          headerStyle: { backgroundColor: "#6200ee" },
          headerTintColor: "#ffffff",
          headerShadowVisible: false, // Header ile arama barı arasındaki gölge çizgisini kaldırır
        }}
      >
        <Stack.Screen
          name="index"
          options={{
            title: "Ana Sayfa",
          }}
        />

        <Stack.Screen
          name="newpage"
          options={{
            title: "Ürünler",
          }}
        />

        <Stack.Screen
          name="login"
          options={{
            title: "Giriş Yap",
          }}
        />

        <Stack.Screen
          name="register"
          options={{
            title: "Kayıt Ol",
          }}
        />
      </Stack>
    </AuthProvider>
  );
}
