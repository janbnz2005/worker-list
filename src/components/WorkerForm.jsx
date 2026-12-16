import React, { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import AppCard from './AppCard';
import colors from '../theme/colors';

export default function WorkerForm({
  initialName = '',
  initialSalary = '',
  currency = 'THB',
  submitLabel = 'Save Worker',
  onSubmit,
}) {
  const [name, setName] = useState(initialName);
  const [salaryText, setSalaryText] = useState(initialSalary);
  const [nameError, setNameError] = useState('');
  const [salaryError, setSalaryError] = useState('');

  const handleSalaryChange = (text) => {
    const sanitized = text.replace(/[^0-9.]/g, '');
    const parts = sanitized.split('.');
    const normalized =
      parts.length > 2 ? `${parts[0]}.${parts.slice(1).join('')}` : sanitized;
    setSalaryText(normalized);
    if (salaryError) {
      setSalaryError('');
    }
  };

  const handleSubmit = () => {
    const trimmedName = name.trim();
    let hasError = false;

    if (!trimmedName) {
      setNameError('Worker name is required.');
      hasError = true;
    }

    const trimmedSalary = salaryText.trim();
    let numericSalary = 0;
    if (trimmedSalary.length > 0) {
      numericSalary = Number(trimmedSalary);
      if (!Number.isFinite(numericSalary) || numericSalary < 0) {
        setSalaryError('Please enter a valid salary amount.');
        hasError = true;
      }
    }

    if (hasError) {
      return;
    }

    onSubmit({
      name: trimmedName,
      monthlySalary: numericSalary,
    });
  };

  return (
    <KeyboardAvoidingView
      style={styles.flex}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
      >
        <AppCard style={styles.card}>
          <View style={styles.fieldGroup}>
            <Text style={styles.label}>Worker Name</Text>
            <TextInput
              style={[styles.input, nameError ? styles.inputError : null]}
              value={name}
              onChangeText={(text) => {
                setName(text);
                if (nameError) {
                  setNameError('');
                }
              }}
              placeholder="Enter worker name"
              placeholderTextColor={colors.textSecondary}
              autoCapitalize="words"
              returnKeyType="next"
            />
            {nameError ? <Text style={styles.errorText}>{nameError}</Text> : null}
          </View>

          <View style={styles.fieldGroup}>
            <Text style={styles.label}>Monthly Salary (Optional)</Text>
            <View
              style={[
                styles.salaryRow,
                salaryError ? styles.inputError : null,
              ]}
            >
              <TextInput
                style={styles.salaryInput}
                value={salaryText}
                onChangeText={handleSalaryChange}
                placeholder="0"
                placeholderTextColor={colors.textSecondary}
                keyboardType="decimal-pad"
                returnKeyType="done"
                onSubmitEditing={handleSubmit}
              />
              <View style={styles.currencyBadge}>
                <Text style={styles.currencyBadgeText}>{currency}</Text>
              </View>
            </View>
            {salaryError ? (
              <Text style={styles.errorText}>{salaryError}</Text>
            ) : null}
          </View>

          <TouchableOpacity
            style={styles.submitButton}
            onPress={handleSubmit}
            activeOpacity={0.85}
          >
            <Text style={styles.submitButtonText}>{submitLabel}</Text>
          </TouchableOpacity>
        </AppCard>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  flex: {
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
  input: {
    height: 48,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    paddingHorizontal: 14,
    fontSize: 15,
    color: colors.textPrimary,
    backgroundColor: colors.background,
  },
  salaryRow: {
    height: 48,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    backgroundColor: colors.background,
    overflow: 'hidden',
  },
  salaryInput: {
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
  inputError: {
    borderColor: colors.danger,
  },
  errorText: {
    marginTop: 6,
    fontSize: 12,
    color: colors.danger,
  },
  submitButton: {
    height: 50,
    borderRadius: 12,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 6,
  },
  submitButtonText: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.white,
  },
});
