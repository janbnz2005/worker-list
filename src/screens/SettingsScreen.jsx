import React, { useState } from 'react';
import {
  Alert,
  Clipboard,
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
import { Ionicons } from '@expo/vector-icons';
import AppCard from '../components/AppCard';
import AppHeader from '../components/AppHeader';
import AvatarBadge from '../components/AvatarBadge';
import { useApp } from '../context/AppContext';
import colors from '../theme/colors';

const CURRENCY_OPTIONS = [
  { code: 'THB', label: 'Thai Baht (THB)' },
  { code: 'MMK', label: 'Myanmar Kyat (MMK)' },
  { code: 'USD', label: 'US Dollar (USD)' },
];

export default function SettingsScreen() {
  const { currency, setCurrency, exportBackupJson, importBackupJson } =
    useApp();

  const [exportModalVisible, setExportModalVisible] = useState(false);
  const [exportedJson, setExportedJson] = useState('');
  const [copied, setCopied] = useState(false);

  const [restoreModalVisible, setRestoreModalVisible] = useState(false);
  const [restoreText, setRestoreText] = useState('');
  const [restoreError, setRestoreError] = useState('');
  const [isRestoring, setIsRestoring] = useState(false);

  const handleOpenExport = () => {
    setExportedJson(exportBackupJson());
    setCopied(false);
    setExportModalVisible(true);
  };

  const handleCopyBackup = async () => {
    try {
      if (
        Platform.OS === 'web' &&
        typeof navigator !== 'undefined' &&
        navigator.clipboard?.writeText
      ) {
        await navigator.clipboard.writeText(exportedJson);
      } else {
        Clipboard.setString(exportedJson);
      }
      setCopied(true);
    } catch (_error) {
      Alert.alert('Copy Failed', 'Unable to copy backup JSON to clipboard.');
    }
  };

  const handleOpenRestore = () => {
    setRestoreText('');
    setRestoreError('');
    setRestoreModalVisible(true);
  };

  const handleRestore = async () => {
    if (!restoreText.trim()) {
      setRestoreError('Please paste your backup JSON first.');
      return;
    }
    setIsRestoring(true);
    const result = await importBackupJson(restoreText);
    setIsRestoring(false);

    if (!result.success) {
      setRestoreError(result.error || 'Invalid backup data.');
      return;
    }

    setRestoreModalVisible(false);
    Alert.alert('Backup Restored', 'Your worker lists and loan records have been restored.');
  };

  return (
    <View style={styles.screen}>
      <AppHeader title="Settings" />

      <ScrollView contentContainerStyle={styles.scrollContent}>
        <Text style={styles.sectionTitle}>General</Text>
        <AppCard style={styles.sectionCard}>
          <View style={styles.cardTitleRow}>
            <AvatarBadge size={36} iconName="cash-outline" iconSize={20} />
            <View style={styles.cardTitleTextWrap}>
              <Text style={styles.cardHeading}>Currency</Text>
              <Text style={styles.cardSubheading}>
                Applied immediately across all salaries and loans
              </Text>
            </View>
          </View>

          <View style={styles.divider} />

          {CURRENCY_OPTIONS.map((option, index) => {
            const isActive = currency === option.code;
            return (
              <React.Fragment key={option.code}>
                {index > 0 ? <View style={styles.divider} /> : null}
                <TouchableOpacity
                  style={styles.optionRow}
                  onPress={() => setCurrency(option.code)}
                  activeOpacity={0.7}
                >
                  <Text
                    style={[
                      styles.optionLabel,
                      isActive ? styles.optionLabelActive : null,
                    ]}
                  >
                    {option.label}
                  </Text>
                  <Ionicons
                    name={
                      isActive ? 'radio-button-on' : 'radio-button-off-outline'
                    }
                    size={22}
                    color={isActive ? colors.primary : colors.textSecondary}
                  />
                </TouchableOpacity>
              </React.Fragment>
            );
          })}
        </AppCard>

        <Text style={styles.sectionTitle}>Data & Backup</Text>
        <AppCard style={styles.sectionCard}>
          <TouchableOpacity
            style={styles.actionRow}
            onPress={handleOpenExport}
            activeOpacity={0.7}
          >
            <View style={styles.actionLeft}>
              <AvatarBadge
                size={38}
                iconName="download-outline"
                iconSize={20}
              />
              <View style={styles.actionTextWrap}>
                <Text style={styles.actionTitle}>Export Backup</Text>
                <Text style={styles.actionSubtitle}>
                  View and copy all app data as JSON
                </Text>
              </View>
            </View>
            <Ionicons
              name="chevron-forward"
              size={18}
              color={colors.textSecondary}
            />
          </TouchableOpacity>

          <View style={styles.divider} />

          <TouchableOpacity
            style={styles.actionRow}
            onPress={handleOpenRestore}
            activeOpacity={0.7}
          >
            <View style={styles.actionLeft}>
              <AvatarBadge
                size={38}
                iconName="cloud-upload-outline"
                iconSize={20}
              />
              <View style={styles.actionTextWrap}>
                <Text style={styles.actionTitle}>Restore Backup</Text>
                <Text style={styles.actionSubtitle}>
                  Import data from a previously exported JSON backup
                </Text>
              </View>
            </View>
            <Ionicons
              name="chevron-forward"
              size={18}
              color={colors.textSecondary}
            />
          </TouchableOpacity>
        </AppCard>
      </ScrollView>

      <Modal
        visible={exportModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setExportModalVisible(false)}
      >
        <Pressable
          style={styles.modalOverlay}
          onPress={() => setExportModalVisible(false)}
        >
          <Pressable style={styles.modalCard} onPress={() => {}}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Export Backup</Text>
              <TouchableOpacity onPress={() => setExportModalVisible(false)}>
                <Ionicons
                  name="close"
                  size={22}
                  color={colors.textSecondary}
                />
              </TouchableOpacity>
            </View>

            <Text style={styles.modalHint}>
              Copy this JSON backup and store it somewhere safe.
            </Text>

            <ScrollView style={styles.jsonBox}>
              <Text selectable style={styles.jsonText}>
                {exportedJson}
              </Text>
            </ScrollView>

            <View style={styles.modalActions}>
              <TouchableOpacity
                style={[styles.modalButton, styles.secondaryModalButton]}
                onPress={() => setExportModalVisible(false)}
                activeOpacity={0.75}
              >
                <Text style={styles.secondaryModalButtonText}>Close</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.modalButton, styles.primaryModalButton]}
                onPress={handleCopyBackup}
                activeOpacity={0.85}
              >
                <Ionicons
                  name={copied ? 'checkmark' : 'copy-outline'}
                  size={18}
                  color={colors.white}
                />
                <Text style={styles.primaryModalButtonText}>
                  {copied ? 'Copied!' : 'Copy to Clipboard'}
                </Text>
              </TouchableOpacity>
            </View>
          </Pressable>
        </Pressable>
      </Modal>

      <Modal
        visible={restoreModalVisible}
        transparent
        animationType="fade"
        onRequestClose={() => setRestoreModalVisible(false)}
      >
        <KeyboardAvoidingView
          style={styles.flex}
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        >
          <Pressable
            style={styles.modalOverlay}
            onPress={() => setRestoreModalVisible(false)}
          >
            <Pressable style={styles.modalCard} onPress={() => {}}>
              <View style={styles.modalHeader}>
                <Text style={styles.modalTitle}>Restore Backup</Text>
                <TouchableOpacity onPress={() => setRestoreModalVisible(false)}>
                  <Ionicons
                    name="close"
                    size={22}
                    color={colors.textSecondary}
                  />
                </TouchableOpacity>
              </View>

              <Text style={styles.modalHint}>
                Paste your exported backup JSON below. Existing data will be
                replaced after validation.
              </Text>

              <TextInput
                style={[
                  styles.restoreInput,
                  restoreError ? styles.inputError : null,
                ]}
                value={restoreText}
                onChangeText={(text) => {
                  setRestoreText(text);
                  if (restoreError) {
                    setRestoreError('');
                  }
                }}
                placeholder="Paste backup JSON here..."
                placeholderTextColor={colors.textSecondary}
                multiline
                textAlignVertical="top"
                autoCapitalize="none"
                autoCorrect={false}
              />

              {restoreError ? (
                <Text style={styles.errorText}>{restoreError}</Text>
              ) : null}

              <View style={styles.modalActions}>
                <TouchableOpacity
                  style={[styles.modalButton, styles.secondaryModalButton]}
                  onPress={() => setRestoreModalVisible(false)}
                  activeOpacity={0.75}
                >
                  <Text style={styles.secondaryModalButtonText}>Cancel</Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[styles.modalButton, styles.primaryModalButton]}
                  onPress={handleRestore}
                  disabled={isRestoring}
                  activeOpacity={0.85}
                >
                  <Text style={styles.primaryModalButtonText}>
                    {isRestoring ? 'Restoring...' : 'Restore'}
                  </Text>
                </TouchableOpacity>
              </View>
            </Pressable>
          </Pressable>
        </KeyboardAvoidingView>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  flex: {
    flex: 1,
  },
  screen: {
    flex: 1,
    backgroundColor: colors.background,
  },
  scrollContent: {
    padding: 16,
  },
  sectionTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.textPrimary,
    marginBottom: 10,
    marginTop: 4,
    paddingHorizontal: 2,
  },
  sectionCard: {
    marginBottom: 20,
  },
  cardTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
  },
  cardTitleTextWrap: {
    flex: 1,
    marginLeft: 12,
  },
  cardHeading: {
    fontSize: 16,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  cardSubheading: {
    marginTop: 2,
    fontSize: 12,
    color: colors.textSecondary,
  },
  divider: {
    height: 1,
    backgroundColor: colors.border,
  },
  optionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingVertical: 14,
  },
  optionLabel: {
    fontSize: 15,
    fontWeight: '500',
    color: colors.textPrimary,
  },
  optionLabelActive: {
    fontWeight: '700',
    color: colors.primary,
  },
  actionRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 16,
  },
  actionLeft: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 10,
  },
  actionTextWrap: {
    flex: 1,
    marginLeft: 12,
  },
  actionTitle: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  actionSubtitle: {
    marginTop: 2,
    fontSize: 12,
    color: colors.textSecondary,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(17, 24, 39, 0.45)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  modalCard: {
    width: '100%',
    maxWidth: 420,
    backgroundColor: colors.card,
    borderRadius: 16,
    padding: 20,
    maxHeight: '85%',
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 8,
  },
  modalTitle: {
    fontSize: 18,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  modalHint: {
    fontSize: 13,
    lineHeight: 19,
    color: colors.textSecondary,
    marginBottom: 12,
  },
  jsonBox: {
    maxHeight: 240,
    backgroundColor: colors.background,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    padding: 12,
    marginBottom: 16,
  },
  jsonText: {
    fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
    fontSize: 12,
    color: colors.textPrimary,
  },
  restoreInput: {
    height: 180,
    backgroundColor: colors.background,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 12,
    padding: 12,
    fontFamily: Platform.OS === 'ios' ? 'Menlo' : 'monospace',
    fontSize: 12,
    color: colors.textPrimary,
    marginBottom: 8,
  },
  inputError: {
    borderColor: colors.danger,
  },
  errorText: {
    fontSize: 12,
    color: colors.danger,
    marginBottom: 10,
  },
  modalActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: 10,
    marginTop: 8,
  },
  modalButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 11,
    paddingHorizontal: 16,
    borderRadius: 10,
  },
  secondaryModalButton: {
    backgroundColor: colors.background,
    borderWidth: 1,
    borderColor: colors.border,
  },
  primaryModalButton: {
    backgroundColor: colors.primary,
  },
  secondaryModalButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.textPrimary,
  },
  primaryModalButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: colors.white,
  },
});
