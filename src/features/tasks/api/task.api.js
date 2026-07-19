import api from '../../../lib/axios.js';

export const getTasks = async () => {
  const response = await api.get('/tasks');
  return response.data;
};

export const generateSchedule = async (taskData) => {
  const response = await api.post('/tasks/generate-schedule', taskData);
  return response.data;
};
