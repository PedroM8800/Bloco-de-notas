import React, { useState, useEffect } from 'react';
import {View, Text, TextInput, Button, FlatList, StyleSheet, TouchableOpacity, Alert, Modal,} from 'react-native';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { StatusBar } from 'expo-status-bar';

interface Note {
  id: string;
  title: string;
  content: string;
}

const STORAGE_KEY = '@NotesApp:notes';

const saveNotes = async (notes: Note[]) => {
  try {
    const jsonValue = JSON.stringify(notes);
    await AsyncStorage.setItem(STORAGE_KEY, jsonValue);
  } catch (e) {
    console.error('Erro ao salvar dados: ', e);
  }
};

export default function App() {
  const [notes, setNotes] = useState<Note[]>([]);
  const [newNoteTitle, setNewNoteTitle] = useState('');
  const [newNoteContent, setNewNoteContent] = useState('');

  const [isModalVisible, setIsModalVisible] = useState(false);
  const [editingNote, setEditingNote] = useState<Note | null>(null);

  const loadNotes = async () => {
    try {
      const jsonValue = await AsyncStorage.getItem(STORAGE_KEY);
      if (jsonValue != null) {
        setNotes(JSON.parse(jsonValue));
      }
    } catch (e) {
      console.error('Erro ao carregar dados: ', e);
    }
  };

  useEffect(() => {
    loadNotes();
  }, []);

  const handleAddNote = () => {
    if (newNoteTitle.trim() === '' || newNoteContent.trim() === '') {
      Alert.alert('Erro', 'Por favor, preencha o título e o conteúdo.');
      return;
    }

    const newNote: Note = {
      id: Date.now().toString(),
      title: newNoteTitle.trim(),
      content: newNoteContent.trim(),
    };

    const updatedNotes = [...notes, newNote];
    setNotes(updatedNotes);
    saveNotes(updatedNotes);

    setNewNoteTitle('');
    setNewNoteContent('');
  };

  const handleDeleteNote = (id: string) => {
    Alert.alert(
      'Confirmar Exclusão',
      'Tem certeza de que deseja excluir esta nota?',
      [
        {
          text: 'Cancelar',
          style: 'cancel',
        },
        {
          text: 'Excluir',
          style: 'destructive',
          onPress: () => {
            const updatedNotes = notes.filter((note) => note.id !== id);
            setNotes(updatedNotes);
            saveNotes(updatedNotes);
          },
        },
      ]
    );
  };

  const handleEditNote = (note: Note) => {
    setEditingNote(note);
    setIsModalVisible(true);
  };

  const handleUpdateNote = () => {
    if (!editingNote) return;

    if (editingNote.title.trim() === '' || editingNote.content.trim() === '') {
      Alert.alert('Erro', 'O título e o conteúdo não podem estar vazios.');
      return;
    }

    const updatedNotes = notes.map((note) =>
      note.id === editingNote.id ? editingNote : note
    );

    setNotes(updatedNotes);
    saveNotes(updatedNotes);

    setIsModalVisible(false);
    setEditingNote(null);
  };

  return (
    <View style={styles.container}>
      <StatusBar style="auto" />
      <Text style={styles.header}>Bloco de Notas do Balacobaco</Text>

      // Form para criar uma nota 
      <View style={styles.inputContainer}>
        <TextInput
          placeholder="Título da Nova Nota"
          value={newNoteTitle}
          onChangeText={setNewNoteTitle}
          style={styles.input}
        />
        <TextInput
          placeholder="Conteúdo da Nova Nota"
          value={newNoteContent}
          onChangeText={setNewNoteContent}
          style={[styles.input, styles.contentInput]}
          multiline
        />
        <Button title="Adicionar Nota" onPress={handleAddNote} color="#4CD964" />
      </View>

      // Lista para ler a nota
      <FlatList
        data={notes}
        keyExtractor={(item) => item.id}
        renderItem={({ item }) => (
          <View style={styles.noteItem}>
            <TouchableOpacity
              onPress={() => handleEditNote(item)}
              style={styles.noteContent}
            >
              <Text style={styles.noteTitle}>{item.title}</Text>
              <Text numberOfLines={3}>{item.content}</Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={() => handleDeleteNote(item.id)}
              style={styles.deleteButton}
            >
              <Text style={styles.deleteButtonText}>X</Text>
            </TouchableOpacity>
          </View>
        )}
        style={styles.list}
      />

      //Modal de Edição
      <Modal
        animationType="slide"
        transparent={true}
        visible={isModalVisible}
        onRequestClose={() => {
          setIsModalVisible(false);
          setEditingNote(null);
        }}
      >
        <View style={styles.centeredView}>
          <View style={styles.modalView}>
            <Text style={styles.modalHeader}>Editar Nota</Text>

            <TextInput
              style={styles.input}
              value={editingNote?.title}
              onChangeText={(text) =>
                setEditingNote((prev) => (prev ? { ...prev, title: text } : null))
              }
            />
            <TextInput
              style={[styles.input, styles.contentInput]}
              value={editingNote?.content}
              onChangeText={(text) =>
                setEditingNote((prev) => (prev ? { ...prev, content: text } : null))
              }
              multiline
            />

            <View style={styles.modalButtons}>
              <Button
                title="Cancelar"
                onPress={() => {
                  setIsModalVisible(false);
                  setEditingNote(null);
                }}
                color="#ff0000"
              />
              <Button title="Salvar Alterações" onPress={handleUpdateNote} color="#4cd964" />
            </View>
          </View>
        </View>
      </Modal>
    </View>
  );
}

// Syle
const styles = StyleSheet.create({
  container: {
    flex: 1,
    paddingTop: 60,
    paddingHorizontal: 20,
    backgroundColor: '#f5f5f5',
  },
  header: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 20,
    color: '#333',
    textAlign: 'center',
  },
  inputContainer: {
    marginBottom: 20,
    backgroundColor: '#fff',
    padding: 15,
    borderRadius: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 3,
  },
  input: {
    borderWidth: 1,
    borderColor: '#ccc',
    padding: 12,
    marginBottom: 10,
    borderRadius: 8,
    backgroundColor: '#fff',
    width: '100%',
  },
  contentInput: {
    height: 80,
    textAlignVertical: 'top',
  },
  list: {
    flex: 1,
  },
  noteItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    padding: 15,
    backgroundColor: '#fff',
    borderRadius: 10,
    marginBottom: 10,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 2,
  },
  noteContent: {
    flex: 1,
    marginRight: 10,
  },
  noteTitle: {
    fontWeight: 'bold',
    fontSize: 16,
    marginBottom: 5,
    color: '#333',
  },
  deleteButton: {
    backgroundColor: '#ff0000',
    borderRadius: 50,
    width: 30,
    height: 30,
    justifyContent: 'center',
    alignItems: 'center',
    marginLeft: 10,
  },
  deleteButtonText: {
    color: '#fff',
    fontWeight: 'bold',
  },
  centeredView: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 22,
    backgroundColor: 'rgba(0, 0, 0, 0.5)', // Fundo escuro
  },
  modalView: {
    margin: 20,
    backgroundColor: 'white',
    borderRadius: 20,
    padding: 35,
    alignItems: 'center',
    shadowColor: '#000',
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
    width: '90%',
  },
  modalHeader: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 15,
  },
  modalButtons: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
    marginTop: 10,
  },
});