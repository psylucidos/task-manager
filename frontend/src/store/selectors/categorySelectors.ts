import { createSelector } from '@reduxjs/toolkit';
import { RootState } from '../store';
import Category from '../../interfaces/Category.interface';

// selector to get the currently selected category from the state
const selectCategories = (state: RootState) => state.categories;

export const selectSelectedCategoryId = () => createSelector(
  [selectCategories],
  (categories) => categories.selectedCategoryId
);

export const selectAllCategories = () => createSelector(
  [selectCategories],
  (categories) => categories.categories
);

export const selectCategoryById = (id: number | null) => createSelector(
  [selectCategories],
  (categories) => {
    return categories.categories.find((category: Category) => category.id === id)
  }
);