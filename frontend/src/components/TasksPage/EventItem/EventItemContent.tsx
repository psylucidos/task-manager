import * as React from 'react';
// mui
import {
  ListItemText,
  Typography,
} from '@mui/material';
// icons
import LocalOfferIcon from '@mui/icons-material/LocalOffer';
import FlagIcon from '@mui/icons-material/Flag';
import NotesIcon from '@mui/icons-material/Notes';
// redux
import { useSelector } from 'react-redux';
import { selectEventById } from '../../../store/selectors/eventSelectors';
import { selectCategoryById } from '../../../store/selectors/categorySelectors';
// types
import Event from '../../../interfaces/Event.interface';
import Category from '../../../interfaces/Category.interface';
// components
import { convertPriorityToString } from '../../common/propertyValueToString';
import ItemContentDate from '../../common/ItemContentDate';

interface EventItemContentProps {
  eventId: number;
}

export default function EventItemContent(props: EventItemContentProps) {
  // props
  const { eventId } = props;

  // local constants
  const localEvent: Event = useSelector(selectEventById(eventId)) as Event;
  const localCategory: Category | undefined = useSelector(selectCategoryById(localEvent.categoryId));

  return (
    <ListItemText
      sx={{color: localEvent.completed ? 'grey' : 'inherit'}}
      primary={localEvent.title}
      secondary={
        <Typography
          variant={'caption'}
          sx={{color: localEvent.completed ? 'grey' : '#9e9e9e'}}
        >
          { localEvent.description &&
            <NotesIcon sx={{
              height: '18px',
              width: '20px',
              marginBottom: '-4px',
              mr: '4px'
            }}/>
          }

          <ItemContentDate
            itemData={localEvent}
            itemType="event"
          />

          {/* task info icons */}
          <FlagIcon sx={{
            height: '18px',
            width: '20px',
            color: localEvent.priority,
            marginBottom: '-4px',
            ml: '4px'
          }} />{convertPriorityToString(localEvent.priority)} 

          {localCategory &&
            <React.Fragment>
              <LocalOfferIcon sx={{
                  height: '18px',
                  width: '20px',
                  marginBottom: '-4px',
                  ml: '6px'
                }} />{localCategory.name}
            </React.Fragment>
          }
        </Typography>
      }
    />
  )
}