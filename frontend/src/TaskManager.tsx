import React, { useEffect, useState } from 'react';
import {
  Box,
  Button,
  List,
  ListItem,
  Input,
  Text,
  useDisclosure,
} from '@chakra-ui/react';
import {
  Modal,
  ModalOverlay,
  ModalContent,
  ModalHeader,
  ModalBody,
  ModalFooter,
} from '@chakra-ui/modal';
import axios from 'axios';

interface Task {
  id: number;
  title: string;
  energy: number;
  time: number;
  priority: number;
  completed: boolean;
}

const TaskList: React.FC = () => {
  const [tasks, setTasks] = useState<Task[]>([]);
  const { open, onOpen, onClose } = useDisclosure();
  const [selectedTask, setSelectedTask] = useState<Task | null>(null);

  useEffect(() => {
    // Fetch tasks from API
    const fetchTasks = async () => {
      // const response = await axios.get('/api/tasks'); // Adjust the API endpoint
      const response = {
        data: [
          {
            id: 1,
            title: 'one',
            energy: 3,
            time: 30,
            priority: 1,
            completed: false
          }
        ]
      }
      setTasks(response.data);
    };
    fetchTasks();
  }, []);

  const handleEdit = (task: Task) => {
    setSelectedTask(task);
    onOpen();
  };

  const handleDelete = async (id: number) => {
    await axios.delete(`/api/tasks/ ${id}`);
    setTasks(tasks.filter(task => task.id !== id));
  };

  const handleSave = async () => {
    if (!selectedTask) return;
    await axios.put(`/api/tasks/ ${selectedTask.id}`, selectedTask);
    setTasks(tasks.map(task => (task.id === selectedTask.id ? selectedTask : task)));
    onClose();
  };

  return (
    <Box>
      <Text fontSize="2xl">Task List</Text>
      <List.Root>
        {tasks.map(task => (
          <ListItem key={task.id} borderWidth="1px" borderRadius="md" p={3}>
            <Text>{task.title}</Text>
            <Button onClick={() => handleEdit(task)}>Edit</Button>
            <Button onClick={() => handleDelete(task.id)}>Delete</Button>
          </ListItem>
        ))}
      </List.Root>

      <Modal isOpen={open} onClose={onClose}>
        <ModalOverlay />
        <ModalContent>
          <ModalHeader>Edit Task</ModalHeader>
          <ModalBody>
            <Input
              value={selectedTask?.title}
              onChange={e => setSelectedTask({ ...selectedTask!, title: e.target.value })}
              placeholder="Task Title"
            />
            {/* Add more inputs for energy, time, priority, etc. */}
          </ModalBody>
          <ModalFooter>
            <Button onClick={handleSave}>Save</Button>
            <Button onClick={onClose}>Cancel</Button>
          </ModalFooter>
        </ModalContent>
      </Modal>
    </Box>
  );
};

export default TaskList;