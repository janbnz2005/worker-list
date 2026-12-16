import React from 'react';
import WorkerForm from '../components/WorkerForm';
import { useApp } from '../context/AppContext';

export default function AddWorkerScreen({ navigation }) {
  const { selectedListId, currency, addWorker } = useApp();

  const handleCreate = ({ name, monthlySalary }) => {
    addWorker({
      listId: selectedListId,
      name,
      monthlySalary,
    });
    navigation.goBack();
  };

  return (
    <WorkerForm
      currency={currency}
      submitLabel="Add Worker"
      onSubmit={handleCreate}
    />
  );
}
