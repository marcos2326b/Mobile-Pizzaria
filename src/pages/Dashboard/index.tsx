import React, { useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  TextInput,
  StyleSheet,
  ActivityIndicator,
} from "react-native";
import { useForm, Controller } from "react-hook-form";
import * as yup from "yup";
import { yupResolver } from "@hookform/resolvers/yup";
import { useNavigation } from "@react-navigation/native";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { StackParamsList } from "../../routes/app.routes";
import { api } from "../../services/api";

type FormValues = {
  number: number;
  name?: string;
};

const schema = yup.object({
  number: yup.number().required("O número da mesa é obrigatório"),
});

export default function Dashboard() {
  const [loading, setLoading] = useState<boolean>(false);
  const navigation =
    useNavigation<NativeStackNavigationProp<StackParamsList>>();

  const {
    control,
    handleSubmit,
    reset,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: yupResolver(schema),
  });

  async function openOrder(data: FormValues) {
    setLoading(true);

    try {
      const response = await api.post("/order", {
        table: data.number,
        name: data?.name,
      });
      navigation.navigate("Order", {
        number: response.data.table,
        order_id: response.data.id,
      });
      reset();
      setLoading(false);
    } catch (err) {
      console.log(err);
    }
  }

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Novo pedido</Text>
      <Controller
        control={control}
        name="number"
        render={({ field: { onChange, value } }) => (
          <TextInput
            placeholder="Número da mesa"
            placeholderTextColor="#F0F0F0"
            onChangeText={(text) =>
              onChange(text === "" ? undefined : Number(text))
            }
            value={value ? String(value) : ""}
            style={styles.input}
            keyboardType="numeric"
          />
        )}
      />
      {errors.number && (
        <Text style={styles.errorText}>{errors.number.message}</Text>
      )}

      <Controller
        control={control}
        name="name"
        render={({ field: { onChange, value } }) => (
          <TextInput
            placeholder="Nome do cliente"
            placeholderTextColor="#F0F0F0"
            onChangeText={(text) => onChange(text)}
            value={value}
            style={styles.input}
          />
        )}
      />

      <TouchableOpacity style={styles.button} onPress={handleSubmit(openOrder)}>
        {loading ? (
          <ActivityIndicator size={25} color="#FFF" />
        ) : (
          <Text style={styles.buttonText}>Abrir mesa</Text>
        )}
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    paddingVertical: 15,
    backgroundColor: "#1d1d2e",
  },
  title: {
    fontSize: 30,
    fontWeight: "bold",
    color: "#FFF",
    marginBottom: 24,
  },
  input: {
    width: "90%",
    height: 60,
    backgroundColor: "#101026",
    borderRadius: 4,
    paddingHorizontal: 8,
    textAlign: "center",
    fontSize: 22,
    color: "#FFF",
    marginBottom: 12,
  },
  button: {
    width: "90%",
    height: 40,
    backgroundColor: "#3fffa3",
    borderRadius: 4,
    marginVertical: 12,
    justifyContent: "center",
    alignItems: "center",
  },
  buttonText: {
    fontSize: 18,
    color: "#101026",
    fontWeight: "bold",
  },
  errorText: {
    width: "90%",
    color: "#ff6961",
    marginBottom: 8,
  },
});
