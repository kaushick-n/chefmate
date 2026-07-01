import React, { useState } from "react";
import { Text, View, TextInput, TouchableOpacity, StyleSheet, Alert } from "react-native";
import { useRouter } from "expo-router";

export default function AuthScreen() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const router = useRouter();

  const LOCAL_BACKEND_IP = "192.168.0.13"

  const handleRegister = async () => {
    if (!email || !password) {
      Alert.alert("Error", "Please fill out all fields!");
      return;
    }

    try {
      const response = await fetch('http://${LOCAL_BACKEND_IP}:8000/register', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: email,
          password_hash: password
        })
      });

      const data = await response.json();

      if (response.ok) {
        Alert.alert("Success", "Account registered successfully");
        router.push('/pantry');
      } else {
        Alert.alert("Backend Notice", data.detail || "Registration failed");
      }
    } catch (error) {
      Alert.alert("Connection Error", "Could not reach backend server. Check your terminal execution status");
    }
  };

  return (
    <View style={styles.container}>
      <Text style={styles.logo}>ChefMate</Text>
      <Text style={styles.subtitle}>Your AI Kitchen Assistant</Text>

      <TextInput
        style={styles.input}
        placeholder="Enter Email"
        placeholderTextColor="#888"
        onChangeText={setEmail}
        value={email}
        autoCapitalize="none"
        keyboardType="email-address"
      />

      <TextInput
        style={styles.input}
        placeholder="Enter Password"
        placeholderTextColor="#888"
        secureTextEntry
        onChangeText={setPassword}
        value={password}
        autoCapitalize="none"
      />

      <TouchableOpacity style={styles.button} onPress={handleRegister}>
        <Text style={styles.buttonText}>Register and Enter</Text>
      </TouchableOpacity>

    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, justifyContent: 'center', padding: 30, backgroundColor: '#fff' },
  logo: { fontSize: 40, fontWeight: 'bold', textAlign: 'center', color: '#f4511e', marginBottom: 5 },
  subtitle: { fontSize: 16, textAlign: 'center', color: '#666', marginBottom: 40 },
  input: { borderWidth: 1, borderColor: '#ddd', padding: 15, marginBottom: 20, borderRadius: 8, fontSize: 16, backgroundColor: '#fafafa' },
  button: { backgroundColor: '#f4511e', padding: 15, borderRadius: 8, alignItems: 'center', marginTop: 10 },
  buttonText: { color: '#fff', fontSize: 18, fontWeight: 'bold' }
});
