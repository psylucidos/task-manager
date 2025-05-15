import { createSlice, PayloadAction } from '@reduxjs/toolkit';
// types
import Category from '../../interfaces/Category.interface';

interface CategoriesState {
  categories: Category[];
  selectedCategoryId: number | null;
}

const initialState: CategoriesState = {
  categories: [],
  selectedCategoryId: null
};

const categoriesSlice = createSlice({
  name: 'categories',
  initialState,
  reducers: {
    setCategories: (state, action: PayloadAction<Category[]>) => {
      state.categories = action.payload;
    },
    setSelectedCategory: (state, action: PayloadAction<number | null>) => {
      state.selectedCategoryId = action.payload;
    },
    createCategory: (state, action: PayloadAction<Category>) => {
      state.categories.push(action.payload);
    },
    updateCategory: (state, action: PayloadAction<Category>) => {
      const index = state.categories.findIndex((category: Category) => category.id === action.payload.id);
      if (index !== -1) {
        state.categories[index] = action.payload;
      }
    },
    deleteCategory: (state, action: PayloadAction<number>) => {
      state.categories = state.categories.filter((category: Category) => category.id !== action.payload);
    },
  },
});

export const { setCategories, setSelectedCategory, createCategory, updateCategory, deleteCategory } = categoriesSlice.actions;

export default categoriesSlice.reducer;
