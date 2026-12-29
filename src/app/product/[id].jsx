import CustomModal from "@/components/CustomModal";
import { useAuth } from "@/context/AuthContext";
import { useCart } from "@/context/CartContext";
import { supabase } from "@/lib/supabase";
import { Ionicons } from "@expo/vector-icons";
import { useLocalSearchParams, useRouter } from "expo-router";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  Image,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

export default function ProductDetailScreen() {
  const { id } = useLocalSearchParams();
  const router = useRouter();
  const { user } = useAuth();

  const [product, setProduct] = useState(null);
  const [isFavorite, setIsFavorite] = useState(false);
  const [loading, setLoading] = useState(true);
  const [cartLoading, setCartLoading] = useState(false);
  const [quantity, setQuantity] = useState(1);

  const [showIngredients, setShowIngredients] = useState(true);
  const [showInstructions, setShowInstructions] = useState(false);

  const [translatedIngredients, setTranslatedIngredients] = useState([]);
  const [translatingIngredients, setTranslatingIngredients] = useState(false);

  const [translatedInstructions, setTranslatedInstructions] = useState([]);
  const [translating, setTranslating] = useState(false);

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
    setTranslatedIngredients([]);
    setTranslatedInstructions([]);
    fetchProductAndStatus();
  }, [id, user]);

  const parseList = (value, separator = ",") => {
    if (Array.isArray(value)) return value;
    if (typeof value === "string") {
      return value
        .split(separator)
        .map((i) => i.trim())
        .filter(Boolean);
    }
    return [];
  };

  const fetchProductAndStatus = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from("products")
      .select("*")
      .eq("id", id)
      .single();

    if (!error && data) {
      setProduct(data);
      // İçindekiler başlangıçta açık olduğu için tek istekte çevir
      const ingList = parseList(data.ingredients, ",");
      if (ingList.length > 0) {
        translateIngredients(ingList);
      }
    }

    if (user) {
      const { data: favData } = await supabase
        .from("favorites")
        .select("id")
        .eq("user_id", user.id)
        .eq("product_id", String(id))
        .maybeSingle();

      setIsFavorite(!!favData);
    } else {
      setIsFavorite(false);
    }

    setLoading(false);
  };

  const translateIngredients = async (items) => {
    if (!items || items.length === 0) return;

    setTranslatingIngredients(true);
    try {
      const combined = items.join(" | ");
      const res = await fetch(
        `https://api.mymemory.translated.net/get?q=${encodeURIComponent(combined)}&langpair=en|tr`,
      );
      const json = await res.json();
      const translatedText = json?.responseData?.translatedText;

      if (translatedText) {
        const splitResult = translatedText.split("|").map((s) => s.trim());
        setTranslatedIngredients(splitResult);
      } else {
        setTranslatedIngredients(items);
      }
    } catch (e) {
      setTranslatedIngredients(items);
    }
    setTranslatingIngredients(false);
  };

  const translateInstructions = async (steps) => {
    if (!steps || steps.length === 0 || translatedInstructions.length > 0)
      return;

    setTranslating(true);
    try {
      const combined = steps.join(" | ");
      const res = await fetch(
        `https://api.mymemory.translated.net/get?q=${encodeURIComponent(combined)}&langpair=en|tr`,
      );
      const json = await res.json();
      const translatedText = json?.responseData?.translatedText;

      if (translatedText) {
        const splitResult = translatedText.split("|").map((s) => s.trim());
        setTranslatedInstructions(splitResult);
      } else {
        setTranslatedInstructions(steps);
      }
    } catch (e) {
      setTranslatedInstructions(steps);
    }
    setTranslating(false);
  };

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

    if (isFavorite) {
      const { error } = await supabase
        .from("favorites")
        .delete()
        .eq("user_id", user.id)
        .eq("product_id", String(product.id));

      if (!error) {
        setIsFavorite(false);
      } else {
        setModal({
          visible: true,
          type: "error",
          title: "Hata",
          message: error.message || "Favori kaldırılırken bir sorun oluştu.",
          confirmText: "Tamam",
          cancelText: null,
          onConfirm: closeModal,
        });
      }
    } else {
      const { error } = await supabase.from("favorites").insert({
        user_id: user.id,
        product_id: String(product.id),
        product_name: product.isim,
        image: product.image || null,
      });

      if (!error) {
        setIsFavorite(true);
      } else {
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
      .eq("product_id", product.id)
      .maybeSingle();

    let error;
    if (existing) {
      const res = await supabase
        .from("cart_items")
        .update({ quantity: existing.quantity + quantity })
        .eq("id", existing.id);
      error = res.error;
    } else {
      const res = await supabase.from("cart_items").insert({
        user_id: user.id,
        product_id: product.id,
        quantity: quantity,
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
        message: `${quantity} adet ${product.isim} sepetinize eklendi!`,
        confirmText: "Tamam",
        cancelText: null,
        onConfirm: closeModal,
      });
    }
  };

  if (loading) {
    return (
      <View style={styles.center}>
        <ActivityIndicator size="large" color="#EA580C" />
      </View>
    );
  }

  if (!product) {
    return (
      <View style={styles.center}>
        <Text style={styles.errorText}>Ürün bulunamadı.</Text>
      </View>
    );
  }

  const ingredientsList = parseList(product.ingredients, ",");
  const instructionsList = parseList(product.instructions, "\n");

  const unitPrice = product.price != null ? Number(product.price) : 0;
  const totalPrice = unitPrice * quantity;

  return (
    <View style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Ürün Görseli + Üst Favori Butonu */}
        <View style={styles.imageWrapper}>
          <Image
            source={{ uri: product.image || "https://via.placeholder.com/400" }}
            style={styles.image}
            resizeMode="cover"
          />
          <TouchableOpacity
            style={styles.favIconBtn}
            onPress={handleToggleFavorite}
            activeOpacity={0.8}
          >
            <Ionicons
              name={isFavorite ? "heart" : "heart-outline"}
              size={24}
              color={isFavorite ? "#EF4444" : "#374151"}
            />
          </TouchableOpacity>
        </View>

        <View style={styles.content}>
          {/* Mutfak & Puan Başlık Satırı */}
          <View style={styles.headerRow}>
            <View style={styles.cuisineBadge}>
              <Text style={styles.cuisine}>{product.cuisine || "Genel"}</Text>
            </View>
            {product.rating != null && (
              <View style={styles.ratingRow}>
                <Ionicons name="star" size={16} color="#F59E0B" />
                <Text style={styles.ratingText}>{product.rating}</Text>
              </View>
            )}
          </View>

          <Text style={styles.title}>{product.isim}</Text>

          {/* Fiyat Satırı */}
          <View style={styles.priceRow}>
            <Text style={styles.priceText}>
              {unitPrice > 0
                ? `${unitPrice.toFixed(2)} ₺`
                : "Fiyat Belirtilmemiş"}
            </Text>
            <Text style={styles.priceSub}>KDV dahil • Porsiyon fiyatı</Text>
          </View>

          {/* Bilgi Kutucukları */}
          <View style={styles.infoRow}>
            {product.prep_time_minutes != null && (
              <View style={styles.infoBox}>
                <Ionicons name="time-outline" size={20} color="#EA580C" />
                <Text style={styles.infoLabel}>Süre</Text>
                <Text style={styles.infoText}>
                  {product.prep_time_minutes} dk
                </Text>
              </View>
            )}
            {product.calories_per_serving != null && (
              <View style={styles.infoBox}>
                <Ionicons name="flame-outline" size={20} color="#EA580C" />
                <Text style={styles.infoLabel}>Kalori</Text>
                <Text style={styles.infoText}>
                  {product.calories_per_serving} kcal
                </Text>
              </View>
            )}
            {product.difficulty && (
              <View style={styles.infoBox}>
                <Ionicons name="bar-chart-outline" size={20} color="#EA580C" />
                <Text style={styles.infoLabel}>Zorluk</Text>
                <Text style={styles.infoText}>{product.difficulty}</Text>
              </View>
            )}
          </View>

          {/* Açıklama */}
          {product.description && (
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Açıklama</Text>
              <Text style={styles.description}>{product.description}</Text>
            </View>
          )}

          {/* Açılır / Kapanır İçindekiler Bölümü */}
          {ingredientsList.length > 0 && (
            <View style={styles.accordionCard}>
              <TouchableOpacity
                style={styles.accordionHeader}
                onPress={() => setShowIngredients(!showIngredients)}
                activeOpacity={0.75}
              >
                <View style={styles.accordionTitleRow}>
                  <Ionicons
                    name="restaurant-outline"
                    size={18}
                    color="#EA580C"
                  />
                  <Text style={styles.accordionTitle}>
                    İçindekiler ({ingredientsList.length})
                  </Text>
                </View>
                <Ionicons
                  name={showIngredients ? "chevron-up" : "chevron-down"}
                  size={20}
                  color="#6B7280"
                />
              </TouchableOpacity>

              {showIngredients && (
                <View style={styles.accordionBody}>
                  {translatingIngredients ? (
                    <ActivityIndicator
                      size="small"
                      color="#EA580C"
                      style={{ marginVertical: 12 }}
                    />
                  ) : (
                    (translatedIngredients.length > 0
                      ? translatedIngredients
                      : ingredientsList
                    ).map((ingredient, index) => (
                      <View key={index} style={styles.ingredientRow}>
                        <View style={styles.bullet} />
                        <Text style={styles.ingredientText}>{ingredient}</Text>
                      </View>
                    ))
                  )}
                </View>
              )}
            </View>
          )}

          {/* Açılır / Kapanır Hazırlanışı Bölümü */}
          {instructionsList.length > 0 && (
            <View style={styles.accordionCard}>
              <TouchableOpacity
                style={styles.accordionHeader}
                onPress={() => {
                  const nextState = !showInstructions;
                  setShowInstructions(nextState);
                  if (nextState) {
                    translateInstructions(instructionsList);
                  }
                }}
                activeOpacity={0.75}
              >
                <View style={styles.accordionTitleRow}>
                  <Ionicons name="list-outline" size={18} color="#EA580C" />
                  <Text style={styles.accordionTitle}>
                    Hazırlanışı ({instructionsList.length} adım)
                  </Text>
                </View>
                <Ionicons
                  name={showInstructions ? "chevron-up" : "chevron-down"}
                  size={20}
                  color="#6B7280"
                />
              </TouchableOpacity>

              {showInstructions && (
                <View style={styles.accordionBody}>
                  {translating ? (
                    <ActivityIndicator
                      size="small"
                      color="#EA580C"
                      style={{ marginVertical: 12 }}
                    />
                  ) : (
                    (translatedInstructions.length > 0
                      ? translatedInstructions
                      : instructionsList
                    ).map((step, index) => (
                      <View key={index} style={styles.stepRow}>
                        <View style={styles.stepNumber}>
                          <Text style={styles.stepNumberText}>{index + 1}</Text>
                        </View>
                        <Text style={styles.stepText}>{step}</Text>
                      </View>
                    ))
                  )}
                </View>
              )}
            </View>
          )}
        </View>
      </ScrollView>

      {/* Alt Sepete Ekle & Adet Seçici Çubuğu */}
      <View style={styles.footer}>
        <View style={styles.qtyControl}>
          <TouchableOpacity
            style={styles.qtyBtn}
            onPress={() => setQuantity((q) => (q > 1 ? q - 1 : 1))}
          >
            <Ionicons name="remove" size={18} color="#1F2937" />
          </TouchableOpacity>
          <Text style={styles.qtyValue}>{quantity}</Text>
          <TouchableOpacity
            style={styles.qtyBtn}
            onPress={() => setQuantity((q) => q + 1)}
          >
            <Ionicons name="add" size={18} color="#1F2937" />
          </TouchableOpacity>
        </View>

        <TouchableOpacity
          style={styles.cartButton}
          onPress={handleAddToCart}
          disabled={cartLoading}
          activeOpacity={0.85}
        >
          {cartLoading ? (
            <ActivityIndicator color="#FFFFFF" />
          ) : (
            <>
              <Ionicons name="cart-outline" size={20} color="#FFFFFF" />
              <Text style={styles.cartButtonText}>
                Sepete Ekle{" "}
                {unitPrice > 0 ? `• ${totalPrice.toFixed(2)} ₺` : ""}
              </Text>
            </>
          )}
        </TouchableOpacity>
      </View>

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
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#FFFFFF" },
  center: { flex: 1, justifyContent: "center", alignItems: "center" },
  errorText: { fontSize: 16, color: "#6B7280" },
  imageWrapper: {
    width: "100%",
    aspectRatio: 16 / 11,
    backgroundColor: "#F3F4F6",
    position: "relative",
  },
  image: { width: "100%", height: "100%" },
  favIconBtn: {
    position: "absolute",
    top: 14,
    right: 14,
    backgroundColor: "rgba(255, 255, 255, 0.94)",
    width: 42,
    height: 42,
    borderRadius: 21,
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.12,
    shadowRadius: 6,
    elevation: 4,
  },
  content: { padding: 20, paddingBottom: 110 },
  headerRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 10,
  },
  cuisineBadge: {
    backgroundColor: "#FFF7ED",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  cuisine: {
    fontSize: 12,
    fontWeight: "700",
    color: "#EA580C",
    textTransform: "uppercase",
  },
  ratingRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: "#FEFCE8",
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 8,
  },
  ratingText: {
    fontSize: 13,
    fontWeight: "700",
    color: "#B45309",
  },
  title: {
    fontSize: 25,
    fontWeight: "800",
    color: "#1F2937",
    marginBottom: 6,
  },
  priceRow: {
    marginBottom: 18,
  },
  priceText: {
    fontSize: 24,
    fontWeight: "900",
    color: "#EA580C",
  },
  priceSub: {
    fontSize: 12,
    color: "#9CA3AF",
    marginTop: 2,
  },
  infoRow: {
    flexDirection: "row",
    gap: 10,
    marginBottom: 22,
  },
  infoBox: {
    flex: 1,
    backgroundColor: "#F9FAFB",
    borderWidth: 1,
    borderColor: "#F3F4F6",
    paddingVertical: 12,
    borderRadius: 14,
    alignItems: "center",
    gap: 3,
  },
  infoLabel: { fontSize: 11, color: "#9CA3AF", fontWeight: "600" },
  infoText: { fontSize: 13, fontWeight: "700", color: "#1F2937" },
  section: { marginBottom: 8 },
  sectionTitle: {
    fontSize: 17,
    fontWeight: "700",
    color: "#1F2937",
    marginBottom: 6,
  },
  description: { fontSize: 15, color: "#4B5563", lineHeight: 22 },
  accordionCard: {
    marginTop: 14,
    borderWidth: 1,
    borderColor: "#E5E7EB",
    borderRadius: 14,
    backgroundColor: "#F9FAFB",
    overflow: "hidden",
  },
  accordionHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingHorizontal: 14,
    paddingVertical: 14,
    backgroundColor: "#FFFFFF",
  },
  accordionTitleRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  accordionTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: "#1F2937",
  },
  accordionBody: {
    paddingHorizontal: 14,
    paddingTop: 6,
    paddingBottom: 14,
    borderTopWidth: 1,
    borderTopColor: "#F3F4F6",
  },
  ingredientRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    paddingVertical: 5,
  },
  bullet: {
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: "#EA580C",
  },
  ingredientText: {
    fontSize: 14,
    color: "#374151",
    flex: 1,
  },
  stepRow: {
    flexDirection: "row",
    alignItems: "flex-start",
    gap: 10,
    paddingVertical: 6,
  },
  stepNumber: {
    width: 22,
    height: 22,
    borderRadius: 11,
    backgroundColor: "#EA580C",
    justifyContent: "center",
    alignItems: "center",
    marginTop: 1,
  },
  stepNumberText: {
    color: "#FFFFFF",
    fontSize: 12,
    fontWeight: "700",
  },
  stepText: {
    fontSize: 14,
    color: "#374151",
    flex: 1,
    lineHeight: 20,
  },
  footer: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
    backgroundColor: "#FFFFFF",
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderTopWidth: 1,
    borderTopColor: "#F3F4F6",
  },
  qtyControl: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F3F4F6",
    borderRadius: 12,
    paddingHorizontal: 6,
    paddingVertical: 6,
    gap: 10,
  },
  qtyBtn: {
    width: 30,
    height: 30,
    borderRadius: 8,
    backgroundColor: "#FFFFFF",
    justifyContent: "center",
    alignItems: "center",
  },
  qtyValue: {
    fontSize: 15,
    fontWeight: "800",
    color: "#1F2937",
    minWidth: 18,
    textAlign: "center",
  },
  cartButton: {
    flex: 1,
    backgroundColor: "#EA580C",
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 8,
    paddingVertical: 14,
    borderRadius: 14,
  },
  cartButtonText: { color: "#FFFFFF", fontSize: 15, fontWeight: "700" },
});
