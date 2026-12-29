import CustomModal from "@/components/CustomModal";
import { useAuth } from "@/context/AuthContext";
import { useCart } from "@/context/CartContext";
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

export default function CartScreen() {
  const { user } = useAuth();
  const router = useRouter();
  const { refreshCartCount } = useCart();

  const [cartItems, setCartItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const [checkoutLoading, setCheckoutLoading] = useState(false);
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

  useFocusEffect(
    useCallback(() => {
      if (user) {
        fetchCart();
      } else {
        setCartItems([]);
        refreshCartCount();
      }
    }, [user]),
  );

  const fetchCart = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from("cart_items")
      .select("id, quantity, product_id, products(*)")
      .eq("user_id", user.id);

    if (!error && data) {
      setCartItems(data);
    }
    setLoading(false);
    refreshCartCount();
  };

  const updateQuantity = async (cartId, currentQty, delta) => {
    const newQty = currentQty + delta;
    if (newQty <= 0) {
      await removeItem(cartId);
      return;
    }

    const { error } = await supabase
      .from("cart_items")
      .update({ quantity: newQty })
      .eq("id", cartId);

    if (!error) {
      setCartItems((prev) =>
        prev.map((item) =>
          item.id === cartId ? { ...item, quantity: newQty } : item,
        ),
      );
      refreshCartCount();
    }
  };

  const removeItem = async (cartId) => {
    const { error } = await supabase
      .from("cart_items")
      .delete()
      .eq("id", cartId);

    if (!error) {
      setCartItems((prev) => prev.filter((item) => item.id !== cartId));
      refreshCartCount();
    }
  };

  const validItems = cartItems.filter((item) => item.products);
  const totalCount = validItems.reduce((sum, item) => sum + item.quantity, 0);
  const totalPrice = validItems.reduce(
    (sum, item) => sum + Number(item.products?.price || 0) * item.quantity,
    0,
  );

  const handleCheckout = async () => {
    if (validItems.length === 0) return;

    setCheckoutLoading(true);
    try {
      // 1. Profil bilgilerini çek (orders tablosundaki full_name, phone, address için)
      const { data: profile } = await supabase
        .from("profiles")
        .select("full_name, phone, address")
        .eq("id", user.id)
        .maybeSingle();

      // 2. orders tablosuna siparişi ekle
      const { data: orderData, error: orderError } = await supabase
        .from("orders")
        .insert({
          user_id: user.id,
          full_name: profile?.full_name || user.user_metadata?.full_name || "",
          phone: profile?.phone || "",
          address: profile?.address || "",
          total_price: totalPrice,
          status: "alindi",
        })
        .select()
        .single();

      if (orderError) throw orderError;

      // 3. Sepetteki ürünleri order_items tablosuna ekle
      const orderItems = validItems.map((item) => ({
        order_id: orderData.id,
        product_id: item.product_id,
        product_name: item.products?.isim || "Ürün",
        quantity: item.quantity,
        price: Number(item.products?.price || 0),
      }));

      const { error: itemsError } = await supabase
        .from("order_items")
        .insert(orderItems);

      if (itemsError) throw itemsError;

      // 4. Sepeti temizle
      const { error: clearError } = await supabase
        .from("cart_items")
        .delete()
        .eq("user_id", user.id);

      if (clearError) throw clearError;

      setCartItems([]);
      refreshCartCount();

      setModal({
        visible: true,
        type: "success",
        title: "Siparişiniz Alındı!",
        message: `Toplam ${totalCount} adet ürün (${totalPrice.toFixed(2)} ₺) başarıyla sipariş edildi.`,
        confirmText: "Ana Sayfaya Dön",
        cancelText: null,
        onConfirm: () => {
          closeModal();
          router.replace("/(tabs)/(home)");
        },
      });
    } catch (err) {
      setModal({
        visible: true,
        type: "error",
        title: "Hata",
        message: err.message || "Sipariş tamamlanırken bir sorun oluştu.",
        confirmText: "Tamam",
        cancelText: null,
        onConfirm: closeModal,
      });
    } finally {
      setCheckoutLoading(false);
    }
  };

  if (!user) {
    return (
      <View style={styles.emptyContainer}>
        <Ionicons name="cart-outline" size={64} color="#D1D5DB" />
        <Text style={styles.emptyTitle}>Sepetini görmek için giriş yap</Text>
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
      <View style={styles.emptyContainer}>
        <ActivityIndicator size="large" color="#EA580C" />
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={validItems}
        keyExtractor={(item) => item.id.toString()}
        contentContainerStyle={styles.list}
        renderItem={({ item }) => {
          const prod = item.products;
          const unitPrice = Number(prod.price || 0);
          return (
            <View style={styles.card}>
              <Image
                source={{
                  uri: prod.image || "https://via.placeholder.com/150",
                }}
                style={styles.image}
              />
              <View style={styles.info}>
                <Text style={styles.title} numberOfLines={2}>
                  {prod.isim}
                </Text>
                <Text style={styles.itemPrice}>
                  {(unitPrice * item.quantity).toFixed(2)} ₺
                </Text>
                <View style={styles.qtyRow}>
                  <TouchableOpacity
                    style={styles.qtyBtn}
                    onPress={() => updateQuantity(item.id, item.quantity, -1)}
                  >
                    <Ionicons name="remove" size={16} color="#1F2937" />
                  </TouchableOpacity>
                  <Text style={styles.qtyText}>{item.quantity}</Text>
                  <TouchableOpacity
                    style={styles.qtyBtn}
                    onPress={() => updateQuantity(item.id, item.quantity, 1)}
                  >
                    <Ionicons name="add" size={16} color="#1F2937" />
                  </TouchableOpacity>
                </View>
              </View>
              <TouchableOpacity
                style={styles.deleteBtn}
                onPress={() => removeItem(item.id)}
              >
                <Ionicons name="trash-outline" size={20} color="#EF4444" />
              </TouchableOpacity>
            </View>
          );
        }}
        ListEmptyComponent={
          <View style={styles.emptyList}>
            <Ionicons name="cart-outline" size={56} color="#D1D5DB" />
            <Text style={styles.emptyText}>Sepetiniz şu an boş.</Text>
          </View>
        }
      />

      {validItems.length > 0 && (
        <View style={styles.footer}>
          <View style={styles.summaryRow}>
            <Text style={styles.totalLabel}>Toplam ({totalCount} Adet)</Text>
            <Text style={styles.totalPrice}>{totalPrice.toFixed(2)} ₺</Text>
          </View>
          <TouchableOpacity
            style={styles.checkoutBtn}
            onPress={handleCheckout}
            disabled={checkoutLoading}
            activeOpacity={0.85}
          >
            {checkoutLoading ? (
              <ActivityIndicator color="#FFFFFF" />
            ) : (
              <>
                <Ionicons name="bag-check-outline" size={20} color="#FFFFFF" />
                <Text style={styles.checkoutBtnText}>Siparişi Tamamla</Text>
              </>
            )}
          </TouchableOpacity>
        </View>
      )}

      <CustomModal
        visible={modal.visible}
        type={modal.type}
        title={modal.title}
        message={modal.message}
        confirmText={modal.confirmText}
        cancelText={modal.cancelText}
        onConfirm={modal.onConfirm || closeModal}
        onCancel={closeModal}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#F9FAFB" },
  list: { padding: 16, paddingBottom: 140 },
  card: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#FFFFFF",
    borderRadius: 14,
    padding: 10,
    marginBottom: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 4,
    elevation: 2,
  },
  image: {
    width: 72,
    height: 72,
    borderRadius: 10,
    backgroundColor: "#F3F4F6",
  },
  info: { flex: 1, marginLeft: 12 },
  title: { fontSize: 15, fontWeight: "700", color: "#1F2937", marginBottom: 2 },
  itemPrice: {
    fontSize: 14,
    fontWeight: "800",
    color: "#EA580C",
    marginBottom: 8,
  },
  qtyRow: { flexDirection: "row", alignItems: "center", gap: 12 },
  qtyBtn: {
    backgroundColor: "#F3F4F6",
    width: 28,
    height: 28,
    borderRadius: 8,
    justifyContent: "center",
    alignItems: "center",
  },
  qtyText: { fontSize: 15, fontWeight: "700", color: "#1F2937" },
  deleteBtn: { padding: 10 },
  footer: {
    position: "absolute",
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: "#FFFFFF",
    paddingHorizontal: 18,
    paddingVertical: 14,
    borderTopWidth: 1,
    borderTopColor: "#F3F4F6",
    gap: 12,
  },
  summaryRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  totalLabel: { fontSize: 15, fontWeight: "600", color: "#4B5563" },
  totalPrice: { fontSize: 20, fontWeight: "900", color: "#1F2937" },
  checkoutBtn: {
    backgroundColor: "#EA580C",
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 8,
    paddingVertical: 14,
    borderRadius: 12,
  },
  checkoutBtnText: { color: "#FFFFFF", fontSize: 15, fontWeight: "700" },
  emptyContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    padding: 24,
    backgroundColor: "#F9FAFB",
  },
  emptyTitle: {
    fontSize: 16,
    fontWeight: "600",
    color: "#4B5563",
    marginTop: 12,
    marginBottom: 20,
    textAlign: "center",
  },
  loginBtn: {
    backgroundColor: "#EA580C",
    paddingHorizontal: 28,
    paddingVertical: 12,
    borderRadius: 12,
  },
  loginBtnText: { color: "#FFFFFF", fontSize: 15, fontWeight: "700" },
  emptyList: { alignItems: "center", marginTop: 80 },
  emptyText: { fontSize: 15, color: "#6B7280", marginTop: 12 },
});
