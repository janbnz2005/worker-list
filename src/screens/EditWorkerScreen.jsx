import React from 'react';
import { StyleSheet, Text, View } from 'react-native';
import WorkerForm from '../components/WorkerForm';
import { useApp } from '../context/AppContext';
import colors from '../theme/colors';

export default function EditWorkerScreen({ route, navigation }) {
  const { workerId } = route.params || {};
  const { workers, currency, updateWorker } = useApp();

  const worker = workers.find((item) => item.id === workerId);

  if (!worker) {
    return (
      <View style={styles.emptyWrap}>
        <Text style={styles.emptyText}>Worker not found.</Text>
      </View>
    );
  }

  const handleUpdate = ({ name, monthlySalary }) => {
    updateWorker(worker.id, { name, monthlySalary });
    navigation.goBack();
  };

  return (
    <WorkerForm
      initialName={worker.name}
      initialSalary={
        worker.monthlySalary > 0 ? String(worker.monthlySalary) : ''
      }
      currency={currency}
      submitLabel="Save Changes"
      onSubmit={handleUpdate}
    />
  );
}

const styles = StyleSheet.create({
  emptyWrap: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.background,
  },
  emptyText: {
    fontSize: 15,
    color: colors.textSecondary,
  },
});
