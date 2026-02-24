export interface Tag {
  id: string;
  name: string;
}

export interface Category {
  id: string;
  name: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
}

export interface ItemForSale {
  id: string;
  name: string;
  price: number;
  category: string;
  tags_list: string[];
  imageUrl?: string;
  description?: string;
  createdAt?: Date;
}
