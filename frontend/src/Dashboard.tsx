import React, { useEffect, useState } from 'react';
import {
  Box,
  Text,
} from '@chakra-ui/react';
import { Chart as ChartJS, ArcElement, Tooltip, Legend } from "chart.js";
import { Doughnut } from "react-chartjs-2";
import axios from 'axios';

ChartJS.register(ArcElement, Tooltip, Legend);

const Dashboard: React.FC = () => {
  const [taskData, setTaskData] = useState<{ completed: number; total: number }>({ completed: 0, total: 0 });

  useEffect(() => {
    const fetchData = async () => {
      // const response = await axios.get('/api/tasks'); // Adjust the API endpoint
      const tasks = [
        {
          id: 1,
          completed: false
        },
        {
          id: 2,
          completed: false
        },
        {
          id: 3,
          completed: true
        }
      ];
      const completedTasks = tasks.filter((task: any) => task.completed).length;
      setTaskData({ completed: completedTasks, total: tasks.length });
    };
    fetchData();
  }, []);

  const data = {
    labels: ['Completed', 'Total'],
    datasets: [
      {
        label: 'Tasks',
        data: [taskData.completed, taskData.total],
        backgroundColor: ['rgba(75,192,192,1)', 'rgba(255,99,132,1)'],
      },
    ],
  };

  return (
    <Box width="1/4" height="1/4">
      <Text fontSize="2xl">Dashboard</Text>
      <Doughnut data={data} />
    </Box>
  );
};

export default Dashboard;