export type RouterDetailParams = {
  Order: {
    number: string | number;
    order_id: string;
  };
};

export type CategoryProps = {
  id: string;
  name: string;
};

export type ProductProps = {
  id: string;
  name: string;
};

export type ItemProps = {
  id: string;
  name: string;
  product_id: string;
  amount: string;
};

export type FormValues = {
  amount: number;
  category: string;
  product: string;
};

