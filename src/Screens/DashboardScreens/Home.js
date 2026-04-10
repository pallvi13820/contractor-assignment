import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  StyleSheet,
  FlatList,
  TouchableOpacity,
  ActivityIndicator,
  RefreshControl,
  Image,
  TextInput,
  Alert,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import { useDispatch, useSelector } from 'react-redux';
import { fetchJobs, addLocalJob } from '../../Redux/jobsSlice';
import { useNetworkStatus } from '../../hooks/useNetworkStatus';
import { offlineStorage } from '../../services/offlineStorage';
import {
  doller,
  homelocation,
  homeclock,
  homewifi,
  search,
  homeaddjobimg
} from '../../components/Global/GlobalImg';

const HomeScreen = ({ navigation }) => {
  const dispatch = useDispatch();
  const { jobs, loading } = useSelector((state) => state.jobs);
  const { user } = useSelector((state) => state.auth);
  const { isOnline, pendingCount, failedCount } = useNetworkStatus();
  const [refreshing, setRefreshing] = useState(false);
  const [searchText, setSearchText] = useState('');

  const loadJobs = React.useCallback(async () => {
    
    try {
      const result = await dispatch(fetchJobs());
      
      
      // Load pending jobs from sync queue
      const syncQueue = await offlineStorage.getJobSyncQueue();
      const pendingJobs = syncQueue
        .filter(item => item.action === 'create' && item.status === 'pending')
        .map(item => item.data);
      
      // Add pending jobs to Redux state if they don't already exist
      pendingJobs.forEach(job => {
        if (!result.payload?.find(j => j.id === job.id || j._id === job._id)) {
          
          // Dispatch is not used here, just show it when jobs are loaded
        }
      });
    } catch (error) {
      
    }
  }, [dispatch]);

  useEffect(() => {
    
    loadJobs();
  }, [loadJobs]);

  // Refresh jobs when Home screen comes into focus
  useFocusEffect(
    React.useCallback(() => {
      
      loadJobs();
    }, [loadJobs])
  );

  const onRefresh = () => {
    if (!isOnline) {
      Alert.alert('Offline', 'Cannot refresh while offline. Showing cached jobs.');
      setRefreshing(false);
      return;
    }
    setRefreshing(true);
    dispatch(fetchJobs()).finally(() => setRefreshing(false));
  };

  const handleCreateJob = () => {
    navigation.navigate('CreateJob');
  };

  const handleJobPress = (jobId) => {
    navigation.navigate('JobDetails', { jobId });
  };

  const getStatusColor = (status) => {
    
    try {
      const validStatus = String(status || '').toLowerCase();
      switch (validStatus) {
        case 'active':
          return '#22C55E';
        case 'pending':
          return '#FBBF24';
        case 'completed':
          return '#3B82F6';
        case 'open':
          return '#64748B';
        default:
          return '#64748B';
      }
    } catch (error) {
     
      return '#64748B';
    }
  };

  const renderJobCard = ({ item, index }) => {
    
    const userName = user?.name || 'Client';
    const statusColor = getStatusColor(item.status);


    return (
      <TouchableOpacity
        key={index || Math.random()}
        style={styles.jobCard}
        onPress={() => handleJobPress(item._id)}
      >
        {/* Job Title and Status */}
        <View style={styles.jobHeader}>
          <View style={styles.titleContainer}>
            <Text style={styles.jobTitle} numberOfLines={1}>
              {item.title || 'Untitled Job'}
            </Text>
            <Text style={styles.clientName} numberOfLines={1}>
              {userName}
            </Text>
          </View>
          <View style={[styles.statusBadge, { backgroundColor: statusColor }]}>
            <Text style={styles.statusText}>{item.status || 'Active'}</Text>
          </View>
        </View>

        {/* Budget and Location Row */}
        <View style={styles.detailsRow}>
          <View style={styles.detailItem}>
            <View style={[styles.iconBox, { backgroundColor: 'rgba(59, 130, 246, 0.1)' }]}>
              <Image
                source={doller}
                style={styles.detailIcon}
                resizeMode="contain"
              />
            </View>
            <Text style={styles.detailText}>${item.budget || '0'}</Text>
          </View>
          <View style={styles.detailItem}>
            <View style={[styles.iconBox, { backgroundColor: 'rgba(34, 197, 94, 0.1)' }]}>
              <Image
                source={homelocation}
                style={styles.detailIcon}
                resizeMode="contain"
              />
            </View>
            <Text style={styles.detailText}>{item.location || 'Location'}</Text>
          </View>
        </View>

        {/* Date Row */}
        <View style={styles.dateRow}>
          <Image
            source={homeclock}
            style={styles.dateIcon}
            resizeMode="contain"
          />
          <Text style={styles.dateText}>
            Started {item.createdAt ? new Date(item.createdAt).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' }) : 'DATE'}
          </Text>
        </View>
      </TouchableOpacity>
    );
  };

  if (loading && jobs.length === 0) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.centerContainer}>
          <ActivityIndicator size="large" color="#3B82F6" />
          <Text style={styles.loadingText}>Loading jobs...</Text>
        </View>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.container}>
      {/* Header */}
      <View style={styles.headerContainer}>
        <View style={styles.headerTop}>
          <View style={styles.greetingBox}>
            <Text style={styles.welcomeText}>Welcome back,</Text>
            <Text style={styles.userName}>{user?.name || 'User'}</Text>
          </View>
          <View style={styles.avatarCircle}>
            <Text style={styles.avatarText}>
              {(user?.name?.charAt(0) || 'A').toUpperCase()}
            </Text>
          </View>
        </View>

        {/* Search Bar */}
        <View style={styles.searchContainer}>
          <Image
            source={search}
            style={styles.searchIcon}
            resizeMode="contain"
          />
          <TextInput
            style={styles.searchInput}
            placeholder="Search jobs..."
            placeholderTextColor="rgba(15, 23, 42, 0.5)"
            value={searchText}
            onChangeText={setSearchText}
          />
        </View>
      </View>

      {/* Your Jobs Section */}
      <View style={styles.sectionHeader}>
        <Text style={styles.sectionTitle}>Your Jobs ({jobs.length})</Text>
        <TouchableOpacity>
          <Text style={styles.viewAllLink}>View All</Text>
        </TouchableOpacity>
      </View>

      {/* Jobs List */}
      {jobs.length === 0 ? (
        <View style={styles.emptyContainer}>
          <Text style={styles.emptyTitle}>No Jobs Yet</Text>
          <Text style={styles.emptySubtitle}>
            Create your first contractor job to get started
          </Text>
        </View>
      ) : (
        <FlatList
          data={jobs}
          renderItem={renderJobCard}
          keyExtractor={(item, index) => {
            
            return (item._id || item.id || `job-${index}`).toString();
          }}
          contentContainerStyle={styles.listContainer}
          scrollEnabled={true}
          refreshControl={
            <RefreshControl
              refreshing={refreshing}
              onRefresh={onRefresh}
              colors={['#3B82F6']}
            />
          }
        />
      )}

      {/* Floating Action Button */}
      <TouchableOpacity
        style={styles.fab}
        onPress={handleCreateJob}
      >
        <Image
            source={homeaddjobimg}
            style={styles.fabIcon}
            resizeMode="contain"
          />
      </TouchableOpacity>

      {/* Network Status Banner - Offline Only */}
      {!isOnline && (
        <View style={styles.networkBanner}>
          <View style={styles.networkIcon}>
            <Text style={{ fontSize: 12, color: '#EF4444' }}>●</Text>
          </View>
          <View style={styles.networkText}>
            <Text style={styles.networkTitle}>You're Offline</Text>
            <Text style={styles.networkSubtitle}>Changes will sync when online</Text>
          </View>
        </View>
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#EDF4FF',
  },
  centerContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
  },
  loadingText: {
    marginTop: 12,
    fontSize: 14,
    color: '#64748B',
  },
  headerContainer: {
    backgroundColor: 'rgba(255, 255, 255, 0.8)',
    paddingHorizontal: 24,
    paddingTop: 16,
    paddingBottom: 20,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.5)',
  },
  headerTop: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 24,
  },
  greetingBox: {
    flex: 1,
  },
  welcomeText: {
    fontSize: 14,
    fontWeight: '400',
    color: '#64748B',
    marginBottom: 4,
  },
  userName: {
    fontSize: 24,
    fontWeight: '600',
    color: '#0F172A',
  },
  avatarCircle: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: '#2563EB',
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 16,
  },
  avatarText: {
    fontSize: 20,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  searchContainer: {
    position: 'relative',
    backgroundColor: '#F1F5F9',
    borderRadius: 20,
    paddingHorizontal: 16,
    flexDirection: 'row',
    alignItems: 'center',
    height: 48,
  },
  searchIcon: {
    width: 20,
    height: 20,
    marginRight: 8,
  },
  searchInput: {
    flex: 1,
    fontSize: 16,
    color: '#0F172A',
  },
  sectionHeader: {
    paddingHorizontal: 24,
    paddingVertical: 20,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#0F172A',
  },
  viewAllLink: {
    fontSize: 14,
    fontWeight: '500',
    color: '#3B82F6',
  },
  listContainer: {
    paddingHorizontal: 24,
    paddingBottom: 100,
  },
  jobCard: {
    backgroundColor: 'rgba(255, 255, 255, 0.8)',
    borderRadius: 16,
    padding: 21,
    marginBottom: 16,
    
    
  },
  jobHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: 16,
  },
  titleContainer: {
    flex: 1,
    marginRight: 12,
  },
  jobTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#0F172A',
    marginBottom: 4,
  },
  clientName: {
    fontSize: 14,
    fontWeight: '400',
    color: '#64748B',
  },
  statusBadge: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 24,
    justifyContent: 'center',
    alignItems: 'center',
  },
  statusText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '500',
    textTransform: 'capitalize',
  },
  detailsRow: {
    flexDirection: 'row',
    marginBottom: 16,
    justifyContent: 'space-between',
  },
  detailItem: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  iconBox: {
    width: 32,
    height: 32,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 8,
  },
  iconText: {
    fontSize: 16,
  },
  detailIcon: {
    width: 16,
    height: 16,
  },
  detailText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#0F172A',
  },
  dateRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: '#E2E8F0',
  },
  dateIcon: {
    width: 14,
    height: 14,
    marginRight: 8,
  },
  dateText: {
    fontSize: 12,
    fontWeight: '400',
    color: '#64748B',
  },
  fab: {
    position: 'absolute',
    bottom: 100,
    right: 24,
    width: 64,
    height: 64,
    
    
    justifyContent: 'center',
    alignItems: 'center',
    
  },
  fabIcon: {
    height: 74,
    width: 74,
  },
  networkBanner: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderTopColor: 'rgba(255, 255, 255, 0.2)',
    paddingHorizontal: 17,
    paddingVertical: 17,
    flexDirection: 'row',
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  networkBannerOffline: {
    backgroundColor: 'rgba(239, 68, 68, 0.05)',
    borderTopColor: 'rgba(239, 68, 68, 0.2)',
  },
  networkBannerError: {
    backgroundColor: 'rgba(251, 191, 36, 0.05)',
    borderTopColor: 'rgba(251, 191, 36, 0.2)',
  },
  networkIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(34, 197, 94, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
  },
  networkIconOffline: {
    backgroundColor: 'rgba(239, 68, 68, 0.1)',
  },
  networkIconError: {
    backgroundColor: 'rgba(251, 191, 36, 0.1)',
  },
  networkCheckmark: {
    width: 20,
    height: 20,
  },
  networkText: {
    flex: 1,
  },
  networkTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#0F172A',
    marginBottom: 2,
  },
  networkTitleOffline: {
    color: '#EF4444',
  },
  networkTitleError: {
    color: '#FBBF24',
  },
  networkSubtitle: {
    fontSize: 14,
    fontWeight: '400',
    color: '#64748B',
  },
  emptyContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 24,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#0F172A',
    marginBottom: 8,
  },
  emptySubtitle: {
    fontSize: 14,
    fontWeight: '400',
    color: '#64748B',
    textAlign: 'center',
  },
});

export default HomeScreen;
