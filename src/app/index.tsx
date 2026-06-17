import { router } from 'expo-router';
import { memo, useCallback, useState } from 'react';
import {
  FlatList,
  ListRenderItemInfo,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import RecipeCard, { Recipe } from '../components/RecipeCard';
import { colors } from '../theme/colors';

const CUISINES = ['Indian', 'Italian', 'Chinese', 'Mexican', 'Korean'] as const;
type Cuisine = (typeof CUISINES)[number];

const RECENT_RECIPES: Recipe[] = [
  {
    id: '1',
    title: 'Butter Chicken Masala',
    cuisine: 'Indian',
    duration: '35 min',
    difficulty: 'Medium',
    emoji: '🍛',
  },
  {
    id: '2',
    title: 'Spaghetti Carbonara',
    cuisine: 'Italian',
    duration: '20 min',
    difficulty: 'Easy',
    emoji: '🍝',
  },
  {
    id: '3',
    title: 'Spicy Mapo Tofu',
    cuisine: 'Chinese',
    duration: '25 min',
    difficulty: 'Medium',
    emoji: '🥘',
  },
];

const CuisineChip = memo(function CuisineChip({
  label,
  selected,
  onPress,
}: {
  label: Cuisine;
  selected: boolean;
  onPress: () => void;
}) {
  return (
    <TouchableOpacity
      style={[styles.chip, selected && styles.chipSelected]}
      onPress={onPress}
      activeOpacity={0.7}
    >
      <Text style={[styles.chipText, selected && styles.chipTextSelected]}>
        {label}
      </Text>
    </TouchableOpacity>
  );
});

const renderRecipeCard = ({ item }: ListRenderItemInfo<Recipe>) => (
  <RecipeCard recipe={item} onPress={() => router.push('/recipe')} />
);

const keyExtractor = (item: Recipe) => item.id;

export default function HomeScreen() {
  const [ingredients, setIngredients] = useState('');
  const [selectedCuisine, setSelectedCuisine] = useState<Cuisine | null>(null);

  const handleCuisinePress = useCallback((cuisine: Cuisine) => {
    setSelectedCuisine((prev) => (prev === cuisine ? null : cuisine));
  }, []);

  const handleGenerate = useCallback(() => {
    router.push('/recipe');
  }, []);

  return (
    <View style={styles.root}>
      <StatusBar barStyle="light-content" backgroundColor={colors.background} />
      <ScrollView
        style={styles.scroll}
        contentContainerStyle={styles.content}
        keyboardShouldPersistTaps="handled"
        showsVerticalScrollIndicator={false}
      >
        {/* Header */}
        <View style={styles.header}>
          <Text style={styles.title}>ChefMate</Text>
          <Text style={styles.subtitle}>Cook with what you have</Text>
        </View>

        {/* Hero Input Card */}
        <View style={styles.card}>
          <Text style={styles.cardLabel}>What's in your kitchen?</Text>
          <TextInput
            style={styles.input}
            placeholder="Chicken, onions, tomatoes..."
            placeholderTextColor={colors.textSecondary}
            value={ingredients}
            onChangeText={setIngredients}
            multiline
            numberOfLines={4}
            textAlignVertical="top"
          />
        </View>

        {/* Cuisine Selector */}
        <View style={styles.section}>
          <Text style={styles.sectionLabel}>Cuisine</Text>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.chipsRow}
          >
            {CUISINES.map((cuisine) => (
              <CuisineChip
                key={cuisine}
                label={cuisine}
                selected={selectedCuisine === cuisine}
                onPress={() => handleCuisinePress(cuisine)}
              />
            ))}
          </ScrollView>
        </View>

        {/* Generate Button */}
        <TouchableOpacity
          style={styles.generateBtn}
          onPress={handleGenerate}
          activeOpacity={0.85}
        >
          <Text style={styles.generateBtnText}>✦  Generate Recipe</Text>
        </TouchableOpacity>

        {/* Recent Recipes */}
        <View style={styles.section}>
          <Text style={styles.sectionLabel}>Recent Recipes</Text>
          <FlatList
            data={RECENT_RECIPES}
            keyExtractor={keyExtractor}
            renderItem={renderRecipeCard}
            scrollEnabled={false}
          />
        </View>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.background,
  },
  scroll: {
    flex: 1,
  },
  content: {
    padding: 20,
    paddingBottom: 40,
  },
  header: {
    marginTop: 12,
    marginBottom: 28,
  },
  title: {
    color: colors.text,
    fontSize: 36,
    fontWeight: '800',
    letterSpacing: -0.5,
  },
  subtitle: {
    color: colors.textSecondary,
    fontSize: 16,
    marginTop: 4,
    fontWeight: '400',
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: 20,
    padding: 18,
    borderWidth: 1,
    borderColor: colors.border,
    marginBottom: 24,
  },
  cardLabel: {
    color: colors.textSecondary,
    fontSize: 12,
    fontWeight: '600',
    letterSpacing: 0.8,
    textTransform: 'uppercase',
    marginBottom: 12,
  },
  input: {
    color: colors.text,
    fontSize: 16,
    lineHeight: 24,
    minHeight: 96,
    padding: 0,
  },
  section: {
    marginBottom: 24,
  },
  sectionLabel: {
    color: colors.textSecondary,
    fontSize: 12,
    fontWeight: '600',
    letterSpacing: 0.8,
    textTransform: 'uppercase',
    marginBottom: 12,
  },
  chipsRow: {
    gap: 8,
    paddingRight: 4,
  },
  chip: {
    backgroundColor: colors.surface,
    borderRadius: 100,
    paddingHorizontal: 18,
    paddingVertical: 9,
    borderWidth: 1,
    borderColor: colors.border,
  },
  chipSelected: {
    backgroundColor: colors.accentMuted,
    borderColor: colors.accent,
  },
  chipText: {
    color: colors.textSecondary,
    fontSize: 14,
    fontWeight: '500',
  },
  chipTextSelected: {
    color: colors.accent,
    fontWeight: '600',
  },
  generateBtn: {
    backgroundColor: colors.accent,
    borderRadius: 16,
    paddingVertical: 17,
    alignItems: 'center',
    marginBottom: 32,
    shadowColor: colors.accent,
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.35,
    shadowRadius: 12,
    elevation: 8,
  },
  generateBtnText: {
    color: colors.text,
    fontSize: 16,
    fontWeight: '700',
    letterSpacing: 0.3,
  },
});
