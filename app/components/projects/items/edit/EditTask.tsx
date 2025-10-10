import React from 'react';
import { View, StyleSheet, Platform, Button,
  Text,
  TextInput} from 'react-native';
import { useRouter } from "expo-router";
import { useDispatch, useSelector } from 'react-redux';
// types
import Task from '../../../../types/Task.interface';
import api from '@/axios';
import { selectTaskById } from '@/redux/selectors/taskSelectors';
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
        router.back();
      })
      .catch((err) => {
        console.log(err);
      });
  }

  return (
    <View style={{ paddingVertical: 8 }}>
      <TextInput 
        placeholder="Title"
        style={{ marginBottom: 10 }}
        value={taskData.title}
        onChangeText={(text) => setTaskData({ ...taskData, title: text })}
      />
      {/* <DatePickerInput
        locale="en-GB"
        mode="outlined"
        label="Due Date"
        style={{ marginBottom: 10 }}
        value={taskData.dueDate ? dayjs.utc(taskData.dueDate).local().toDate() : undefined}
        onChange={(newDate) => setTaskData({
          ...taskData,
          dueDate: dayjs(newDate).isValid() ? dayjs(newDate).utc().toISOString() : null,
        })}
        inputMode="start"
      /> */}

      <TextInput 
        placeholder="Description"
        style={{ marginBottom: 10 }}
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
      <Button title='Save' onPress={handleSaveTask} />
    </View>
  );
}

const styles = StyleSheet.create({

});
