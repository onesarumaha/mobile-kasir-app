import Ionicons from "@expo/vector-icons/Ionicons";
import { Link, router } from "expo-router";
import React, { useMemo } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { colors, radius, spacing } from "@/constants/theme";
import { formatRupiah } from "@/lib/format";
import { useStore } from "@/store/store";

export default function HomeScreen() {
  const { transactions, cartItems } = useStore();

  const todaySales = useMemo(() => {
    const today = new Date();
    const isToday = (iso: string) => {
      const d = new Date(iso);
      return (
        d.getDate() === today.getDate() &&
        d.getMonth() === today.getMonth() &&
        d.getFullYear() === today.getFullYear()
      );
    };
    return transactions
      .filter((t) => isToday(t.date))
      .reduce((sum, t) => sum + t.total, 0);
  }, [transactions]);

  const MENU = [
    {
      href: "/product" as const,
      title: "Produk",
      desc: "Kelola stok & produk",
      icon: "cube-outline" as const,
      bg: colors.primarySoft,
      color: colors.primaryDark,
    },
    {
      href: "/cart" as const,
      title: "Keranjang",
      desc: "Lihat pesanan",
      icon: "cart-outline" as const,
      bg: colors.warningSoft,
      color: "#B45309",
      badge: cartItems.length,
    },
    {
      href: "/checkout" as const,
      title: "Pembayaran",
      desc: "Proses transaksi",
      icon: "card-outline" as const,
      bg: "#DBEAFE",
      color: "#1D4ED8",
    },
    {
      href: "/history" as const,
      title: "Riwayat",
      desc: "Catatan transaksi",
      icon: "time-outline" as const,
      bg: "#FCE7F3",
      color: "#BE185D",
    },
  ];

  return (
    <SafeAreaView style={styles.safe} edges={["top", "left", "right"]}>
      <ScrollView contentContainerStyle={styles.content}>
        <View style={styles.header}>
          <View>
            <Text style={styles.greeting}>Halo, Admin 👋</Text>
            <Text style={styles.brand}>KasirKu</Text>
          </View>
          <Pressable
            style={styles.logout}
            onPress={() => router.replace("/")}
            hitSlop={8}
          >
            <Ionicons name="log-out-outline" size={22} color={colors.danger} />
          </Pressable>
        </View>

        <View style={styles.summary}>
          <Text style={styles.summaryLabel}>Penjualan Hari Ini</Text>
          <Text style={styles.summaryValue}>{formatRupiah(todaySales)}</Text>
          <View style={styles.summaryRow}>
            <Ionicons name="trending-up" size={16} color={colors.primary} />
            <Text style={styles.summaryMeta}>
              {transactions.length} transaksi tercatat
            </Text>
          </View>
        </View>

        <Text style={styles.sectionTitle}>Menu</Text>
        <View style={styles.grid}>
          {MENU.map((item) => (
            <Link key={item.href} href={item.href} asChild>
              <Pressable style={({ pressed }) => [styles.card, pressed && styles.cardPressed]}>
                <View style={[styles.cardIcon, { backgroundColor: item.bg }]}>
                  <Ionicons name={item.icon} size={26} color={item.color} />
                  {"badge" in item && item.badge ? (
                    <View style={styles.badge}>
                      <Text style={styles.badgeText}>{item.badge}</Text>
                    </View>
                  ) : null}
                </View>
                <Text style={styles.cardTitle}>{item.title}</Text>
                <Text style={styles.cardDesc}>{item.desc}</Text>
              </Pressable>
            </Link>
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    padding: spacing.lg,
    gap: spacing.lg,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  greeting: {
    fontSize: 14,
    color: colors.textMuted,
  },
  brand: {
    fontSize: 24,
    fontWeight: "800",
    color: colors.text,
  },
  logout: {
    width: 42,
    height: 42,
    borderRadius: radius.md,
    backgroundColor: colors.dangerSoft,
    alignItems: "center",
    justifyContent: "center",
  },
  summary: {
    backgroundColor: colors.primary,
    borderRadius: radius.xl,
    padding: spacing.lg,
  },
  summaryLabel: {
    fontSize: 13,
    color: colors.primarySoft,
  },
  summaryValue: {
    fontSize: 32,
    fontWeight: "800",
    color: colors.surface,
    marginTop: spacing.xs,
  },
  summaryRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.xs,
    marginTop: spacing.sm,
  },
  summaryMeta: {
    fontSize: 13,
    color: colors.surface,
    opacity: 0.9,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: "700",
    color: colors.text,
  },
  grid: {
    flexDirection: "row",
    flexWrap: "wrap",
    gap: spacing.md,
  },
  card: {
    width: "47%",
    flexGrow: 1,
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    gap: spacing.sm,
  },
  cardPressed: {
    opacity: 0.85,
  },
  cardIcon: {
    width: 48,
    height: 48,
    borderRadius: radius.md,
    alignItems: "center",
    justifyContent: "center",
  },
  badge: {
    position: "absolute",
    top: -6,
    right: -6,
    minWidth: 20,
    height: 20,
    borderRadius: 10,
    backgroundColor: colors.danger,
    alignItems: "center",
    justifyContent: "center",
    paddingHorizontal: 4,
  },
  badgeText: {
    fontSize: 11,
    fontWeight: "700",
    color: colors.surface,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: "700",
    color: colors.text,
  },
  cardDesc: {
    fontSize: 12,
    color: colors.textMuted,
  },
});
