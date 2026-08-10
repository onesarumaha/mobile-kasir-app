import { Button, FormInput } from "@/components/form";
import { colors, radius, spacing } from "@/constants/theme";
import Ionicons from "@expo/vector-icons/Ionicons";
import { Link, router } from "expo-router";
import React, { useState } from "react";
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useStore } from "@/store/store";

type Errors = {
  name?: string;
  email?: string;
  store?: string;
  password?: string;
  confirm?: string;
};

export default function RegisterScreen() {
  const { registerUser, users } = useStore();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [store, setStore] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [errors, setErrors] = useState<Errors>({});
  const [loading, setLoading] = useState(false);

  const validate = () => {
    const next: Errors = {};
    if (!name.trim()) next.name = "Nama wajib diisi";
    if (!email.trim()) next.email = "Email wajib diisi";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim()))
      next.email = "Format email tidak valid";
    else if ((users ?? []).some((u) => u.email.toLowerCase() === email.trim().toLowerCase()))
      next.email = "Email sudah terdaftar";
    if (!store.trim()) next.store = "Nama toko wajib diisi";
    if (!password) next.password = "Kata sandi wajib diisi";
    else if (password.length < 6)
      next.password = "Kata sandi minimal 6 karakter";
    if (confirm !== password) next.confirm = "Kata sandi tidak sama";
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleRegister = () => {
    if (!validate()) return;
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      registerUser({
        name: name.trim(),
        email: email.trim(),
        store: store.trim(),
        password,
      });
      router.replace({ pathname: "/", params: { registered: "1" } });
    }, 800);
  };

  return (
    <SafeAreaView style={styles.safe}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === "ios" ? "padding" : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
        >
          <Pressable style={styles.back} onPress={() => router.back()}>
            <Ionicons name="chevron-back" size={22} color={colors.text} />
          </Pressable>

          <View style={styles.header}>
            <Text style={styles.title}>Buat Akun</Text>
            <Text style={styles.subtitle}>
              Daftar untuk mulai mengelola tokomu
            </Text>
          </View>

          <View style={styles.form}>
            <FormInput
              label="Nama Lengkap"
              icon="person-outline"
              placeholder="Nama kamu"
              value={name}
              onChangeText={setName}
              error={errors.name}
            />
            <FormInput
              label="Email"
              icon="mail-outline"
              placeholder="nama@email.com"
              value={email}
              onChangeText={setEmail}
              keyboardType="email-address"
              error={errors.email}
            />
            <FormInput
              label="Nama Toko"
              icon="storefront-outline"
              placeholder="Nama tokomu"
              value={store}
              onChangeText={setStore}
              error={errors.store}
            />
            <FormInput
              label="Kata Sandi"
              icon="lock-closed-outline"
              placeholder="Minimal 6 karakter"
              value={password}
              onChangeText={setPassword}
              secureTextEntry
              error={errors.password}
            />
            <FormInput
              label="Konfirmasi Kata Sandi"
              icon="lock-closed-outline"
              placeholder="Ulangi kata sandi"
              value={confirm}
              onChangeText={setConfirm}
              secureTextEntry
              error={errors.confirm}
            />

            <Button
              title="Daftar"
              onPress={handleRegister}
              loading={loading}
              disabled={loading}
            />

            <View style={styles.loginRow}>
              <Text style={styles.loginText}>Sudah punya akun? </Text>
              <Link href="/" style={styles.loginLink}>
                Masuk
              </Link>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: colors.background,
  },
  flex: {
    flex: 1,
  },
  content: {
    flexGrow: 1,
    justifyContent: "center",
    padding: spacing.lg,
  },
  back: {
    width: 40,
    height: 40,
    borderRadius: radius.md,
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: colors.border,
    alignItems: "center",
    justifyContent: "center",
    marginBottom: spacing.lg,
  },
  header: {
    marginBottom: spacing.lg,
  },
  title: {
    fontSize: 26,
    fontWeight: "800",
    color: colors.text,
  },
  subtitle: {
    fontSize: 14,
    color: colors.textMuted,
    marginTop: spacing.xs,
  },
  form: {
    backgroundColor: colors.surface,
    borderRadius: radius.xl,
    padding: spacing.lg,
    borderWidth: 1,
    borderColor: colors.border,
    gap: spacing.md,
  },
  loginRow: {
    flexDirection: "row",
    justifyContent: "center",
    marginTop: spacing.sm,
  },
  loginText: {
    fontSize: 14,
    color: colors.textMuted,
  },
  loginLink: {
    fontSize: 14,
    fontWeight: "700",
    color: colors.primary,
  },
});
