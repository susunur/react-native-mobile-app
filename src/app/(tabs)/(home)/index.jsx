import ProductCard from "@/components/ProductCard";
import { useAuth } from "@/context/AuthContext";
import { supabase } from "@/lib/supabase";
import { useRouter } from "expo-router";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

export default function HomeScreen() {
  const router = useRouter();
  const { user } = useAuth();
  const [featured, setFeatured] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchFeaturedProducts();
  }, []);

  const fetchFeaturedProducts = async () => {
    const { data, error } = await supabase
      .from("products")
      .select("*")
      .limit(5);

    if (!error && data) {
      setFeatured(data);
    }
    setLoading(false);
  };

  return (
    <View style={styles.container}>
      <FlatList
        data={featured}
        keyExtractor={(item) => item.id.toString()}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        ListHeaderComponent={
          <View style={styles.header}>
            {/* Karşılama & Oturum Kartı */}
            <View style={styles.authBanner}>
              <View style={{ flex: 1 }}>
                <Text style={styles.welcomeTitle}>
                  {user ? "Hoş Geldin! 👋" : "ChefBox'a Hoş Geldin"}
                </Text>
                <Text style={styles.welcomeSub} numberOfLines={1}>
                  {user
                    ? user.user_metadata?.full_name || user.email
                    : "Favori ve sepet için giriş yap"}
                </Text>
              </View>

              {!user && (
                <TouchableOpacity
                  style={styles.loginBtn}
                  onPress={() => router.push("/login")}
                >
                  <Text style={styles.loginText}>Giriş Yap</Text>
                </TouchableOpacity>
              )}
            </View>

            {/* Başlık & Tümünü Gör */}
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Öne Çıkan Lezzetler</Text>
              <TouchableOpacity
                onPress={() => router.push("/(tabs)/(products)")}
              >
                <Text style={styles.seeAll}>Tümünü Gör</Text>
              </TouchableOpacity>
            </View>
          </View>
        }
        renderItem={({ item }) => <ProductCard item={item} />}
        ListEmptyComponent={
          loading ? (
            <ActivityIndicator
              size="large"
              color="#EA580C"
              style={{ marginTop: 40 }}
            />
          ) : (
            <Text style={styles.emptyText}>Henüz ürün bulunmuyor.</Text>
          )
        }
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F9FAFB",
  },
  listContent: {
    padding: 16,
  },
  header: {
    marginBottom: 8,
  },
  authBanner: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    backgroundColor: "#1F2937",
    padding: 18,
    borderRadius: 16,
    marginBottom: 22,
  },
  welcomeTitle: {
    fontSize: 18,
    fontWeight: "800",
    color: "#FFFFFF",
    marginBottom: 2,
  },
  welcomeSub: {
    fontSize: 13,
    color: "#D1D5DB",
  },
  loginBtn: {
    backgroundColor: "#EA580C",
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 10,
    marginLeft: 12,
  },
  loginText: {
    color: "#FFFFFF",
    fontWeight: "700",
    fontSize: 13,
  },
  sectionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 14,
  },
  sectionTitle: {
    fontSize: 19,
    fontWeight: "800",
    color: "#1F2937",
  },
  seeAll: {
    fontSize: 14,
    fontWeight: "600",
    color: "#EA580C",
  },
  emptyText: {
    textAlign: "center",
    color: "#6B7280",
    marginTop: 40,
  },
});
