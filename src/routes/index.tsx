import React, { useContext } from "react";
import { AuthContext } from "../contexts/AuthContext"; 
import { View, ActivityIndicator } from "react-native";

import AppRoutes from "./app.routes";
import AuthRoutes from "./auth.routes";

function Routes() {
  const {isAuthenticated,loadingUserInfo} = useContext(AuthContext)
  

  if (loadingUserInfo) {
    return (
      <View
        style={{
          flex: 1,
          backgroundColor: "#1D1D2E",
          justifyContent: "center",
          alignItems: "center",
        }}
      >

        <ActivityIndicator size={60} color="#FFF"/>
      </View>
    );
  }

  return isAuthenticated ? <AppRoutes /> : <AuthRoutes />;
}

export default Routes;
