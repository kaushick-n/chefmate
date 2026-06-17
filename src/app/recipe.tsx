import { Text, View } from "react-native";

export default function RecipeScreen() {
  return (
    <View
      style={{
        flex: 1,
        backgroundColor: "#0B0D10",
        justifyContent: "center",
        alignItems: "center",
      }}
    >
      <Text style={{ color: "white", fontSize: 24 }}>Recipe Screen</Text>
    </View>
  );
}
