import React, { useMemo, useState } from 'react';
import {
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import AppCard from '../components/AppCard';
import AvatarBadge from '../components/AvatarBadge';
import { useApp } from '../context/AppContext';
import colors from '../theme/colors';
import { formatDate } from '../utils/formatters';

export default function AddLoanScreen({ route, navigation }) {
  const insets = useSafeAreaInsets();
  const initialWorkerId = route.params?.workerId || '';
  const { activeWorkers, currency, addLoan } = useApp();

  const [selectedWorkerId, setSelectedWorkerId] = useState(
    initialWorkerId || (activeWorkers.length === 1 ? activeWorkers[0].id : ''),
  );
  const [amountText, setAmountText] = useState('');
  const [date, setDate] = useState(() => new Date());
  const [note, setNote] = useState('');

  const [isWorkerPickerVisible, setIsWorkerPickerVisible] = useState(false);
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [webDateInput, setWebDateInput] = useState('');
  const [workerError, setWorkerError] = useState('');
  const [amountError, setAmountError] = useState('');

  const selectedWorker = useMemo(
    () => activeWorkers.find((w) => w.id === selectedWorkerId) || null,
    [activeWorkers, selectedWorkerId],
  );

  const handleAmountChange = (text) => {
    const sanitized = text.replace(/[^0-9.]/g, '');
    const parts = sanitized.split('.');
    const normalized =
      parts.length > 2 ? `${parts[0]}.${parts.slice(1).join('')}` : sanitized;
    setAmountText(normalized);
    if (amountError) {
      setAmountError('');
    }
  };

  const handleDateChange = (event, selectedDate) => {
    if (Platform.OS === 'android') {
      setShowDatePicker(false);
      if (event.type === 'set' && selectedDate) {
        setDate(selectedDate);
      }
      return;
    }
    if (selectedDate) {
      setDate(selectedDate);
    }
  };

  const openDatePicker = () => {
    if (Platform.OS === 'web') {
      setWebDateInput(date.toISOString().slice(0, 10));
    }
    setShowDatePicker(true);
  };

  const handleSave = () => {
    let hasError = false;
    if (!selectedWorkerId || !selectedWorker) {
      setWorkerError('Please select a worker.');
      hasError = true;
    }

    const parsedAmount = Number(amountText);
    if (!amountText.trim() || !Number.isFinite(parsedAmount) || parsedAmount <= 0) {
      setAmountError('Please enter a valid loan amount greater than 0.');
      hasError = true;
    }

    if (hasError) {
      return;
    }

    addLoan({
      workerId: selectedWorker.id,
      amount: parsedAmount,
      date: date.toISOString(),
      note,
    });
    navigation.goBack();
  };

  if (activeWorkers.length === 0) {
    return (
      <View style={styles.emptyContainer}>
        <AvatarBadge size={72} iconName="people-outline" iconSize={34} />
        <Text style={styles.emptyTitle}>No Workers Available</Text>
        <Text style={styles.emptySubtitle}>
          Add a worker to the active list before creating a loan record.
        </Text>
        <TouchableOpacity
          style={styles.goAddWorkerButton}
          onPress={() => navigation.replace('AddWorker')}
          activeOpacity={0.85}
        >
          <Text style={styles.goAddWorkerText}>Add Worker</Text>
        </TouchableOpacity>
      </View>
    );
  }

  return (
    <KeyboardAvoidingView
      style={styles.screen}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
      >
        <AppCard style={styles.card}>
          <View style={styles.fieldGroup}>
            <Text style={styles.label}>Worker</Text>
            <TouchableOpacity
              style={[
                styles.selectorButton,
                workerError ? styles.inputError : null,
              ]}
              onPress={() => setIsWorkerPickerVisible(true)}
              activeOpacity={0.75}
            >
              {selectedWorker ? (
                <View style={styles.selectedWorkerRow}>
                  <AvatarBadge size={28} />
                  <Text style={styles.selectedWorkerName} numberOfLines={1}>
                    {selectedWorker.name}
                  </Text>
                </View>
              ) : (
                <Text style={styles.placeholderText}>Select a worker</Text>
              )}
              <Ionicons
                name="chevron-down"
                size={20}
                color={colors.textSecondary}
              />
            </TouchableOpacity>
            {workerError ? (
              <Text style={styles.errorText}>{workerError}</Text>
            ) : null}
          </View>

          <View style={styles.fieldGroup}>
            <Text style={styles.label}>Loan Amount</Text>
            <View
              style={[
                styles.amountRow,
                amountError ? styles.inputError : null,
              ]}
            >
              <TextInput
                style={styles.amountInput}
                value={amountText}
                onChangeText={handleAmountChange}
                placeholder="0"
                placeholderTextColor={colors.textSecondary}
                keyboardType="decimal-pad"
                returnKeyType="next"
              />
              <View style={styles.currencyBadge}>
                <Text style={styles.currencyBadgeText}>{currency}</Text>
              </View>
            </View>
            {amountError ? (
              <Text style={styles.errorText}>{amountError}</Text>
            ) : null}
          </View>

          <View style={styles.fieldGroup}>
            <Text style={styles.label}>Date</Text>
            <TouchableOpacity
              style={styles.selectorButton}
              onPress={openDatePicker}
              activeOpacity={0.75}
            >
              <View style={styles.selectedWorkerRow}>
                <Ionicons
                  name="calendar-outline"
                  size={20}
                  color={colors.primary}
                />
                <Text style={styles.dateText}>
                  {formatDate(date.toISOString())}
                </Text>
              </View>
              <Ionicons
                name="chevron-down"
                size={20}
                color={colors.textSecondary}
              />
            </TouchableOpacity>
          </View>

          <View style={styles.fieldGroup}>
            <Text style={styles.label}>Note (Optional)</Text>
            <TextInput
              style={styles.noteInput}
              value={note}
              onChangeText={setNote}
              placeholder="e.g. Advance for travel"
              placeholderTextColor={colors.textSecondary}
              multiline
              numberOfLines={3}
              textAlignVertical="top"
            />
          </View>

          <TouchableOpacity
            style={styles.saveButton}
            onPress={handleSave}
            activeOpacity={0.85}
          >
            <Text style={styles.saveButtonText}>Save Loan</Text>
          </TouchableOpacity>
        </AppCard>
      </ScrollView>

      {Platform.OS === 'android' && showDatePicker ? (
        <DateTimePicker
          value={date}
          mode="date"
          display="default"
          onChange={handleDateChange}
        />
      ) : null}

      {Platform.OS === 'ios' ? (
        <Modal
          visible={showDatePicker}
          transparent
          animationType="slide"
          onRequestClose={() => setShowDatePicker(false)}
        >
          <Pressable
            style={styles.sheetOverlay}
            onPress={() => setShowDatePicker(false)}
          >
            <Pressable
              style={[
                styles.iosPickerSheet,
                { paddingBottom: Math.max(insets.bottom, 16) },
              ]}
              onPress={() => {}}
            >
              <View style={styles.iosPickerHeader}>
                <Text style={styles.sheetTitle}>Select Date</Text>
                <TouchableOpacity
                  onPress={() => setShowDatePicker(false)}
                  style={styles.doneButton}
                >
                  <Text style={styles.doneButtonText}>Done</Text>
                </TouchableOpacity>
              </View>
              <DateTimePicker
                value={date}
                mode="date"
                display="spinner"
                themeVariant="light"
                accentColor={colors.primary}
                onChange={handleDateChange}
              />
            </Pressable>
          </Pressable>
        </Modal>
      ) : null}

      {Platform.OS === 'web' ? (
        <Modal
          visible={showDatePicker}
          transparent
          animationType="fade"
          onRequestClose={() => setShowDatePicker(false)}
        >
          <Pressable
            style={styles.modalOverlay}
            onPress={() => setShowDatePicker(false)}
          >
            <Pressable style={styles.webDateDialog} onPress={() => {}}>
              <Text style={styles.sheetTitle}>Select Date (YYYY-MM-DD)</Text>
              <TextInput
                style={styles.webDateInput}
                value={webDateInput}
                onChangeText={setWebDateInput}
                placeholder="YYYY-MM-DD"
              />
              <TouchableOpacity
                style={styles.saveButton}
                onPress={() => {
                  const parsed = new Date(webDateInput);
                  if (!Number.isNaN(parsed.getTime())) {
                    setDate(parsed);
                  }
                  setShowDatePicker(false);
                }}
              >
                <Text style={styles.saveButtonText}>Apply Date</Text>
              </TouchableOpacity>
            </Pressable>
          </Pressable>
        </Modal>
      ) : null}

      <Modal
        visible={isWorkerPickerVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setIsWorkerPickerVisible(false)}
      >
        <Pressable
          style={styles.sheetOverlay}
          onPress={() => setIsWorkerPickerVisible(false)}
        >
          <Pressable
            style={[
              styles.workerSheet,
              { paddingBottom: Math.max(insets.bottom, 16) + 8 },
            ]}
            onPress={() => {}}
          >
            <View style={styles.sheetHandle} />
            <View style={styles.sheetHeader}>
              <Text style={styles.sheetTitle}>Select Worker</Text>
              <TouchableOpacity
                onPress={() => setIsWorkerPickerVisible(false)}
              >
                <Ionicons
                  name="close"
                  size={22}
                  color={colors.textSecondary}
                />
              </TouchableOpacity>
            </View>
            <ScrollView style={styles.workerList}>
              {activeWorkers.map((worker) => {
                const isSelected = worker.id === selectedWorkerId;
                return (
                  <TouchableOpacity
                    key={worker.id}
                    style={[
                      styles.workerOption,
                      isSelected ? styles.workerOptionActive : null,
                    ]}
                    onPress={() => {
                      setSelectedWorkerId(worker.id);
                      setWorkerError('');
                      setIsWorkerPickerVisible(false);
                    }}
                    activeOpacity={0.75}
                  >
                    <View style={styles.selectedWorkerRow}>
                      <AvatarBadge
                        size={34}
                        backgroundColor={
                          isSelected ? colors.primary : colors.primarySoft
                        }
                        iconColor={isSelected ? colors.white : colors.primary}
                      />
                      <Text
                        style={[
                          styles.workerOptionName,
                          isSelected ? styles.workerOptionNameActive : null,
                        ]}
                      >
                        {worker.name}
                      </Text>
                    </View>
                    {isSelected ? (
                      <Ionicons
                        name="checkmark-circle"
                        size={22}
                        color={colors.primary}
                      />
                    ) : null}
                  </TouchableOpacity>
                );
              })}
            </ScrollView>
          </Pressable>
        </Pressable>
      </Modal>
    </KeyboardAvoidingView>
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
  card: {
    padding: 18,
  },
  fieldGroup: {
    marginBottom: 18,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.textPrimary,
    marginBottom: 8,
  },
  selectorButton: {
    height: 48,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    paddingHorizontal: 14,
    backgroundColor: colors.background,
  },
  selectedWorkerRow: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginRight: 8,
  },
  selectedWorkerName: {
    flex: 1,
    fontSize: 15,
    fontWeight: '600',
    color: colors.textPrimary,
  },
  placeholderText: {
    fontSize: 15,
    color: colors.textSecondary,
  },
  dateText: {
    fontSize: 15,
    fontWeight: '600',
    color: colors.textPrimary,
  },
  amountRow: {
    height: 48,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    backgroundColor: colors.background,
    overflow: 'hidden',
  },
  amountInput: {
    flex: 1,
    height: '100%',
    paddingHorizontal: 14,
    fontSize: 15,
    color: colors.textPrimary,
  },
  currencyBadge: {
    height: '100%',
    paddingHorizontal: 14,
    backgroundColor: colors.primarySoft,
    borderLeftWidth: 1,
    borderLeftColor: colors.border,
    justifyContent: 'center',
    alignItems: 'center',
  },
  currencyBadgeText: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.primary,
  },
  noteInput: {
    minHeight: 88,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 15,
    color: colors.textPrimary,
    backgroundColor: colors.background,
  },
  inputError: {
    borderColor: colors.danger,
  },
  errorText: {
    marginTop: 6,
    fontSize: 12,
    color: colors.danger,
  },
  saveButton: {
    height: 50,
    borderRadius: 12,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 4,
  },
  saveButtonText: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.white,
  },
  emptyContainer: {
    flex: 1,
    backgroundColor: colors.background,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 32,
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
    marginBottom: 20,
  },
  goAddWorkerButton: {
    paddingVertical: 12,
    paddingHorizontal: 24,
    borderRadius: 12,
    backgroundColor: colors.primary,
  },
  goAddWorkerText: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.white,
  },
  sheetOverlay: {
    flex: 1,
    backgroundColor: 'rgba(17, 24, 39, 0.45)',
    justifyContent: 'flex-end',
  },
  workerSheet: {
    backgroundColor: colors.card,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingTop: 10,
    paddingHorizontal: 20,
    maxHeight: '70%',
  },
  sheetHandle: {
    alignSelf: 'center',
    width: 40,
    height: 4,
    borderRadius: 2,
    backgroundColor: colors.border,
    marginBottom: 12,
  },
  sheetHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 12,
  },
  sheetTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  workerList: {
    marginBottom: 8,
  },
  workerOption: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: 10,
  },
  workerOptionActive: {
    borderColor: colors.primary,
    backgroundColor: colors.primarySoft,
  },
  workerOptionName: {
    fontSize: 15,
    fontWeight: '600',
    color: colors.textPrimary,
  },
  workerOptionNameActive: {
    fontWeight: '700',
    color: colors.primary,
  },
  iosPickerSheet: {
    backgroundColor: colors.card,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingTop: 14,
    paddingHorizontal: 20,
  },
  iosPickerHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  doneButton: {
    paddingVertical: 6,
    paddingHorizontal: 12,
  },
  doneButtonText: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.primary,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(17, 24, 39, 0.45)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  webDateDialog: {
    width: '100%',
    maxWidth: 340,
    backgroundColor: colors.card,
    borderRadius: 16,
    padding: 20,
  },
  webDateInput: {
    height: 46,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    paddingHorizontal: 14,
    fontSize: 15,
    marginVertical: 14,
    color: colors.textPrimary,
  },
});
