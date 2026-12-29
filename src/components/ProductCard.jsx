import CustomModal from "@/components/CustomModal";
import { useAuth } from "@/context/AuthContext";
import { useCart } from "@/context/CartContext";
import { supabase } from "@/lib/supabase";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Image,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

export default function ProductCard({ item }) {
  const router = useRouter();
  const { user } = useAuth();
  const [isFavorite, setIsFavorite] = useState(false);
  const [cartLoading, setCartLoading] = useState(false);
  const [modal, setModal] = useState({
    visible: false,
    title: "",
    message: "",
    type: "info",
    confirmText: "Tamam",
    cancelText: null,
    onConfirm: null,
  });

  const closeModal = () => setModal((prev) => ({ ...prev, visible: false }));
  const { refreshCartCount } = useCart();

  useEffect(() => {
    let isMounted = true;
    const checkFavorite = async () => {
      if (!user) {
        if (isMounted) setIsFavorite(false);
        return;
      }
      const { data } = await supabase
        .from("favorites")
        .select("id")
        .eq("user_id", user.id)
        .eq("product_id", String(item.id))
        .maybeSingle();

      if (isMounted) setIsFavorite(!!data);
    };

    checkFavorite();
    return () => {
      isMounted = false;
    };
  }, [user, item.id]);

  const handleToggleFavorite = async () => {
    if (!user) {
      setModal({
        visible: true,
        type: "auth",
        title: "Giriş Gerekli",
        message: "Favorilere ürün eklemek için önce giriş yapmalısınız.",
        confirmText: "Giriş Yap",
        cancelText: "Vazgeç",
        onConfirm: () => {
          closeModal();
          router.push("/login");
        },
      });
      return;
    }

    const prevState = isFavorite;
    setIsFavorite(!prevState);

    if (prevState) {
      const { error } = await supabase
        .from("favorites")
        .delete()
        .eq("user_id", user.id)
        .eq("product_id", String(item.id));
      if (error) setIsFavorite(prevState);
    } else {
      const { error } = await supabase.from("favorites").insert({
        user_id: user.id,
        product_id: String(item.id),
        product_name: item.isim,
        image: item.image || null,
      });
      if (error) {
        console.log("FAVORI EKLEME HATASI:", error);
        setIsFavorite(prevState);
        setModal({
          visible: true,
          type: "error",
          title: "Hata",
          message: error.message || "Favorilere eklenirken bir sorun oluştu.",
          confirmText: "Tamam",
          cancelText: null,
          onConfirm: closeModal,
        });
      }
    }
  };

  const handleAddToCart = async () => {
    if (!user) {
      setModal({
        visible: true,
        type: "auth",
        title: "Giriş Gerekli",
        message: "Sepete ürün eklemek için önce giriş yapmalısınız.",
        confirmText: "Giriş Yap",
        cancelText: "Vazgeç",
        onConfirm: () => {
          closeModal();
          router.push("/login");
        },
      });
      return;
    }

    setCartLoading(true);
    const { data: existing } = await supabase
      .from("cart_items")
      .select("id, quantity")
      .eq("user_id", user.id)
      .eq("product_id", item.id)
      .maybeSingle();

    let error;
    if (existing) {
      const res = await supabase
        .from("cart_items")
        .update({ quantity: existing.quantity + 1 })
        .eq("id", existing.id);
      error = res.error;
    } else {
      const res = await supabase.from("cart_items").insert({
        user_id: user.id,
        product_id: item.id,
        quantity: 1,
      });
      error = res.error;
    }
    setCartLoading(false);

    if (error) {
      setModal({
        visible: true,
        type: "error",
        title: "Hata",
        message: "Sepete eklenirken bir sorun oluştu.",
        confirmText: "Tamam",
        cancelText: null,
        onConfirm: closeModal,
      });
    } else {
      refreshCartCount();
      setModal({
        visible: true,
        type: "success",
        title: "Sepete Eklendi",
        message: `${item.isim} sepetinize eklendi!`,
        confirmText: "Tamam",
        cancelText: null,
        onConfirm: closeModal,
      });
    }
  };

  return (
    <>
      <TouchableOpacity
        style={styles.card}
        onPress={() => router.push(`/product/${item.id}`)}
        activeOpacity={0.9}
      >
        <View style={styles.imageWrapper}>
          <Image
            source={{ uri: item.image || "https://via.placeholder.com/400" }}
            style={styles.image}
            resizeMode="cover"
          />

          <TouchableOpacity
            style={styles.favButton}
            onPress={handleToggleFavorite}
            activeOpacity={0.8}
          >
            <Ionicons
              name={isFavorite ? "heart" : "heart-outline"}
              size={20}
              color={isFavorite ? "#EF4444" : "#374151"}
            />
          </TouchableOpacity>

          {item.difficulty && (
            <View style={styles.difficultyBadge}>
              <Text style={styles.difficultyText}>{item.difficulty}</Text>
            </View>
          )}
        </View>

        <View style={styles.content}>
          <Text style={styles.cuisine}>{item.cuisine || "Genel"}</Text>

          <Text style={styles.title} numberOfLines={2}>
            {item.isim}
          </Text>

          <View style={styles.metaRow}>
            {item.prep_time_minutes != null && (
              <View style={styles.metaItem}>
                <Ionicons name="time-outline" size={14} color="#6B7280" />
                <Text style={styles.metaText}>{item.prep_time_minutes} dk</Text>
              </View>
            )}
            {item.calories_per_serving != null && (
              <View style={styles.metaItem}>
                <Ionicons name="flame-outline" size={14} color="#EA580C" />
                <Text style={styles.metaText}>
                  {item.calories_per_serving} kcal
                </Text>
              </View>
            )}
          </View>

          <View style={styles.bottomRow}>
            <Text style={styles.price}>
              {item.price != null ? `${Number(item.price).toFixed(2)} ₺` : "—"}
            </Text>

            <TouchableOpacity
              style={styles.addCartBtn}
              onPress={handleAddToCart}
              disabled={cartLoading}
              activeOpacity={0.85}
            >
              {cartLoading ? (
                <ActivityIndicator size="small" color="#FFFFFF" />
              ) : (
                <>
                  <Ionicons name="cart-outline" size={16} color="#FFFFFF" />
                  <Text style={styles.addCartText}>Sepete Ekle</Text>
                </>
              )}
            </TouchableOpacity>
          </View>
        </View>
      </TouchableOpacity>

      <CustomModal
        visible={modal.visible}
        type={modal.type}
        title={modal.title}
        message={modal.message}
        confirmText={modal.confirmText}
        cancelText={modal.cancelText}
        onConfirm={modal.onConfirm}
        onCancel={closeModal}
      />
    </>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    marginBottom: 16,
    overflow: "hidden",
    borderWidth: 1,
    borderColor: "#F3F4F6",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.05,
    shadowRadius: 8,
    elevation: 2,
  },
  imageWrapper: {
    width: "100%",
    aspectRatio: 16 / 10,
    backgroundColor: "#F3F4F6",
    position: "relative",
  },
  image: {
    width: "100%",
    height: "100%",
  },
  favButton: {
    position: "absolute",
    top: 10,
    right: 10,
    backgroundColor: "rgba(255, 255, 255, 0.92)",
    width: 34,
    height: 34,
    borderRadius: 17,
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.12,
    shadowRadius: 4,
    elevation: 3,
  },
  difficultyBadge: {
    position: "absolute",
    top: 10,
    left: 10,
    backgroundColor: "rgba(255, 255, 255, 0.92)",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  difficultyText: {
    fontSize: 11,
    fontWeight: "700",
    color: "#EA580C",
  },
  content: {
    padding: 14,
  },
  cuisine: {
    fontSize: 11,
    fontWeight: "700",
    color: "#EA580C",
    textTransform: "uppercase",
    marginBottom: 3,
  },
  title: {
    fontSize: 17,
    fontWeight: "700",
    color: "#1F2937",
    marginBottom: 8,
  },
  metaRow: {
    flexDirection: "row",
    gap: 12,
    alignItems: "center",
    marginBottom: 12,
  },
  metaItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
  },
  metaText: {
    fontSize: 13,
    color: "#6B7280",
    fontWeight: "500",
  },
  bottomRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  price: {
    fontSize: 18,
    fontWeight: "800",
    color: "#1F2937",
  },
  addCartBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
    backgroundColor: "#EA580C",
    paddingHorizontal: 14,
    paddingVertical: 9,
    borderRadius: 10,
  },
  addCartText: {
    color: "#FFFFFF",
    fontSize: 13,
    fontWeight: "700",
  },
});
