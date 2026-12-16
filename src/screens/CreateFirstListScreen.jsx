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
import AppCard from '../components/AppCard';
import AppHeader from '../components/AppHeader';
import AvatarBadge from '../components/AvatarBadge';
import { useApp } from '../context/AppContext';
import colors from '../theme/colors';

const MAX_LENGTH = 40;

export default function CreateFirstListScreen() {
  const { createList } = useApp();
  const [listName, setListName] = useState('');
  const [error, setError] = useState('');

  const handleCreate = () => {
    const trimmed = listName.trim();
    if (!trimmed) {
      setError('Please enter a list name to get started.');
      return;
    }
    createList(trimmed);
  };

  return (
    <View style={styles.screen}>
      <AppHeader title="Worker List" />
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
        >
          <AppCard style={styles.card}>
            <View style={styles.illustrationWrap}>
              <AvatarBadge
                size={72}
                iconName="people-outline"
                iconSize={36}
              />
            </View>

            <Text style={styles.title}>Create Your First List</Text>
            <Text style={styles.subtitle}>
              Set up a worker list to start managing salaries and loan records.
            </Text>

            <View style={styles.fieldGroup}>
              <View style={styles.labelRow}>
                <Text style={styles.label}>List Name</Text>
                <Text style={styles.counter}>
                  {listName.length} / {MAX_LENGTH}
                </Text>
              </View>
              <TextInput
                style={[styles.input, error ? styles.inputError : null]}
                value={listName}
                onChangeText={(text) => {
                  setListName(text.slice(0, MAX_LENGTH));
                  if (error) {
                    setError('');
                  }
                }}
                maxLength={MAX_LENGTH}
                placeholder="e.g. Construction Team"
                placeholderTextColor={colors.textSecondary}
                returnKeyType="done"
                onSubmitEditing={handleCreate}
              />
              {error ? <Text style={styles.errorText}>{error}</Text> : null}
            </View>

            <TouchableOpacity
              style={styles.primaryButton}
              onPress={handleCreate}
              activeOpacity={0.85}
            >
              <Text style={styles.primaryButtonText}>Create List</Text>
            </TouchableOpacity>
          </AppCard>
        </ScrollView>
      </KeyboardAvoidingView>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.background,
  },
  flex: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'center',
    padding: 20,
  },
  card: {
    padding: 24,
  },
  illustrationWrap: {
    alignItems: 'center',
    marginBottom: 18,
  },
  title: {
    fontSize: 22,
    fontWeight: '700',
    color: colors.textPrimary,
    textAlign: 'center',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 14,
    lineHeight: 20,
    color: colors.textSecondary,
    textAlign: 'center',
    marginBottom: 24,
  },
  fieldGroup: {
    marginBottom: 20,
  },
  labelRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  label: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.textPrimary,
  },
  counter: {
    fontSize: 12,
    fontWeight: '500',
    color: colors.textSecondary,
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
  inputError: {
    borderColor: colors.danger,
  },
  errorText: {
    marginTop: 6,
    fontSize: 12,
    color: colors.danger,
  },
  primaryButton: {
    height: 50,
    borderRadius: 12,
    backgroundColor: colors.primary,
    alignItems: 'center',
    justifyContent: 'center',
  },
  primaryButtonText: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.white,
  },
});
