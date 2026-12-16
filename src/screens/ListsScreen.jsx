import React, { useState } from 'react';
import {
  Modal,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { Ionicons } from '@expo/vector-icons';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import AppCard from '../components/AppCard';
import AppHeader from '../components/AppHeader';
import AvatarBadge from '../components/AvatarBadge';
import ConfirmModal from '../components/ConfirmModal';
import FloatingActionButton from '../components/FloatingActionButton';
import ListNameModal from '../components/ListNameModal';
import { useApp } from '../context/AppContext';
import colors from '../theme/colors';
import { formatCurrency, formatLoanCurrency } from '../utils/formatters';

export default function ListsScreen({ navigation }) {
  const insets = useSafeAreaInsets();
  const {
    workerLists,
    selectedList,
    activeWorkers,
    workers,
    currency,
    selectList,
    createList,
    renameList,
    deleteList,
    getWorkerTotalLoans,
  } = useApp();

  const [isEditModalVisible, setIsEditModalVisible] = useState(false);
  const [isCreateModalVisible, setIsCreateModalVisible] = useState(false);
  const [isDeleteModalVisible, setIsDeleteModalVisible] = useState(false);
  const [isSwitcherVisible, setIsSwitcherVisible] = useState(false);

  const canDeleteList = workerLists.length > 1;

  const getListWorkerCount = (listId) =>
    workers.filter((worker) => worker.listId === listId).length;

  return (
    <View style={styles.screen}>
      <AppHeader
        leftContent={
          <TouchableOpacity
            style={styles.headerTitleButton}
            onPress={() => setIsEditModalVisible(true)}
            activeOpacity={0.75}
          >
            <Text style={styles.headerTitle} numberOfLines={1}>
              {selectedList?.name || 'Worker List'}
            </Text>
            <Ionicons
              name="pencil"
              size={16}
              color={colors.white}
              style={styles.headerPencil}
            />
          </TouchableOpacity>
        }
        rightContent={
          <View style={styles.headerActions}>
            {canDeleteList ? (
              <TouchableOpacity
                style={styles.headerIconButton}
                onPress={() => setIsDeleteModalVisible(true)}
                activeOpacity={0.75}
                accessibilityLabel="Delete list"
              >
                <Ionicons name="trash-outline" size={21} color={colors.white} />
              </TouchableOpacity>
            ) : null}
            <TouchableOpacity
              style={styles.headerIconButton}
              onPress={() => setIsSwitcherVisible(true)}
              activeOpacity={0.75}
              accessibilityLabel="Switch list"
            >
              <Ionicons name="copy-outline" size={21} color={colors.white} />
            </TouchableOpacity>
          </View>
        }
      />

      {activeWorkers.length === 0 ? (
        <View style={styles.emptyContainer}>
          <AvatarBadge size={76} iconName="people-outline" iconSize={38} />
          <Text style={styles.emptyTitle}>No Workers Yet</Text>
          <Text style={styles.emptySubtitle}>
            Tap the + button below to add workers to this list.
          </Text>
        </View>
      ) : (
        <ScrollView contentContainerStyle={styles.scrollContent}>
          <AppCard>
            <View style={styles.tableHeader}>
              <View style={styles.colName}>
                <Text style={styles.headerLabel}>Name</Text>
              </View>
              <View style={styles.colSalary}>
                <Text style={styles.headerLabel}>Salary</Text>
              </View>
              <View style={styles.colLoans}>
                <Text style={styles.headerLabel}>Total Loans</Text>
              </View>
              <View style={styles.chevronSpacer} />
            </View>

            {activeWorkers.map((worker) => {
              const totalLoans = getWorkerTotalLoans(worker.id);
              return (
                <React.Fragment key={worker.id}>
                  <View style={styles.divider} />
                  <TouchableOpacity
                    style={styles.workerRow}
                    onPress={() =>
                      navigation.navigate('WorkerDetails', {
                        workerId: worker.id,
                      })
                    }
                    activeOpacity={0.7}
                  >
                    <View style={[styles.colName, styles.nameCell]}>
                      <AvatarBadge size={34} />
                      <Text style={styles.workerName} numberOfLines={2}>
                        {worker.name}
                      </Text>
                    </View>
                    <View style={styles.colSalary}>
                      <Text style={styles.salaryText} numberOfLines={1}>
                        {formatCurrency(worker.monthlySalary, currency)}
                      </Text>
                    </View>
                    <View style={styles.colLoans}>
                      <Text style={styles.loansText} numberOfLines={1}>
                        {formatLoanCurrency(totalLoans, currency)}
                      </Text>
                    </View>
                    <View style={styles.chevronSpacer}>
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
        onPress={() => navigation.navigate('AddWorker')}
        accessibilityLabel="Add Worker"
      />

      <ListNameModal
        visible={isEditModalVisible}
        title="Edit List Name"
        initialValue={selectedList?.name || ''}
        submitLabel="Save"
        onClose={() => setIsEditModalVisible(false)}
        onSubmit={(newName) => {
          if (selectedList) {
            renameList(selectedList.id, newName);
          }
          setIsEditModalVisible(false);
        }}
      />

      <ListNameModal
        visible={isCreateModalVisible}
        title="Create New List"
        initialValue=""
        submitLabel="Create List"
        onClose={() => setIsCreateModalVisible(false)}
        onSubmit={(newName) => {
          createList(newName);
          setIsCreateModalVisible(false);
        }}
      />

      <ConfirmModal
        visible={isDeleteModalVisible}
        title="Delete List"
        message={`Are you sure you want to delete "${selectedList?.name || ''}"? All workers and loan records in this list will be permanently deleted.`}
        confirmText="Delete"
        onCancel={() => setIsDeleteModalVisible(false)}
        onConfirm={() => {
          if (selectedList) {
            deleteList(selectedList.id);
          }
          setIsDeleteModalVisible(false);
        }}
      />

      <Modal
        visible={isSwitcherVisible}
        transparent
        animationType="slide"
        onRequestClose={() => setIsSwitcherVisible(false)}
      >
        <Pressable
          style={styles.sheetOverlay}
          onPress={() => setIsSwitcherVisible(false)}
        >
          <Pressable
            style={[
              styles.sheetContainer,
              { paddingBottom: Math.max(insets.bottom, 16) + 8 },
            ]}
            onPress={() => {}}
          >
            <View style={styles.sheetHandle} />
            <View style={styles.sheetHeader}>
              <Text style={styles.sheetTitle}>My Lists</Text>
              <TouchableOpacity
                onPress={() => setIsSwitcherVisible(false)}
                style={styles.sheetCloseButton}
              >
                <Ionicons
                  name="close"
                  size={22}
                  color={colors.textSecondary}
                />
              </TouchableOpacity>
            </View>

            <ScrollView style={styles.sheetList}>
              {workerLists.map((list) => {
                const isSelected = list.id === selectedList?.id;
                const count = getListWorkerCount(list.id);
                return (
                  <TouchableOpacity
                    key={list.id}
                    style={[
                      styles.sheetItem,
                      isSelected ? styles.sheetItemActive : null,
                    ]}
                    onPress={() => {
                      selectList(list.id);
                      setIsSwitcherVisible(false);
                    }}
                    activeOpacity={0.75}
                  >
                    <View style={styles.sheetItemLeft}>
                      <AvatarBadge
                        size={36}
                        iconName="list-outline"
                        backgroundColor={
                          isSelected ? colors.primary : colors.primarySoft
                        }
                        iconColor={isSelected ? colors.white : colors.primary}
                      />
                      <View style={styles.sheetItemTextWrap}>
                        <Text
                          style={[
                            styles.sheetItemName,
                            isSelected ? styles.sheetItemNameActive : null,
                          ]}
                          numberOfLines={1}
                        >
                          {list.name}
                        </Text>
                        <Text style={styles.sheetItemMeta}>
                          {count} {count === 1 ? 'worker' : 'workers'}
                        </Text>
                      </View>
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

            <TouchableOpacity
              style={styles.createNewListButton}
              onPress={() => {
                setIsSwitcherVisible(false);
                setIsCreateModalVisible(true);
              }}
              activeOpacity={0.85}
            >
              <Ionicons name="add-circle-outline" size={20} color={colors.white} />
              <Text style={styles.createNewListText}>Create New List</Text>
            </TouchableOpacity>
          </Pressable>
        </Pressable>
      </Modal>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.background,
  },
  headerTitleButton: {
    flexDirection: 'row',
    alignItems: 'center',
    flexShrink: 1,
  },
  headerTitle: {
    fontSize: 20,
    fontWeight: '700',
    color: colors.white,
    flexShrink: 1,
  },
  headerPencil: {
    marginLeft: 8,
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  headerIconButton: {
    width: 36,
    height: 36,
    borderRadius: 18,
    alignItems: 'center',
    justifyContent: 'center',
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
  tableHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 12,
    backgroundColor: colors.card,
  },
  headerLabel: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.textPrimary,
    textAlign: 'center',
  },
  divider: {
    height: 1,
    backgroundColor: colors.border,
  },
  workerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 12,
    paddingHorizontal: 12,
  },
  colName: {
    flex: 4,
    paddingRight: 6,
  },
  nameCell: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  workerName: {
    flex: 1,
    fontSize: 14,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  colSalary: {
    flex: 3,
    paddingHorizontal: 4,
  },
  salaryText: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.salary,
    textAlign: 'right',
  },
  colLoans: {
    flex: 3,
    paddingHorizontal: 4,
  },
  loansText: {
    fontSize: 13,
    fontWeight: '700',
    color: colors.danger,
    textAlign: 'right',
  },
  chevronSpacer: {
    width: 30,
    alignItems: 'flex-end',
    justifyContent: 'center',
  },
  sheetOverlay: {
    flex: 1,
    backgroundColor: 'rgba(17, 24, 39, 0.45)',
    justifyContent: 'flex-end',
  },
  sheetContainer: {
    backgroundColor: colors.card,
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    paddingTop: 10,
    paddingHorizontal: 20,
    maxHeight: '75%',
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
  sheetCloseButton: {
    padding: 4,
  },
  sheetList: {
    marginBottom: 16,
  },
  sheetItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    padding: 12,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: 10,
    backgroundColor: colors.card,
  },
  sheetItemActive: {
    borderColor: colors.primary,
    backgroundColor: colors.primarySoft,
  },
  sheetItemLeft: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    marginRight: 10,
  },
  sheetItemTextWrap: {
    flex: 1,
    marginLeft: 12,
  },
  sheetItemName: {
    fontSize: 15,
    fontWeight: '600',
    color: colors.textPrimary,
  },
  sheetItemNameActive: {
    fontWeight: '700',
    color: colors.primary,
  },
  sheetItemMeta: {
    fontSize: 12,
    color: colors.textSecondary,
    marginTop: 2,
  },
  createNewListButton: {
    height: 48,
    borderRadius: 12,
    backgroundColor: colors.primary,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  createNewListText: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.white,
  },
});
