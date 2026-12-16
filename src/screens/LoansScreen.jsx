import React, { useMemo } from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import AppCard from '../components/AppCard';
import AppHeader from '../components/AppHeader';
import AvatarBadge from '../components/AvatarBadge';
import FloatingActionButton from '../components/FloatingActionButton';
import { useApp } from '../context/AppContext';
import colors from '../theme/colors';
import { formatDate, formatLoanCurrency } from '../utils/formatters';

export default function LoansScreen({ navigation }) {
  const { activeWorkers, activeLoans, currency } = useApp();

  const workersById = useMemo(() => {
    const map = {};
    activeWorkers.forEach((worker) => {
      map[worker.id] = worker;
    });
    return map;
  }, [activeWorkers]);

  return (
    <View style={styles.screen}>
      <AppHeader title="Loans" />

      {activeLoans.length === 0 ? (
        <View style={styles.emptyContainer}>
          <AvatarBadge size={76} iconName="receipt-outline" iconSize={38} />
          <Text style={styles.emptyTitle}>No Loan Records Yet</Text>
          <Text style={styles.emptySubtitle}>
            {activeWorkers.length === 0
              ? 'Add workers in the Lists tab before recording loans.'
              : 'Tap the + button below to record a worker loan.'}
          </Text>
        </View>
      ) : (
        <ScrollView contentContainerStyle={styles.scrollContent}>
          <AppCard>
            {activeLoans.map((loan, index) => {
              const worker = workersById[loan.workerId];
              return (
                <React.Fragment key={loan.id}>
                  {index > 0 ? <View style={styles.divider} /> : null}
                  <TouchableOpacity
                    style={styles.row}
                    onPress={() =>
                      navigation.navigate('LoanDetails', { loanId: loan.id })
                    }
                    activeOpacity={0.7}
                  >
                    <View style={styles.leftCol}>
                      <AvatarBadge size={38} />
                      <View style={styles.textWrap}>
                        <Text style={styles.workerName} numberOfLines={1}>
                          {worker?.name || 'Unknown Worker'}
                        </Text>
                        <Text style={styles.dateText}>
                          {formatDate(loan.date)}
                        </Text>
                      </View>
                    </View>
                    <View style={styles.rightCol}>
                      <Text style={styles.amountText}>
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
              );
            })}
          </AppCard>
        </ScrollView>
      )}

      <FloatingActionButton
        onPress={() => navigation.navigate('AddLoan')}
        accessibilityLabel="Add Loan"
      />
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.background,
  },
  emptyContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 32,
    paddingBottom: 60,
  },
  emptyTitle: {
    marginTop: 16,
    fontSize: 18,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  emptySubtitle: {
    marginTop: 6,
    fontSize: 14,
    lineHeight: 20,
    color: colors.textSecondary,
    textAlign: 'center',
  },
  scrollContent: {
    padding: 16,
    paddingBottom: 96,
  },
  divider: {
    height: 1,
    backgroundColor: colors.border,
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 12,
    paddingHorizontal: 14,
  },
  leftCol: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 10,
  },
  textWrap: {
    flex: 1,
    marginLeft: 12,
  },
  workerName: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  dateText: {
    marginTop: 2,
    fontSize: 13,
    color: colors.textSecondary,
  },
  rightCol: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  amountText: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.danger,
  },
});
