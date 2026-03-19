import React, { useState, createContext, ReactNode, useEffect } from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { api } from "../services/api";

type AuthProviderProps = {
  children: ReactNode;
};

type SignInProps = {
  email: string;
  password: string;
};

type AuthContextData = {
  user: UserProps;
  isAuthenticated: boolean;
  signIn: (credentials: SignInProps) => Promise<void>;
  signOut: () => Promise<void>;
  loadingAuth: boolean
  loadingUserInfo:boolean
};

type UserProps = {
  id: string;
  name: string;
  email: string;
  token: string;
};

export const AuthContext = createContext({} as AuthContextData);

export function AuthProvider({ children }: AuthProviderProps) {
  const [user, setUser] = useState<UserProps>({
    id: "",
    name: "",
    email: "",
    token: "",
  });
  const [loadingAuth, setLoadingAuth] = useState<boolean>(false);
  const [loadingUserInfo, setLoandingUserInfo] = useState<boolean>(true);

  const isAuthenticated = !!user.name;

  useEffect(()=>{
    async function getUser() {
        const userInfo = await AsyncStorage.getItem('@pizzariabotafogo');
        let hasUser:UserProps = JSON.parse(userInfo || '{}')

        if(Object.keys(hasUser).length > 0){
             api.defaults.headers.common["Authorization"] = `Bearer ${hasUser.token}`;
             setUser({
                id:hasUser.id,
                name:hasUser.name,
                email:hasUser.email,
                token:hasUser.token
             })
        }
        setLoandingUserInfo(false)
    }

    getUser()
  },[])

  async function signIn({ email, password }: SignInProps) {
    setLoadingAuth(true);

    try {
      const response = await api.post("session", {
        email,
        password,
      });
      await AsyncStorage.setItem("@pizzariabotafogo", JSON.stringify(response.data));
      api.defaults.headers.common["Authorization"] = `Bearer ${response.data.token}`;
      setUser(response.data);
      setLoadingAuth(false);
    } catch (err) {
      console.log("erro ao acessar", err);
      setLoadingAuth(false);
    }
  }

  async function signOut(){
    await AsyncStorage.clear()
    .then(()=>{
        setUser({
            id:'',
            name:'',
            email:'',
            token:''

        })
    })
  }

  return (
    <AuthContext.Provider
      value={{
        user,
        isAuthenticated,
        signIn,
        signOut,
        loadingAuth,
        loadingUserInfo
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}
