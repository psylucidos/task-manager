import React from 'react';
import { View, StyleSheet, Platform } from 'react-native';
import {
  Button,
  Text,
  TextInput
} from 'react-native-paper';
import { useRouter, useLocalSearchParams } from "expo-router";
import { useDispatch, useSelector } from 'react-redux';
import { setSelectedProject } from '@/redux/slices/projectsSlice';
import { clearExcuse as clearTaskExcuse, setTasks } from '../../../../redux/slices/tasksSlice';
import { clearExcuse as clearEventExcuse, setEvents } from '../../../../redux/slices/eventsSlice';
import { clearExcuse as clearRecurringTaskExcuse, setRecurringTasks } from '../../../../redux/slices/recurringTaskSlice';
// types
import Task from '../../../../types/Task.interface';
import Event from '../../../../types/Event.interface';
import RecurringTask from '../../../../types/RecurringTask.interface';
import { RootState } from '@/redux/store';
import api from '@/axios';
import ItemsList from '@/components/projects/ItemList';
import { selectTaskById } from '@/redux/selectors/taskSelectors';
import { DatePickerInput } from 'react-native-paper-dates';
import dayjs, { Dayjs } from 'dayjs';
import Slider from '@react-native-community/slider';

interface EditTaskProps {
  taskId: number;
  projectId: number;
}

export default function EditTask(props: EditTaskProps) {
  const dispatch = useDispatch();
  const router = useRouter();

  const { taskId, projectId } = props;
  const isIOS = Platform.OS === 'ios';

  // redux
  const selectTask = taskId
    ? selectTaskById(taskId)
    : () => null;
  const taskRaw = useSelector(selectTask);
  const originalTaskData: Task = taskRaw;
  
  const selectParentTask = originalTaskData.parentTaskId
    ? selectTaskById(originalTaskData.parentTaskId)
    : () => null;
  const parentTaskRaw = useSelector(selectParentTask);
  const parentTaskData: Task | null = parentTaskRaw ?? null;

  // state
  const [ taskData, setTaskData ] = React.useState<Task>({
    ...originalTaskData
  });

  const handleSaveTask = () => {
    let saveData: Task = {...taskData};

    api.put(`/tasks/normalized/update/${saveData.id}`, saveData)
      .then((res) => {
        console.log(res);

        setTaskData(originalTaskData);
      })
      .catch((err) => {
        console.log(err);
      });
  }

  return (
    <View style={{ paddingVertical: 8 }}>
      <TextInput 
        label="Title"
        mode="outlined"
        style={{ marginBottom: isIOS ? 60 : 10 }}
        value={taskData.title}
        onChangeText={(text) => setTaskData({ ...taskData, title: text })}
      />
      <DatePickerInput
        locale="en-GB"
        mode="outlined"
        label="Due Date"
        style={{ marginBottom: isIOS ? 60 : 10 }}
        value={taskData.dueDate ? dayjs.utc(taskData.dueDate).local().toDate() : undefined}
        onChange={(newDate) => setTaskData({
          ...taskData,
          dueDate: dayjs(newDate).isValid() ? dayjs(newDate).utc().toISOString() : null,
        })}
        inputMode="start"
      />

      <TextInput 
        label="Description"
        style={{ marginBottom: isIOS ? 20 : 10 }}
        mode="outlined"
        multiline
        value={taskData.description}
        onChangeText={(text) => setTaskData({ ...taskData, description: text })}
      />
      <Text>Energy</Text>
      <Slider
        style={{ marginHorizontal: 20, marginVertical: 10  }}
        minimumValue={1}
        maximumValue={5}
        step={1}
        renderStepNumber
        value={taskData.energy}
        onValueChange={(newVal) => setTaskData({
          ...taskData,
          energy: newVal
        })}
      />
      <Text>Priority</Text>
      <Slider
        style={{ marginHorizontal: 20, marginVertical: 10  }}
        minimumValue={1}
        maximumValue={5}
        step={1}
        renderStepNumber
        value={taskData.priority}
        onValueChange={(newVal) => setTaskData({
          ...taskData,
          priority: newVal
        })}
      />
      <Text>Time Commitment</Text>
      <Slider
        style={{ marginHorizontal: 20, marginVertical: 10 }}
        minimumValue={1}
        maximumValue={5}
        step={1}
        renderStepNumber
        value={taskData.time}
        onValueChange={(newVal) => setTaskData({
          ...taskData,
          time: newVal
        })}
      />
      <Text>{JSON.stringify(taskData)}</Text>
      <Button onPress={handleSaveTask}>Save</Button>
    </View>
  );
}

const styles = StyleSheet.create({

});
