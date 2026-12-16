import React, { useState } from "react";
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
} from "react-native";
import { Stack, Link } from "expo-router";
import { useAuth } from "@/context/AuthContext";

export default function Navbar({ title = "Ana Sayfa" }) {
  const [aramaMetni, setAramaMetni] = useState("");
  const { user, signOut } = useAuth();

  return (
    <View>
      {/* 1. Üst Navigation Bar (Sadece Başlık ve Sağda Butonlar) */}
      <Stack.Screen
        options={{
          title: title,
          headerTitleAlign: "left",
          headerTitleStyle: {
            fontSize: 18,
            fontWeight: "bold",
            color: "#ffffff",
          },
          headerRight: () => (
            <View style={styles.authContainer}>
              {user ? (
                <TouchableOpacity
                  style={styles.logoutButton}
                  onPress={signOut}
                  activeOpacity={0.8}
                >
                  <Text style={styles.logoutText}>Çıkış Yap</Text>
                </TouchableOpacity>
              ) : (
                <>
                  <Link href="/login" asChild>
                    <TouchableOpacity
                      style={styles.loginButton}
                      activeOpacity={0.8}
                    >
                      <Text style={styles.loginText}>Giriş Yap</Text>
                    </TouchableOpacity>
                  </Link>

                  <Link href="/register" asChild>
                    <TouchableOpacity
                      style={styles.registerButton}
                      activeOpacity={0.8}
                    >
                      <Text style={styles.registerText}>Kayıt Ol</Text>
                    </TouchableOpacity>
                  </Link>
                </>
              )}
            </View>
          ),
        }}
      />

      {/* 2. Header'ın Hemen Altında Ferah Arama Çubuğu */}
      <View style={styles.searchWrapper}>
        <TextInput
          placeholder="Ürün veya tarif ara..."
          placeholderTextColor="#777"
          value={aramaMetni}
          onChangeText={setAramaMetni}
          style={styles.searchInput}
          clearButtonMode="while-editing"
        />
      </View>

      {/* Arama Sonucu Kutusu */}
      {aramaMetni.length > 0 && (
        <View style={styles.sonucKutusu}>
          <Text style={styles.sonucMetni}>
            "{aramaMetni}" için arama sonucu:
          </Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  authContainer: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
    marginRight: 4,
  },
  loginButton: {
    borderWidth: 1,
    borderColor: "#ffffff",
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
  },
  loginText: {
    color: "#ffffff",
    fontSize: 13,
    fontWeight: "600",
  },
  registerButton: {
    backgroundColor: "#03dac6",
    paddingHorizontal: 12,
    paddingVertical: 7,
    borderRadius: 8,
  },
  registerText: {
    color: "#000000",
    fontSize: 13,
    fontWeight: "bold",
  },
  logoutButton: {
    backgroundColor: "#ff5252",
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 8,
  },
  logoutText: {
    color: "#ffffff",
    fontSize: 13,
    fontWeight: "bold",
  },
  searchWrapper: {
    backgroundColor: "#6200ee", // Header ile bütünleşik görünüm
    paddingHorizontal: 16,
    paddingBottom: 12,
    paddingTop: 4,
  },
  searchInput: {
    backgroundColor: "#ffffff",
    height: 42,
    borderRadius: 10,
    paddingHorizontal: 14,
    fontSize: 14,
    color: "#000000",
  },
  sonucKutusu: {
    backgroundColor: "#ffffff",
    padding: 12,
    marginHorizontal: 16,
    marginTop: 10,
    borderRadius: 8,
    elevation: 2,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
  },
  sonucMetni: {
    fontSize: 14,
    color: "#333333",
  },
});
