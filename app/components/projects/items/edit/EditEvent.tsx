import React from 'react';
import { View, StyleSheet, Platform, Text, Button, TextInput } from 'react-native';
import { useRouter } from "expo-router";
import { useDispatch, useSelector } from 'react-redux';
// types
import Task from '../../../../types/Task.interface';
import Event from '../../../../types/Event.interface';
import api from '@/axios';
import { selectTaskById } from '@/redux/selectors/taskSelectors';
import dayjs, { Dayjs } from 'dayjs';
import Slider from '@react-native-community/slider';
import { selectEventById } from '@/redux/selectors/eventSelectors';

interface EditEventProps {
  eventId: number;
  projectId: number;
}

const isFullDaySpan = (start: dayjs.Dayjs, end: dayjs.Dayjs): boolean => {
  return start.isSame(start.startOf('day')) &&
          end.isSame(start.endOf('day'));
};

export default function EditEvent(props: EditEventProps) {
  const dispatch = useDispatch();
  const router = useRouter();

  const { eventId, projectId } = props;
  const isIOS = Platform.OS === 'ios';

  // redux
  const selectEvent = eventId
    ? selectEventById(eventId)
    : () => null;
  const eventRaw = useSelector(selectEvent);
  const originalEventData: Event = eventRaw;
  
  const selectParentTask = originalEventData.parentTaskId
    ? selectTaskById(originalEventData.parentTaskId)
    : () => null;
  const parentTaskRaw = useSelector(selectParentTask);
  const parentTaskData: Task | null = parentTaskRaw ?? null;

  // state
  const [ eventData, setEventData ] = React.useState<Event>({
    ...originalEventData
  });
  const [isAllDay, setIsAllDay] = React.useState(isFullDaySpan(dayjs(eventData.startTime), dayjs(eventData.endTime)));

  const handleSaveEvent = () => {
    let saveData: Event = { ...eventData };

    if (saveData.projectId === 0) {
      saveData.projectId = null;
    }

    api.put(`/events/update/${saveData.id}`, saveData)
      .then((res) => {
        console.log(res);

        router.back();
      })
      .catch((err) => {
        console.error(err);
      });
  }

  const handleAllDayCheckboxClick = (event: any) => {
    const checked = event.target.checked;
    setIsAllDay(checked);

    if (checked) {
      const currentStart = eventData.startTime
        ? dayjs.utc(eventData.startTime).local()
        : dayjs(); // fallback to today

      const startOfDay = currentStart.startOf('day');
      const endOfDay = currentStart.endOf('day');

      setEventData({
        ...eventData,
        startTime: startOfDay.utc().toISOString(),
        endTime: endOfDay.utc().toISOString(),
      });
    }
  }

  const handleAllDayDateChange = (newDate: Date | undefined) => {
    let val: Dayjs | null = dayjs(newDate);
    if (val && val.isValid()) {
      const startOfDay = val.startOf('day');
      const endOfDay = val.endOf('day');
      setEventData({
        ...eventData,
        startTime: startOfDay.utc().toISOString(),
        endTime: endOfDay.utc().toISOString(),
      });
    } else {
      setEventData({
        ...eventData,
        startTime: '',
        endTime: '',
      });
    }
  }

  const handleStartTimeChange = (newDate: Date | undefined) => {
    let val: Dayjs | null = dayjs(newDate);
    if (val && val.isValid()) {
      setEventData({ ...eventData, startTime: val.utc().toISOString() });
    } else {
      setEventData({ ...eventData, startTime: '' });
    }
  }

  const handleEndTimeChange = (newDate: Date | undefined) => {
    let val: Dayjs | null = dayjs(newDate);
    if (val && val.isValid()) {
      setEventData({ ...eventData, endTime: val.utc().toISOString() });
    } else {
      setEventData({ ...eventData, endTime: '' });
    }
  }

  return (
    <View style={{ paddingVertical: 8 }}>
      <TextInput 
        placeholder="Title"
        style={{ marginBottom: 10 }}
        value={eventData.title}
        onChangeText={(text) => setEventData({ ...eventData, title: text })}
      />

      {/*<Checkbox.Item
        label="All Day"
        status={isAllDay ? "checked" : "unchecked"}
        onPress={() => setIsAllDay(!isAllDay)}
      />*/}

      {/* { isAllDay ?
        // date picker for whole days
        <DatePickerInput
          locale="en-GB"
          mode="outlined"
          label="Due Date"
          style={{ marginBottom: 10 }}
          value={eventData.startTime ? dayjs.utc(eventData.startTime).local().toDate() : undefined}
          onChange={(newDate) => handleAllDayDateChange(newDate)}
          inputMode="start"
        />
      :
        <>
          <Text>Date/time start and end time selection not implemented!</Text>
        </>
      } */}

      <TextInput 
        placeholder="Description"
        style={{ marginBottom: 10 }}
        multiline
        value={eventData.description}
        onChangeText={(text) => setEventData({ ...eventData, description: text })}
      />
      <Text>Priority</Text>
      <Slider
        style={{ marginHorizontal: 20, marginVertical: 10  }}
        minimumValue={1}
        maximumValue={5}
        step={1}
        renderStepNumber
        value={eventData.priority}
        onValueChange={(newVal) => setEventData({
          ...eventData,
          priority: newVal
        })}
      />
      <Text>{JSON.stringify(eventData)}</Text>
      <Button title="Save" onPress={handleSaveEvent} />
    </View>
  );
}

const styles = StyleSheet.create({

});
