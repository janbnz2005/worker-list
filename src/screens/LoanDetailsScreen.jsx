import React, { useState } from 'react';
import {
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import AppCard from '../components/AppCard';
import AvatarBadge from '../components/AvatarBadge';
import ConfirmModal from '../components/ConfirmModal';
import { useApp } from '../context/AppContext';
import colors from '../theme/colors';
import { formatDate, formatLoanCurrency } from '../utils/formatters';

export default function LoanDetailsScreen({ route, navigation }) {
  const { loanId } = route.params || {};
  const insets = useSafeAreaInsets();
  const { loans, workers, currency, deleteLoan } = useApp();
  const [isDeleteVisible, setIsDeleteVisible] = useState(false);

  const loan = loans.find((item) => item.id === loanId);
  if (!loan) {
    return null;
  }

  const worker = workers.find((item) => item.id === loan.workerId);

  const handleDeleteLoan = () => {
    setIsDeleteVisible(false);
    deleteLoan(loan.id);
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
        <AppCard style={styles.heroCard}>
          <AvatarBadge size={68} iconName="receipt-outline" iconSize={34} />
          <Text style={styles.amountText}>
            {formatLoanCurrency(loan.amount, currency)}
          </Text>
          <Text style={styles.heroSubtitle}>Loan Amount</Text>
        </AppCard>

        <AppCard style={styles.detailsCard}>
          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Worker</Text>
            <Text style={styles.detailValue}>
              {worker?.name || 'Unknown Worker'}
            </Text>
          </View>

          <View style={styles.divider} />

          <View style={styles.detailRow}>
            <Text style={styles.detailLabel}>Date</Text>
            <Text style={styles.detailValue}>{formatDate(loan.date)}</Text>
          </View>

          <View style={styles.divider} />

          <View style={styles.noteSection}>
            <Text style={styles.detailLabel}>Note</Text>
            <Text
              style={[
                styles.noteValue,
                !loan.note ? styles.notePlaceholder : null,
              ]}
            >
              {loan.note || 'No note provided'}
            </Text>
          </View>
        </AppCard>

        <TouchableOpacity
          style={styles.deleteButton}
          onPress={() => setIsDeleteVisible(true)}
          activeOpacity={0.85}
        >
          <Text style={styles.deleteButtonText}>Delete Loan</Text>
        </TouchableOpacity>
      </ScrollView>

      <ConfirmModal
        visible={isDeleteVisible}
        title="Delete Loan"
        message="Are you sure you want to delete this loan record? This action cannot be undone."
        confirmText="Delete"
        onCancel={() => setIsDeleteVisible(false)}
        onConfirm={handleDeleteLoan}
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
  heroCard: {
    alignItems: 'center',
    paddingVertical: 28,
    paddingHorizontal: 16,
    marginBottom: 14,
  },
  amountText: {
    marginTop: 16,
    fontSize: 30,
    fontWeight: '700',
    color: colors.danger,
  },
  heroSubtitle: {
    marginTop: 4,
    fontSize: 13,
    fontWeight: '500',
    color: colors.textSecondary,
  },
  detailsCard: {
    marginBottom: 24,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 15,
  },
  detailLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.textSecondary,
  },
  detailValue: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.textPrimary,
    maxWidth: '65%',
    textAlign: 'right',
  },
  divider: {
    height: 1,
    backgroundColor: colors.border,
  },
  noteSection: {
    paddingHorizontal: 16,
    paddingVertical: 15,
  },
  noteValue: {
    marginTop: 6,
    fontSize: 15,
    lineHeight: 22,
    color: colors.textPrimary,
  },
  notePlaceholder: {
    color: colors.textSecondary,
    fontStyle: 'italic',
  },
  deleteButton: {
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
