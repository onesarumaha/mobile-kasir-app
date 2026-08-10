import Ionicons from "@expo/vector-icons/Ionicons";
import React, { useState } from "react";
import {
  FlatList,
  Pressable,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { colors, radius, spacing } from "@/constants/theme";
import { formatDate, formatRupiah, formatTime } from "@/lib/format";
import { useStore } from "@/store/store";
import type { Transaction } from "@/store/types";

function TransactionCard({ tx }: { tx: Transaction }) {
  const [expanded, setExpanded] = useState(false);
  const itemCount = tx.items.reduce((sum, i) => sum + i.qty, 0);

  return (
    <View style={styles.card}>
      <Pressable style={styles.cardHeader} onPress={() => setExpanded((v) => !v)}>
        <View style={styles.cardInfo}>
          <View style={styles.cardMeta}>
            <Ionicons name="receipt-outline" size={18} color={colors.primary} />
            <Text style={styles.cardDate}>
              {formatDate(tx.date)} · {formatTime(tx.date)}
            </Text>
          </View>
          <Text style={styles.cardCount}>
            #{tx.id.toUpperCase().slice(-6)} · {itemCount} item · {tx.paymentMethod}
          </Text>
        </View>
        <View style={styles.cardRight}>
          <Text style={styles.cardTotal}>{formatRupiah(tx.total)}</Text>
          <Ionicons
            name={expanded ? "chevron-up" : "chevron-down"}
            size={18}
            color={colors.textMuted}
          />
        </View>
      </Pressable>

      {expanded ? (
        <View style={styles.detail}>
          {tx.items.map((item, idx) => (
            <View key={idx} style={styles.detailRow}>
              <Text style={styles.detailName}>
                {item.name} × {item.qty}
              </Text>
              <Text style={styles.detailPrice}>
                {formatRupiah(item.price * item.qty)}
              </Text>
            </View>
          ))}
          <View style={styles.detailDivider} />
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Total</Text>
            <Text style={styles.detailTotal}>{formatRupiah(tx.total)}</Text>
          </View>
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Dibayar</Text>
            <Text style={styles.detailValue}>{formatRupiah(tx.paid)}</Text>
          </View>
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Kembalian</Text>
            <Text style={styles.detailValue}>{formatRupiah(tx.change)}</Text>
          </View>
        </View>
      ) : null}
    </View>
  );
}

export default function HistoryScreen() {
  const { transactions } = useStore();

  if (transactions.length === 0) {
    return (
      <View style={styles.empty}>
        <View style={styles.emptyIcon}>
          <Ionicons name="receipt-outline" size={48} color={colors.textMuted} />
        </View>
        <Text style={styles.emptyTitle}>Belum Ada Transaksi</Text>
        <Text style={styles.emptyDesc}>
          Riwayat penjualan akan tampil di sini setelah pembayaran
        </Text>
      </View>
    );
  }

  return (
    <FlatList
      style={styles.container}
      data={transactions}
      keyExtractor={(item) => item.id}
      contentContainerStyle={styles.list}
      ItemSeparatorComponent={() => <View style={styles.separator} />}
      renderItem={({ item }) => <TransactionCard tx={item} />}
    />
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
  },
  cardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: spacing.md,
    gap: spacing.sm,
  },
  cardInfo: {
    flex: 1,
    gap: spacing.xs,
  },
  cardMeta: {
    flexDirection: "row",
    alignItems: "center",
    gap: spacing.sm,
  },
  cardDate: {
    fontSize: 14,
    fontWeight: "700",
    color: colors.text,
  },
  cardCount: {
    fontSize: 12,
    color: colors.textMuted,
  },
  cardRight: {
    alignItems: "flex-end",
    gap: spacing.xs,
  },
  cardTotal: {
    fontSize: 15,
    fontWeight: "800",
    color: colors.text,
  },
  detail: {
    borderTopWidth: 1,
    borderTopColor: colors.border,
    padding: spacing.md,
    gap: spacing.sm,
  },
  detailRow: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  detailName: {
    flex: 1,
    fontSize: 13,
    color: colors.text,
  },
  detailPrice: {
    fontSize: 13,
    fontWeight: "600",
    color: colors.text,
  },
  detailDivider: {
    height: 1,
    backgroundColor: colors.border,
    marginVertical: spacing.xs,
  },
  detailLabel: {
    fontSize: 13,
    color: colors.textMuted,
  },
  detailValue: {
    fontSize: 13,
    fontWeight: "600",
    color: colors.text,
  },
  detailTotal: {
    fontSize: 14,
    fontWeight: "800",
    color: colors.text,
  },
});
