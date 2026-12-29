import { useCart } from "@/context/CartContext";
import { Ionicons } from "@expo/vector-icons";
import { Tabs, useRouter } from "expo-router";
import { TouchableOpacity } from "react-native";

export default function TabLayout() {
  const router = useRouter();
  const { cartCount } = useCart();

  return (
    <Tabs
      screenOptions={{
        tabBarShowLabel: false,
        tabBarActiveTintColor: "#EA580C",
        tabBarInactiveTintColor: "#9CA3AF",
        tabBarStyle: {
          backgroundColor: "#FFFFFF",
          borderTopWidth: 1,
          borderTopColor: "#E5E7EB",
          height: 60,
          paddingBottom: 6,
          paddingTop: 6,
        },
        headerStyle: {
          backgroundColor: "#FFFFFF",
          borderBottomWidth: 1,
          borderBottomColor: "#F3F4F6",
        },
        headerTitleStyle: {
          fontWeight: "800",
          fontSize: 20,
          color: "#1F2937",
        },
        headerShadowVisible: false,
        // Hesap ikonu artık tüm 4 sekmede sabit görünecek
        headerRight: () => (
          <TouchableOpacity
            onPress={() => router.push("/account" as any)}
            style={{ marginRight: 16 }}
            activeOpacity={0.7}
          >
            <Ionicons name="person-circle-outline" size={30} color="#1F2937" />
          </TouchableOpacity>
        ),
      }}
    >
      <Tabs.Screen
        name="(home)"
        options={{
          title: "Ana Sayfa",
          headerTitle: "ChefBox",
          headerTitleStyle: {
            fontWeight: "900",
            fontSize: 22,
            color: "#EA580C",
          },
          tabBarIcon: ({ color, focused }) => (
            <Ionicons
              name={focused ? "home" : "home-outline"}
              size={24}
              color={color}
            />
          ),
        }}
      />

      <Tabs.Screen
        name="(products)"
        options={{
          title: "Ürünler",
          headerTitle: "Tüm Ürünler",
          tabBarIcon: ({ color, focused }) => (
            <Ionicons
              name={focused ? "grid" : "grid-outline"}
              size={24}
              color={color}
            />
          ),
        }}
      />

      <Tabs.Screen
        name="favorites"
        options={{
          title: "Favoriler",
          headerTitle: "Favorilerim",
          tabBarIcon: ({ color, focused }) => (
            <Ionicons
              name={focused ? "heart" : "heart-outline"}
              size={24}
              color={color}
            />
          ),
        }}
      />

      <Tabs.Screen
        name="cart"
        options={{
          title: "Sepet",
          headerTitle: "Sepetim",
          tabBarBadge: cartCount > 0 ? cartCount : undefined,
          tabBarBadgeStyle: {
            backgroundColor: "#EA580C",
            color: "#FFFFFF",
            fontSize: 11,
            fontWeight: "700",
          },
          tabBarIcon: ({ color, focused }) => (
            <Ionicons
              name={focused ? "cart" : "cart-outline"}
              size={24}
              color={color}
            />
          ),
        }}
      />
    </Tabs>
  );
}
