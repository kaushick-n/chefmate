import { Stack } from "expo-router";
import { StackScreen } from "expo-router/build/layouts/stack-utils";

export default function RootLayout() {
  return (
    <Stack screenOptions={{ 
      headerStyle: { backgroundColor: '#f4511e' },
      headerTintColor: '#fff'
    }}>
      <Stack.Screen name="index" options={{ headerShown: false }}/>
      <Stack.Screen name="pantry" options={{ title: "My Pantry Fridge" }}/>
      <Stack.Screen name="recipe" options={{ title: "ChefMate AI" }}/>
    </Stack>
  );
}
