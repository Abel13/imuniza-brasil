import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { Stack } from "expo-router";
import * as SplashScreen from "expo-splash-screen";
import React, { useEffect } from "react";
import { StyleSheet } from "react-native";
import { GestureHandlerRootView } from "react-native-gesture-handler";
import { StatusBar } from "expo-status-bar";
import { ErrorBoundary } from "../components/ErrorBoundary";

SplashScreen.preventAutoHideAsync();

const queryClient = new QueryClient();
const statusBarStyle = "auto" as const;

function RootLayoutNav() {
  return (
    <Stack
      screenOptions={{
        headerBackButtonDisplayMode: "minimal",
        headerStyle: {
          backgroundColor: "#3B82F6",
        },
        headerTintColor: "#FFFFFF",
        headerTitleStyle: {
          fontWeight: "600",
        },
      }}
    >
      <Stack.Screen
        name="setup"
        options={{
          title: "Configurar Perfil",
          headerShown: true,
        }}
      />
      <Stack.Screen
        name="index"
        options={{
          title: "Calendário de Vacinas",
          headerShown: true,
        }}
      />
      <Stack.Screen
        name="alerts"
        options={{
          title: "Alertas",
          headerShown: true,
        }}
      />
      <Stack.Screen
        name="vaccine-details"
        options={{
          title: "Detalhes da Vacina",
          headerShown: true,
          presentation: "modal",
        }}
      />
      <Stack.Screen
        name="add-vaccine"
        options={{
          title: "Adicionar Vacina",
          headerShown: false,
          presentation: "modal",
        }}
      />
    </Stack>
  );
}

export default function RootLayout() {
  useEffect(() => {
    const hideSplash = async () => {
      try {
        await SplashScreen.hideAsync();
      } catch (error) {
        console.log("Error hiding splash screen:", error);
      }
    };

    hideSplash();
  }, []);

  return (
    <ErrorBoundary>
      <QueryClientProvider client={queryClient}>
        <GestureHandlerRootView style={styles.container}>
          <StatusBar style={statusBarStyle} />
          <RootLayoutNav />
        </GestureHandlerRootView>
      </QueryClientProvider>
    </ErrorBoundary>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});
