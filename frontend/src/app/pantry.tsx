import React, { useState, useEffect } from 'react';
import { View, Text, TextInput, TouchableOpacity, FlatList, StyleSheet, Alert } from 'react-native';
import { useRouter } from 'expo-router';

interface PantryItem {
  id: number;
  name: string;
  quantity: string;
}

export default function PantryScreen() {
  const [ingredients, setIngredients] = useState<PantryItem[]>([]);
  const [newItemName, setNewItemName] = useState('');
  const [newItemQty, setNewItemQty] = useState('');
  const router = useRouter();

  // CHANGE THIS TO YOUR ACTUAL UBUNTU MACHINE IP (from 'ip route | grep default')
  const LOCAL_BACKEND_IP = "192.168.0.13"; 

  const fetchPantry = async () => {
    try {
      const response = await fetch(`http://${LOCAL_BACKEND_IP}:8000/pantry?current_user_id=1`);
      const data = await response.json();
      setIngredients(data);
    } catch (error) {
      console.error("Fetch error:", error);
    }
  };

  useEffect(() => {
    fetchPantry();
  }, []);

  const handleAddItem = async () => {
    if (!newItemName || !newItemQty) {
      Alert.alert("Missing Fields", "Please enter both an ingredient name and quantity.");
      return;
    }

    try {
      const response = await fetch(`http://${LOCAL_BACKEND_IP}:8000/pantry`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: newItemName,
          quantity: newItemQty,
          expiry_date: "2026-12-31",
          user_id: 1
        })
      });

      if (response.ok) {
        setNewItemName('');
        setNewItemQty('');
        fetchPantry(); // Instantly reload list rows from Postgres
      }
    } catch (error) {
      Alert.alert("Error", "Could not save item to database.");
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.sectionHeader}>Stock Your Kitchen Fridge 🛒</Text>
      
      <View style={styles.inputContainer}>
        <TextInput 
          style={[styles.input, { flex: 2 }]} 
          placeholder="Ingredient (e.g., Tomato)" 
          value={newItemName}
          onChangeText={setNewItemName}
        />
        <TextInput 
          style={[styles.input, { flex: 1 }]} 
          placeholder="Qty" 
          value={newItemQty}
          onChangeText={setNewItemQty}
        />
        <TouchableOpacity style={styles.addButton} onPress={handleAddItem}>
          <Text style={styles.buttonText}>+</Text>
        </TouchableOpacity>
      </View>

      <Text style={styles.sectionHeader}>Current Stock Inventory</Text>
      
      <FlatList
        data={ingredients}
        keyExtractor={(item) => item.id.toString()}
        renderItem={({ item }) => (
          <View style={styles.itemRow}>
            <Text style={styles.itemName}>{item.name}</Text>
            <Text style={styles.itemQty}>{item.quantity}</Text>
          </View>
        )}
        ListEmptyComponent={<Text style={styles.emptyText}>Your fridge is completely empty!</Text>}
      />

      <TouchableOpacity 
        style={styles.generateButton} 
        onPress={() => router.push('/recipe')}
      >
        <Text style={styles.generateButtonText}>✨ Generate Gemini AI Recipe</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, backgroundColor: '#fff' },
  sectionHeader: { fontSize: 18, fontWeight: 'bold', marginVertical: 15, color: '#333' },
  inputContainer: { flexDirection: 'row', gap: 10, marginBottom: 10 },
  input: { borderWidth: 1, borderColor: '#ddd', padding: 12, borderRadius: 6, fontSize: 16 },
  addButton: { backgroundColor: '#f4511e', width: 50, borderRadius: 6, justifyContent: 'center', alignItems: 'center' },
  buttonText: { color: '#fff', fontSize: 24, fontWeight: 'bold' },
  itemRow: { flexDirection: 'row', justifyContent: 'space-between', padding: 15, borderBottomWidth: 1, borderColor: '#eee' },
  itemName: { fontSize: 18, fontWeight: '500' },
  itemQty: { fontSize: 16, color: '#666' },
  emptyText: { textAlign: 'center', color: '#999', marginVertical: 30, fontSize: 16 },
  generateButton: { backgroundColor: '#4CAF50', padding: 16, borderRadius: 8, alignItems: 'center', marginTop: 20 },
  generateButtonText: { color: '#fff', fontSize: 18, fontWeight: 'bold' }
});