import React, { useMemo, useState } from 'react';
import {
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
import { formatCurrency, formatLoanCurrency } from '../utils/formatters';

export default function SearchScreen({ navigation }) {
  const { activeWorkers, selectedList, currency, getWorkerTotalLoans } =
    useApp();
  const [query, setQuery] = useState('');

  const filteredWorkers = useMemo(() => {
    const trimmed = query.trim().toLowerCase();
    if (!trimmed) {
      return activeWorkers;
    }
    return activeWorkers.filter((worker) =>
      worker.name.toLowerCase().includes(trimmed),
    );
  }, [activeWorkers, query]);

  return (
    <View style={styles.screen}>
      <AppHeader title="Search" />

      <View style={styles.searchBarWrapper}>
        <View style={styles.searchBar}>
          <Ionicons
            name="search-outline"
            size={20}
            color={colors.textSecondary}
          />
          <TextInput
            style={styles.searchInput}
            value={query}
            onChangeText={setQuery}
            placeholder={
              selectedList
                ? `Search workers in ${selectedList.name}...`
                : 'Search workers...'
            }
            placeholderTextColor={colors.textSecondary}
            returnKeyType="search"
            autoCorrect={false}
          />
          {query.length > 0 ? (
            <TouchableOpacity
              onPress={() => setQuery('')}
              style={styles.clearButton}
              accessibilityLabel="Clear search"
            >
              <Ionicons
                name="close-circle"
                size={20}
                color={colors.textSecondary}
              />
            </TouchableOpacity>
          ) : null}
        </View>
      </View>

      {activeWorkers.length === 0 ? (
        <View style={styles.emptyContainer}>
          <AvatarBadge size={70} iconName="search-outline" iconSize={34} />
          <Text style={styles.emptyTitle}>No Workers in List</Text>
          <Text style={styles.emptySubtitle}>
            Add workers in the Lists tab to search them here.
          </Text>
        </View>
      ) : filteredWorkers.length === 0 ? (
        <View style={styles.emptyContainer}>
          <AvatarBadge size={70} iconName="search-outline" iconSize={34} />
          <Text style={styles.emptyTitle}>No Matching Workers</Text>
          <Text style={styles.emptySubtitle}>
            No workers found matching &quot;{query.trim()}&quot;.
          </Text>
        </View>
      ) : (
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
        >
          <AppCard>
            {filteredWorkers.map((worker, index) => {
              const totalLoans = getWorkerTotalLoans(worker.id);
              return (
                <React.Fragment key={worker.id}>
                  {index > 0 ? <View style={styles.divider} /> : null}
                  <TouchableOpacity
                    style={styles.row}
                    onPress={() =>
                      navigation.navigate('WorkerDetails', {
                        workerId: worker.id,
                      })
                    }
                    activeOpacity={0.7}
                  >
                    <View style={styles.leftCol}>
                      <AvatarBadge size={38} />
                      <View style={styles.nameWrap}>
                        <Text style={styles.workerName} numberOfLines={1}>
                          {worker.name}
                        </Text>
                        <Text style={styles.salaryText}>
                          {formatCurrency(worker.monthlySalary, currency)}
                        </Text>
                      </View>
                    </View>
                    <View style={styles.rightCol}>
                      <Text style={styles.loansText}>
                        {formatLoanCurrency(totalLoans, currency)}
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
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.background,
  },
  searchBarWrapper: {
    paddingHorizontal: 16,
    paddingTop: 14,
    paddingBottom: 6,
  },
  searchBar: {
    height: 46,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.card,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: 12,
  },
  searchInput: {
    flex: 1,
    height: '100%',
    marginLeft: 8,
    fontSize: 15,
    color: colors.textPrimary,
  },
  clearButton: {
    padding: 4,
  },
  scrollContent: {
    padding: 16,
    paddingTop: 10,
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
  nameWrap: {
    flex: 1,
    marginLeft: 12,
  },
  workerName: {
    fontSize: 15,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  salaryText: {
    marginTop: 2,
    fontSize: 13,
    fontWeight: '700',
    color: colors.salary,
  },
  rightCol: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  loansText: {
    fontSize: 14,
    fontWeight: '700',
    color: colors.danger,
  },
  emptyContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 32,
    paddingBottom: 40,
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
});
