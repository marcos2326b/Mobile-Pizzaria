import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  StyleSheet,
  TouchableOpacity,
  TextInput,
  FlatList,
} from "react-native";
import { useRoute, RouteProp, useNavigation } from "@react-navigation/native";
import { Feather } from "@expo/vector-icons";
import { api } from "../../services/api";
import { Controller, useForm } from "react-hook-form";
import { yupResolver } from "@hookform/resolvers/yup";
import { Picker } from "@react-native-picker/picker";
import ListItem from "../../components/ListItems";
import {
  CategoryProps,
  FormValues,
  ItemProps,
  ProductProps,
  RouterDetailParams,
} from "./@types";
import { schema } from "./schema";
import { NativeStackNavigationProp } from "@react-navigation/native-stack";
import { StackParamsList } from "../../routes/app.routes";

type OrderRouteProps = RouteProp<RouterDetailParams, "Order">;

export default function Order() {
  const {
    control,
    handleSubmit,
    watch,
    reset,
    getValues,
    formState: { errors },
  } = useForm<FormValues>({
    resolver: yupResolver(schema),
  });

  const route = useRoute<OrderRouteProps>();
  const navigation =
    useNavigation<NativeStackNavigationProp<StackParamsList>>();

  const [category, setCategory] = useState<CategoryProps[]>([]);
  const [products, setProducts] = useState<ProductProps[]>([]);
  const [items, setItems] = useState<ItemProps[]>([]);

  async function handleCloseOrder() {
    try {
      await api.delete("/order", {
        params: {
          order_id: route.params?.order_id,
        },
      });
      navigation.goBack();
    } catch (err) {
      console.log(err);
    }
  }

  async function handleAdd(data: FormValues) {
    const response = await api.post("/order/add", {
      order_id: route.params?.order_id,
      product_id: data.product,
      amount: data.amount,
    });

    let item = {
      id: response.data.id,
      product_id: response.data.product_id as string,
      amount: response.data.amount,
      name: products?.find((item) => item.id === getValues("product"))
        ?.name as string,
    };

    setItems((oldArray) => [...oldArray, item]);
    reset();
  }

  async function handleDeleteItem(item_id: string) {
    try {
      await api.delete("/order/remove", {
        params: {
          item_id: item_id,
        },
      });
      let removeItem = items.filter((item) => item.id !== item_id);
      setItems(removeItem);
    } catch (err) {
      console.log(err);
    }
  }

  async function handleFinishOrder() {
    navigation.navigate("FinishOrder", {
      number: route.params.number,
      order_id: route.params.order_id,
    });
  }

  useEffect(() => {
    async function loadCategory() {
      const response = await api.get("/listcategory");
      setCategory(response.data);
    }

    loadCategory();
  }, []);

  useEffect(() => {
    async function loadproducts() {
      const response = await api.get("/category/product", {
        params: {
          category_id: getValues("category"),
        },
      });
      setProducts(response.data);

      if (response.data.length > 0) {
        reset({
          ...getValues(),
          product: response.data[0].id,
        });
      }
    }

    loadproducts();
  }, [watch("category")]);

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>Mesa {route.params.number}</Text>
        {items?.length <= 0 && (
          <TouchableOpacity onPress={handleCloseOrder}>
            <Feather name="trash-2" size={28} color="#FF3F4b" />
          </TouchableOpacity>
        )}
      </View>

      {category.length > 0 && (
        <Controller
          control={control}
          name="category"
          defaultValue={category[0]?.id}
          render={({ field: { onChange, value } }) => (
            <View style={styles.input}>
              <Picker
                selectedValue={value}
                onValueChange={(itemValue) => onChange(itemValue)}
                dropdownIconColor="#FFF"
                style={styles.picker}
              >
                {category.map((item) => (
                  <Picker.Item
                    key={item.id}
                    label={item.name}
                    value={item.id}
                  />
                ))}
              </Picker>
            </View>
          )}
        />
      )}

      {products.length > 0 && (
        <Controller
          control={control}
          name="product"
          render={({ field: { onChange, value } }) => (
            <View style={styles.input}>
              <Picker
                selectedValue={value}
                onValueChange={(itemValue) => onChange(itemValue)}
                dropdownIconColor="#FFF"
                style={styles.picker}
              >
                {products.map((item) => (
                  <Picker.Item
                    key={item.id}
                    label={item.name}
                    value={item.id}
                  />
                ))}
              </Picker>
            </View>
          )}
        />
      )}

      <View style={styles.qtdContainer}>
        <Text style={styles.qtdText}>Quantidade</Text>
        <Controller
          control={control}
          name="amount"
          render={({ field: { onChange, value } }) => (
            <TextInput
              placeholderTextColor="#F0F0F0"
              onChangeText={(text) => onChange(text === "" ? 0 : Number(text))}
              value={value ? String(value) : ""}
              keyboardType="numeric"
              style={[styles.input, { width: "60%", textAlign: "center" }]}
            />
          )}
        />
      </View>

      {errors.amount && (
        <Text style={styles.errorText}>{errors.amount.message}</Text>
      )}

      <View style={styles.action}>
        <TouchableOpacity
          style={[styles.buttonAdd, { opacity: watch("amount") > 0 ? 1 : 0.3 }]}
          disabled={watch("amount") > 0 ? false : true}
          onPress={() => handleSubmit(handleAdd)()}
        >
          <Text style={styles.buttonText}>+</Text>
        </TouchableOpacity>

        <TouchableOpacity
          style={[styles.button, { opacity: items.length > 0 ? 1 : 0.3 }]}
          disabled={items.length > 0 ? false : true}
          onPress={handleFinishOrder}
        >
          <Text style={styles.buttonText}>Avançar</Text>
        </TouchableOpacity>
      </View>

      <FlatList
        showsVerticalScrollIndicator={false}
        style={{ flex: 1, marginTop: 24 }}
        data={items}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <ListItem data={item} deleteItem={handleDeleteItem} />
        )}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#1d1d2e",
    paddingVertical: "5%",
    paddingEnd: "4%",
    paddingStart: "4%",
  },
  header: {
    flexDirection: "row",
    marginBottom: 12,
    alignItems: "center",
    marginTop: 24,
  },
  title: {
    fontSize: 30,
    fontWeight: "bold",
    color: "#FFF",
    marginRight: 14,
  },
  input: {
    backgroundColor: "#101026",
    borderRadius: 4,
    width: "100%",
    height: 40,
    marginBottom: 12,
    justifyContent: "center",
    paddingHorizontal: 8,
    color: "#FFF",
    fontSize: 20,
  },
  picker: {
    color: "#FFF",
    fontSize: 20,
    width: "100%",
  },
  qtdContainer: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  qtdText: {
    fontSize: 20,
    fontWeight: "bold",
    color: "#FFF",
  },
  action: {
    flexDirection: "row",
    width: "100%",
    justifyContent: "space-between",
  },
  buttonAdd: {
    width: "20%",
    backgroundColor: "#3Fd1ff",
    borderRadius: 4,
    height: 40,
    justifyContent: "center",
    alignItems: "center",
  },
  buttonText: {
    color: "#102626",
    fontSize: 18,
    fontWeight: "bold",
  },
  button: {
    backgroundColor: "#3fffa3",
    borderRadius: 4,
    height: 40,
    width: "75%",
    alignItems: "center",
    justifyContent: "center",
  },
  errorText: {
    width: "90%",
    color: "#ff6961",
    marginBottom: 8,
  },
});
