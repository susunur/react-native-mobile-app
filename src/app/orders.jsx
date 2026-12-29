import CustomModal from "@/components/CustomModal";
import { useAuth } from "@/context/AuthContext";
import { supabase } from "@/lib/supabase";
import { Ionicons } from "@expo/vector-icons";
import { useFocusEffect, useRouter } from "expo-router";
import { useCallback, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";

const STATUS_CONFIG = {
  alindi: {
    label: "Sipariş Alındı",
    color: "#0284C7",
    bg: "#E0F2FE",
  },
  hazirlaniyor: {
    label: "Hazırlanıyor",
    color: "#EA580C",
    bg: "#FFF7ED",
  },
  yolda: {
    label: "Yolda",
    color: "#2563EB",
    bg: "#EFF6FF",
  },
  teslim_edildi: {
    label: "Teslim Edildi",
    color: "#16A34A",
    bg: "#F0FDF4",
  },
  iptal_edildi: {
    label: "İptal Edildi",
    color: "#EF4444",
    bg: "#FEF2F2",
  },
};

export default function OrdersScreen() {
  const { user } = useAuth();
  const router = useRouter();

  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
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

  const fetchOrders = async () => {
    if (!user) {
      setOrders([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    const { data, error } = await supabase
      .from("orders")
      .select("*, order_items(*)")
      .eq("user_id", user.id)
      .order("created_at", { ascending: false });

    if (error) {
      setModal({
        visible: true,
        type: "error",
        title: "Hata",
        message: error.message || "Siparişler yüklenirken bir sorun oluştu.",
        confirmText: "Tamam",
        cancelText: null,
        onConfirm: closeModal,
      });
    } else {
      setOrders(data || []);
    }
    setLoading(false);
  };

  useFocusEffect(
    useCallback(() => {
      fetchOrders();
    }, [user]),
  );

  const confirmCancelOrder = (orderId) => {
    setModal({
      visible: true,
      type: "error",
      title: "Siparişi İptal Et",
      message: "Bu siparişi iptal etmek istediğinize emin misiniz?",
      confirmText: "Evet, İptal Et",
      cancelText: "Vazgeç",
      onConfirm: async () => {
        closeModal();
        const { error } = await supabase
          .from("orders")
          .update({ status: "iptal_edildi" })
          .eq("id", orderId)
          .eq("user_id", user.id);

        if (error) {
          setModal({
            visible: true,
            type: "error",
            title: "Hata",
            message: error.message || "Sipariş iptal edilemedi.",
            confirmText: "Tamam",
            cancelText: null,
            onConfirm: closeModal,
          });
        } else {
          setOrders((prev) =>
            prev.map((o) =>
              o.id === orderId ? { ...o, status: "iptal_edildi" } : o,
            ),
          );
          setModal({
            visible: true,
            type: "success",
            title: "İptal Edildi",
            message: "Siparişiniz başarıyla iptal edildi.",
            confirmText: "Tamam",
            cancelText: null,
            onConfirm: closeModal,
          });
        }
      },
    });
  };

  if (!user) {
    return (
      <View style={styles.center}>
        <Ionicons name="receipt-outline" size={64} color="#D1D5DB" />
        <Text style={styles.emptyTitle}>Giriş Yapmalısınız</Text>
        <Text style={styles.emptySub}>
          Sipariş geçmişinizi görmek için giriş yapın.
        </Text>
        <TouchableOpacity
          style={styles.loginBtn}
          onPress={() => router.replace("/login")}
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
        data={orders}
        keyExtractor={(item) => String(item.id)}
        contentContainerStyle={styles.listContent}
        showsVerticalScrollIndicator={false}
        ListEmptyComponent={
          <View style={styles.emptyWrap}>
            <Ionicons name="bag-outline" size={56} color="#D1D5DB" />
            <Text style={styles.emptyTitle}>Henüz siparişiniz yok</Text>
            <Text style={styles.emptySub}>
              Sipariş verdiğinizde burada listelenecektir.
            </Text>
          </View>
        }
        renderItem={({ item }) => {
          const statusInfo = STATUS_CONFIG[item.status] || {
            label: item.status || "Beklemede",
            color: "#6B7280",
            bg: "#F3F4F6",
          };
          const formattedDate = item.created_at
            ? new Date(item.created_at).toLocaleDateString("tr-TR", {
                day: "numeric",
                month: "long",
                year: "numeric",
                hour: "2-digit",
                minute: "2-digit",
              })
            : "";

          const canCancel =
            item.status !== "iptal_edildi" && item.status !== "teslim_edildi";

          return (
            <View style={styles.card}>
              <View style={styles.cardHeader}>
                <View>
                  <Text style={styles.orderId}>
                    Sipariş #{String(item.id).slice(0, 8)}
                  </Text>
                  <Text style={styles.orderDate}>{formattedDate}</Text>
                </View>
                <View
                  style={[
                    styles.statusBadge,
                    { backgroundColor: statusInfo.bg },
                  ]}
                >
                  <Text
                    style={[styles.statusText, { color: statusInfo.color }]}
                  >
                    {statusInfo.label}
                  </Text>
                </View>
              </View>

              <View style={styles.divider} />

              {/* Sipariş Kalemleri */}
              {Array.isArray(item.order_items) &&
                item.order_items.map((prod, idx) => (
                  <View key={prod.id || idx} style={styles.itemRow}>
                    <Text style={styles.itemName} numberOfLines={1}>
                      {prod.quantity}x {prod.product_name || "Ürün"}
                    </Text>
                    <Text style={styles.itemPrice}>
                      {(Number(prod.price || 0) * (prod.quantity || 1)).toFixed(
                        2,
                      )}{" "}
                      ₺
                    </Text>
                  </View>
                ))}

              {/* Teslimat Adresi & Telefon (varsa göster) */}
              {(item.address || item.phone) && (
                <View style={styles.deliveryBox}>
                  {item.phone ? (
                    <View style={styles.deliveryRow}>
                      <Ionicons name="call-outline" size={14} color="#6B7280" />
                      <Text style={styles.deliveryText}>{item.phone}</Text>
                    </View>
                  ) : null}
                  {item.address ? (
                    <View style={styles.deliveryRow}>
                      <Ionicons
                        name="location-outline"
                        size={14}
                        color="#6B7280"
                      />
                      <Text style={styles.deliveryText} numberOfLines={2}>
                        {item.address}
                      </Text>
                    </View>
                  ) : null}
                </View>
              )}

              <View style={styles.divider} />

              <View style={styles.cardFooter}>
                <View>
                  <Text style={styles.totalLabel}>Toplam Tutar</Text>
                  <Text style={styles.totalPrice}>
                    {Number(item.total_price || 0).toFixed(2)} ₺
                  </Text>
                </View>

                {canCancel && (
                  <TouchableOpacity
                    style={styles.cancelBtn}
                    onPress={() => confirmCancelOrder(item.id)}
                  >
                    <Ionicons
                      name="close-circle-outline"
                      size={16}
                      color="#EF4444"
                    />
                    <Text style={styles.cancelBtnText}>İptal Et</Text>
                  </TouchableOpacity>
                )}
              </View>
            </View>
          );
        }}
      />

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
    backgroundColor: "#FFFFFF",
    borderRadius: 16,
    padding: 16,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: "#F3F4F6",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.04,
    shadowRadius: 6,
    elevation: 2,
  },
  cardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
  },
  orderId: { fontSize: 15, fontWeight: "800", color: "#1F2937" },
  orderDate: { fontSize: 12, color: "#9CA3AF", marginTop: 2 },
  statusBadge: {
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 8,
  },
  statusText: { fontSize: 12, fontWeight: "700" },
  divider: {
    height: 1,
    backgroundColor: "#F3F4F6",
    marginVertical: 12,
  },
  itemRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 3,
  },
  itemName: { fontSize: 14, color: "#374151", flex: 1, marginRight: 8 },
  itemPrice: { fontSize: 14, fontWeight: "600", color: "#1F2937" },
  deliveryBox: {
    marginTop: 10,
    backgroundColor: "#F9FAFB",
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 8,
    gap: 4,
  },
  deliveryRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  deliveryText: {
    fontSize: 12,
    color: "#4B5563",
    flex: 1,
  },
  cardFooter: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  totalLabel: { fontSize: 12, color: "#6B7280" },
  totalPrice: { fontSize: 18, fontWeight: "900", color: "#EA580C" },
  cancelBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: 4,
    backgroundColor: "#FEF2F2",
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
  },
  cancelBtnText: { fontSize: 13, fontWeight: "700", color: "#EF4444" },
});
