import React from 'react';
import { View, StyleSheet, Platform } from 'react-native';
import {
  Button,
  Text,
  TextInput,
  ToggleButton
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
import RecurringTask, { Interval } from '../../../../types/RecurringTask.interface';
import { RootState } from '@/redux/store';
import api from '@/axios';
import ItemsList from '@/components/projects/ItemList';
import { selectTaskById } from '@/redux/selectors/taskSelectors';
import { DatePickerInput } from 'react-native-paper-dates';
import dayjs, { Dayjs } from 'dayjs';
import Slider from '@react-native-community/slider';
import { selectRecurringTaskById } from '@/redux/selectors/recuringTaskSelectors';
import {Picker} from '@react-native-picker/picker';

interface EditRecurringTaskProps {
  recurringTaskId: number;
  projectId: number;
}

export default function EditRecurringTask(props: EditRecurringTaskProps) {
  const dispatch = useDispatch();
  const router = useRouter();

  const { recurringTaskId, projectId } = props;
  const isIOS = Platform.OS === 'ios';

  // redux
  const selectTask = recurringTaskId
    ? selectRecurringTaskById(recurringTaskId)
    : () => null;
  const recurringTaskRaw = useSelector(selectTask);
  const originalRecurringTaskData: RecurringTask = recurringTaskRaw;
  
  const selectParentTask = originalRecurringTaskData.parentTaskId
    ? selectTaskById(originalRecurringTaskData.parentTaskId)
    : () => null;
  const parentTaskRaw = useSelector(selectParentTask);
  const parentTaskData: Task | null = parentTaskRaw ?? null;

  // state
  const [ recurringTaskData, setRecurringTaskData ] = React.useState<RecurringTask>({
    ...originalRecurringTaskData
  });
  const [selectedLanguage, setSelectedLanguage] = React.useState();

  const handleSaveRecurringTask = () => {
    let saveData: RecurringTask = {...recurringTaskData};

    api.put(`/recurring/update/${saveData.id}`, saveData)
      .then((res) => {
        console.log(res);
      })
      .catch((err) => {
        console.log(err);
      });
  }

  const toggleDay = (value: string) => {
    const existingDays: string[] = recurringTaskData.selectedDays || [];
    let index = existingDays.indexOf(value);
    if (index === -1) {
      setRecurringTaskData({
        ...recurringTaskData,
        selectedDays: [...existingDays, value]
      });
    } else {
      let currentDays = [...existingDays];
      currentDays.splice(index, 1);
      setRecurringTaskData({
        ...recurringTaskData,
        selectedDays: currentDays
      });
    }
  };

  return (
    <View style={{ paddingVertical: 8 }}>
      <TextInput 
        label="Title"
        mode="outlined"
        style={{ marginBottom: isIOS ? 60 : 10 }}
        value={recurringTaskData.title}
        onChangeText={(text) => setRecurringTaskData({ ...recurringTaskData, title: text })}
      />
      <DatePickerInput
        locale="en-GB"
        mode="outlined"
        label="Start Date"
        style={{ marginBottom: isIOS ? 60 : 10 }}
        value={recurringTaskData.startDate ? dayjs.utc(recurringTaskData.startDate).local().toDate() : undefined}
        onChange={(newDate) => setRecurringTaskData({
          ...recurringTaskData,
          startDate: dayjs(newDate).isValid() ? dayjs(newDate).utc().toISOString() : dayjs().utc().toISOString(),
        })}
        inputMode="start"
      />

      <Picker
        selectedValue={recurringTaskData.interval}
        onValueChange={(itemValue, itemIndex) =>
          setRecurringTaskData({
            ...recurringTaskData,
            interval: itemValue as unknown as Interval
          })
        }
      >
        <Picker.Item label="Daily" value="daily" />
        <Picker.Item label="Weekly" value="weekly" />
        <Picker.Item label="Fortnightly" value="fortnightly" />
        <Picker.Item label="Monthly" value="monthly" />
        <Picker.Item label="Yearly" value="yearly" />
      </Picker>

      <ToggleButton.Row value={''} onValueChange={() => {}}>
        <ToggleButton
          icon="alpha-s"
          value="sunday"
          status={recurringTaskData.selectedDays?.includes('sunday') ? 'checked' : 'unchecked'}
          onPress={() => toggleDay('sunday')}
        />
        <ToggleButton
          icon="alpha-m"
          value="monday"
          status={recurringTaskData.selectedDays?.includes('monday') ? 'checked' : 'unchecked'}
          onPress={() => toggleDay('monday')}
        />
        <ToggleButton
          icon="alpha-t"
          value="tuesday"
          status={recurringTaskData.selectedDays?.includes('tuesday') ? 'checked' : 'unchecked'}
          onPress={() => toggleDay('tuesday')}
        />
        <ToggleButton
          icon="alpha-w"
          value="wednesday"
          status={recurringTaskData.selectedDays?.includes('wednesday') ? 'checked' : 'unchecked'}
          onPress={() => toggleDay('wednesday')}
        />
        <ToggleButton
          icon="alpha-t"
          value="thursday"
          status={recurringTaskData.selectedDays?.includes('thursday') ? 'checked' : 'unchecked'}
          onPress={() => toggleDay('thursday')}
        />
        <ToggleButton
          icon="alpha-f"
          value="friday"
          status={recurringTaskData.selectedDays?.includes('friday') ? 'checked' : 'unchecked'}
          onPress={() => toggleDay('friday')}
        />
        <ToggleButton
          icon="alpha-s"
          value="saturday"
          status={recurringTaskData.selectedDays?.includes('saturday') ? 'checked' : 'unchecked'}
          onPress={() => toggleDay('saturday')}
        />
      </ToggleButton.Row>

      <TextInput 
        label="Description"
        style={{ marginBottom: isIOS ? 20 : 10 }}
        mode="outlined"
        multiline
        value={recurringTaskData.description}
        onChangeText={(text) => setRecurringTaskData({ ...recurringTaskData, description: text })}
      />
      <Text>Energy</Text>
      <Slider
        style={{ marginHorizontal: 20, marginVertical: 10  }}
        minimumValue={1}
        maximumValue={5}
        step={1}
        renderStepNumber
        value={recurringTaskData.energy}
        onValueChange={(newVal) => setRecurringTaskData({
          ...recurringTaskData,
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
        value={recurringTaskData.priority}
        onValueChange={(newVal) => setRecurringTaskData({
          ...recurringTaskData,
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
        value={recurringTaskData.time}
        onValueChange={(newVal) => setRecurringTaskData({
          ...recurringTaskData,
          time: newVal
        })}
      />
      <Text>{JSON.stringify(recurringTaskData)}</Text>
      <Button onPress={handleSaveRecurringTask}>Save</Button>
    </View>
  );
}

const styles = StyleSheet.create({

});
