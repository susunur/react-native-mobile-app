import ProductCard from "@/components/ProductCard";
import { supabase } from "@/lib/supabase";
import { Ionicons } from "@expo/vector-icons";
import { useEffect, useState } from "react";
import {
  ActivityIndicator,
  FlatList,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

const SORT_OPTIONS = [
  { id: "default", label: "Önerilen" },
  { id: "price_asc", label: "En Düşük Fiyat" },
  { id: "price_desc", label: "En Yüksek Fiyat" },
];

const PRICE_RANGES = [
  { id: "all", label: "Tümü", min: 0, max: Infinity },
  { id: "0_150", label: "0 - 150 ₺", min: 0, max: 150 },
  { id: "150_300", label: "150 - 300 ₺", min: 150, max: 300 },
  { id: "300_plus", label: "300+ ₺", min: 300, max: Infinity },
];

export default function ProductsScreen() {
  const [products, setProducts] = useState([]);
  const [search, setSearch] = useState("");
  const [sortBy, setSortBy] = useState("default");
  const [priceRange, setPriceRange] = useState("all");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchProducts();
  }, []);

  const fetchProducts = async () => {
    const { data, error } = await supabase.from("products").select("*");

    if (!error && data) {
      setProducts(data);
    }
    setLoading(false);
  };

  const selectedRange =
    PRICE_RANGES.find((r) => r.id === priceRange) || PRICE_RANGES[0];

  // Önce arama + fiyat aralığı filtresi, ardından fiyat sıralaması
  const filteredProducts = products
    .filter((item) => {
      const matchesSearch =
        item.isim?.toLowerCase().includes(search.toLowerCase()) ||
        item.cuisine?.toLowerCase().includes(search.toLowerCase());

      const price = Number(item.price) || 0;
      const matchesPrice =
        price >= selectedRange.min && price <= selectedRange.max;

      return matchesSearch && matchesPrice;
    })
    .sort((a, b) => {
      const priceA = Number(a.price) || 0;
      const priceB = Number(b.price) || 0;
      if (sortBy === "price_asc") return priceA - priceB;
      if (sortBy === "price_desc") return priceB - priceA;
      return 0;
    });

  return (
    <View style={styles.container}>
      {/* Arama, Fiyat Aralığı & Sıralama Alanı */}
      <View style={styles.filterHeader}>
        <View style={styles.searchBox}>
          <Ionicons name="search" size={18} color="#9CA3AF" />
          <TextInput
            style={styles.searchInput}
            placeholder="Ürün veya mutfak ara..."
            placeholderTextColor="#9CA3AF"
            value={search}
            onChangeText={setSearch}
          />
          {search.length > 0 && (
            <TouchableOpacity onPress={() => setSearch("")}>
              <Ionicons name="close-circle" size={18} color="#9CA3AF" />
            </TouchableOpacity>
          )}
        </View>

        {/* Fiyat Aralığı Çipleri */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chipRow}
        >
          {PRICE_RANGES.map((range) => {
            const isActive = priceRange === range.id;
            return (
              <TouchableOpacity
                key={range.id}
                style={[styles.rangeChip, isActive && styles.rangeChipActive]}
                onPress={() => setPriceRange(range.id)}
                activeOpacity={0.8}
              >
                <Text
                  style={[
                    styles.rangeChipText,
                    isActive && styles.rangeChipTextActive,
                  ]}
                >
                  {range.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>

        {/* Sıralama Çipleri */}
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chipRow}
        >
          {SORT_OPTIONS.map((option) => {
            const isActive = sortBy === option.id;
            return (
              <TouchableOpacity
                key={option.id}
                style={[styles.chip, isActive && styles.chipActive]}
                onPress={() => setSortBy(option.id)}
                activeOpacity={0.8}
              >
                <Text
                  style={[styles.chipText, isActive && styles.chipTextActive]}
                >
                  {option.label}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      {loading ? (
        <ActivityIndicator
          size="large"
          color="#EA580C"
          style={{ marginTop: 40 }}
        />
      ) : (
        <FlatList
          data={filteredProducts}
          keyExtractor={(item) => item.id.toString()}
          contentContainerStyle={styles.listContent}
          showsVerticalScrollIndicator={false}
          renderItem={({ item }) => <ProductCard item={item} />}
          ListEmptyComponent={
            <Text style={styles.emptyText}>
              Seçili kriterlere uygun ürün bulunamadı.
            </Text>
          }
        />
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#F9FAFB",
  },
  filterHeader: {
    backgroundColor: "#FFFFFF",
    paddingHorizontal: 16,
    paddingBottom: 12,
    paddingTop: 6,
    borderBottomWidth: 1,
    borderBottomColor: "#F3F4F6",
    gap: 10,
  },
  searchBox: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F3F4F6",
    borderRadius: 12,
    paddingHorizontal: 12,
    height: 44,
    gap: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 15,
    color: "#1F2937",
  },
  chipRow: {
    flexDirection: "row",
    gap: 8,
  },
  rangeChip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    backgroundColor: "#FFF7ED",
    borderWidth: 1,
    borderColor: "#FED7AA",
  },
  rangeChipActive: {
    backgroundColor: "#1F2937",
    borderColor: "#1F2937",
  },
  rangeChipText: {
    fontSize: 12,
    fontWeight: "600",
    color: "#C2410C",
  },
  rangeChipTextActive: {
    color: "#FFFFFF",
  },
  chip: {
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    backgroundColor: "#F3F4F6",
  },
  chipActive: {
    backgroundColor: "#EA580C",
  },
  chipText: {
    fontSize: 12,
    fontWeight: "600",
    color: "#4B5563",
  },
  chipTextActive: {
    color: "#FFFFFF",
  },
  listContent: {
    padding: 16,
  },
  emptyText: {
    textAlign: "center",
    color: "#6B7280",
    marginTop: 40,
    fontSize: 15,
  },
});
