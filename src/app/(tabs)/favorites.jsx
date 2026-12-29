import CustomModal from "@/components/CustomModal";
import { useAuth } from "@/context/AuthContext";
import { supabase } from "@/lib/supabase";
import { Ionicons } from "@expo/vector-icons";
import { useFocusEffect, useRouter } from "expo-router";
import { useCallback, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  Image,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

export default function FavoritesScreen() {
  const { user } = useAuth();
  const router = useRouter();

  const [favorites, setFavorites] = useState([]);
  const [loading, setLoading] = useState(true);
  const [modal, setModal] = useState({
    visible: false,
    title: "",
    message: "",
    type: "info",
  });

  const closeModal = () => setModal((prev) => ({ ...prev, visible: false }));

  const fetchFavorites = async () => {
    if (!user) {
      setFavorites([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    const { data, error } = await supabase
      .from("favorites")
      .select("id, product_id, product_name, image")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false });

    if (error) {
      console.log("FAVORILERI CEKME HATASI:", error);
      setModal({
        visible: true,
        type: "error",
        title: "Hata",
        message: error.message || "Favoriler yüklenirken bir sorun oluştu.",
      });
    } else {
      setFavorites(data || []);
    }
    setLoading(false);
  };

  // Sekmeye her geçişte listeyi güncelle
  useFocusEffect(
    useCallback(() => {
      fetchFavorites();
    }, [user]),
  );

  const handleRemoveFavorite = async (favId) => {
    const { error } = await supabase
      .from("favorites")
      .delete()
      .eq("id", favId)
      .eq("user_id", user.id);

    if (!error) {
      setFavorites((prev) => prev.filter((item) => item.id !== favId));
    } else {
      setModal({
        visible: true,
        type: "error",
        title: "Hata",
        message: "Favori kaldırılırken bir sorun oluştu.",
      });
    }
  };

  if (!user) {
    return (
      <View style={styles.center}>
        <Ionicons name="heart-outline" size={64} color="#D1D5DB" />
        <Text style={styles.emptyTitle}>Giriş Yapmalısınız</Text>
        <Text style={styles.emptySub}>
          Favorilerinizi görmek için hesabınıza giriş yapın.
        </Text>
        <TouchableOpacity
          style={styles.loginBtn}
          onPress={() => router.push("/login")}
        >
          <Text style={styles.loginBtnText}>Giriş Yap</Text>
        </TouchableOpacity>
      </View>
    );
  }

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#EA580C" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={favorites}
        keyExtractor={(item) => String(item.id)}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.emptyWrap}>
            <Ionicons name="heart-dislike-outline" size={56} color="#D1D5DB" />
            <Text style={styles.emptyTitle}>Henüz favoriniz yok</Text>
            <Text style={styles.emptySub}>
              Beğendiğiniz tarif ve ürünleri kalp ikonuna basarak buraya
              ekleyebilirsiniz.
            </Text>
          </View>
        }
        renderItem={({ item }) => (
          <TouchableOpacity
            style={styles.card}
            onPress={() => router.push(`/product/${item.product_id}`)}
            activeOpacity={0.85}
          >
            <Image
              source={{
                uri: item.image || "https://via.placeholder.com/150",
              }}
              style={styles.image}
            />
            <View style={styles.info}>
              <Text style={styles.name} numberOfLines={2}>
                {item.product_name || "Ürün"}
              </Text>
              <Text style={styles.subText}>Detayları gör →</Text>
            </View>
            <TouchableOpacity
              style={styles.removeBtn}
              onPress={() => handleRemoveFavorite(item.id)}
            >
              <Ionicons name="heart" size={24} color="#EF4444" />
            </TouchableOpacity>
          </TouchableOpacity>
        )}
      />

      <CustomModal
        visible={modal.visible}
        type={modal.type}
        title={modal.title}
        message={modal.message}
        confirmText="Tamam"
        onConfirm={closeModal}
        onCancel={closeModal}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F9FAFB" },
  center: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 24,
    backgroundColor: "#F9FAFB",
  },
  listContent: { padding: 16, flexGrow: 1 },
  emptyWrap: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingVertical: 80,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: "#1F2937",
    marginTop: 12,
  },
  emptySub: {
    fontSize: 14,
    color: "#6B7280",
    textAlign: "center",
    marginTop: 6,
    lineHeight: 20,
  },
  loginBtn: {
    marginTop: 18,
    backgroundColor: "#EA580C",
    paddingHorizontal: 24,
    paddingVertical: 12,
    borderRadius: 12,
  },
  loginBtnText: { color: "#FFFFFF", fontSize: 15, fontWeight: "700" },
  card: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    borderRadius: 14,
    padding: 12,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: "#F3F4F6",
    gap: 12,
  },
  image: {
    width: 72,
    height: 72,
    borderRadius: 10,
    backgroundColor: "#F3F4F6",
  },
  info: { flex: 1 },
  name: { fontSize: 16, fontWeight: "700", color: "#1F2937" },
  subText: { fontSize: 12, color: "#EA580C", fontWeight: "600", marginTop: 4 },
  removeBtn: {
    padding: 8,
    backgroundColor: "#FEF2F2",
    borderRadius: 20,
  },
});
