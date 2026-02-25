import { collection, getDocs, addDoc, updateDoc, deleteDoc, doc, query, where } from 'firebase/firestore';
import { db } from './firebase';
import { getStorage, getDownloadURL, ref, uploadBytes } from 'firebase/storage';

import type { ItemForSale, Tag, Category } from './types';



export const getItems = async (): Promise<ItemForSale[]> => {
  const querySnapshot = await getDocs(collection(db, 'items_for_sale'));
  const items = querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as ItemForSale));
  console.log('Fetched items:', items);
  for (const item of items) {
    if (item.imageUrl) {
      item.downloadUrl = await getImageUrl(item.imageUrl);
      console.log(`Image URL for ${item.name}:`, item.imageUrl);
      console.log(`Download URL for ${item.name}:`, item.downloadUrl);
    }
  }
  return items;
  
};

export const getItemsByCategory = async (category: string): Promise<ItemForSale[]> => {
  const q = query(collection(db, 'items_for_sale'), where('category', '==', category));
  const querySnapshot = await getDocs(q);
  return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as ItemForSale));
};

export const getItemsByTag = async (tagId: string): Promise<ItemForSale[]> => {
  const q = query(collection(db, 'items_for_sale'), where('tags_list', 'array-contains', tagId));
  const querySnapshot = await getDocs(q);
  return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as ItemForSale));
};

export const addItem = async (item: Omit<ItemForSale, 'id'>): Promise<string> => {
  const docRef = await addDoc(collection(db, 'items_for_sale'), item);
  return docRef.id;
};

export const updateItem = async (id: string, item: Partial<ItemForSale>): Promise<void> => {
  const docRef = doc(db, 'items_for_sale', id);
  await updateDoc(docRef, item);
};

export const deleteItem = async (id: string): Promise<void> => {
  await deleteDoc(doc(db, 'items_for_sale', id));
};

export const getTags = async (): Promise<Tag[]> => {
  const querySnapshot = await getDocs(collection(db, 'tags'));
  return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Tag));
};

export const addTag = async (tag: Omit<Tag, 'id'>): Promise<string> => {
  const docRef = await addDoc(collection(db, 'tags'), tag);
  return docRef.id;
};

export const getCategories = async (): Promise<Category[]> => {
  const querySnapshot = await getDocs(collection(db, 'categories'));
  return querySnapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Category));
};


export const getImageUrl = async (imageName: string = "20260215_204908.jpg"): Promise<string> => {
  const storage = getStorage();
  const fileRef = ref(storage, imageName);
  try {
    const url = await getDownloadURL(fileRef);
    return url;
  } catch (error) {
    console.error('Error getting image URL:', error);
    return '';
  }
};

export const uploadImage = async (file: File): Promise<string> => {
  const storage = getStorage();
  const fileRef = ref(storage, `images/${file.name}`);
  try {
    await uploadBytes(fileRef, file);
    const url = await getDownloadURL(fileRef);
    return url;
  } catch (error) {
    console.error('Error uploading image:', error);
    return '';
  }
};