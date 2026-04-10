import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  StyleSheet,
  TextInput,
  TouchableOpacity,
  ScrollView,
  ActivityIndicator,
  Alert,
  Image,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import DateTimePicker from '@react-native-community/datetimepicker';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useDispatch, useSelector } from 'react-redux';
import { createJob, updateJob } from '../../Redux/jobsSlice';
import { unwrapResult } from '@reduxjs/toolkit';
import { useNetworkStatus } from '../../hooks/useNetworkStatus';
import {
  backArrowIcon,
  jobDetailsIcon,
  clientInfoIcon,
  budgetIcon,
  calendarIcon,
  locationIcon,
} from '../../components/Global/GlobalImg';

const CreateJobScreen = ({ navigation, route }) => {
  const dispatch = useDispatch();
  const { loading } = useSelector((state) => state.jobs);
  const jobs = useSelector((state) => state.jobs.jobs);
  const { jobDetails } = useSelector((state) => state.jobs);
  const { jobId } = route?.params || {};
  const isEditMode = !!jobId;
  
  // Find job from jobs array or jobDetails
  const existingJob = jobId ? (jobDetails?.[jobId] || jobs.find(j => j._id === jobId)) : null;
  const { isOnline, pendingCount } = useNetworkStatus();

  const [formData, setFormData] = useState({
    title: '',
    description: '',
    clientName: '',
    city: '',
    budget: '',
    startDate: '',
    status: 'Open',
  });
  
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [selectedDate, setSelectedDate] = useState(new Date());

  const handleDateChange = (event, date) => {
    if (Platform.OS === 'android') {
      setShowDatePicker(false);
    }
    if (date) {
      setSelectedDate(date);
      const dateString = date.toISOString().split('T')[0]; // YYYY-MM-DD format
      setFormData({ ...formData, startDate: dateString });
    }
  };

  const openDatePicker = () => {
    setShowDatePicker(true);
  };

  const formatDateForDisplay = (dateString) => {
    if (!dateString) return '';
    try {
      const date = new Date(dateString);
      return date.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' });
    } catch {
      return dateString;
    }
  };

  useEffect(() => {
    if (isEditMode && existingJob) {
      
      setFormData({
        title: existingJob.title || '',
        description: existingJob.description || '',
        clientName: existingJob.clientJobId || '',
        city: existingJob.location || '',
        budget: String(existingJob.budget) || '',
        startDate: existingJob.startDate || '',
        status: (existingJob.status?.charAt(0).toUpperCase() + existingJob.status?.slice(1).toLowerCase()) || 'Open',
      });
    }
  }, [isEditMode, existingJob]);

  const handleSubmit = async () => {
   
    
    if (!formData.title.trim()) {
      Alert.alert('Error', 'Job Title is required');
      return;
    }
    if (!formData.clientName.trim()) {
      Alert.alert('Error', 'Client Name is required');
      return;
    }
    if (!formData.city.trim()) {
      Alert.alert('Error', 'City/Location is required');
      return;
    }
    if (!formData.budget) {
      Alert.alert('Error', 'Budget is required');
      return;
    }

    // Map form fields to API payload
    const jobPayload = {
      clientJobId: formData.clientName,
      title: formData.title,
      location: formData.city,
      description: formData.description,
      budget: parseFloat(formData.budget),
      // Note: 'status' is NOT supported by API for create/update operations
    };

    

    if (!isOnline) {
      // Allow offline creation/update with confirmation
      Alert.alert(
        'You are Offline',
        `Your job will be saved locally and synced automatically when you are back online.${pendingCount > 0 ? ` You have ${pendingCount} pending items.` : ''}`,
        [
          { text: 'Cancel', style: 'cancel' },
          {
            text: 'Continue',
            style: 'default',
            onPress: () => submitJob(jobPayload),
          },
        ]
      );
      return;
    }

    submitJob(jobPayload);
  };

  const submitJob = async (jobPayload) => {
    try {
      let result;
      if (isEditMode) {
        
        result = await dispatch(updateJob({ jobId, jobData: jobPayload }));
      } else {
        
        result = await dispatch(createJob(jobPayload));
      }
      
      
      unwrapResult(result);
      
      
      const message = isOnline 
        ? `Job ${isEditMode ? 'updated' : 'created'} successfully!`
        : `Job ${isEditMode ? 'updated' : 'created'} locally and will sync when online.`;
      
      Alert.alert('Success', message);
      navigation.goBack();
    } catch (error) {
      
      
      // Still show success if we're offline, since the job is saved locally
      if (!isOnline) {
        Alert.alert('Saved Offline', `Job will sync when you're back online.`);
        navigation.goBack();
      } else {
        Alert.alert('Error', error?.message || `Failed to ${isEditMode ? 'update' : 'create'} job`);
      }
    }
  };

  return (
    <SafeAreaView style={styles.container}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.keyboardView}
      >
        <ScrollView
          contentContainerStyle={styles.scrollContent}
          keyboardShouldPersistTaps="handled"
        >
          {/* Header */}
          <View style={styles.headerContent}>
            <TouchableOpacity
              style={styles.backButton}
              onPress={() => navigation.goBack()}
            >
              <Image
                source={backArrowIcon}
                style={styles.backIcon}
                resizeMode="contain"
              />
            </TouchableOpacity>
            <View style={styles.headerText}>
              <Text style={styles.title}>
                {isEditMode ? 'Edit Job' : 'Create New Job'}
              </Text>
              <Text style={styles.subtitle}>
                {isEditMode ? 'Update job details' : 'Fill in the details below'}
              </Text>
            </View>
          </View>

          {/* Job Details Section */}
          <View style={styles.sectionContainer}>
            <View style={styles.sectionHeader}>
              <Image
                source={jobDetailsIcon}
                style={styles.sectionIcon}
                resizeMode="contain"
              />
              <Text style={styles.sectionTitle}>Job Details</Text>
            </View>

            <View style={styles.formGroup}>
              <Text style={styles.label}>Job Title *</Text>
              <TextInput
                style={styles.input}
                placeholder="e.g., Kitchen Renovation"
                placeholderTextColor="rgba(15, 23, 42, 0.5)"
                value={formData.title}
                onChangeText={(text) =>
                  setFormData({ ...formData, title: text })
                }
                editable={!loading}
              />
            </View>

            <View style={styles.formGroup}>
              <Text style={styles.label}>Description</Text>
              <TextInput
                style={[styles.input, styles.textArea]}
                placeholder="Add job description..."
                placeholderTextColor="rgba(15, 23, 42, 0.5)"
                value={formData.description}
                onChangeText={(text) =>
                  setFormData({ ...formData, description: text })
                }
                multiline
                numberOfLines={4}
                editable={!loading}
              />
            </View>
          </View>

          {/* Client Info Section */}
          <View style={styles.sectionContainer}>
            <View style={styles.sectionHeader}>
              <Image
                source={clientInfoIcon}
                style={styles.sectionIcon}
                resizeMode="contain"
              />
              <Text style={styles.sectionTitle}>Client Info</Text>
            </View>

            <View style={styles.formGroup}>
              <Text style={styles.label}>Client Name *</Text>
              <TextInput
                style={styles.input}
                placeholder="e.g., John Smith"
                placeholderTextColor="rgba(15, 23, 42, 0.5)"
                value={formData.clientName}
                onChangeText={(text) =>
                  setFormData({ ...formData, clientName: text })
                }
                editable={!loading}
              />
            </View>

            <View style={styles.formGroup}>
              <Text style={styles.label}>City *</Text>
              <View style={styles.inputWithIcon}>
                <Image
                  source={locationIcon}
                  style={styles.inputIcon}
                  resizeMode="contain"
                />
                <TextInput
                  style={[styles.input, styles.inputWithIconText]}
                  placeholder="e.g., San Francisco"
                  placeholderTextColor="rgba(15, 23, 42, 0.5)"
                  value={formData.city}
                  onChangeText={(text) =>
                    setFormData({ ...formData, city: text })
                  }
                  editable={!loading}
                />
              </View>
            </View>
          </View>

          {/* Budget & Timeline Section */}
          <View style={styles.sectionContainer}>
            <View style={styles.sectionHeader}>
              <Image
                source={budgetIcon}
                style={styles.sectionIcon}
                resizeMode="contain"
              />
              <Text style={styles.sectionTitle}>Budget & Timeline</Text>
            </View>

            <View style={styles.formGroup}>
              <Text style={styles.label}>Budget (USD) *</Text>
              <View style={styles.inputWithIcon}>
                <Image
                  source={budgetIcon}
                  style={styles.inputIcon}
                  resizeMode="contain"
                />
                <TextInput
                  style={[styles.input, styles.inputWithIconText]}
                  placeholder="0"
                  placeholderTextColor="rgba(15, 23, 42, 0.5)"
                  value={formData.budget}
                  onChangeText={(text) =>
                    setFormData({ ...formData, budget: text })
                  }
                  keyboardType="decimal-pad"
                  editable={!loading}
                />
              </View>
            </View>

            <View style={styles.formGroup}>
              <Text style={styles.label}>Start Date</Text>
              <TouchableOpacity
                style={styles.datePickerButton}
                onPress={openDatePicker}
                disabled={loading}
              >
                <Image
                  source={calendarIcon}
                  style={styles.datePickerIcon}
                  resizeMode="contain"
                />
                <Text style={[
                  styles.datePickerButtonText,
                  !formData.startDate && styles.datePickerPlaceholder
                ]}>
                  {formData.startDate ? formatDateForDisplay(formData.startDate) : 'Select date'}
                </Text>
              </TouchableOpacity>
            </View>

            <View style={styles.formGroup}>
              <Text style={styles.label}>Status</Text>
              <View style={styles.statusContainer}>
                <TouchableOpacity
                  style={[
                    styles.statusButton,
                    formData.status === 'Open' && styles.statusButtonActive,
                  ]}
                  onPress={() => setFormData({ ...formData, status: 'Open' })}
                >
                  <Text
                    style={[
                      styles.statusButtonText,
                      formData.status === 'Open' && styles.statusButtonTextActive,
                    ]}
                  >
                    Open
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[
                    styles.statusButton,
                    formData.status === 'In Progress' && styles.statusButtonActive,
                  ]}
                  onPress={() =>
                    setFormData({ ...formData, status: 'In Progress' })
                  }
                >
                  <Text
                    style={[
                      styles.statusButtonText,
                      formData.status === 'In Progress' &&
                        styles.statusButtonTextActive,
                    ]}
                  >
                    In Progress
                  </Text>
                </TouchableOpacity>
                <TouchableOpacity
                  style={[
                    styles.statusButton,
                    formData.status === 'Completed' && styles.statusButtonActive,
                  ]}
                  onPress={() =>
                    setFormData({ ...formData, status: 'Completed' })
                  }
                >
                  <Text
                    style={[
                      styles.statusButtonText,
                      formData.status === 'Completed' &&
                        styles.statusButtonTextActive,
                    ]}
                  >
                    Completed
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          </View>

          {/* Submit Button */}
          <TouchableOpacity
            style={[styles.createButton, loading && styles.createButtonDisabled]}
            onPress={handleSubmit}
            disabled={loading}
          >
            {loading ? (
              <ActivityIndicator color="#fff" />
            ) : (
              <Text style={styles.createButtonText}>
                {isEditMode ? 'Update Job' : 'Create Job'}
              </Text>
            )}
          </TouchableOpacity>
        </ScrollView>
      </KeyboardAvoidingView>

      {/* Date Picker */}
      {showDatePicker && (
        <DateTimePicker
          value={selectedDate}
          mode="date"
          display={Platform.OS === 'ios' ? 'spinner' : 'default'}
          onChange={handleDateChange}
        />
      )}
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#EDF4FF',
  },
  keyboardView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingHorizontal: 24,
    paddingVertical: 16,
  },
  headerContent: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: 24,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 50,
    
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  backIcon: {
    width: 40,
    height: 40,
  },
  headerText: {
    flex: 1,
  },
  title: {
    fontSize: 24,
    fontWeight: '600',
    color: '#0F172A',
    marginBottom: 4,
    fontFamily: 'Inter',
  },
  subtitle: {
    fontSize: 14,
    fontWeight: '400',
    color: '#64748B',
    fontFamily: 'Inter',
  },
  sectionContainer: {
    
    backgroundColor: '#FFFFFF',
    borderRadius: 16,
    padding: 21,
    marginBottom: 24,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.5)',
    
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  sectionIcon: {
    width: 20,
    height: 20,
    marginRight: 8,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    color: '#0F172A',
    fontFamily: 'Inter',
  },
  formGroup: {
    marginBottom: 16,
  },
  label: {
    fontSize: 14,
    fontWeight: '500',
    color: '#64748B',
    marginBottom: 8,
    fontFamily: 'Inter',
  },
  input: {
    backgroundColor: '#F1F5F9',
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 12,
    fontSize: 16,
    fontWeight: '400',
    color: '#0F172A',
    fontFamily: 'Inter',
  },
  textArea: {
    minHeight: 96,
    paddingTop: 12,
    textAlignVertical: 'top',
  },
  inputWithIcon: {
    position: 'relative',
  },
  inputIcon: {
    position: 'absolute',
    left: 16,
    top: 14,
    width: 20,
    height: 20,
    zIndex: 10,
  },
  inputWithIconText: {
    paddingLeft: 44,
  },
  statusContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 8,
  },
  statusButton: {
    flex: 1,
    minWidth: '48%',
    paddingVertical: 10,
    paddingHorizontal: 12,
    backgroundColor: '#F1F5F9',
    borderRadius: 20,
    borderWidth: 1,
    borderColor: '#E2E8F0',
    alignItems: 'center',
  },
  statusButtonActive: {
    backgroundColor: '#3B82F6',
    borderColor: '#3B82F6',
  },
  statusButtonText: {
    fontSize: 14,
    fontWeight: '500',
    color: '#64748B',
    fontFamily: 'Inter',
  },
  statusButtonTextActive: {
    color: '#FFFFFF',
  },
  createButton: {
    height: 56,
    borderRadius: 16,
    backgroundColor: '#3B82F6',
    justifyContent: 'center',
    alignItems: 'center',
    marginVertical: 24,
    shadowColor: '#3B82F6',
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.2,
    shadowRadius: 15,
    elevation: 8,
  },
  createButtonDisabled: {
    opacity: 0.6,
  },
  createButtonText: {
    color: '#FFFFFF',
    fontSize: 16,
    fontWeight: '600',
    fontFamily: 'Inter',
  },
  datePickerButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F1F5F9',
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderWidth: 1,
    borderColor: '#E2E8F0',
  },
  datePickerIcon: {
    width: 20,
    height: 20,
    marginRight: 12,
  },
  datePickerButtonText: {
    fontSize: 16,
    fontWeight: '400',
    color: '#0F172A',
    fontFamily: 'Inter',
  },
  datePickerPlaceholder: {
    color: 'rgba(15, 23, 42, 0.5)',
  },
});

export default CreateJobScreen;
