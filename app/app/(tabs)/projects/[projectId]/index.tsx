import React from 'react';
import { View, StyleSheet, ScrollView } from 'react-native';
import {
  FAB,
  Portal,
  Text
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

export default function ProjectScreen() {
  const dispatch = useDispatch();
  const router = useRouter();

  const { projectId } = useLocalSearchParams();
  const localProjectId: number | null = Number(projectId);

  const [ tasksReady, setTasksReady ] = React.useState<boolean>(false);
  const [ eventsReady, setEventsReady ] = React.useState<boolean>(false);
  const [ recurringTasksReady, setRecurringTasksReady ] = React.useState<boolean>(false);

  const [ showAddItemPopup, setShowAddItemPopup ] = React.useState<boolean>(false);

  const socketConnected = useSelector((state: RootState) => state.auth.socketConnected);
  const socketHasConnectedRef = React.useRef(false);

  const taskTimersRef = React.useRef<Record<number, NodeJS.Timeout>>({});
  const eventTimersRef = React.useRef<Record<number, NodeJS.Timeout>>({});
  const recurringTimersRef = React.useRef<Record<number, NodeJS.Timeout>>({});

  const setExcuseTimeout = (item: any, type: string) => {
    if (item.excused && item.excuseExpiresAt && !item.completed) {
      const expiresAt = new Date(item.excuseExpiresAt).getTime();
      const now = Date.now();
      const delay = expiresAt - now;

      if (delay >= 2147483647) {
        // setTimeout will not accept timeouts longer than this amount, so pass over this item
        return;
      }

      if (delay > 0) {
        if (type === 'task') {
          taskTimersRef.current[item.id] = setTimeout(() => {
            dispatch(clearTaskExcuse(item.id));
            delete taskTimersRef.current[item.id];
          }, delay);
        } else if (type === 'event') {
          eventTimersRef.current[item.id] = setTimeout(() => {
            dispatch(clearEventExcuse(item.id));
            delete eventTimersRef.current[item.id];
          }, delay);
        } else if (type === 'recurring') {
          recurringTimersRef.current[item.id] = setTimeout(() => {
            dispatch(clearRecurringTaskExcuse(item.id));
            delete recurringTimersRef.current[item.id];
          }, delay);
        }
      }
    }
  }

  const fetchTasks = async (projectId: number) => {
    setTasksReady(false);

    api.get(`/tasks/normalized/get/project/${projectId}`)
      .then((res) => {
        console.log(res);
        const fetchedTasks: Task[] = res.data;

        fetchedTasks.forEach((task: any) => {
          setExcuseTimeout(task, 'task');
        });

        dispatch(setTasks(fetchedTasks));
        setTasksReady(true);
      })
      .catch(console.log);
  };

  const fetchEvents = async (projectId: number) => {
    setEventsReady(false);

    api.get(`/events/get/project/${projectId}`)
      .then((res) => {
        console.log(res);
        const fetchedEvents: Event[] = res.data;

        fetchedEvents.forEach((event: any) => {
          setExcuseTimeout(event, 'event');
        });

        dispatch(setEvents(fetchedEvents));
        setEventsReady(true);
      })
      .catch(console.log);
  };

  const fetchRecurringTasks = async (projectId: number) => {
    setRecurringTasksReady(false);

    api.get(`/recurring/get/project/${projectId}`)
      .then((res) => {
        console.log(res);
        const fetchedRecurringTasks: RecurringTask[] = res.data;

        fetchedRecurringTasks.forEach((recurringTask: any) => {
          setExcuseTimeout(recurringTask, 'recurring');
        });

        dispatch(setRecurringTasks(fetchedRecurringTasks));
        setRecurringTasksReady(true);
      })
      .catch(console.log);
  };

  React.useEffect(() => {
    // when selected project ID changes OR socket reconnect
    if (localProjectId) {
      fetchTasks(localProjectId);
      fetchEvents(localProjectId);
      fetchRecurringTasks(localProjectId);
    }
  }, [localProjectId]);

  React.useEffect(() => {
    if (socketConnected) {
      if (socketHasConnectedRef.current) {
        // if a reconnection has occured fetch data
        if (localProjectId) {
          fetchTasks(localProjectId);
          fetchEvents(localProjectId);
          fetchRecurringTasks(localProjectId);
        }
      } else {
        // for first connection dont refresh
        socketHasConnectedRef.current = true;
      }
    }
  }, [socketConnected]);
  
  React.useEffect(() => {
    if (!projectId || Number.isNaN(localProjectId)) {
      // if no project id provided in url
      router.navigate('/projects');
    } else {
      dispatch(setSelectedProject(localProjectId));
    }

    // when page unloaded
    return () => {
      Object.values(taskTimersRef.current).forEach((id) => clearTimeout(id));
      taskTimersRef.current = [];

      Object.values(eventTimersRef.current).forEach((id) => clearTimeout(id));
      eventTimersRef.current = [];

      Object.values(recurringTimersRef.current).forEach((id) => clearTimeout(id));
      recurringTimersRef.current = [];
    }
  }, []);

  return (
    <ScrollView>
      <Text>Project {localProjectId} Screen</Text>
      { tasksReady && eventsReady && recurringTasksReady && socketConnected && projectId ?
        <>
          <ItemsList parentTaskId={null} padding={0} />
          <Portal>
            <FAB.Group
              open={showAddItemPopup}
              visible
              icon={showAddItemPopup ? 'close' : 'plus'}
              actions={[
                {
                  icon: 'calendar',
                  label: 'Event',
                  onPress: () => router.navigate(`/projects/${projectId}/event/add`),
                },
                {
                  icon: 'plus',
                  label: 'Task',
                  onPress: () => router.navigate(`/projects/${projectId}/task/add`),
                },
                {
                  icon: 'repeat',
                  label: 'Recurring Task',
                  onPress: () => router.navigate(`/projects/${projectId}/recurring/add`),
                },
              ]}
              onStateChange={(status) => setShowAddItemPopup(status.open)}
              onPress={() => {
                if (showAddItemPopup) {
                  // do something if the speed dial is open
                }
              }}
            />
          </Portal>
        </>
      : <Text>Loading...</Text>}
    </ScrollView>
  );
}

const styles = StyleSheet.create({

});
