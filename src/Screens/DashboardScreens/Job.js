import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  ActivityIndicator,
  Image,
  TextInput,
  Alert,
  FlatList,
} from 'react-native';
import { useSelector, useDispatch } from 'react-redux';
import { SafeAreaView } from 'react-native-safe-area-context';
import { addNote } from '../../Redux/notesSlice';
import { fetchJobDetails } from '../../Redux/jobsSlice';
import { setJobNotes } from '../../Redux/notesSlice';
import { useNetworkStatus } from '../../hooks/useNetworkStatus';
import {
  backArrowIcon,
  homelocation,
  homeclock,
  homewifi,
} from '../../components/Global/GlobalImg';

const JobDetailsScreen = ({ route, navigation }) => {
  const dispatch = useDispatch();
  const { jobId } = route.params || {};
  const [activeTab, setActiveTab] = useState('overview');
  const [noteText, setNoteText] = useState('');
  const [addingNote, setAddingNote] = useState(false);

  const jobs = useSelector((state) => state.jobs.jobs);
  const { user } = useSelector((state) => state.auth);
  const { loading: notesLoading } = useSelector((state) => state.notes);
  const notesState = useSelector((state) => state.notes.notes);
  const { jobDetails, loading: jobLoading } = useSelector((state) => state.jobs);
  const { isOnline, pendingCount } = useNetworkStatus();
  
  // Use fetched job details which includes notes, fallback to jobs list
  const job = jobDetails?.[jobId] || jobs.find((j) => j._id === jobId);
  
  // Get notes: prioritize Redux notes state (updated in real-time), fallback to job details
  const notes = notesState?.[jobId] || job?.notes || [];

  // Fetch complete job details on mount
  useEffect(() => {
    if (jobId) {
      dispatch(fetchJobDetails(jobId));
    }
  }, [jobId, dispatch]);

  // Sync notes from job details to notes state when job is fetched
  useEffect(() => {
    if (job?.notes && job.notes.length > 0 && (!notesState?.[jobId] || notesState[jobId].length === 0)) {
      dispatch(setJobNotes({ jobId, notes: job.notes }));
    }
  }, [job, jobId, notesState, dispatch]);

  if (!job) {
    return (
      <SafeAreaView style={styles.container}>
        <View style={styles.centerContainer}>
          <ActivityIndicator size="large" color="#3B82F6" />
          <Text style={styles.loadingText}>{jobLoading ? 'Loading job details...' : 'Job not found'}</Text>
        </View>
      </SafeAreaView>
    );
  }

  const getStatusColor = (status) => {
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
        return '#22C55E';
    }
  };

  const getStatusBgColor = (status) => {
    const validStatus = String(status || '').toLowerCase();
    switch (validStatus) {
      case 'active':
        return 'rgba(34, 197, 94, 0.1)';
      case 'pending':
        return 'rgba(251, 191, 36, 0.1)';
      case 'completed':
        return 'rgba(59, 130, 246, 0.1)';
      case 'open':
        return 'rgba(100, 116, 139, 0.1)';
      default:
        return 'rgba(100, 116, 139, 0.1)';
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'Not set';
    const date = new Date(dateString);
    return date.toLocaleDateString('en-US', { 
      year: 'numeric', 
      month: 'short', 
      day: 'numeric' 
    });
  };

  const clientName = user?.name || 'Client';

  const handleAddNote = async () => {
    if (!noteText.trim()) {
      Alert.alert('Error', 'Please enter a note');
      return;
    }

    if (!isOnline) {
      Alert.alert(
        'You are Offline',
        'Your note will be saved locally and synced automatically when you are back online.',
        [
          { text: 'Cancel', style: 'cancel' },
          {
            text: 'Continue',
            style: 'default',
            onPress: () => submitNote(),
          },
        ]
      );
      return;
    }

    submitNote();
  };

  const submitNote = async () => {
    try {
      setAddingNote(true);
      const noteData = {
        clientNoteId: `note_${Date.now()}`,
        text: noteText.trim(),
      };
      await dispatch(addNote({ jobId, noteData }));
      setNoteText('');
      Alert.alert('Success', 'Note added successfully');
    } catch (error) {
      console.error('Error adding note:', error);
      Alert.alert('Error', 'Failed to add note');
    } finally {
      setAddingNote(false);
    }
  };

  const getRelativeTime = (date) => {
    const now = new Date();
    const noteDate = new Date(date);
    const diffMs = now - noteDate;
    const diffMins = Math.floor(diffMs / 60000);
    const diffHours = Math.floor(diffMs / 3600000);
    const diffDays = Math.floor(diffMs / 86400000);

    if (diffMins < 1) return 'Just now';
    if (diffMins < 60) return `${diffMins} minute${diffMins > 1 ? 's' : ''} ago`;
    if (diffHours < 24) return `${diffHours} hour${diffHours > 1 ? 's' : ''} ago`;
    if (diffDays < 7) return `${diffDays} day${diffDays > 1 ? 's' : ''} ago`;
    return noteDate.toLocaleDateString();
  };

  const renderNote = ({ item }) => (
    <View style={styles.noteCard}>
      <View style={styles.noteContent}>
        <Text style={styles.noteText}>{item.text}</Text>
      </View>
      <View style={styles.noteFooter}>
        <Text style={styles.noteDate}>
          {getRelativeTime(item.createdAt)}
        </Text>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false}>
        {/* Header */}
        <View style={styles.headerContainer}>
          <View style={styles.headerTop}>
            <TouchableOpacity
              onPress={() => navigation.goBack()}
              style={styles.backButton}
            >
              <Image
                source={backArrowIcon}
                style={styles.backIcon}
                resizeMode="contain"
              />
            </TouchableOpacity>

            <View style={styles.titleSection}>
              <Text style={styles.jobTitle} numberOfLines={1}>
                {job.title || 'Job Details'}
              </Text>
              <Text style={styles.clientName}>{clientName}</Text>
            </View>

            <TouchableOpacity
              style={styles.editButton}
              onPress={() => navigation.navigate('CreateJob', { jobId })}
            >
              <Text style={styles.editButtonText}>Edit</Text>
            </TouchableOpacity>
          </View>

          {/* Tab Navigation */}
          <View style={styles.tabContainer}>
            <TouchableOpacity
              style={[
                styles.tab,
                activeTab === 'overview' && styles.tabActive,
              ]}
              onPress={() => setActiveTab('overview')}
            >
              <Text
                style={[
                  styles.tabText,
                  activeTab === 'overview' && styles.tabTextActive,
                ]}
              >
                Overview
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.tab, activeTab === 'notes' && styles.tabActive]}
              onPress={() => setActiveTab('notes')}
            >
              <Text
                style={[
                  styles.tabText,
                  activeTab === 'notes' && styles.tabTextActive,
                ]}
              >
                Notes
              </Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.tab, activeTab === 'video' && styles.tabActive]}
              onPress={() => setActiveTab('video')}
            >
              <Text
                style={[
                  styles.tabText,
                  activeTab === 'video' && styles.tabTextActive,
                ]}
              >
                Video
              </Text>
            </TouchableOpacity>
          </View>
        </View>

        {/* Overview Tab Content */}
        {activeTab === 'overview' && (
          <View style={styles.contentContainer}>
            {/* Budget Card */}
            <View style={styles.budgetCard}>
              <View style={[styles.statusBadge, { backgroundColor: getStatusBgColor(job.status) }]}>
                <Text style={[styles.statusDot, { color: getStatusColor(job.status) }]}>●</Text>
                <Text style={[styles.statusText, { color: getStatusColor(job.status) }]}>
                  {job.status || 'Active'}
                </Text>
              </View>

              <View style={styles.budgetContent}>
                <Text style={styles.budgetLabel}>Total Budget</Text>
                <Text style={styles.budgetAmount}>${job.budget || '0'}</Text>
              </View>
            </View>

            {/* Info Cards Row */}
            <View style={styles.infoRow}>
              <View style={styles.infoCard}>
                <View style={styles.infoIconBox}>
                  <Image
                    source={homelocation}
                    style={styles.infoIcon}
                    resizeMode="contain"
                  />
                </View>
                <Text style={styles.infoLabel}>Location</Text>
                <Text style={styles.infoValue}>{job.location || 'Not set'}</Text>
              </View>

              <View style={styles.infoCard}>
                <View style={[styles.infoIconBox, { backgroundColor: 'rgba(251, 191, 36, 0.1)' }]}>
                  <Image
                    source={homeclock}
                    style={styles.infoIcon}
                    resizeMode="contain"
                  />
                </View>
                <Text style={styles.infoLabel}>Started</Text>
                <Text style={styles.infoValue}>{formatDate(job.createdAt)}</Text>
              </View>
            </View>

            {/* Client Information */}
            <View style={styles.section}>
              <View style={styles.sectionHeader}>
                <Text style={styles.sectionTitle}>Client Information</Text>
              </View>
              <Text style={styles.sectionContent}>{clientName}</Text>
            </View>

            {/* Description */}
            <View style={styles.section}>
              <Text style={styles.sectionTitle}>Description</Text>
              <Text style={styles.descriptionText}>
                {job.description || 'No description provided'}
              </Text>
            </View>
          </View>
        )}

        {/* Notes Tab */}
        {activeTab === 'notes' && (
          <View style={styles.contentContainer}>
            {/* Notes List */}
            <FlatList
              data={notes}
              renderItem={renderNote}
              keyExtractor={(item, index) => (item._id || item.id || `note_${index}`).toString()}
              scrollEnabled={false}
              ListEmptyComponent={
                <Text style={styles.emptyText}>No notes yet. Add one below!</Text>
              }
              style={styles.notesList}
            />

            {/* Add Note Form */}
            <View style={styles.noteInputContainer}>
              <TextInput
                style={styles.noteInput}
                placeholder="Add a new note..."
                placeholderTextColor="rgba(15, 23, 42, 0.5)"
                value={noteText}
                onChangeText={setNoteText}
                multiline
                numberOfLines={3}
                editable={!addingNote && !notesLoading}
              />
              <TouchableOpacity
                style={[
                  styles.addNoteButton,
                  (addingNote || notesLoading) && styles.addNoteButtonDisabled,
                ]}
                onPress={handleAddNote}
                disabled={addingNote || notesLoading}
              >
                {addingNote || notesLoading ? (
                  <ActivityIndicator color="#fff" />
                ) : (
                  <View style={styles.addNoteButtonContent}>
                    <Text style={styles.addNoteButtonText}>+ Add Note</Text>
                  </View>
                )}
              </TouchableOpacity>
            </View>
          </View>
        )}

        {/* Video Tab */}
        {activeTab === 'video' && (
          <View style={styles.contentContainer}>
            <View style={styles.videoInfoCard}>
              <Text style={styles.videoTitle}>Upload Site Video</Text>
              <Text style={styles.videoDescription}>
                Add videos or photos of the job site to provide visual documentation
              </Text>
            </View>
            <TouchableOpacity
              style={styles.tabContentButton}
              onPress={() => navigation.navigate('Video', { jobId })}
            >
              <Text style={styles.tabContentButtonText}>Upload Site Video</Text>
            </TouchableOpacity>
            <Text style={styles.videoHint}>
              Videos help track job progress and provide visual reference for clients
            </Text>
          </View>
        )}

      </ScrollView>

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
    fontWeight: '500',
  },
  headerContainer: {
    backgroundColor: 'rgba(255, 255, 255, 0.8)',
    paddingHorizontal: 24,
    paddingTop: 10,
    paddingBottom: 16,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(255, 255, 255, 0.5)',
  },
  headerTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
    marginBottom: 24,
  },
  backButton: {
    width: 40,
    height: 40,
    backgroundColor: '#F1F5F9',
    borderRadius: 100,
    justifyContent: 'center',
    alignItems: 'center',
  },
  backIcon: {
    width: 20,
    height: 20,
  },
  titleSection: {
    flex: 1,
  },
  jobTitle: {
    fontSize: 20,
    fontWeight: '600',
    color: '#0F172A',
    marginBottom: 4,
  },
  clientName: {
    fontSize: 14,
    fontWeight: '400',
    color: '#64748B',
  },
  editButton: {
    paddingHorizontal: 16,
    paddingVertical: 8,
    backgroundColor: '#3B82F6',
    borderRadius: 20,
    justifyContent: 'center',
    alignItems: 'center',
  },
  editButtonText: {
    color: '#FFFFFF',
    fontSize: 14,
    fontWeight: '500',
  },
  tabContainer: {
    flexDirection: 'row',
    backgroundColor: '#F1F5F9',
    padding: 4,
    borderRadius: 20,
    gap: 8,
  },
  tab: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    borderRadius: 16,
    gap: 6,
  },
  tabActive: {
    backgroundColor: '#FFFFFF',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 2,
  },
  tabText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#64748B',
  },
  tabTextActive: {
    color: '#3B82F6',
  },
  contentContainer: {
    paddingHorizontal: 24,
    paddingVertical: 24,
    paddingBottom: 100,
    gap: 16,
  },
  budgetCard: {
    backgroundColor: '#2563EB',
    borderRadius: 16,
    paddingHorizontal: 24,
    paddingVertical: 24,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  statusBadge: {
    alignSelf: 'flex-start',
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 100,
    marginBottom: 16,
    gap: 4,
  },
  statusDot: {
    fontSize: 12,
  },
  statusText: {
    fontSize: 14,
    fontWeight: '500',
    textTransform: 'capitalize',
  },
  budgetContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  budgetLabel: {
    fontSize: 14,
    fontWeight: '400',
    color: 'rgba(255, 255, 255, 0.7)',
    marginRight: 'auto',
  },
  budgetAmount: {
    fontSize: 24,
    fontWeight: '600',
    color: '#FFFFFF',
  },
  infoRow: {
    flexDirection: 'row',
    gap: 16,
  },
  infoCard: {
    flex: 1,
    backgroundColor: 'rgba(255, 255, 255, 0.8)',
    borderRadius: 20,
    padding: 17,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.5)',
  },
  infoIconBox: {
    width: 40,
    height: 40,
    backgroundColor: 'rgba(34, 197, 94, 0.1)',
    borderRadius: 100,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  infoIcon: {
    width: 20,
    height: 20,
  },
  infoLabel: {
    fontSize: 14,
    fontWeight: '400',
    color: '#64748B',
    marginBottom: 4,
  },
  infoValue: {
    fontSize: 16,
    fontWeight: '600',
    color: '#0F172A',
  },
  section: {
    backgroundColor: 'rgba(255, 255, 255, 0.8)',
    borderRadius: 16,
    paddingVertical: 21,
    paddingHorizontal: 21,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.5)',
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#0F172A',
  },
  sectionContent: {
    fontSize: 16,
    fontWeight: '400',
    color: '#64748B',
    lineHeight: 24,
  },
  descriptionText: {
    fontSize: 16,
    fontWeight: '400',
    color: '#64748B',
    lineHeight: 26,
  },
  tabContentButton: {
    backgroundColor: '#3B82F6',
    paddingVertical: 16,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 8,
  },
  tabContentButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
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
  networkIcon: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: 'rgba(239, 68, 68, 0.1)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 12,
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
  networkSubtitle: {
    fontSize: 14,
    fontWeight: '400',
    color: '#64748B',
  },
  notesList: {
    marginBottom: 16,
  },
  noteCard: {
    backgroundColor: 'transparent',
    borderLeftWidth: 4,
    borderLeftColor: '#3B82F6',
    paddingLeft: 12,
    marginBottom: 16,
    paddingVertical: 8,
  },
  noteContent: {
    marginBottom: 4,
  },
  noteText: {
    fontSize: 14,
    fontWeight: '400',
    color: '#0F172A',
    lineHeight: 20,
  },
  noteFooter: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  noteDate: {
    fontSize: 12,
    fontWeight: '400',
    color: '#64748B',
  },
  emptyText: {
    textAlign: 'center',
    fontSize: 14,
    color: '#64748B',
    marginVertical: 32,
    fontWeight: '500',
  },
  noteInputContainer: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.5)',
    marginBottom: 24,
  },
  noteInput: {
    borderWidth: 1,
    borderColor: '#E2E8F0',
    borderRadius: 8,
    padding: 12,
    fontSize: 14,
    color: '#0F172A',
    marginBottom: 12,
    maxHeight: 80,
    backgroundColor: '#F8FAFC',
  },
  addNoteButton: {
    backgroundColor: '#3B82F6',
    paddingVertical: 14,
    paddingHorizontal: 16,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
  },
  addNoteButtonDisabled: {
    opacity: 0.6,
  },
  addNoteButtonContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  addNoteButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
    letterSpacing: 0.5,
  },
  videoInfoCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.5)',
  },
  videoTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#0F172A',
    marginBottom: 8,
  },
  videoDescription: {
    fontSize: 14,
    fontWeight: '400',
    color: '#64748B',
    lineHeight: 20,
    marginBottom: 8,
  },
  videoHint: {
    fontSize: 13,
    fontWeight: '400',
    color: '#64748B',
    textAlign: 'center',
    marginTop: 12,
    lineHeight: 18,
  },
});

export default JobDetailsScreen;
