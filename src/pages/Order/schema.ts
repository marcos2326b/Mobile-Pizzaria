import * as yup from "yup";

export const schema = yup.object({
  amount: yup
    .number()
    .required("Quantidade é obrigatório")
    .moreThan(0, "O valor precisa ser maior que 0"),
  category: yup.string().required("produto é obrigatório"),
  product: yup.string().required("produto é obrigatório"),
});
