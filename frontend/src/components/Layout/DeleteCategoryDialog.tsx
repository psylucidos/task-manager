import * as React from 'react';
// mui
import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogContentText,
  DialogTitle,
} from '@mui/material';
// redux
import { useSelector, useDispatch } from 'react-redux';
import { AppDispatch } from '../../store/store';
import { selectSelectedCategoryId } from '../../store/selectors/categorySelectors';
import { deleteCategory } from '../../store/slices/categoriesSlice';
import { deleteTasksByCategory } from '../../store/slices/tasksSlice';
import { deleteEventsByCategory } from '../../store/slices/eventsSlice';
import { deleteRecurringTasksByCategory } from '../../store/slices/recurringTaskSlice';
// type
import Category from '../../interfaces/Category.interface';
// axios
import api from '../../axios';

interface DeleteCategoryDialogProps {
  onClose: () => void;
  onDelete: (newCategoryToSelectId: number | null) => void;
  focusedCategory: Category | null;
}

export default function DeleteCategoryDialog(props: DeleteCategoryDialogProps) {
  // props
  const onCloseCallback = props.onClose;
  const onDeleteCallback = props.onDelete;
  const focusedCategory = props.focusedCategory;

  // hooks
  const dispatch = useDispatch<AppDispatch>();

  // redux
  const localSelectedCategoryId: number | null = useSelector(selectSelectedCategoryId());

  // state
  const [ showConfirmDeleteDialog, setShowConfirmDeleteDialog ] = React.useState<boolean>(true);
  const [ confirmDeleteLoading, setConfirmDeleteLoading ] = React.useState<boolean>(false);

  const handleDeleteCategory = () => {
    setConfirmDeleteLoading(true);

    if (focusedCategory !== null) {
      api.delete(`/categories/delete/${focusedCategory.id}`)
        .then((res) => {
          console.log(res);

          dispatch(deleteCategory(focusedCategory.id));
          dispatch(deleteTasksByCategory(focusedCategory.id));
          dispatch(deleteEventsByCategory(focusedCategory.id));
          dispatch(deleteRecurringTasksByCategory(focusedCategory.id));
          setShowConfirmDeleteDialog(false);

          if (focusedCategory.id === localSelectedCategoryId) { // if the user was viewing the category being deleted
            onDeleteCallback(null);
          } else if (localSelectedCategoryId === null) {
            onDeleteCallback(localSelectedCategoryId);
          }
        })
        .catch((err) => {
          console.log(err);
        })
        .finally(() => {
          setConfirmDeleteLoading(false);
        });
    } else {
      console.error('Cannot delete category with id NULL!');
      setConfirmDeleteLoading(false);
    }
  }
  
  return (
    <Dialog
      open={showConfirmDeleteDialog}
      onClose={() => { setShowConfirmDeleteDialog(false); onCloseCallback(); }}
    >
      <DialogTitle>
        Delete Category "{focusedCategory?.name}"?
      </DialogTitle>
      <DialogContent>
        <DialogContentText>
          Deleting this category will delete all of it's tasks and their respective subtasks. This action cannot be undone!
        </DialogContentText>
      </DialogContent>
      <DialogActions>
        <Button onClick={() => { setShowConfirmDeleteDialog(false); onCloseCallback(); }}>Cancel</Button>
        <Button loading={confirmDeleteLoading} onClick={() => { handleDeleteCategory(); onCloseCallback(); }} autoFocus>
          Delete
        </Button>
      </DialogActions>
    </Dialog>
  );
}