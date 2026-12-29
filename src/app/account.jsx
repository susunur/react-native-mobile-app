import CustomModal from "@/components/CustomModal";
import { useAuth } from "@/context/AuthContext";
import { supabase } from "@/lib/supabase";
import { Ionicons } from "@expo/vector-icons";
import { useRouter } from "expo-router";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

export default function AccountScreen() {
  const router = useRouter();
  const { user, signOut } = useAuth();

  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  const [modal, setModal] = useState({
    visible: false,
    title: "",
    message: "",
    type: "info",
    onConfirm: null,
  });

  const closeModal = () => setModal((prev) => ({ ...prev, visible: false }));

  useEffect(() => {
    if (user) {
      fetchProfile();
    }
  }, [user]);

  const fetchProfile = async () => {
    setLoading(true);
    const { data, error } = await supabase
      .from("profiles")
      .select("full_name, phone, address")
      .eq("id", user.id)
      .maybeSingle();

    if (!error && data) {
      setFullName(data.full_name || user.user_metadata?.full_name || "");
      setPhone(data.phone || "");
      setAddress(data.address || "");
    } else {
      setFullName(user.user_metadata?.full_name || "");
    }
    setLoading(false);
  };

  const handleSaveProfile = async () => {
    if (!fullName.trim()) {
      setModal({
        visible: true,
        type: "info",
        title: "Uyarı",
        message: "Ad Soyad alanı boş bırakılamaz.",
        onConfirm: closeModal,
      });
      return;
    }

    setSaving(true);
    const { error } = await supabase.from("profiles").upsert({
      id: user.id,
      email: user.email,
      full_name: fullName.trim(),
      phone: phone.trim(),
      address: address.trim(),
    });

    if (!error) {
      await supabase.auth.updateUser({
        data: { full_name: fullName.trim() },
      });
    }
    setSaving(false);

    if (error) {
      setModal({
        visible: true,
        type: "error",
        title: "Hata",
        message: error.message || "Bilgiler güncellenirken bir sorun oluştu.",
        onConfirm: closeModal,
      });
    } else {
      setModal({
        visible: true,
        type: "success",
        title: "Kaydedildi",
        message: "Profil bilgileriniz başarıyla güncellendi!",
        onConfirm: closeModal,
      });
    }
  };

  const handleLogout = async () => {
    await signOut();
    router.replace("/(tabs)/(home)");
  };

  if (!user) {
    return (
      <View style={styles.centerContainer}>
        <View style={styles.card}>
          <Ionicons name="person-circle-outline" size={80} color="#D1D5DB" />
          <Text style={styles.title}>Hesabınıza Giriş Yapın</Text>
          <Text style={styles.subtitle}>
            Favori ürünlerinizi, sepetinizi ve profil bilgilerinizi yönetmek
            için giriş yapın.
          </Text>

          <TouchableOpacity
            style={styles.primaryBtn}
            onPress={() => router.replace("/login")}
          >
            <Text style={styles.primaryBtnText}>Giriş Yap</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.secondaryBtn}
            onPress={() => router.replace("/register")}
          >
            <Text style={styles.secondaryBtnText}>Kayıt Ol</Text>
          </TouchableOpacity>
        </View>
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: "#F9FAFB" }}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        <View style={styles.card}>
          <View style={styles.avatar}>
            <Ionicons name="person" size={40} color="#EA580C" />
          </View>

          <Text style={styles.title}>
            {fullName || user.user_metadata?.full_name || "ChefBox Kullanıcısı"}
          </Text>
          <Text style={styles.email}>{user.email}</Text>

          <View style={styles.divider} />

          {/* Siparişlerim butonu en üstte */}
          <TouchableOpacity
            style={styles.ordersBtn}
            onPress={() => router.push("/orders")}
            activeOpacity={0.8}
          >
            <Ionicons name="receipt-outline" size={20} color="#EA580C" />
            <Text style={styles.ordersBtnText}>Siparişlerim</Text>
            <Ionicons
              name="chevron-forward"
              size={18}
              color="#9CA3AF"
              style={{ marginLeft: "auto" }}
            />
          </TouchableOpacity>

          <View style={styles.divider} />

          {loading ? (
            <ActivityIndicator
              size="small"
              color="#EA580C"
              style={{ marginVertical: 24 }}
            />
          ) : (
            <View style={styles.form}>
              <Text style={styles.label}>E-posta</Text>
              <TextInput
                style={[styles.input, styles.disabledInput]}
                value={user.email}
                editable={false}
              />

              <Text style={styles.label}>Ad Soyad</Text>
              <TextInput
                style={styles.input}
                placeholder="Adınız Soyadınız"
                placeholderTextColor="#9CA3AF"
                value={fullName}
                onChangeText={setFullName}
              />

              <Text style={styles.label}>Telefon</Text>
              <TextInput
                style={styles.input}
                placeholder="05XX XXX XX XX"
                placeholderTextColor="#9CA3AF"
                keyboardType="phone-pad"
                value={phone}
                onChangeText={setPhone}
              />

              <Text style={styles.label}>Teslimat Adresi</Text>
              <TextInput
                style={[styles.input, styles.textArea]}
                placeholder="Mahalle, sokak, bina no, daire no, ilçe / il"
                placeholderTextColor="#9CA3AF"
                multiline
                numberOfLines={3}
                textAlignVertical="top"
                value={address}
                onChangeText={setAddress}
              />

              <TouchableOpacity
                style={styles.saveBtn}
                onPress={handleSaveProfile}
                disabled={saving}
                activeOpacity={0.85}
              >
                {saving ? (
                  <ActivityIndicator color="#FFFFFF" />
                ) : (
                  <>
                    <Ionicons name="save-outline" size={18} color="#FFFFFF" />
                    <Text style={styles.saveBtnText}>
                      Değişiklikleri Kaydet
                    </Text>
                  </>
                )}
              </TouchableOpacity>
            </View>
          )}

          <View style={styles.divider} />

          <TouchableOpacity style={styles.logoutBtn} onPress={handleLogout}>
            <Ionicons name="log-out-outline" size={20} color="#EF4444" />
            <Text style={styles.logoutText}>Çıkış Yap</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>

      <CustomModal
        visible={modal.visible}
        type={modal.type}
        title={modal.title}
        message={modal.message}
        confirmText="Tamam"
        onConfirm={modal.onConfirm || closeModal}
        onCancel={closeModal}
      />
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  centerContainer: {
    flex: 1,
    justifyContent: "center",
    padding: 20,
    backgroundColor: "#F9FAFB",
  },
  scrollContent: {
    padding: 20,
    paddingBottom: 40,
  },
  card: {
    backgroundColor: "#FFFFFF",
    borderRadius: 20,
    padding: 24,
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.06,
    shadowRadius: 12,
    elevation: 4,
  },
  avatar: {
    width: 78,
    height: 78,
    borderRadius: 39,
    backgroundColor: "#FFF7ED",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 12,
  },
  title: {
    fontSize: 20,
    fontWeight: "800",
    color: "#1F2937",
    marginBottom: 4,
    textAlign: "center",
  },
  subtitle: {
    fontSize: 14,
    color: "#6B7280",
    textAlign: "center",
    marginBottom: 24,
    lineHeight: 20,
  },
  email: {
    fontSize: 14,
    color: "#6B7280",
  },
  divider: {
    width: "100%",
    height: 1,
    backgroundColor: "#F3F4F6",
    marginVertical: 20,
  },
  form: {
    width: "100%",
  },
  label: {
    fontSize: 13,
    fontWeight: "600",
    color: "#374151",
    marginBottom: 6,
  },
  input: {
    backgroundColor: "#F3F4F6",
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 14,
    color: "#1F2937",
    marginBottom: 14,
  },
  disabledInput: {
    backgroundColor: "#F9FAFB",
    color: "#9CA3AF",
    borderWidth: 1,
    borderColor: "#E5E7EB",
  },
  textArea: {
    minHeight: 84,
  },
  saveBtn: {
    width: "100%",
    backgroundColor: "#EA580C",
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 8,
    paddingVertical: 14,
    borderRadius: 12,
    marginTop: 4,
  },
  saveBtnText: {
    color: "#FFFFFF",
    fontSize: 15,
    fontWeight: "700",
  },
  primaryBtn: {
    width: "100%",
    backgroundColor: "#EA580C",
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: "center",
    marginBottom: 12,
  },
  primaryBtnText: {
    color: "#FFFFFF",
    fontSize: 15,
    fontWeight: "700",
  },
  secondaryBtn: {
    width: "100%",
    backgroundColor: "#FFF7ED",
    paddingVertical: 14,
    borderRadius: 12,
    alignItems: "center",
  },
  secondaryBtnText: {
    color: "#EA580C",
    fontSize: 15,
    fontWeight: "700",
  },
  ordersBtn: {
    width: "100%",
    flexDirection: "row",
    alignItems: "center",
    gap: 10,
    backgroundColor: "#FFF7ED",
    paddingHorizontal: 16,
    paddingVertical: 14,
    borderRadius: 12,
  },
  ordersBtnText: {
    color: "#1F2937",
    fontSize: 15,
    fontWeight: "700",
  },
  logoutBtn: {
    width: "100%",
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    gap: 8,
    backgroundColor: "#FEF2F2",
    paddingVertical: 14,
    borderRadius: 12,
  },
  logoutText: {
    color: "#EF4444",
    fontSize: 15,
    fontWeight: "700",
  },
});
