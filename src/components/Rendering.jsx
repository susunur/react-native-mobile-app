import React from "react";
import { View, Text, Image, StyleSheet } from "react-native";

export default function ProductCard({ item }) {
  return (
    <View style={styles.card}>
      {/* Görsel varsa gösterir, yoksa varsayılan alan tutucu kalır */}
      {item.image ? (
        <Image source={{ uri: item.image }} style={styles.image} />
      ) : (
        <View style={[styles.image, styles.placeholderImage]}>
          <Text style={styles.placeholderText}>Görsel Yok</Text>
        </View>
      )}

      <View style={styles.infoContainer}>
        <Text style={styles.productName} numberOfLines={1}>
          {item.isim}
        </Text>

        <Text style={styles.details}>
          {item.cuisine ? `${item.cuisine} Mutfağı` : ""}
          {item.cuisine && item.prep_time_minutes ? " • " : ""}
          {item.prep_time_minutes ? `${item.prep_time_minutes} dk` : ""}
        </Text>

        <View style={styles.badgeRow}>
          {item.calories_per_serving && (
            <Text style={styles.calories}>
              {item.calories_per_serving} kcal
            </Text>
          )}

          {item.difficulty && (
            <Text style={styles.difficulty}>{item.difficulty}</Text>
          )}
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    flexDirection: "row",
    padding: 12,
    marginHorizontal: 16,
    marginVertical: 6,
    borderRadius: 12,
    backgroundColor: "#fff",
    // Gölge efektleri (iOS & Android)
    elevation: 2,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
  },
  image: {
    width: 70,
    height: 70,
    borderRadius: 10,
    marginRight: 12,
  },
  placeholderImage: {
    backgroundColor: "#e1e1e1",
    justifyContent: "center",
    alignItems: "center",
  },
  placeholderText: {
    fontSize: 10,
    color: "#777",
  },
  infoContainer: {
    flex: 1,
    justifyContent: "center",
  },
  productName: {
    fontSize: 16,
    fontWeight: "bold",
    color: "#1a1a1a",
  },
  details: {
    fontSize: 13,
    color: "#666",
    marginTop: 3,
  },
  badgeRow: {
    flexDirection: "row",
    alignItems: "center",
    marginTop: 6,
    gap: 8,
  },
  calories: {
    fontSize: 12,
    color: "#e67e22",
    fontWeight: "600",
  },
  difficulty: {
    fontSize: 11,
    color: "#27ae60",
    backgroundColor: "#e8f8f5",
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 4,
    overflow: "hidden",
  },
});
