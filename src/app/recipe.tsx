import { router } from 'expo-router';
import { useCallback, useState } from 'react';
import {
  Platform,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { colors } from '../theme/colors';

// ─── Mock Data ───────────────────────────────────────────────────────────────

const RECIPE = {
  title: 'Butter Chicken Masala',
  cuisine: 'Indian',
  emoji: '🍛',
  duration: '35 min',
  difficulty: 'Medium',
  servings: 4,
  description:
    'A rich, creamy tomato-based curry with tender chicken pieces marinated in yogurt and aromatic spices. A beloved North Indian classic.',
  ingredients: [
    { id: '1', name: 'Chicken thighs', amount: '700g', category: 'Protein' },
    { id: '2', name: 'Full-fat yogurt', amount: '120ml', category: 'Dairy' },
    { id: '3', name: 'Tomato purée', amount: '400g', category: 'Produce' },
    { id: '4', name: 'Heavy cream', amount: '150ml', category: 'Dairy' },
    { id: '5', name: 'Butter', amount: '3 tbsp', category: 'Dairy' },
    { id: '6', name: 'Garlic cloves', amount: '6', category: 'Produce' },
    { id: '7', name: 'Fresh ginger', amount: '2-inch piece', category: 'Produce' },
    { id: '8', name: 'Garam masala', amount: '2 tsp', category: 'Spice' },
    { id: '9', name: 'Cumin seeds', amount: '1 tsp', category: 'Spice' },
    { id: '10', name: 'Kashmiri chilli powder', amount: '1½ tsp', category: 'Spice' },
  ],
  steps: [
    {
      id: '1',
      step: 1,
      instruction:
        'Marinate chicken with yogurt, ½ tsp garam masala, ½ tsp chilli powder, salt and a splash of oil for at least 30 minutes.',
    },
    {
      id: '2',
      step: 2,
      instruction:
        'Grill or pan-fry the marinated chicken over high heat until slightly charred. Set aside.',
    },
    {
      id: '3',
      step: 3,
      instruction:
        'Melt butter in a heavy pan over medium heat. Add cumin seeds and let them splutter for 20 seconds.',
    },
    {
      id: '4',
      step: 4,
      instruction:
        'Add garlic and ginger paste, sauté for 2 minutes until fragrant and golden.',
    },
    {
      id: '5',
      step: 5,
      instruction:
        'Stir in tomato purée and remaining spices. Cook on medium-low for 12–15 minutes until oil separates.',
    },
    {
      id: '6',
      step: 6,
      instruction:
        'Add the grilled chicken pieces and stir to coat. Pour in cream and simmer for 5 minutes. Adjust salt and serve.',
    },
  ],
  nutrition: {
    calories: 480,
    protein: '38g',
    carbs: '14g',
    fat: '31g',
    fibre: '3g',
  },
} as const;

// ─── Sub-components ───────────────────────────────────────────────────────────

function InfoPill({ icon, label }: { icon: string; label: string }) {
  return (
    <View style={styles.pill}>
      <Text style={styles.pillIcon}>{icon}</Text>
      <Text style={styles.pillLabel}>{label}</Text>
    </View>
  );
}

function NutritionItem({ label, value }: { label: string; value: string | number }) {
  return (
    <View style={styles.nutritionItem}>
      <Text style={styles.nutritionValue}>{value}</Text>
      <Text style={styles.nutritionLabel}>{label}</Text>
    </View>
  );
}

// ─── Screen ───────────────────────────────────────────────────────────────────

export default function RecipeScreen() {
  const insets = useSafeAreaInsets();
  const [saved, setSaved] = useState(false);

  const handleSave = useCallback(() => setSaved((v) => !v), []);
  const handleChat = useCallback(() => router.push('/chat'), []);
  const handleBack = useCallback(() => router.back(), []);

  return (
    <View style={styles.root}>
      <StatusBar barStyle="light-content" backgroundColor={colors.background} />

      {/* ── Sticky header ── */}
      <View style={[styles.navBar, { paddingTop: insets.top + 8 }]}>
        <TouchableOpacity style={styles.navBtn} onPress={handleBack} activeOpacity={0.7}>
          <Text style={styles.navBtnText}>←</Text>
        </TouchableOpacity>
        <Text style={styles.navTitle}>Recipe</Text>
        <TouchableOpacity style={styles.navBtn} onPress={handleSave} activeOpacity={0.7}>
          <Text style={[styles.navBtnText, saved && styles.savedIcon]}>
            {saved ? '♥' : '♡'}
          </Text>
        </TouchableOpacity>
      </View>

      <ScrollView
        style={styles.scroll}
        contentContainerStyle={[styles.content, { paddingBottom: insets.bottom + 100 }]}
        showsVerticalScrollIndicator={false}
      >
        {/* ── Hero ── */}
        <View style={styles.heroCard}>
          <Text style={styles.heroEmoji}>{RECIPE.emoji}</Text>
          <View style={styles.heroBadge}>
            <Text style={styles.heroBadgeText}>{RECIPE.cuisine}</Text>
          </View>
          <Text style={styles.heroTitle}>{RECIPE.title}</Text>
          <Text style={styles.heroDesc}>{RECIPE.description}</Text>
          <View style={styles.pills}>
            <InfoPill icon="⏱" label={RECIPE.duration} />
            <InfoPill icon="📊" label={RECIPE.difficulty} />
            <InfoPill icon="🍽" label={`${RECIPE.servings} servings`} />
          </View>
        </View>

        {/* ── Nutrition ── */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Nutrition  ·  per serving</Text>
          <View style={styles.nutritionCard}>
            <NutritionItem label="Calories" value={RECIPE.nutrition.calories} />
            <View style={styles.nutritionDivider} />
            <NutritionItem label="Protein" value={RECIPE.nutrition.protein} />
            <View style={styles.nutritionDivider} />
            <NutritionItem label="Carbs" value={RECIPE.nutrition.carbs} />
            <View style={styles.nutritionDivider} />
            <NutritionItem label="Fat" value={RECIPE.nutrition.fat} />
            <View style={styles.nutritionDivider} />
            <NutritionItem label="Fibre" value={RECIPE.nutrition.fibre} />
          </View>
        </View>

        {/* ── Ingredients ── */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Ingredients</Text>
          {RECIPE.ingredients.map((ing) => (
            <View key={ing.id} style={styles.ingredientRow}>
              <Text style={styles.ingredientName}>{ing.name}</Text>
              <Text style={styles.ingredientAmount}>{ing.amount}</Text>
            </View>
          ))}
        </View>

        {/* ── Steps ── */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Instructions</Text>
          {RECIPE.steps.map((s) => (
            <View key={s.id} style={styles.stepRow}>
              <View style={styles.stepNumber}>
                <Text style={styles.stepNumberText}>{s.step}</Text>
              </View>
              <Text style={styles.stepText}>{s.instruction}</Text>
            </View>
          ))}
        </View>
      </ScrollView>

      {/* ── Floating Action Buttons ── */}
      <View style={[styles.fab, { paddingBottom: insets.bottom + 16 }]}>
        <TouchableOpacity
          style={styles.chatBtn}
          onPress={handleChat}
          activeOpacity={0.8}
        >
          <Text style={styles.chatBtnText}>💬  Chat with Chef AI</Text>
        </TouchableOpacity>
        <TouchableOpacity
          style={[styles.saveBtn, saved && styles.saveBtnSaved]}
          onPress={handleSave}
          activeOpacity={0.8}
        >
          <Text style={styles.saveBtnText}>{saved ? '♥' : '♡'}</Text>
        </TouchableOpacity>
      </View>
    </View>
  );
}

// ─── Styles ───────────────────────────────────────────────────────────────────

const styles = StyleSheet.create({
  root: {
    flex: 1,
    backgroundColor: colors.background,
  },
  navBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: 16,
    paddingBottom: 12,
    backgroundColor: colors.background,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
    zIndex: 10,
  },
  navBtn: {
    width: 40,
    height: 40,
    borderRadius: 12,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.border,
  },
  navBtnText: {
    color: colors.text,
    fontSize: 18,
  },
  savedIcon: {
    color: colors.accent,
  },
  navTitle: {
    color: colors.text,
    fontSize: 16,
    fontWeight: '600',
    letterSpacing: 0.2,
  },
  scroll: {
    flex: 1,
  },
  content: {
    padding: 20,
  },

  // Hero
  heroCard: {
    backgroundColor: colors.surface,
    borderRadius: 24,
    padding: 24,
    alignItems: 'center',
    marginBottom: 20,
    borderWidth: 1,
    borderColor: colors.border,
  },
  heroEmoji: {
    fontSize: 64,
    marginBottom: 12,
  },
  heroBadge: {
    backgroundColor: colors.accentMuted,
    borderRadius: 100,
    paddingHorizontal: 14,
    paddingVertical: 5,
    borderWidth: 1,
    borderColor: colors.accent,
    marginBottom: 14,
  },
  heroBadgeText: {
    color: colors.accent,
    fontSize: 12,
    fontWeight: '700',
    letterSpacing: 0.6,
    textTransform: 'uppercase',
  },
  heroTitle: {
    color: colors.text,
    fontSize: 24,
    fontWeight: '800',
    textAlign: 'center',
    letterSpacing: -0.3,
    marginBottom: 10,
  },
  heroDesc: {
    color: colors.textSecondary,
    fontSize: 14,
    lineHeight: 22,
    textAlign: 'center',
    marginBottom: 20,
  },
  pills: {
    flexDirection: 'row',
    gap: 8,
    flexWrap: 'wrap',
    justifyContent: 'center',
  },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surfaceElevated,
    borderRadius: 100,
    paddingHorizontal: 12,
    paddingVertical: 6,
    gap: 5,
    borderWidth: 1,
    borderColor: colors.border,
  },
  pillIcon: {
    fontSize: 13,
  },
  pillLabel: {
    color: colors.textSecondary,
    fontSize: 12,
    fontWeight: '500',
  },

  // Section
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    color: colors.textSecondary,
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1,
    textTransform: 'uppercase',
    marginBottom: 12,
  },

  // Nutrition
  nutritionCard: {
    backgroundColor: colors.surface,
    borderRadius: 20,
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 20,
    paddingHorizontal: 12,
    borderWidth: 1,
    borderColor: colors.border,
  },
  nutritionItem: {
    flex: 1,
    alignItems: 'center',
  },
  nutritionValue: {
    color: colors.text,
    fontSize: 18,
    fontWeight: '700',
  },
  nutritionLabel: {
    color: colors.textSecondary,
    fontSize: 10,
    fontWeight: '500',
    marginTop: 3,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  nutritionDivider: {
    width: 1,
    height: 36,
    backgroundColor: colors.border,
  },

  // Ingredients
  ingredientRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 13,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  ingredientName: {
    color: colors.text,
    fontSize: 15,
    fontWeight: '500',
    flex: 1,
  },
  ingredientAmount: {
    color: colors.accent,
    fontSize: 14,
    fontWeight: '600',
    marginLeft: 12,
  },

  // Steps
  stepRow: {
    flexDirection: 'row',
    marginBottom: 16,
    gap: 14,
  },
  stepNumber: {
    width: 32,
    height: 32,
    borderRadius: 10,
    backgroundColor: colors.accentMuted,
    borderWidth: 1,
    borderColor: colors.accent,
    alignItems: 'center',
    justifyContent: 'center',
    flexShrink: 0,
    marginTop: 1,
  },
  stepNumberText: {
    color: colors.accent,
    fontSize: 13,
    fontWeight: '700',
  },
  stepText: {
    color: colors.text,
    fontSize: 15,
    lineHeight: 24,
    flex: 1,
  },

  // FAB
  fab: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    flexDirection: 'row',
    gap: 12,
    paddingHorizontal: 20,
    paddingTop: 16,
    backgroundColor: colors.background,
    borderTopWidth: 1,
    borderTopColor: colors.border,
    ...Platform.select({
      ios: {
        shadowColor: '#000',
        shadowOffset: { width: 0, height: -4 },
        shadowOpacity: 0.3,
        shadowRadius: 12,
      },
      android: { elevation: 16 },
    }),
  },
  chatBtn: {
    flex: 1,
    backgroundColor: colors.accent,
    borderRadius: 16,
    paddingVertical: 16,
    alignItems: 'center',
    shadowColor: colors.accent,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.35,
    shadowRadius: 10,
    elevation: 6,
  },
  chatBtnText: {
    color: colors.text,
    fontSize: 15,
    fontWeight: '700',
    letterSpacing: 0.2,
  },
  saveBtn: {
    width: 54,
    height: 54,
    borderRadius: 16,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: colors.border,
  },
  saveBtnSaved: {
    backgroundColor: colors.accentMuted,
    borderColor: colors.accent,
  },
  saveBtnText: {
    fontSize: 22,
    color: colors.text,
  },
});
