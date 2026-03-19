import React from "react";
import { StatusBar } from "react-native";
import { NavigationContainer } from "@react-navigation/native";
import { SafeAreaProvider, SafeAreaView } from "react-native-safe-area-context";
import Routes from "./src/routes";
import { AuthProvider } from "./src/contexts/AuthContext";

export default function App() {
  return (
    <SafeAreaProvider>
      <NavigationContainer>
        <AuthProvider>
          <StatusBar
            backgroundColor="#1d1d2e"
            barStyle="light-content"
            translucent={false}
          />
          <SafeAreaView
            style={{ flex: 1, backgroundColor: "#1d1d2e" }}
            edges={["top"]}
          >
            <Routes />
          </SafeAreaView>
        </AuthProvider>
      </NavigationContainer>
    </SafeAreaProvider>
  );
}
