import React, { useState } from 'react';
import { View, Text, StyleSheet, FlatList, TouchableOpacity, TextInput, ActivityIndicator, Alert } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useDispatch, useSelector } from 'react-redux';
import { addNote } from '../../Redux/notesSlice';
import { useNetworkStatus } from '../../hooks/useNetworkStatus';

const NotesScreen = ({ route }) => {
  const dispatch = useDispatch();
  const { jobId } = route.params;
  const notes = useSelector((state) => {
    const notesByJob = state.notes.notes[jobId] || [];
    return Array.isArray(notesByJob) ? notesByJob : [];
  });
  const { loading } = useSelector((state) => state.notes);
  const { isOnline } = useNetworkStatus();
  const [newNote, setNewNote] = useState('');

  const handleAddNote = async () => {
    if (!newNote.trim()) {
      Alert.alert('Error', 'Note cannot be empty');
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
     
      const noteData = {
        clientNoteId: `note_${Date.now()}`,
        text: newNote.trim(),
      };
      await dispatch(addNote({ jobId, noteData }));
      setNewNote('');
      Alert.alert('Success', 'Note added successfully');
    } catch (error) {
      Alert.alert('Error', error?.message || 'Failed to add note');
    }
  };

  const renderNote = ({ item }) => (
    <View style={styles.noteCard}>
      <Text style={styles.noteContent}>{item.text || item.content}</Text>
      <Text style={styles.noteDate}>
        {new Date(item.createdAt || item.createdDateTime || Date.now()).toLocaleDateString()}
      </Text>
    </View>
  );

  return (
    <SafeAreaView style={styles.container}>
      <FlatList 
        data={notes} 
        renderItem={renderNote} 
        keyExtractor={(item) => item.id?.toString() || `note_${Math.random()}`} 
        ListEmptyComponent={<Text style={styles.emptyText}>No notes yet</Text>} 
      />
      <View style={styles.inputContainer}>
        <TextInput 
          style={styles.input} 
          placeholder="Add a note..." 
          value={newNote} 
          onChangeText={setNewNote} 
          multiline 
        />
        <TouchableOpacity 
          style={[styles.button, loading && styles.buttonDisabled]} 
          onPress={handleAddNote} 
          disabled={loading}
        >
          {loading ? <ActivityIndicator color="#fff" /> : <Text style={styles.buttonText}>Add</Text>}
        </TouchableOpacity>
      </View>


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
  container: { flex: 1, backgroundColor: '#EDF4FF' },
  noteCard: { backgroundColor: '#fff', margin: 8, padding: 12, borderRadius: 8, marginHorizontal: 12 },
  noteContent: { fontSize: 14, color: '#333', marginBottom: 4 },
  noteDate: { fontSize: 12, color: '#999' },
  emptyText: { textAlign: 'center', marginTop: 30, fontSize: 16, color: '#999' },
  inputContainer: { flexDirection: 'row', padding: 16, backgroundColor: '#fff', borderTopWidth: 1, borderTopColor: '#E2E8F0' },
  input: { flex: 1, borderWidth: 1, borderColor: '#E2E8F0', padding: 12, borderRadius: 8, marginRight: 8, maxHeight: 80, backgroundColor: '#F8FAFC' },
  button: { backgroundColor: '#3B82F6', paddingHorizontal: 16, borderRadius: 8, justifyContent: 'center' },
  buttonDisabled: { opacity: 0.6 },
  buttonText: { color: '#fff', fontWeight: '600' },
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

export default NotesScreen;
