// app/recipes.tsx
// Recipes for what is in the fridge. With ?recipe=, one recipe; with ?food=, that food's.

import React from 'react';
import { ScrollView, StyleSheet, Text, TouchableOpacity, View } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ChevronLeft } from 'lucide-react-native';
import { FridgeFrame } from '@/components/FridgeFrame';
import { findRecipe } from '@/domain/recipes';
import { BrushUnderline } from '@/effects/Brush';
import { RecipeDetail } from '@/features/recipes/RecipeDetail';
import { RecipeList } from '@/features/recipes/RecipeList';
import { useGoBack } from '@/hooks/useGoBack';
import { colors, spacing, typography } from '@/theme/tokens';

export default function RecipesScreen() {
  const router = useRouter();
  const insets = useSafeAreaInsets();
  const params = useLocalSearchParams<{ food?: string; recipe?: string }>();
  const recipe = findRecipe(params.recipe);
  const title = recipe?.name ?? 'What to cook';
  const handleBack = useGoBack();

  return (
    <View
      style={[
        styles.screen,
        {
          paddingTop: Math.max(insets.top, spacing.xs),
          paddingBottom: Math.max(insets.bottom, spacing.md),
        },
      ]}
    >
      <FridgeFrame
        rimWidth={10}
        insetHorizontal={10}
        style={styles.frame}
        innerStyle={styles.innerFrame}
      >
        <ScrollView contentContainerStyle={styles.content} showsVerticalScrollIndicator={false}>
          <View style={styles.header}>
            <TouchableOpacity
              testID="recipes-back"
              onPress={handleBack}
              accessibilityRole="button"
              accessibilityLabel="Go back"
              style={styles.back}
            >
              <ChevronLeft size={26} color={colors.ink.title} strokeWidth={2.2} />
            </TouchableOpacity>
            <View style={styles.heading}>
              <Text style={[typography.titleMd, styles.title]} accessibilityRole="header">
                {title}
              </Text>
              <BrushUnderline key={title} color="#E9A82A" width={130} delay={300} />
            </View>
          </View>
          {recipe ? (
            <RecipeDetail key={recipe.id} recipe={recipe} />
          ) : (
            <RecipeList
              initialFoodId={params.food}
              onOpen={(id) => router.push({ pathname: '/recipes', params: { recipe: id } })}
            />
          )}
        </ScrollView>
      </FridgeFrame>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: {
    flex: 1,
    backgroundColor: colors.canvas,
  },
  frame: {
    flex: 1,
  },
  innerFrame: {
    flex: 1,
    backgroundColor: '#F4F6F3',
  },
  content: {
    padding: spacing.lg,
    paddingBottom: spacing.xxxl,
    gap: spacing.xl,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
  },
  back: {
    width: 44,
    height: 44,
    marginLeft: -10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  heading: {
    flex: 1,
  },
  title: {
    color: colors.ink.title,
  },
});
