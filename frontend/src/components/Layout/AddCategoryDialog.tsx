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
import { createCategory } from '../../store/slices/categoriesSlice';
// types
import Category from '../../interfaces/Category.interface';
// axios
import api from '../../axios';

interface AddCategoryDialogProps {
  onClose: () => void;
  onSave: (id: number) => void;
}

export default function AddCategoryDialog(props: AddCategoryDialogProps) {
  // props
  const onCloseCallback = props.onClose;
  const onSaveCallback = props.onSave;
  
  // hooks
  const dispatch = useDispatch<AppDispatch>();
  
  // state
  const [ showAddCategoryDialog, setShowAddCategoryDialog ] = React.useState<boolean>(true);
  const [ addCategoryName, setAddCategoryName ] = React.useState<string>('');
  const [ addLoading, setAddLoading ] = React.useState<boolean>(false);

  const handleAddCategory = () => {
    setAddLoading(true);
    api.post(`/categories/create`, {
      name: addCategoryName
    })
      .then((res) => {
        const createdCategory: Category = res.data;
        dispatch(createCategory(createdCategory));
        onSaveCallback(createdCategory.id);
      })
      .catch((err) => {
        console.log(err);
      })
      .finally(() => {
        setAddLoading(false);
        setShowAddCategoryDialog(false);
        setAddCategoryName('');
      })
  }

  return (
    <Dialog
      open={showAddCategoryDialog}
      onClose={() => { setShowAddCategoryDialog(false); setAddCategoryName(''); onCloseCallback(); }}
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
        Add Category
      </DialogTitle>
      <DialogContent>
        <TextField
          sx={{ minWidth: 300 }}
          label="Category Name"
          value={addCategoryName}
          onChange={(e) => { setAddCategoryName(e.target.value); }}
          autoFocus
          required
          id="name"
          variant="standard"
          fullWidth
        />
      </DialogContent>
      <DialogActions>
        <Button variant='outlined' onClick={() => { setShowAddCategoryDialog(false); setAddCategoryName(''); onCloseCallback(); }}>Cancel</Button>
        <Button
          type='submit'
          variant='contained'
          loading={addLoading}
          onClick={() => { handleAddCategory(); }}
          disabled={addCategoryName.length < 1}
        >Add</Button>
      </DialogActions>
    </Dialog>
  )
}