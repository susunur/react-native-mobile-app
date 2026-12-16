import Navbar from "@/components/Navbar";
import { useAuth } from "@/context/AuthContext";
import { Link } from "expo-router";
import { StyleSheet, Text, View } from "react-native";

export default function Index() {
  const { user } = useAuth();

  return (
    <View style={styles.container}>
      <Navbar title="Ana Sayfa" />

      <View style={styles.linkContainer}>
        <Link href="/newpage" style={styles.linkText}>
          Ürünler Sayfasına Git →
        </Link>
      </View>

      {user && (
        <View style={styles.welcomeBanner}>
          <Text style={styles.welcomeText}>
            Hoş geldin, {user.user_metadata?.full_name || user.email}
          </Text>
        </View>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
  },
  linkContainer: {
    paddingHorizontal: 20,
    paddingVertical: 14,
    backgroundColor: "#f8f9fa",
    borderBottomWidth: 1,
    borderBottomColor: "#eee",
  },
  linkText: {
    fontSize: 16,
    color: "#6200ee",
    fontWeight: "bold",
  },
  welcomeBanner: {
    margin: 16,
    padding: 14,
    backgroundColor: "#f3e5f5",
    borderRadius: 8,
  },
  welcomeText: {
    fontSize: 14,
    color: "#4a148c",
    fontWeight: "600",
  },
});
