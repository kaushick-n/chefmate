import { router } from "expo-router";
import { useState } from "react";
import {
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";

export default function HomeScreen() {
  const [ingredients, setIngredients] = useState("");

  return (
    <View style={styles.container}>
      <Text style={styles.title}>ChefMate</Text>

      <TextInput
        placeholder="Enter ingredients..."
        placeholderTextColor="#888"
        value={ingredients}
        onChangeText={setIngredients}
        style={styles.input}
      />

      <TouchableOpacity
        style={styles.button}
        onPress={() => router.push("/recipe")}
      >
        <Text style={styles.buttonText}>Generate Recipe</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#0B0D10",
    justifyContent: "center",
    padding: 20,
  },
  title: {
    color: "white",
    fontSize: 32,
    fontWeight: "bold",
    marginBottom: 20,
  },
  input: {
    backgroundColor: "#171A1F",
    color: "white",
    padding: 15,
    borderRadius: 12,
    marginBottom: 20,
  },
  button: {
    backgroundColor: "#FF8A3D",
    padding: 15,
    borderRadius: 12,
    alignItems: "center",
  },
  buttonText: {
    color: "white",
    fontWeight: "bold",
  },
});
