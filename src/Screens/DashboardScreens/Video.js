import React, { useState, useEffect } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ActivityIndicator, Alert, ScrollView } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useDispatch, useSelector } from 'react-redux';
import { fetchJobDetails } from '../../Redux/jobsSlice';
import { useNetworkStatus } from '../../hooks/useNetworkStatus';

const VideoScreen = ({ route, navigation }) => {
  const dispatch = useDispatch();
  const { jobId } = route.params;
  const [uploading, setUploading] = useState(false);
  const { loading: jobLoading, jobDetails } = useSelector((state) => state.jobs);
  const { isOnline } = useNetworkStatus();
  
  const job = jobDetails?.[jobId];
  const siteVideo = job?.siteVideo;

  // Fetch job details on mount
  useEffect(() => {
    if (jobId) {
      dispatch(fetchJobDetails(jobId));
    }
  }, [jobId, dispatch]);

  const handleUploadVideo = async () => {
    if (!isOnline) {
      Alert.alert(
        'Offline',
        'Video upload requires an internet connection. Please check your network and try again.'
      );
      return;
    }

    Alert.alert(
      'Upload Media',
      'Media upload requires:\n\n- Camera/Gallery picker integration\n- File size validation\n- FormData multipart upload\n\nImplementation ready at:\nPOST /api/v1/jobs/{jobId}/site-video',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'View Implementation',
          onPress: () => {
            Alert.alert(
              'API Integration',
              'Parameters:\n- image (binary)\n- clientVideoId (string)\n\nResponse: Media item with id\n\nNext Step: Integrate react-native-image-picker or expo-image-picker'
            );
          },
        },
      ]
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <ScrollView style={styles.scrollContent}>
      <View style={styles.content}>
        <View style={styles.header}>
          <Text style={styles.title}>Site Video for Job</Text>
          <Text style={styles.subtitle}>Job ID: {jobId}</Text>
        </View>

        {/* Display Uploaded Video if exists */}
        {siteVideo && (
          <View style={styles.uploadedVideoCard}>
            <Text style={styles.uploadedVideoTitle}>Uploaded Video</Text>
            <View style={styles.videoInfo}>
              <Text style={styles.videoLabel}>File Name:</Text>
              <Text style={styles.videoValue}>{siteVideo.fileName}</Text>
            </View>
            <View style={styles.videoInfo}>
              <Text style={styles.videoLabel}>File Size:</Text>
              <Text style={styles.videoValue}>
                {(parseInt(siteVideo.fileSize) / (1024 * 1024)).toFixed(2)} MB
              </Text>
            </View>
            <View style={styles.videoInfo}>
              <Text style={styles.videoLabel}>Type:</Text>
              <Text style={styles.videoValue}>{siteVideo.mimeType}</Text>
            </View>
            <View style={styles.videoInfo}>
              <Text style={styles.videoLabel}>Uploaded:</Text>
              <Text style={styles.videoValue}>
                {new Date(siteVideo.createdAt).toLocaleDateString()}
              </Text>
            </View>
          </View>
        )}

        <View style={styles.infoCard}>
          <Text style={styles.infoTitle}>Media Upload API</Text>
          <Text style={styles.infoText}>Endpoint: POST /api/v1/jobs/{jobId}/site-video</Text>
          <Text style={styles.infoLabel}>Parameters:</Text>
          <Text style={styles.paramText}>• image (binary): Video/image file</Text>
          <Text style={styles.paramText}>• clientVideoId (string): Unique identifier</Text>
        </View>

        <TouchableOpacity 
          style={[styles.button, (uploading || jobLoading) && styles.buttonDisabled]} 
          onPress={handleUploadVideo} 
          disabled={uploading || jobLoading}
        >
          {uploading || jobLoading ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.buttonText}>{siteVideo ? 'Upload New Video' : 'Choose Video'}</Text>
          )}
        </TouchableOpacity>

        <View style={styles.stepsCard}>
          <Text style={styles.stepsTitle}>Implementation Steps</Text>
          <Text style={styles.stepItem}>1. Install image picker library</Text>
          <Text style={styles.stepItem}>2. Request camera/gallery permissions</Text>
          <Text style={styles.stepItem}>3. Create FormData with image and clientVideoId</Text>
          <Text style={styles.stepItem}>4. Send POST request to media upload API</Text>
          <Text style={styles.stepItem}>5. Store upload response in Redux state</Text>
          <Text style={styles.stepItem}>6. Display uploaded media in job details</Text>
        </View>

        <Text style={styles.note}>
          Note: Full video upload implementation requires camera/gallery permissions and file handling. 
          API integration is ready and awaiting client-side implementation.
        </Text>
      </View>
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
  scrollContent: {
    flex: 1,
  },
  content: {
    padding: 20,
  },
  header: {
    marginBottom: 24,
  },
  title: { 
    fontSize: 24, 
    fontWeight: '600', 
    marginBottom: 8,
    color: '#0F172A',
  },
  subtitle: { 
    fontSize: 16, 
    color: '#64748B',
  },
  uploadedVideoCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 12,
    padding: 16,
    marginBottom: 20,
    borderWidth: 2,
    borderColor: '#22C55E',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 2,
  },
  uploadedVideoTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#22C55E',
    marginBottom: 12,
  },
  videoInfo: {
    marginBottom: 12,
    paddingBottom: 12,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(0, 0, 0, 0.05)',
  },
  videoLabel: {
    fontSize: 12,
    fontWeight: '600',
    color: '#64748B',
    marginBottom: 4,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  videoValue: {
    fontSize: 14,
    fontWeight: '500',
    color: '#0F172A',
  },
  infoCard: {
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 12,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.5)',
  },
  infoTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#0F172A',
    marginBottom: 8,
  },
  infoText: {
    fontSize: 14,
    color: '#64748B',
    marginBottom: 12,
    fontFamily: 'monospace',
  },
  infoLabel: {
    fontSize: 14,
    fontWeight: '600',
    color: '#0F172A',
    marginTop: 8,
    marginBottom: 4,
  },
  paramText: {
    fontSize: 13,
    color: '#64748B',
    marginLeft: 8,
    marginBottom: 4,
  },
  button: { 
    backgroundColor: '#3B82F6', 
    paddingVertical: 16, 
    paddingHorizontal: 30, 
    borderRadius: 12, 
    marginVertical: 24,
    alignItems: 'center',
  },
  buttonDisabled: { 
    opacity: 0.6 
  },
  buttonText: { 
    color: '#fff', 
    fontWeight: '600', 
    fontSize: 16 
  },
  stepsCard: {
    backgroundColor: '#fff',
    padding: 16,
    borderRadius: 12,
    marginBottom: 20,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.5)',
  },
  stepsTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#0F172A',
    marginBottom: 12,
  },
  stepItem: {
    fontSize: 14,
    color: '#64748B',
    marginBottom: 8,
    lineHeight: 20,
  },
  note: { 
    textAlign: 'center', 
    fontSize: 14, 
    color: '#64748B',
    marginTop: 20,
    lineHeight: 20,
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
  networkText: {
    flex: 1,
  },
  networkTitle: {
    fontSize: 16,
    fontWeight: '600',
    color: '#EF4444',
    marginBottom: 2,
  },
  networkSubtitle: {
    fontSize: 14,
    fontWeight: '400',
    color: '#64748B',
  },
});

export default VideoScreen;
