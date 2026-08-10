import Ionicons from "@expo/vector-icons/Ionicons";
import { router } from "expo-router";
import React from "react";
import {
  Alert,
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { Button } from "@/components/form";
import { colors, radius, spacing } from "@/constants/theme";
import { formatRupiah } from "@/lib/format";
import { useStore } from "@/store/store";

export default function CartScreen() {
  const { cartItems, cartTotal, setCartQty, removeFromCart } = useStore();

  if (cartItems.length === 0) {
    return (
      <View style={styles.empty}>
        <View style={styles.emptyIcon}>
          <Ionicons name="cart-outline" size={48} color={colors.textMuted} />
        </View>
        <Text style={styles.emptyTitle}>Keranjang Kosong</Text>
        <Text style={styles.emptyDesc}>
          Tambahkan produk dari halaman Produk
        </Text>
        <Pressable
          style={styles.emptyBtn}
          onPress={() => router.replace("/product")}
        >
          <Text style={styles.emptyBtnText}>Lihat Produk</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <View style={styles.container}>
      <FlatList
        data={cartItems}
        keyExtractor={(item) => item.product.id}
        contentContainerStyle={styles.list}
        ItemSeparatorComponent={() => <View style={styles.separator} />}
        renderItem={({ item }) => (
          <View style={styles.card}>
            <View style={styles.cardInfo}>
              <Text style={styles.name}>{item.product.name}</Text>
              <Text style={styles.price}>{formatRupiah(item.product.price)}</Text>
            </View>
            <View style={styles.cardRight}>
              <View style={styles.stepper}>
                <Pressable
                  style={styles.stepBtn}
                  onPress={() => setCartQty(item.productId, item.qty - 1)}
                >
                  <Ionicons name="remove" size={16} color={colors.text} />
                </Pressable>
                <Text style={styles.qty}>{item.qty}</Text>
                <Pressable
                  style={styles.stepBtn}
                  onPress={() => setCartQty(item.productId, item.qty + 1)}
                >
                  <Ionicons name="add" size={16} color={colors.text} />
                </Pressable>
              </View>
              <Pressable
                onPress={() => {
                  Alert.alert(
                    "Hapus Item",
                    `Hapus "${item.product.name}" dari keranjang?`,
                    [
                      { text: "Batal", style: "cancel" },
                      {
                        text: "Hapus",
                        style: "destructive",
                        onPress: () => removeFromCart(item.productId),
                      },
                    ]
                  );
                }}
                hitSlop={8}
              >
                <Ionicons name="trash-outline" size={18} color={colors.danger} />
              </Pressable>
            </View>
            <Text style={styles.subtotal}>
              Subtotal: {formatRupiah(item.product.price * item.qty)}
            </Text>
          </View>
        )}
      />

      <View style={styles.footer}>
        <View style={styles.totalRow}>
          <Text style={styles.totalLabel}>Total</Text>
          <Text style={styles.totalValue}>{formatRupiah(cartTotal)}</Text>
        </View>
        <Button title="Lanjut ke Pembayaran" onPress={() => router.push("/checkout")} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
  empty: {
    flex: 1,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: colors.background,
    padding: spacing.lg,
    gap: spacing.sm,
  },
  emptyIcon: {
    width: 96,
    height: 96,
    borderRadius: radius.xl,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: spacing.sm,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: colors.text,
  },
  emptyDesc: {
    fontSize: 14,
    color: colors.textMuted,
    textAlign: "center",
  },
  emptyBtn: {
    marginTop: spacing.md,
    backgroundColor: colors.primary,
    borderRadius: radius.md,
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.md,
  },
  emptyBtnText: {
    color: colors.surface,
    fontSize: 14,
    fontWeight: "700",
  },
  list: {
    padding: spacing.lg,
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
    gap: spacing.sm,
  },
  cardInfo: {
    gap: spacing.xs,
  },
  name: {
    fontSize: 15,
    fontWeight: "700",
    color: colors.text,
  },
  price: {
    fontSize: 13,
    color: colors.textMuted,
  },
  cardRight: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  stepper: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.md,
    backgroundColor: colors.background,
    borderRadius: radius.md,
    padding: spacing.xs,
  },
  stepBtn: {
    width: 32,
    height: 32,
    borderRadius: radius.sm,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: "center",
    justifyContent: "center",
  },
  qty: {
    fontSize: 15,
    fontWeight: "700",
    color: colors.text,
    minWidth: 24,
    textAlign: "center",
  },
  subtotal: {
    fontSize: 13,
    fontWeight: "700",
    color: colors.primaryDark,
  },
  footer: {
    backgroundColor: colors.surface,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    padding: spacing.lg,
    gap: spacing.md,
    paddingBottom: spacing.xl,
  },
  totalRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  totalLabel: {
    fontSize: 15,
    color: colors.textMuted,
  },
  totalValue: {
    fontSize: 22,
    fontWeight: "800",
    color: colors.text,
  },
});
