import Ionicons from "@expo/vector-icons/Ionicons";
import { router } from "expo-router";
import React, { useMemo, useState } from "react";
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { Button, FormInput } from "@/components/form";
import { colors, radius, spacing } from "@/constants/theme";
import { formatRupiah } from "@/lib/format";
import { useStore } from "@/store/store";

type Method = {
  id: string;
  label: string;
  icon: keyof typeof Ionicons.glyphMap;
};

const METHODS: Method[] = [
  { id: "tunai", label: "Tunai", icon: "cash-outline" },
  { id: "qris", label: "QRIS", icon: "qr-code-outline" },
  { id: "debit", label: "Kartu Debit", icon: "card-outline" },
  { id: "transfer", label: "Transfer", icon: "phone-portrait-outline" },
];

const QUICK_AMOUNTS = [50000, 100000, 200000, 500000];

export default function CheckoutScreen() {
  const { cartItems, cartTotal, checkout } = useStore();
  const [method, setMethod] = useState("tunai");
  const [paidInput, setPaidInput] = useState("");
  const [done, setDone] = useState<{ total: number; paid: number; change: number } | null>(null);

  const paid = Number(paidInput) || 0;
  const isCash = method === "tunai";
  const change = isCash ? paid - cartTotal : 0;
  const canPay = isCash ? paid >= cartTotal : cartTotal > 0;

  const items = useMemo(
    () =>
      cartItems.map((item) => ({
        name: item.product.name,
        price: item.product.price,
        qty: item.qty,
      })),
    [cartItems]
  );

  const handlePay = () => {
    if (!canPay) {
      if (isCash) Alert.alert("Uang Tidak Cukup", "Nominal uang kurang dari total belanja.");
      return;
    }
    const finalPaid = isCash ? paid : cartTotal;
    const transaction = {
      items,
      total: cartTotal,
      paid: finalPaid,
      change: finalPaid - cartTotal,
      paymentMethod: METHODS.find((m) => m.id === method)?.label ?? method,
    };
    checkout(transaction);
    setDone({ total: cartTotal, paid: finalPaid, change: finalPaid - cartTotal });
  };

  const finish = () => {
    setDone(null);
    router.replace("/home");
  };

  if (done) {
    return (
      <View style={styles.success}>
        <View style={styles.successIcon}>
          <Ionicons name="checkmark" size={48} color={colors.surface} />
        </View>
        <Text style={styles.successTitle}>Pembayaran Berhasil</Text>
        <Text style={styles.successSub}>Transaksi telah dicatat</Text>

        <View style={styles.successCard}>
          <View style={styles.successRow}>
            <Text style={styles.successLabel}>Total</Text>
            <Text style={styles.successValue}>{formatRupiah(done.total)}</Text>
          </View>
          <View style={styles.successRow}>
            <Text style={styles.successLabel}>Dibayar</Text>
            <Text style={styles.successValue}>{formatRupiah(done.paid)}</Text>
          </View>
          <View style={styles.successDivider} />
          <View style={styles.successRow}>
            <Text style={styles.successLabel}>Kembalian</Text>
            <Text style={[styles.successValue, styles.successChange]}>
              {formatRupiah(done.change)}
            </Text>
          </View>
        </View>

        <Pressable style={styles.historyLink} onPress={() => router.replace("/history")}>
          <Text style={styles.historyLinkText}>Lihat Riwayat Transaksi</Text>
        </Pressable>
        <Button title="Selesai" onPress={finish} />
      </View>
    );
  }

  if (cartItems.length === 0) {
    return (
      <View style={styles.empty}>
        <Ionicons name="cart-outline" size={48} color={colors.textMuted} />
        <Text style={styles.emptyTitle}>Keranjang Kosong</Text>
        <Text style={styles.emptyDesc}>Tidak ada produk yang bisa dibayar</Text>
        <Pressable style={styles.emptyBtn} onPress={() => router.replace("/product")}>
          <Text style={styles.emptyBtnText}>Lihat Produk</Text>
        </Pressable>
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      style={styles.container}
      behavior={Platform.OS === "ios" ? "padding" : undefined}
    >
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.sectionTitle}>Item Pesanan</Text>
        <View style={styles.card}>
          {items.map((item, idx) => (
            <View key={idx} style={styles.itemRow}>
              <View style={styles.itemInfo}>
                <Text style={styles.itemName}>{item.name}</Text>
                <Text style={styles.itemMeta}>
                  {item.qty} × {formatRupiah(item.price)}
                </Text>
              </View>
              <Text style={styles.itemTotal}>
                {formatRupiah(item.price * item.qty)}
              </Text>
            </View>
          ))}
          <View style={styles.cardDivider} />
          <View style={styles.itemRow}>
            <Text style={styles.grandLabel}>Total</Text>
            <Text style={styles.grandTotal}>{formatRupiah(cartTotal)}</Text>
          </View>
        </View>

        <Text style={styles.sectionTitle}>Metode Pembayaran</Text>
        <View style={styles.methods}>
          {METHODS.map((m) => {
            const active = m.id === method;
            return (
              <Pressable
                key={m.id}
                style={[styles.method, active && styles.methodActive]}
                onPress={() => {
                  setMethod(m.id);
                  if (m.id !== "tunai") setPaidInput("");
                }}
              >
                <Ionicons
                  name={m.icon}
                  size={22}
                  color={active ? colors.primary : colors.textMuted}
                />
                <Text style={[styles.methodText, active && styles.methodTextActive]}>
                  {m.label}
                </Text>
                {active ? (
                  <Ionicons name="checkmark-circle" size={18} color={colors.primary} />
                ) : null}
              </Pressable>
            );
          })}
        </View>

        {isCash ? (
          <View style={styles.cashBox}>
            <FormInput
              label="Uang Diterima (Rp)"
              icon="cash-outline"
              placeholder="0"
              keyboardType="number-pad"
              value={paidInput}
              onChangeText={setPaidInput}
            />
            <View style={styles.quickRow}>
              <Pressable
                style={styles.quickBtn}
                onPress={() => setPaidInput(String(cartTotal))}
              >
                <Text style={styles.quickBtnText}>Uang Pas</Text>
              </Pressable>
              {QUICK_AMOUNTS.map((amount) => (
                <Pressable
                  key={amount}
                  style={styles.quickBtn}
                  onPress={() =>
                    setPaidInput(String((Number(paidInput) || 0) + amount))
                  }
                >
                  <Text style={styles.quickBtnText}>
                    {formatRupiah(amount).replace(/\s000$/, "rb")}
                  </Text>
                </Pressable>
              ))}
            </View>
            {paid > 0 ? (
              <View style={styles.changeRow}>
                <Text style={styles.changeLabel}>Kembalian</Text>
                <Text
                  style={[
                    styles.changeValue,
                    change < 0 && styles.changeNegative,
                  ]}
                >
                  {formatRupiah(change)}
                </Text>
              </View>
            ) : null}
          </View>
        ) : null}
      </ScrollView>

      <View style={styles.footer}>
        <Button title="Bayar Sekarang" onPress={handlePay} />
      </View>
    </KeyboardAvoidingView>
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
  emptyTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: colors.text,
  },
  emptyDesc: {
    fontSize: 14,
    color: colors.textMuted,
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
  content: {
    padding: spacing.lg,
    gap: spacing.md,
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: "700",
    color: colors.text,
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    gap: spacing.sm,
  },
  itemRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    gap: spacing.md,
  },
  itemInfo: {
    flex: 1,
    gap: 2,
  },
  itemName: {
    fontSize: 14,
    fontWeight: "600",
    color: colors.text,
  },
  itemMeta: {
    fontSize: 12,
    color: colors.textMuted,
  },
  itemTotal: {
    fontSize: 14,
    fontWeight: "700",
    color: colors.text,
  },
  cardDivider: {
    height: 1,
    backgroundColor: colors.border,
    marginVertical: spacing.xs,
  },
  grandLabel: {
    fontSize: 15,
    fontWeight: "700",
    color: colors.text,
  },
  grandTotal: {
    fontSize: 18,
    fontWeight: "800",
    color: colors.text,
  },
  methods: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.sm,
  },
  method: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.md,
  },
  methodActive: {
    borderColor: colors.primary,
    backgroundColor: colors.primarySoft,
  },
  methodText: {
    fontSize: 13,
    fontWeight: "600",
    color: colors.textMuted,
  },
  methodTextActive: {
    color: colors.primaryDark,
  },
  cashBox: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    gap: spacing.md,
  },
  quickRow: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.sm,
  },
  quickBtn: {
    backgroundColor: colors.background,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: radius.md,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  quickBtnText: {
    fontSize: 12,
    fontWeight: "600",
    color: colors.primaryDark,
  },
  changeRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    backgroundColor: colors.primarySoft,
    borderRadius: radius.md,
    padding: spacing.md,
  },
  changeLabel: {
    fontSize: 14,
    fontWeight: "600",
    color: colors.primaryDark,
  },
  changeValue: {
    fontSize: 18,
    fontWeight: "800",
    color: colors.primaryDark,
  },
  changeNegative: {
    color: colors.danger,
  },
  footer: {
    backgroundColor: colors.surface,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    padding: spacing.lg,
    paddingBottom: spacing.xl,
  },
  success: {
    flex: 1,
    backgroundColor: colors.background,
    justifyContent: "center",
    padding: spacing.lg,
    gap: spacing.md,
  },
  successIcon: {
    alignSelf: "center",
    width: 96,
    height: 96,
    borderRadius: 48,
    backgroundColor: colors.primary,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: spacing.sm,
  },
  successTitle: {
    fontSize: 22,
    fontWeight: "800",
    color: colors.text,
    textAlign: "center",
  },
  successSub: {
    fontSize: 14,
    color: colors.textMuted,
    textAlign: "center",
    marginBottom: spacing.sm,
  },
  successCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.lg,
    gap: spacing.sm,
  },
  successRow: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  successLabel: {
    fontSize: 14,
    color: colors.textMuted,
  },
  successValue: {
    fontSize: 15,
    fontWeight: "700",
    color: colors.text,
  },
  successDivider: {
    height: 1,
    backgroundColor: colors.border,
  },
  successChange: {
    fontSize: 20,
    color: colors.primaryDark,
  },
  historyLink: {
    alignItems: "center",
    paddingVertical: spacing.sm,
  },
  historyLinkText: {
    fontSize: 14,
    fontWeight: "600",
    color: colors.primary,
  },
});
