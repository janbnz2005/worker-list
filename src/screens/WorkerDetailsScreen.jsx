import React, { useState } from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import AppCard from '../components/AppCard';
import AvatarBadge from '../components/AvatarBadge';
import ConfirmModal from '../components/ConfirmModal';
import { useApp } from '../context/AppContext';
import colors from '../theme/colors';
import {
  formatCurrency,
  formatDate,
  formatLoanCurrency,
} from '../utils/formatters';

export default function WorkerDetailsScreen({ route, navigation }) {
  const { workerId } = route.params || {};
  const insets = useSafeAreaInsets();
  const {
    workers,
    currency,
    getWorkerTotalLoans,
    getWorkerLoans,
    deleteWorker,
  } = useApp();

  const [isDeleteVisible, setIsDeleteVisible] = useState(false);

  const worker = workers.find((item) => item.id === workerId);

  if (!worker) {
    return null;
  }

  const totalLoans = getWorkerTotalLoans(worker.id);
  const workerLoans = getWorkerLoans(worker.id);

  const handleDeleteWorker = () => {
    setIsDeleteVisible(false);
    deleteWorker(worker.id);
    navigation.goBack();
  };

  return (
    <View style={styles.screen}>
      <ScrollView
        contentContainerStyle={[
          styles.scrollContent,
          { paddingBottom: Math.max(insets.bottom, 16) + 20 },
        ]}
      >
        <AppCard style={styles.infoCard}>
          <View style={styles.profileRow}>
            <AvatarBadge size={60} iconSize={30} />
            <View style={styles.profileTextWrap}>
              <Text style={styles.workerName}>{worker.name}</Text>
            </View>
            <TouchableOpacity
              style={styles.editButton}
              onPress={() =>
                navigation.navigate('EditWorker', { workerId: worker.id })
              }
              activeOpacity={0.75}
              accessibilityLabel="Edit worker"
            >
              <Ionicons
                name="create-outline"
                size={22}
                color={colors.primary}
              />
            </TouchableOpacity>
          </View>

          <View style={styles.divider} />

          <View style={styles.salaryRow}>
            <Text style={styles.rowLabel}>Monthly Salary</Text>
            <Text style={styles.salaryValue}>
              {formatCurrency(worker.monthlySalary, currency)}
            </Text>
          </View>
        </AppCard>

        <AppCard style={styles.totalLoansCard}>
          <Text style={styles.rowLabel}>Total Loans</Text>
          <Text style={styles.totalLoansValue}>
            {formatLoanCurrency(totalLoans, currency)}
          </Text>
        </AppCard>

        <Text style={styles.sectionTitle}>Loan History</Text>

        <AppCard>
          {workerLoans.length === 0 ? (
            <View style={styles.emptyLoansBox}>
              <Text style={styles.emptyLoansText}>No loan records yet</Text>
            </View>
          ) : (
            workerLoans.map((loan, index) => (
              <React.Fragment key={loan.id}>
                {index > 0 ? <View style={styles.divider} /> : null}
                <TouchableOpacity
                  style={styles.loanRow}
                  onPress={() =>
                    navigation.navigate('LoanDetails', { loanId: loan.id })
                  }
                  activeOpacity={0.7}
                >
                  <View style={styles.loanLeft}>
                    <Text style={styles.loanDate}>{formatDate(loan.date)}</Text>
                    {loan.note ? (
                      <Text style={styles.loanNote} numberOfLines={1}>
                        {loan.note}
                      </Text>
                    ) : null}
                  </View>
                  <View style={styles.loanRight}>
                    <Text style={styles.loanAmount}>
                      {formatLoanCurrency(loan.amount, currency)}
                    </Text>
                    <Ionicons
                      name="chevron-forward"
                      size={18}
                      color={colors.textSecondary}
                    />
                  </View>
                </TouchableOpacity>
              </React.Fragment>
            ))
          )}
        </AppCard>

        <TouchableOpacity
          style={styles.deleteButton}
          onPress={() => setIsDeleteVisible(true)}
          activeOpacity={0.85}
        >
          <Text style={styles.deleteButtonText}>Delete Worker</Text>
        </TouchableOpacity>
      </ScrollView>

      <ConfirmModal
        visible={isDeleteVisible}
        title="Delete Worker"
        message={`Are you sure you want to delete "${worker.name}"? All loan records for this worker will also be deleted.`}
        confirmText="Delete"
        onCancel={() => setIsDeleteVisible(false)}
        onConfirm={handleDeleteWorker}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.background,
  },
  scrollContent: {
    padding: 16,
  },
  infoCard: {
    marginBottom: 14,
  },
  profileRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
  },
  profileTextWrap: {
    flex: 1,
    marginLeft: 14,
    marginRight: 8,
  },
  workerName: {
    fontSize: 19,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  editButton: {
    width: 38,
    height: 38,
    borderRadius: 19,
    backgroundColor: colors.primarySoft,
    alignItems: 'center',
    justifyContent: 'center',
  },
  divider: {
    height: 1,
    backgroundColor: colors.border,
  },
  salaryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  rowLabel: {
    fontSize: 15,
    fontWeight: '600',
    color: colors.textSecondary,
  },
  salaryValue: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.salary,
  },
  totalLoansCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 16,
    marginBottom: 20,
  },
  totalLoansValue: {
    fontSize: 17,
    fontWeight: '700',
    color: colors.danger,
  },
  sectionTitle: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.textPrimary,
    marginBottom: 10,
    paddingHorizontal: 2,
  },
  emptyLoansBox: {
    paddingVertical: 28,
    paddingHorizontal: 16,
    alignItems: 'center',
  },
  emptyLoansText: {
    fontSize: 14,
    color: colors.textSecondary,
  },
  loanRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  loanLeft: {
    flex: 1,
    marginRight: 12,
  },
  loanDate: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.textPrimary,
  },
  loanNote: {
    marginTop: 3,
    fontSize: 13,
    color: colors.textSecondary,
  },
  loanRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  loanAmount: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.danger,
  },
  deleteButton: {
    marginTop: 24,
    height: 50,
    borderRadius: 12,
    backgroundColor: colors.danger,
    alignItems: 'center',
    justifyContent: 'center',
  },
  deleteButtonText: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.white,
  },
});
