import * as React from 'react';
// mui
import {
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  TextField,
} from '@mui/material';
// redux
import { useDispatch } from 'react-redux';
import { AppDispatch } from '../../store/store';
import { updateCategory } from '../../store/slices/categoriesSlice';
import { updateCategoryNameOfTasksByCategory } from '../../store/slices/tasksSlice';
import { updateCategoryNameOfEventsByCategory } from '../../store/slices/eventsSlice';
import { updateCategoryNameOfRecurringTasksByCategory } from '../../store/slices/recurringTaskSlice';
// axios
import api from '../../axios';
// types
import Category from '../../interfaces/Category.interface';

interface RenameCategoryDialogProps {
  onClose: () => void;
  focusedCategory: Category | null;
}

export default function RenameCategoryDialog(props: RenameCategoryDialogProps) {
  // props
  const onCloseCallback = props.onClose;
  const focusedCategory = props.focusedCategory;

  // hooks
  const dispatch = useDispatch<AppDispatch>();

  // state
  const [ showRenameCategoryDialog, setShowRenameCategoryDialog ] = React.useState<boolean>(true);
  const [ renameCategoryName, setRenameCategoryName ] = React.useState<string>(focusedCategory?.name || '');
  const [ renameLoading, setRenameLoading ] = React.useState<boolean>(false);

  const handleRenameCategory = () => {
    setRenameLoading(true);

    if (focusedCategory !== null) {
      api.put(`/categories/update/${focusedCategory.id}`, {
        name: renameCategoryName
      })
        .then((res) => {
          console.log(res);
          const updatedCategory: Category = res.data;
          dispatch(updateCategory(updatedCategory));
          dispatch(updateCategoryNameOfTasksByCategory(updatedCategory));
          dispatch(updateCategoryNameOfEventsByCategory(updatedCategory));
          dispatch(updateCategoryNameOfRecurringTasksByCategory(updatedCategory));
        })
        .catch((err) => {
          console.log(err);
        })
        .finally(() => {
          setRenameLoading(false);
          setShowRenameCategoryDialog(false);
          setRenameCategoryName('');
        });
    }
  }

  return (
    <Dialog
      open={showRenameCategoryDialog}
      onClose={() => { setShowRenameCategoryDialog(false); onCloseCallback(); }}
      slotProps={{
        paper: {
          component: 'form',
          onSubmit: (event: React.FormEvent<HTMLFormElement>) => {
            event.preventDefault();
          },
        },
      }}
    >
      <DialogTitle>
        Rename Category
      </DialogTitle>
      <DialogContent>
        <TextField
          sx={{ minWidth: 300 }}
          label="Category Name"
          value={renameCategoryName}
          onChange={(e) => { setRenameCategoryName(e.target.value); }}
          autoFocus
          required
          id="name"
          variant="standard"
          fullWidth
        />
      </DialogContent>
      <DialogActions>
        <Button variant='outlined' onClick={() => { setShowRenameCategoryDialog(false); onCloseCallback(); }}>Cancel</Button>
        <Button
          variant='contained'
          type='submit'
          loading={renameLoading}
          disabled={renameCategoryName.length < 1}
          onClick={() => { handleRenameCategory(); onCloseCallback(); }}
        >Rename</Button>
      </DialogActions>
    </Dialog>
  )
}