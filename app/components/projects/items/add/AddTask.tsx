import React from 'react';
import { View, StyleSheet, Platform, Text, TextInput, Button } from 'react-native';
import { useRouter } from "expo-router";
import { useDispatch, useSelector } from 'react-redux';
// types
import Task from '../../../../types/Task.interface';
import api from '@/axios';
import { selectTaskById } from '@/redux/selectors/taskSelectors';
import dayjs, { Dayjs } from 'dayjs';
import Slider from '@react-native-community/slider';

interface AddTaskProps {
  parentTaskId: number | null;
  projectId: number;
}

const emptyTaskData: Partial<Task> = {
  title: '',
  description: '',
  energy: 3,
  time: 2,
  priority: 3,
  dueDate: null,
  parentTaskId: null,
  projectId: null,
}

export default function AddTask(props: AddTaskProps) {
  const dispatch = useDispatch();
  const router = useRouter();

  const parentTaskId = props.parentTaskId;
  const projectId = props.projectId;
  const isIOS = Platform.OS === 'ios';

  // redux
  
  const selectParentTask = parentTaskId
    ? selectTaskById(parentTaskId)
    : () => null;
  const parentTaskRaw = useSelector(selectParentTask);
  const parentTaskData: Task | null = parentTaskRaw ?? null;

  // state
  const [ taskData, setTaskData ] = React.useState<Partial<Task>>({
    ...emptyTaskData,
    projectId: projectId
  });

  const handleSaveTask = () => {
    let saveData: Partial<Task> = {...taskData};

    if (typeof parentTaskId === 'number') {
      saveData = {
        ...saveData,
        parentTaskId: parentTaskId
      };
    }

    api.post(`/tasks/normalized/create`, saveData)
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
      <Text>Has proj id {projectId}</Text>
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
      <Button title={"Create"} onPress={handleSaveTask} />
    </View>
  );
}

const styles = StyleSheet.create({

});
