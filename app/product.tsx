import { Button, FormInput } from "@/components/form";
import { colors, radius, spacing } from "@/constants/theme";
import { formatRupiah } from "@/lib/format";
import { PRODUCT_CATEGORIES, useStore } from "@/store/store";
import type { Product } from "@/store/types";
import Ionicons from "@expo/vector-icons/Ionicons";
import React, { useMemo, useState } from "react";
import {
  Alert,
  FlatList,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";

const EMPTY_FORM = { name: "", price: "", stock: "", category: "Makanan" };

export default function ProductScreen() {
  const { products, addProduct, updateProduct, deleteProduct, addToCart } =
    useStore();
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("Semua");
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState<Product | null>(null);
  const [form, setForm] = useState(EMPTY_FORM);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return products.filter((p) => {
      const matchCategory = category === "Semua" || p.category === category;
      const matchQuery =
        q === "" ||
        p.name.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q);
      return matchCategory && matchQuery;
    });
  }, [products, query, category]);

  const openAdd = () => {
    setEditing(null);
    setForm(EMPTY_FORM);
    setModalOpen(true);
  };

  const openEdit = (p: Product) => {
    setEditing(p);
    setForm({
      name: p.name,
      price: String(p.price),
      stock: String(p.stock),
      category: p.category,
    });
    setModalOpen(true);
  };

  const handleDelete = (p: Product) => {
    Alert.alert("Hapus Produk", `Hapus "${p.name}"?`, [
      { text: "Batal", style: "cancel" },
      {
        text: "Hapus",
        style: "destructive",
        onPress: () => deleteProduct(p.id),
      },
    ]);
  };

  const handleSave = () => {
    const name = form.name.trim();
    const price = Number(form.price);
    const stock = Number(form.stock);
    if (
      !name ||
      Number.isNaN(price) ||
      price <= 0 ||
      Number.isNaN(stock) ||
      stock < 0
    ) {
      Alert.alert(
        "Data Tidak Valid",
        "Periksa kembali isian nama, harga, dan stok.",
      );
      return;
    }
    const data = { name, price, stock, category: form.category };
    if (editing) updateProduct({ ...data, id: editing.id });
    else addProduct(data);
    setModalOpen(false);
  };

  const renderItem = ({ item }: { item: Product }) => {
    const outOfStock = item.stock <= 0;
    return (
      <View style={styles.card}>
        <View style={styles.cardTop}>
          <View style={styles.cardInfo}>
            <Text style={styles.cardName}>{item.name}</Text>
            <View style={styles.badge}>
              <Text style={styles.badgeText}>{item.category}</Text>
            </View>
          </View>
          <View style={styles.cardActions}>
            <Pressable
              style={styles.iconBtn}
              onPress={() => openEdit(item)}
              hitSlop={6}
            >
              <Ionicons
                name="pencil-outline"
                size={16}
                color={colors.textMuted}
              />
            </Pressable>
            <Pressable
              style={styles.iconBtn}
              onPress={() => handleDelete(item)}
              hitSlop={6}
            >
              <Ionicons name="trash-outline" size={16} color={colors.danger} />
            </Pressable>
          </View>
        </View>
        <View style={styles.cardBottom}>
          <View>
            <Text style={styles.cardPrice}>{formatRupiah(item.price)}</Text>
            <Text style={[styles.cardStock, outOfStock && styles.stockEmpty]}>
              Stok: {item.stock}
            </Text>
          </View>
          <Pressable
            style={[styles.addBtn, outOfStock && styles.addBtnDisabled]}
            disabled={outOfStock}
            onPress={() => addToCart(item.id)}
          >
            <Ionicons name="add" size={18} color={colors.surface} />
            <Text style={styles.addBtnText}>Tambah</Text>
          </Pressable>
        </View>
      </View>
    );
  };

  return (
    <View style={styles.container}>
      <View style={styles.toolbar}>
        <View style={styles.searchWrap}>
          <FormInput
            icon="search-outline"
            style={styles.searchInput}
            placeholder="Cari produk..."
            value={query}
            onChangeText={setQuery}
          />
        </View>
        <Pressable style={styles.toolbarBtn} onPress={openAdd}>
          <Ionicons name="add" size={20} color={colors.surface} />
        </Pressable>
      </View>

      <View style={styles.chips}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.chipsRow}
        >
          {["Semua", ...PRODUCT_CATEGORIES].map((c) => {
            const active = c === category;
            return (
              <Pressable
                key={c}
                style={[styles.chip, active && styles.chipActive]}
                onPress={() => setCategory(c)}
              >
                <Text
                  style={[styles.chipText, active && styles.chipTextActive]}
                >
                  {c}
                </Text>
              </Pressable>
            );
          })}
        </ScrollView>
      </View>

      <FlatList
        data={filtered}
        keyExtractor={(item) => item.id}
        renderItem={renderItem}
        contentContainerStyle={styles.list}
        ItemSeparatorComponent={() => <View style={styles.separator} />}
        ListEmptyComponent={
          <View style={styles.empty}>
            <Ionicons name="cube-outline" size={48} color={colors.textMuted} />
            <Text style={styles.emptyTitle}>Produk tidak ditemukan</Text>
          </View>
        }
      />

      <Modal
        visible={modalOpen}
        transparent
        animationType="slide"
        onRequestClose={() => setModalOpen(false)}
      >
        <KeyboardAvoidingView
          style={styles.modalOverlay}
          behavior={Platform.OS === "ios" ? "padding" : undefined}
        >
          <View style={styles.modal}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>
                {editing ? "Edit Produk" : "Tambah Produk"}
              </Text>
              <Pressable onPress={() => setModalOpen(false)} hitSlop={8}>
                <Ionicons name="close" size={24} color={colors.text} />
              </Pressable>
            </View>
            <FormInput
              label="Nama Produk"
              placeholder="Nama produk"
              value={form.name}
              onChangeText={(name) => setForm((f) => ({ ...f, name }))}
            />
            <FormInput
              label="Harga (Rp)"
              placeholder="0"
              keyboardType="number-pad"
              value={form.price}
              onChangeText={(price) => setForm((f) => ({ ...f, price }))}
            />
            <FormInput
              label="Stok"
              placeholder="0"
              keyboardType="number-pad"
              value={form.stock}
              onChangeText={(stock) => setForm((f) => ({ ...f, stock }))}
            />
            <View style={styles.field}>
              <Text style={styles.fieldLabel}>Kategori</Text>
              <View style={styles.chipsContent}>
                {PRODUCT_CATEGORIES.map((c) => {
                  const active = c === form.category;
                  return (
                    <Pressable
                      key={c}
                      style={[styles.chip, active && styles.chipActive]}
                      onPress={() => setForm((f) => ({ ...f, category: c }))}
                    >
                      <Text
                        style={[
                          styles.chipText,
                          active && styles.chipTextActive,
                        ]}
                      >
                        {c}
                      </Text>
                    </Pressable>
                  );
                })}
              </View>
            </View>
            <Button title="Simpan" onPress={handleSave} />
          </View>
        </KeyboardAvoidingView>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  toolbar: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
  },
  searchWrap: {
    flex: 1,
  },
  searchInput: {
    height: 44,
  },
  toolbarBtn: {
    width: 44,
    height: 44,
    borderRadius: radius.md,
    backgroundColor: colors.primary,
    alignItems: "center",
    justifyContent: "center",
  },
  chips: {
    marginTop: spacing.md,
  },
  chipsContent: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.sm,
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.sm,
  },
  chipsRow: {
    flexDirection: "row",
    gap: spacing.sm,
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.sm,
  },
  chip: {
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.full,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
  },
  chipActive: {
    backgroundColor: colors.primary,
    borderColor: colors.primary,
  },
  chipText: {
    fontSize: 13,
    fontWeight: "600",
    color: colors.textMuted,
  },
  chipTextActive: {
    color: colors.surface,
  },
  list: {
    padding: spacing.lg,
    paddingTop: spacing.sm,
  },
  separator: {
    height: spacing.md,
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    gap: spacing.md,
  },
  cardTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-start",
  },
  cardInfo: {
    flex: 1,
    gap: spacing.xs,
  },
  cardName: {
    fontSize: 15,
    fontWeight: "700",
    color: colors.text,
  },
  badge: {
    alignSelf: "flex-start",
    backgroundColor: colors.primarySoft,
    borderRadius: radius.sm,
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
  },
  badgeText: {
    fontSize: 11,
    fontWeight: "600",
    color: colors.primaryDark,
  },
  cardActions: {
    flexDirection: "row",
    gap: spacing.xs,
  },
  iconBtn: {
    width: 32,
    height: 32,
    borderRadius: radius.sm,
    backgroundColor: colors.background,
    alignItems: "center",
    justifyContent: "center",
  },
  cardBottom: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  cardPrice: {
    fontSize: 16,
    fontWeight: "800",
    color: colors.text,
  },
  cardStock: {
    fontSize: 12,
    color: colors.textMuted,
    marginTop: 2,
  },
  stockEmpty: {
    color: colors.danger,
    fontWeight: "600",
  },
  addBtn: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.xs,
    backgroundColor: colors.primary,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  addBtnDisabled: {
    backgroundColor: colors.border,
  },
  addBtnText: {
    color: colors.surface,
    fontSize: 13,
    fontWeight: "700",
  },
  empty: {
    alignItems: "center",
    paddingTop: spacing.xxl,
    gap: spacing.sm,
  },
  emptyTitle: {
    fontSize: 15,
    fontWeight: "600",
    color: colors.textMuted,
  },
  modalOverlay: {
    flex: 1,
    justifyContent: "flex-end",
    backgroundColor: "rgba(15, 23, 42, 0.4)",
  },
  modal: {
    backgroundColor: colors.surface,
    borderTopLeftRadius: radius.xl,
    borderTopRightRadius: radius.xl,
    padding: spacing.lg,
    gap: spacing.md,
    paddingBottom: spacing.xxl,
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: "800",
    color: colors.text,
  },
  field: {
    gap: spacing.sm,
  },
  fieldLabel: {
    fontSize: 13,
    fontWeight: "600",
    color: colors.text,
  },
});
