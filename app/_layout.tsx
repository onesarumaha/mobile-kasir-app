import { Stack } from "expo-router";
import { StatusBar } from "expo-status-bar";
import { colors } from "@/constants/theme";
import { StoreProvider } from "@/store/store";

export default function RootLayout() {
  return (
    <StoreProvider>
      <StatusBar style="dark" />
      <Stack
        screenOptions={{
          headerStyle: { backgroundColor: colors.background },
          headerShadowVisible: false,
          headerTintColor: colors.text,
          headerTitleStyle: { fontWeight: "700" },
          contentStyle: { backgroundColor: colors.background },
        }}
      >
        <Stack.Screen name="index" options={{ headerShown: false }} />
        <Stack.Screen
          name="register"
          options={{ headerShown: false, animation: "slide_from_right" }}
        />
        <Stack.Screen name="home" options={{ headerShown: false }} />
        <Stack.Screen name="product" options={{ title: "Produk" }} />
        <Stack.Screen name="cart" options={{ title: "Keranjang" }} />
        <Stack.Screen name="checkout" options={{ title: "Pembayaran" }} />
        <Stack.Screen name="history" options={{ title: "Riwayat" }} />
      </Stack>
    </StoreProvider>
  );
}
